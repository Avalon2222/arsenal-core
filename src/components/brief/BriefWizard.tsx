"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ACCESS_NOTE, FILE_LIMITS, SAMPLE_NOTE, SERVICE_GROUPS, STEPS, STEP_IDS, getGroup, groupsFor, isServiceGroup } from "@/content/intake";
import type { FileSlot, Group, GroupId, StepId } from "@/content/intake";
import { BUNDLES, SINGLE_IDS, cheapestFor, formatMoney, normalizeSelection, pricingFor, quote, quoteTotals, selectedServices, selectionTitle } from "@/content/pricing";
import type { Selection, SingleId } from "@/content/pricing";
import { whatsappLink } from "@/content/site";
import type { ContactChannel } from "@/content/site";
import { useAccount } from "@/lib/auth/me-client";
import { briefAllowed, briefCode, briefRequests, briefText, looksLikeEmail, looksLikePhone, readBrief, SEND_TIMEOUT_MS } from "@/lib/brief";
import type { BriefInput } from "@/lib/brief";
import { localize } from "@/lib/i18n";
import { completeness, fileKind, intakeSections } from "@/lib/intake";
import type { Answer, Answers, Intake } from "@/lib/intake";
import { prepareImage } from "@/lib/shrink";
import { newId, track } from "@/lib/track";
import { useCurrency } from "../Currency";
import { Icon } from "../Icon";
import type { IconName } from "../Icon";
import { useLang } from "../LangProvider";
import { Link } from "../Link";
import { LegalText } from "../legal/LegalText";
import "../legal/legal.css";
import { AutoArea, FieldView } from "./Fields";
import { SERVICE_BLURB, TEXT, TIMELINES } from "./text";
import { Uploads } from "./Uploads";
import type { Attached } from "./Uploads";
import "./brief.css";

export type ServiceOption = { slug: string; name: string; icon?: IconName };

type Draft = {
  v: 1;
  at: number;
  step: number;
  reached: number;
  picked: string[];
  unsure: boolean;
  business: string;
  details: string;
  name: string;
  phone: string;
  email: string;
  timeline: string;
  answers: Answers;
};

const DRAFT_KEY = "adfa.brief.draft";
const DRAFT_DAYS = 30;
const LAST = STEP_IDS.length - 1;

/** Which step holds each part of the brief, so "Edit" in the summary lands in the right place. */
const STEP_OF: Record<GroupId, number> = { business: 1, websites: 2, "ai-chatbots": 2, "data-dashboards": 2, automation: 2, "promo-videos": 2, "care-plans": 2, unsure: 2, brand: 3, access: 3, contact: 4, plan: 4, invoice: 4 };

function readDraft(): Draft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Draft;
    if (draft?.v !== 1 || typeof draft.at !== "number" || Date.now() - draft.at > DRAFT_DAYS * 86_400_000) {
      // An old or unreadable draft is thrown away, as the privacy policy says.
      window.localStorage.removeItem(DRAFT_KEY);
      return null;
    }
    return draft;
  } catch {
    return null;
  }
}

function clearDraft() {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* private mode: nothing was stored */
  }
}

/**
 * The project brief as a short guided conversation: services, business, the details of each
 * chosen service, brand material, then contact. Only the questions that fit the chosen services
 * are asked, a draft is kept in the browser, and the summary on the side fills in as the visitor
 * types. Nothing is sent until the last step.
 */
export function BriefWizard({
  companyName,
  services,
  channels,
  selection = null,
  changeHref = "/build",
  aside,
  flowHref = "/how-it-works",
}: {
  companyName: string;
  services: ServiceOption[];
  channels: ContactChannel[];
  /** A package put together in the builder; shown instead of the package choice and sent with the brief. */
  selection?: Selection | null;
  changeHref?: string;
  /** Shown under the summary: the other ways to get in touch. */
  aside?: ReactNode;
  flowHref?: string;
}) {
  const lang = useLang();
  const currency = useCurrency();
  const usd = currency === "USD";
  const t = TEXT[lang];
  const p = pricingFor(lang);
  const { me } = useAccount();

  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [picked, setPicked] = useState<string[]>([]);
  const [unsure, setUnsure] = useState(false);
  const [business, setBusiness] = useState("");
  const [details, setDetails] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [timeline, setTimeline] = useState<string>("month");
  const [answers, setAnswers] = useState<Answers>({});
  const [files, setFiles] = useState<Attached[]>([]);
  const [notices, setNotices] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [restored, setRestored] = useState(false);
  const [ready, setReady] = useState(false);
  const [delivery, setDelivery] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [progress, setProgress] = useState("");
  const [problem, setProblem] = useState("");
  const [copied, setCopied] = useState("");
  const [done, setDone] = useState<{ code: string; text: string; where: "phone" | "email"; filesSent: number; filesFailed: string[] } | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const briefIdRef = useRef("");
  const startedRef = useRef(false);
  const filesRef = useRef<Attached[]>([]);
  filesRef.current = files;

  const serviceSlugs = useMemo(() => services.map((option) => option.slug), [services]);

  // The draft from an earlier visit, then whatever the address asks for: package cards link here with ?service=…&package=….
  useEffect(() => {
    const draft = selection ? null : readDraft();
    if (draft) {
      setStep(Math.min(LAST, Math.max(0, draft.step || 0)));
      setReached(Math.min(LAST, Math.max(0, draft.reached || 0)));
      setPicked((draft.picked || []).filter((slug) => serviceSlugs.includes(slug)));
      setUnsure(Boolean(draft.unsure));
      setBusiness(draft.business || "");
      setDetails(draft.details || "");
      setName(draft.name || "");
      setPhone(draft.phone || "");
      setEmail(draft.email || "");
      setTimeline(draft.timeline || "month");
      setAnswers(draft.answers || {});
      setRestored(Boolean(draft.details || draft.business || draft.picked?.length));
    }
    const params = new URLSearchParams(window.location.search);
    const service = params.get("service");
    const pack = BUNDLES.find((bundle) => bundle.id === params.get("package"));
    if (pack || (service && serviceSlugs.includes(service))) {
      setPicked((current) => [...new Set([...current, ...(pack ? pack.services : []), ...(service && serviceSlugs.includes(service) ? [service] : [])])]);
      setUnsure(false);
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Someone who is signed in does not have to type what their account already knows.
  useEffect(() => {
    if (!me) return;
    setName((value) => value || me.name);
    setEmail((value) => value || me.email);
    setBusiness((value) => value || me.company);
  }, [me]);

  // The builder's choices arrive ticked, so the questions that follow fit the package.
  const selectionKey = selection ? JSON.stringify(selection) : "";
  useEffect(() => {
    if (!selection) return;
    const fromBuilder: string[] = [...selectedServices(selection)];
    if (selection.video !== "none") fromBuilder.push("promo-videos");
    if (selection.care !== "payg") fromBuilder.push("care-plans");
    setPicked(fromBuilder.filter((slug) => serviceSlugs.includes(slug)));
    setUnsure(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectionKey, serviceSlugs]);

  // Kept in this browser only, so a closed tab does not cost the visitor their answers. Files are not kept.
  useEffect(() => {
    if (!ready || done) return;
    const timer = window.setTimeout(() => {
      const draft: Draft = { v: 1, at: Date.now(), step, reached, picked, unsure, business, details, name, phone, email, timeline, answers };
      const empty = !picked.length && !unsure && !business && !details && !name && !phone && !email && !Object.keys(answers).length;
      try {
        if (empty) window.localStorage.removeItem(DRAFT_KEY);
        else window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      } catch {
        /* storage is full or switched off: the form still works */
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [ready, done, step, reached, picked, unsure, business, details, name, phone, email, timeline, answers]);

  // Previews are released when the form goes away.
  useEffect(() => () => filesRef.current.forEach((file) => file.preview && URL.revokeObjectURL(file.preview)), []);

  const started = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    track("brief_start", selection ? "builder" : "form");
  };

  /* ---------- what the visitor has chosen ---------- */

  const singles = SINGLE_IDS.filter((id) => picked.includes(id));
  const derived: Selection | null = singles.length ? cheapestFor(normalizeSelection({ services: singles as SingleId[] })) : null;
  const chosenSelection = selection ?? derived;
  const estimate = chosenSelection ? quote(chosenSelection, currency) : null;
  const packLabel = chosenSelection ? selectionTitle(chosenSelection, lang) : t.unsure;
  const intakeServices = SERVICE_GROUPS.filter((slug) => picked.includes(slug));
  const reach = [email.trim(), phone.trim()].filter(Boolean).join(" / ");
  const timelineLabel = TIMELINES.find((option) => option.id === timeline)?.[lang === "id" ? "idn" : "en"] ?? "";

  const intake: Intake = useMemo(() => {
    const kept: Answers = {};
    for (const stepId of STEP_IDS) {
      for (const group of groupsFor(stepId, intakeServices)) {
        const given = answers[group.id];
        if (given && Object.keys(given).length) kept[group.id] = given;
      }
    }
    return { v: 1, services: [...intakeServices], answers: kept, files: files.length };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, intakeServices.join(","), files.length]);

  const payload = { name, business, reach, services: services.filter((option) => picked.includes(option.slug)).map((option) => option.name), pack: packLabel, timeline: timelineLabel, details, lang, website: trap, selection: chosenSelection, currency, intake };

  const meter = completeness({ services: intakeServices, answers: intake.answers, basics: [picked.length > 0 || unsure, Boolean(business.trim()), details.trim().length >= 10, Boolean(name.trim()), Boolean(reach)], files: files.length });
  const meterLine = t.meter[Math.min(t.meter.length - 1, Math.floor(meter.percent / 26))]!;

  const setAnswer = (group: GroupId, field: string, value: Answer | undefined) => {
    started();
    setAnswers((current) => {
      const next = { ...(current[group] ?? {}) };
      if (value === undefined) delete next[field];
      else next[field] = value;
      return { ...current, [group]: next };
    });
  };

  const togglePick = (slug: string) => {
    started();
    setUnsure(false);
    setErrors((current) => ({ ...current, services: "" }));
    setPicked((current) => (current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]));
  };

  const pickPack = (ids: readonly string[]) => {
    started();
    setUnsure(false);
    setErrors((current) => ({ ...current, services: "" }));
    setPicked((current) => {
      const others = current.filter((slug) => !(SINGLE_IDS as readonly string[]).includes(slug));
      const same = SINGLE_IDS.filter((id) => current.includes(id)).join() === SINGLE_IDS.filter((id) => ids.includes(id)).join();
      return same ? others : [...ids, ...others];
    });
  };

  /* ---------- moving between steps ---------- */

  const problemsOf = useCallback(
    (index: number): Record<string, string> => {
      const found: Record<string, string> = {};
      if (index === 0 && !picked.length && !unsure) found.services = lang === "id" ? "Pilih minimal satu layanan, atau pilih Belum yakin." : "Pick at least one service, or choose Not sure yet.";
      if (index === 1 && details.trim().length < 10) found.details = t.errDetails;
      if (index === LAST) {
        if (!name.trim()) found.name = t.errName;
        if (!phone.trim() && !email.trim()) found.reach = t.errReach;
        if (phone.trim() && !looksLikePhone(phone.trim())) found.phone = t.errPhone;
        if (email.trim() && !looksLikeEmail(email.trim())) found.email = t.errEmail;
        if (!consent) found.consent = t.errConsent;
      }
      return found;
    },
    [picked.length, unsure, details, name, phone, email, consent, lang, t],
  );

  const focusFirst = (found: Record<string, string>) => {
    const order = ["services", "details", "name", "reach", "phone", "email", "consent"];
    const first = order.find((key) => found[key]);
    const target = first === "services" ? "bw-services" : first === "reach" ? "bw-phone" : `bw-${first}`;
    requestAnimationFrame(() => {
      const node = document.getElementById(target);
      node?.focus({ preventScroll: true });
      node?.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  };

  const show = (index: number) => {
    setDirection(index >= step ? "forward" : "back");
    setStep(index);
    setReached((current) => Math.max(current, index));
    setErrors({});
    setProblem("");
    if (delivery === "failed") setDelivery("idle");
    requestAnimationFrame(() => {
      const root = rootRef.current;
      if (root && root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: "start", behavior: "smooth" });
      headRef.current?.focus({ preventScroll: true });
    });
  };

  /** Forward only past steps that are in order; back is always allowed. */
  const go = (index: number) => {
    if (delivery === "sending") return;
    if (index <= step) return show(index);
    for (let at = step; at < index; at++) {
      const found = problemsOf(at);
      if (Object.keys(found).length) {
        if (at !== step) show(at);
        setErrors(found);
        focusFirst(found);
        return;
      }
    }
    track("brief_step", STEP_IDS[index]);
    if (index === LAST && reached < LAST) track("brief_built", selection ? "builder" : packLabel);
    show(index);
  };

  /* ---------- files ---------- */

  const addFiles = async (slot: FileSlot, list: File[]) => {
    if (!list.length) return;
    started();
    const found: string[] = [];
    const added: Attached[] = [];
    let inSlot = filesRef.current.filter((file) => file.slot === slot).length;
    let inAll = filesRef.current.length;
    for (const file of list) {
      if (inSlot >= FILE_LIMITS.perSlot[slot]) {
        found.push(t.tooMany(FILE_LIMITS.perSlot[slot]));
        break;
      }
      if (inAll >= FILE_LIMITS.count) {
        found.push(t.tooManyAll(FILE_LIMITS.count));
        break;
      }
      const prepared = await prepareImage(file, { keepPng: slot !== "photos" });
      if (prepared.blob.size > FILE_LIMITS.bytes) {
        found.push(t.tooBig(file.name, Math.round(FILE_LIMITS.bytes / 1024 / 1024)));
        continue;
      }
      const head = new Uint8Array(await prepared.blob.slice(0, 4096).arrayBuffer());
      const kind = fileKind(prepared.name, head);
      if (!kind) {
        found.push(t.wrongType(file.name));
        continue;
      }
      added.push({ key: newId(), slot, name: prepared.name, blob: prepared.blob, size: prepared.blob.size, preview: kind.image ? URL.createObjectURL(prepared.blob) : null, state: "ready" });
      inSlot += 1;
      inAll += 1;
    }
    if (added.length) setFiles((current) => [...current, ...added]);
    setNotices([...new Set(found)]);
  };

  const removeFile = (key: string) => {
    setFiles((current) => {
      const gone = current.find((file) => file.key === key);
      if (gone?.preview) URL.revokeObjectURL(gone.preview);
      return current.filter((file) => file.key !== key);
    });
    setNotices([]);
  };

  /* ---------- sending ---------- */

  const send = async () => {
    if (delivery === "sending" || delivery === "sent") return;
    const found = problemsOf(LAST);
    if (Object.keys(found).length) {
      setErrors(found);
      focusFirst(found);
      return;
    }
    const clean: BriefInput | null = readBrief(payload);
    const id = briefIdRef.current || (briefIdRef.current = newId());
    const code = briefCode(id);
    const where = phone.trim() ? "phone" : "email";
    setDelivery("sending");
    setProblem("");
    setProgress(t.sending);
    // A filled hidden field means a bot: act as if it worked and send nothing.
    if (!clean) {
      setDelivery("sent");
      setDone({ code, text: "", where, filesSent: 0, filesFailed: [] });
      return;
    }
    if (!briefAllowed("this-tab")) {
      setDelivery("failed");
      setProblem(t.rateLimited);
      return;
    }
    const text = briefText(clean, companyName, { code });
    const targets = briefRequests(clean, companyName, undefined, { code, dashboard: `${window.location.origin}/admin/briefs` });
    // Every inbox gets its own copy; the brief counts as sent once any of them has it.
    const mail = async (target: (typeof targets)[number]) => {
      const response = await fetch(target.url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(target.body),
        signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
      });
      const result = (await response.json().catch(() => ({}))) as { success?: string | boolean };
      if (!response.ok || String(result.success) !== "true") throw new Error(`HTTP ${response.status}`);
    };
    // The studio's own database keeps a copy too, so the brief reaches the dashboard even if every email fails.
    const store = async (delivered: boolean | null) => {
      const response = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, brief: clean, consent, delivered, path: window.location.pathname }),
        signal: AbortSignal.timeout(20_000),
        keepalive: JSON.stringify(clean).length < 50_000,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    };
    const stored = store(null).then(
      () => true,
      () => false,
    );
    const emails = targets.length ? Promise.any(targets.map(mail)) : Promise.reject(new Error("no endpoint"));
    emails.then(() => stored.then(() => store(true)), () => stored.then(() => store(false))).catch(() => undefined);
    const anyOk = await Promise.any([emails.then(() => true), stored.then((ok) => (ok ? true : Promise.reject(new Error("not stored"))))]).catch(() => false);
    if (!anyOk) {
      setDelivery("failed");
      setProblem(t.sendFailed);
      return;
    }
    // Files go to the studio's database only, one at a time, once the brief itself is there.
    const failed: string[] = [];
    let sentFiles = 0;
    const queue = filesRef.current;
    if (queue.length) {
      const inDatabase = await stored;
      for (const [index, file] of queue.entries()) {
        setProgress(t.uploading(index + 1, queue.length));
        setFiles((current) => current.map((item) => (item.key === file.key ? { ...item, state: "sending" } : item)));
        let ok = false;
        if (inDatabase) {
          try {
            const response = await fetch("/api/brief/file", {
              method: "POST",
              headers: { "Content-Type": "application/octet-stream", "x-brief-id": id, "x-file-slot": file.slot, "x-file-name": encodeURIComponent(file.name) },
              body: file.blob,
              signal: AbortSignal.timeout(60_000),
            });
            ok = response.ok;
          } catch {
            ok = false;
          }
        }
        if (ok) sentFiles += 1;
        else failed.push(file.name);
        setFiles((current) => current.map((item) => (item.key === file.key ? { ...item, state: ok ? "sent" : "failed" } : item)));
      }
    }
    setDelivery("sent");
    setDone({ code, text, where, filesSent: sentFiles, filesFailed: failed });
    clearDraft();
    track("brief_sent", selection ? "builder" : packLabel, { services: clean.services.length, estimate: estimate?.once ?? 0, currency, files: sentFiles, complete: meter.percent });
    requestAnimationFrame(() => {
      rootRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
      headRef.current?.focus({ preventScroll: true });
    });
  };

  const reset = () => {
    files.forEach((file) => file.preview && URL.revokeObjectURL(file.preview));
    clearDraft();
    briefIdRef.current = "";
    setStep(0);
    setReached(0);
    setPicked([]);
    setUnsure(false);
    setBusiness(me?.company ?? "");
    setDetails("");
    setName(me?.name ?? "");
    setPhone("");
    setEmail(me?.email ?? "");
    setTimeline("month");
    setAnswers({});
    setFiles([]);
    setNotices([]);
    setConsent(false);
    setErrors({});
    setRestored(false);
    setDelivery("idle");
    setProblem("");
    setDone(null);
    setCopied("");
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(t.copied);
    } catch {
      setCopied(t.copyBlocked);
    }
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (step < LAST) go(step + 1);
    else void send();
  };

  /* ---------- pieces ---------- */

  const stepId: StepId = STEP_IDS[step]!;
  const stepText = STEPS[stepId];
  const groups = groupsFor(stepId, intakeServices);
  const sections = intakeSections(intake, lang, usd);
  const draftText = step === LAST ? briefText({ ...payload, name: name.trim() || "…", reach: reach || "…", details: details.trim() } as BriefInput, companyName) : "";
  const serviceNames = services.filter((option) => picked.includes(option.slug)).map((option) => option.name);

  const renderGroup = (group: Group, { heading = true }: { heading?: boolean } = {}) => (
    <section key={group.id} className="bw-group" aria-labelledby={heading ? `bw-group-${group.id}` : undefined}>
      {heading ? (
        <header className="bw-group-head">
          <h4 id={`bw-group-${group.id}`}>{group.title[lang]}</h4>
          {group.lead && group.id !== "access" ? <p>{group.lead[lang]}</p> : null}
        </header>
      ) : null}
      {group.fields.map((field) => (
        <FieldView key={field.id} id={`bw-${group.id}-${field.id}`} field={field} value={answers[group.id]?.[field.id]} onChange={(value) => setAnswer(group.id, field.id, value)} lang={lang} usd={usd} t={t} />
      ))}
    </section>
  );

  const error = (key: string) =>
    errors[key] ? (
      <p className="bw-error" id={`bw-${key}-error`}>
        {errors[key]}
      </p>
    ) : null;

  const side = (
    <aside className="bw-side" aria-label={t.sideTitle}>
      <div className="bw-sheet">
        <div className="bw-sheet-top">
          <div>
            <span className="bw-sheet-tag">{done ? done.code : t.draft}</span>
            <h3>{t.sideTitle}</h3>
          </div>
          <div className="bw-ring" style={{ "--bw-progress": done ? 100 : meter.percent } as React.CSSProperties} role="img" aria-label={`${done ? 100 : meter.percent}% ${t.complete}`}>
            <svg viewBox="0 0 44 44" aria-hidden="true">
              <circle cx="22" cy="22" r="19" />
              <circle cx="22" cy="22" r="19" pathLength="100" />
            </svg>
            <b>{done ? 100 : meter.percent}%</b>
          </div>
        </div>
        <p className="bw-sheet-line">{done ? t.doneTitle : meterLine}</p>
        <dl className="bw-sheet-facts">
          <div>
            <dt>{t.services}</dt>
            <dd>{serviceNames.length ? serviceNames.join(", ") : unsure ? t.unsure : "…"}</dd>
          </div>
          {estimate ? (
            <div>
              <dt>{selection ? t.estimate : t.estimateFrom}</dt>
              <dd>
                <b>{quoteTotals(estimate, lang)}</b>
                {chosenSelection?.bundle ? <small>{p.bundles[chosenSelection.bundle].name}</small> : null}
              </dd>
            </div>
          ) : null}
          {business.trim() ? (
            <div>
              <dt>{t.business}</dt>
              <dd>{business.trim()}</dd>
            </div>
          ) : null}
          {files.length ? (
            <div>
              <dt>{t.files}</dt>
              <dd>{t.attached(files.length)}</dd>
            </div>
          ) : null}
        </dl>
        <ol className="bw-sheet-steps">
          {STEP_IDS.map((id, index) => (
            <li key={id} className={done || index < step ? "is-done" : index === step ? "is-now" : ""}>
              <span aria-hidden="true">{done || index < step ? <Icon name="check" /> : index + 1}</span>
              {STEPS[id].name[lang]}
            </li>
          ))}
        </ol>
        <h4>{t.youGet}</h4>
        <ul className="bw-sheet-gets">
          {t.gets.map((line) => (
            <li key={line}>
              <Icon name="check" />
              {line}
            </li>
          ))}
        </ul>
        <Link className="text-link bw-sheet-flow" href={localize(lang, flowHref)}>
          {t.seeFlow}
          <Icon name="arrow" />
        </Link>
      </div>
      {aside}
    </aside>
  );

  if (done) {
    const whatsapp = channels.find((channel) => channel.kind === "whatsapp");
    return (
      <div className="bw" ref={rootRef}>
        <div className="bw-main bw-done" role="status">
          <div className="bw-done-mark" aria-hidden="true">
            <svg viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="29" />
              <path d="m20 33 8.5 8.5L45 24" />
            </svg>
          </div>
          <h3 ref={headRef} tabIndex={-1}>
            {t.doneTitle}
          </h3>
          <p className="bw-done-lead">{t.doneLead(done.where === "phone" ? t.onWhatsApp : t.byEmail)}</p>
          <div className="bw-code">
            <span>{t.code}</span>
            <b>{done.code}</b>
          </div>
          {done.filesSent ? <p className="bw-done-note">{t.filesOk(done.filesSent)}</p> : null}
          {done.filesFailed.length ? <p className="bw-done-note is-warn">{t.filesFailed(done.filesFailed.join(", "))}</p> : null}
          <h4>{t.nextTitle}</h4>
          <ol className="bw-next">
            {t.nextSteps.map(([when, what]) => (
              <li key={when}>
                <b>{when}</b>
                <span>{what}</span>
              </li>
            ))}
          </ol>
          <div className="bw-actions">
            {whatsapp ? (
              <a className="btn btn-primary" href={whatsappLink(lang, t.chatText(done.code))} target="_blank" rel="noopener">
                <Icon name="whatsapp" />
                {t.chat}
              </a>
            ) : null}
            {done.text ? (
              <button type="button" className="btn" onClick={() => void copy(done.text)}>
                <Icon name="copy" />
                {t.copy}
              </button>
            ) : null}
            <button type="button" className="btn" onClick={reset}>
              {t.another}
            </button>
          </div>
          <p className="bw-status" role="status">
            {copied}
          </p>
          {!me ? (
            <p className="bw-done-track">
              <Link className="text-link" href={localize(lang, "/register")}>
                {t.track}
                <Icon name="arrow" />
              </Link>
            </p>
          ) : null}
        </div>
        {side}
      </div>
    );
  }

  const subject = encodeURIComponent(`${t.subject} ${name.trim() || companyName}`);

  return (
    <div className="bw" ref={rootRef}>
      <div className="bw-main">
        <header className="bw-head">
          <div className="bw-head-top">
            <span className="bw-eyebrow">{t.eyebrow}</span>
            <ul className="bw-promises">
              <li>
                <Icon name="clock" />
                {t.minutes}
              </li>
              <li>
                <Icon name="shield" />
                {t.free}
              </li>
              <li>
                <Icon name="inbox" />
                {t.reply}
              </li>
            </ul>
          </div>
          <ol className="bw-stepper" style={{ "--bw-at": step } as React.CSSProperties}>
            {STEP_IDS.map((id, index) => (
              <li key={id} className={index < step ? "is-done" : index === step ? "is-now" : ""}>
                <button type="button" onClick={() => go(index)} disabled={index > reached + 1 || delivery === "sending"} aria-current={index === step ? "step" : undefined}>
                  <span className="bw-dot" aria-hidden="true">
                    {index < step ? <Icon name="check" /> : index + 1}
                  </span>
                  <span className="bw-step-name">{STEPS[id].name[lang]}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="bw-step-count" aria-hidden="true">
            {t.stepOf(step + 1, STEP_IDS.length)} · {stepText.name[lang]}
          </p>
        </header>

        {restored && step === 0 ? (
          <p className="bw-restored">
            <Icon name="check" />
            {t.restored}
            <button type="button" onClick={reset}>
              {t.startOver}
            </button>
          </p>
        ) : null}

        <form className="bw-form" onSubmit={onSubmit} noValidate>
          <div key={step} className={`bw-panel is-${direction}`}>
            <h3 className="bw-title" ref={headRef} tabIndex={-1}>
              {stepText.title[lang]}
            </h3>
            <p className="bw-lead">{stepText.lead[lang]}</p>

            {stepId === "services" ? (
              <>
                {selection && estimate ? (
                  <div className="bw-pack-box">
                    <div>
                      <span>{t.yourPackage}</span>
                      <b>{selectionTitle(selection, lang)}</b>
                      <small>
                        {t.estimate}: {quoteTotals(estimate, lang)}
                        {estimate.saved ? ` (${p.summary.saving.toLowerCase()} ${formatMoney(estimate.saved, currency, lang)})` : ""}
                      </small>
                    </div>
                    <a className="btn btn-sm" href={changeHref}>
                      {t.change}
                    </a>
                  </div>
                ) : null}
                <fieldset className="bw-cards" id="bw-services" tabIndex={-1} aria-describedby={errors.services ? "bw-services-error" : undefined} disabled={Boolean(selection)}>
                  <legend className="bw-label">
                    {p.summary.services} <i>{t.pickAny}</i>
                  </legend>
                  {services.map((option) => (
                    <label key={option.slug} className="bw-card">
                      <input type="checkbox" name="services" value={option.slug} checked={picked.includes(option.slug)} onChange={() => togglePick(option.slug)} />
                      <span className="bw-card-body">
                        <span className="bw-card-icon">
                          <Icon name={option.icon ?? "spark"} />
                        </span>
                        <span className="bw-card-text">
                          <b>{option.name}</b>
                          <small>{isServiceGroup(option.slug) ? SERVICE_BLURB[option.slug][lang] : ""}</small>
                        </span>
                        <span className="bw-card-tick" aria-hidden="true">
                          <Icon name="check" />
                        </span>
                      </span>
                    </label>
                  ))}
                  {!selection ? (
                    <label className="bw-card bw-card-unsure">
                      <input
                        type="checkbox"
                        name="unsure"
                        checked={unsure}
                        onChange={() => {
                          started();
                          setErrors((current) => ({ ...current, services: "" }));
                          setUnsure((value) => !value);
                          setPicked([]);
                        }}
                      />
                      <span className="bw-card-body">
                        <span className="bw-card-icon">
                          <Icon name="spark" />
                        </span>
                        <span className="bw-card-text">
                          <b>{t.unsure}</b>
                          <small>{t.unsureBlurb}</small>
                        </span>
                        <span className="bw-card-tick" aria-hidden="true">
                          <Icon name="check" />
                        </span>
                      </span>
                    </label>
                  ) : null}
                </fieldset>
                {error("services")}
                {!selection ? (
                  <div className="bw-packs">
                    <span className="bw-label">{t.packs}</span>
                    <div className="bw-chips">
                      {BUNDLES.map((bundle) => {
                        const on = SINGLE_IDS.filter((id) => picked.includes(id)).join() === SINGLE_IDS.filter((id) => bundle.services.includes(id)).join();
                        return (
                          <button key={bundle.id} type="button" className={`bw-chip bw-pack${on ? " is-on" : ""}`} aria-pressed={on} onClick={() => pickPack(bundle.services)} title={t.packHint(bundle.services.map((id) => p.single[id]).join(", "))}>
                            <span>
                              <b>{p.bundles[bundle.id].name}</b>
                              <small>{bundle.services.map((id) => p.single[id]).join(" + ")}</small>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {estimate ? (
                      <p className="bw-estimate" aria-live="polite">
                        <span>
                          {t.estimateFrom} <b>{quoteTotals(estimate, lang)}</b>
                          {chosenSelection?.bundle ? ` · ${p.bundles[chosenSelection.bundle].name}` : ""}
                        </span>
                        <small>
                          {t.estimateNote} <Link href={changeHref}>{t.tune}</Link>
                        </small>
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </>
            ) : null}

            {stepId === "business" ? (
              <>
                <div className="bw-half">
                  <div className="bw-field">
                    <label className="bw-label" htmlFor="bw-business">
                      {t.businessName}
                    </label>
                    <input
                      id="bw-business"
                      name="organization"
                      autoComplete="organization"
                      value={business}
                      maxLength={160}
                      placeholder={t.businessPh}
                      onChange={(event) => {
                        started();
                        setBusiness(event.target.value);
                      }}
                    />
                  </div>
                  <FieldView id="bw-business-city" field={getGroup("business")!.fields.find((field) => field.id === "city")!} value={answers.business?.city} onChange={(value) => setAnswer("business", "city", value)} lang={lang} usd={usd} t={t} />
                </div>
                <FieldView id="bw-business-industry" field={getGroup("business")!.fields.find((field) => field.id === "industry")!} value={answers.business?.industry} onChange={(value) => setAnswer("business", "industry", value)} lang={lang} usd={usd} t={t} />
                <div className="bw-field">
                  <label className="bw-label" htmlFor="bw-details">
                    {t.details} <em>{t.required}</em>
                  </label>
                  <AutoArea
                    id="bw-details"
                    name="details"
                    minRows={4}
                    value={details}
                    maxLength={4000}
                    placeholder={t.detailsPh}
                    aria-invalid={Boolean(errors.details)}
                    aria-describedby={errors.details ? "bw-details-error" : "bw-details-hint"}
                    onChange={(value) => {
                      started();
                      setDetails(value);
                      if (errors.details && value.trim().length >= 10) setErrors((current) => ({ ...current, details: "" }));
                    }}
                  />
                  {error("details") ?? (
                    <p className="bw-hint" id="bw-details-hint">
                      {t.detailsHint}
                    </p>
                  )}
                </div>
                {getGroup("business")!
                  .fields.filter((field) => !["city", "industry"].includes(field.id))
                  .map((field) => (
                    <FieldView key={field.id} id={`bw-business-${field.id}`} field={field} value={answers.business?.[field.id]} onChange={(value) => setAnswer("business", field.id, value)} lang={lang} usd={usd} t={t} />
                  ))}
              </>
            ) : null}

            {stepId === "details" ? groups.map((group) => renderGroup(group, { heading: groups.length > 1 || group.id !== "unsure" })) : null}

            {stepId === "materials" ? (
              <>
                <Uploads files={files} onAdd={(slot, list) => void addFiles(slot, list)} onRemove={removeFile} lang={lang} t={t} notices={notices} busy={delivery === "sending"} />
                <p className="bw-note">
                  <Icon name="shield" />
                  {SAMPLE_NOTE[lang]}
                </p>
                {renderGroup(getGroup("brand")!)}
                <section className="bw-group" aria-labelledby="bw-group-access">
                  <header className="bw-group-head">
                    <h4 id="bw-group-access">{getGroup("access")!.title[lang]}</h4>
                  </header>
                  {getGroup("access")!.fields.map((field) => (
                    <FieldView key={field.id} id={`bw-access-${field.id}`} field={field} value={answers.access?.[field.id]} onChange={(value) => setAnswer("access", field.id, value)} lang={lang} usd={usd} t={t} />
                  ))}
                  <p className="bw-note bw-note-lock">
                    <Icon name="lock" />
                    {ACCESS_NOTE[lang]}
                  </p>
                </section>
              </>
            ) : null}

            {stepId === "send" ? (
              <>
                <div className="bw-field">
                  <label className="bw-label" htmlFor="bw-name">
                    {t.yourName} <em>{t.required}</em>
                  </label>
                  <input
                    id="bw-name"
                    name="name"
                    autoComplete="name"
                    value={name}
                    maxLength={120}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "bw-name-error" : undefined}
                    onChange={(event) => {
                      started();
                      setName(event.target.value);
                      if (errors.name) setErrors((current) => ({ ...current, name: "" }));
                    }}
                  />
                  {error("name")}
                </div>
                <div className="bw-half">
                  <div className="bw-field">
                    <label className="bw-label" htmlFor="bw-phone">
                      {t.whatsapp}
                    </label>
                    <input
                      id="bw-phone"
                      name="tel"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="0812 3456 7890"
                      value={phone}
                      maxLength={40}
                      aria-invalid={Boolean(errors.phone || errors.reach)}
                      aria-describedby={errors.phone ? "bw-phone-error" : errors.reach ? "bw-reach-error" : "bw-reach-hint"}
                      onChange={(event) => {
                        setPhone(event.target.value);
                        setErrors((current) => ({ ...current, phone: "", reach: "" }));
                      }}
                      onBlur={() => setErrors((current) => ({ ...current, phone: phone.trim() && !looksLikePhone(phone.trim()) ? t.errPhone : "" }))}
                    />
                    {error("phone")}
                  </div>
                  <div className="bw-field">
                    <label className="bw-label" htmlFor="bw-email">
                      {t.email}
                    </label>
                    <input
                      id="bw-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder={lang === "id" ? "nama@email.com" : "name@email.com"}
                      value={email}
                      maxLength={120}
                      aria-invalid={Boolean(errors.email || errors.reach)}
                      aria-describedby={errors.email ? "bw-email-error" : errors.reach ? "bw-reach-error" : "bw-reach-hint"}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setErrors((current) => ({ ...current, email: "", reach: "" }));
                      }}
                      onBlur={() => setErrors((current) => ({ ...current, email: email.trim() && !looksLikeEmail(email.trim()) ? t.errEmail : "" }))}
                    />
                    {error("email")}
                  </div>
                </div>
                {error("reach") ?? (
                  <p className="bw-hint bw-hint-wide" id="bw-reach-hint">
                    {t.reachHint}
                  </p>
                )}
                {renderGroup(getGroup("contact")!, { heading: false })}

                <section className="bw-group" aria-labelledby="bw-group-plan">
                  <header className="bw-group-head">
                    <h4 id="bw-group-plan">{getGroup("plan")!.title[lang]}</h4>
                  </header>
                  <fieldset className="bw-field">
                    <legend className="bw-label">{t.when}</legend>
                    <div className="bw-chips" role="radiogroup">
                      {TIMELINES.map((option) => (
                        <label key={option.id} className="bw-chip">
                          <input type="radio" name="timeline" value={option.id} checked={timeline === option.id} onChange={() => setTimeline(option.id)} />
                          <span>{lang === "id" ? option.idn : option.en}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <div className="bw-half">
                    {getGroup("plan")!
                      .fields.filter((field) => field.id !== "budget")
                      .map((field) => (
                        <FieldView key={field.id} id={`bw-plan-${field.id}`} field={field} value={answers.plan?.[field.id]} onChange={(value) => setAnswer("plan", field.id, value)} lang={lang} usd={usd} t={t} />
                      ))}
                  </div>
                  <FieldView id="bw-plan-budget" field={getGroup("plan")!.fields.find((field) => field.id === "budget")!} value={answers.plan?.budget} onChange={(value) => setAnswer("plan", "budget", value)} lang={lang} usd={usd} t={t} />
                </section>

                <details className="bw-more" open={Boolean(answers.invoice && Object.keys(answers.invoice).length) || undefined}>
                  <summary>
                    <Icon name="plus" />
                    {t.invoiceToggle} <i>{t.optional}</i>
                  </summary>
                  <p className="bw-hint">{getGroup("invoice")!.lead![lang]}</p>
                  {renderGroup(getGroup("invoice")!, { heading: false })}
                </details>

                <section className="bw-review" aria-labelledby="bw-review-title">
                  <header className="bw-group-head">
                    <h4 id="bw-review-title">{t.review}</h4>
                    <p>{t.reviewHint}</p>
                  </header>
                  <ul className="bw-review-list">
                    <li>
                      <div>
                        <b>{p.summary.services}</b>
                        <span>
                          {serviceNames.length ? serviceNames.join(", ") : t.unsure}
                          {estimate ? ` · ${quoteTotals(estimate, lang)}` : ""}
                        </span>
                      </div>
                      <button type="button" onClick={() => go(0)}>
                        {t.edit}
                      </button>
                    </li>
                    <li>
                      <div>
                        <b>{t.details}</b>
                        <span>{details.trim() || t.nothing}</span>
                      </div>
                      <button type="button" onClick={() => go(1)}>
                        {t.edit}
                      </button>
                    </li>
                    {sections
                      .filter((section) => STEP_OF[section.id] < LAST)
                      .map((section) => (
                        <li key={section.id}>
                          <div>
                            <b>{section.title}</b>
                            <span>{section.rows.map((row) => row.value.replace(/\n/g, ", ")).join(" · ")}</span>
                          </div>
                          <button type="button" onClick={() => go(STEP_OF[section.id])}>
                            {t.edit}
                          </button>
                        </li>
                      ))}
                    {files.length ? (
                      <li>
                        <div>
                          <b>{t.files}</b>
                          <span>{files.map((file) => file.name).join(", ")}</span>
                        </div>
                        <button type="button" onClick={() => go(3)}>
                          {t.edit}
                        </button>
                      </li>
                    ) : null}
                  </ul>
                  <details className="bw-fulltext">
                    <summary>{t.fullText}</summary>
                    <pre>{draftText}</pre>
                  </details>
                </section>

                <div className="bw-hp" aria-hidden="true">
                  <label htmlFor="bw-website">{t.honeypot}</label>
                  <input id="bw-website" name="website" tabIndex={-1} autoComplete="off" value={trap} onChange={(event) => setTrap(event.target.value)} />
                </div>
                <div className="bw-consent">
                  <label>
                    <input
                      id="bw-consent"
                      type="checkbox"
                      checked={consent}
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby={errors.consent ? "bw-consent-error" : undefined}
                      onChange={(event) => {
                        setConsent(event.target.checked);
                        if (event.target.checked) setErrors((current) => ({ ...current, consent: "" }));
                      }}
                    />
                    <span>
                      <LegalText text={t.consent} newTab />
                    </span>
                  </label>
                  {error("consent")}
                </div>
              </>
            ) : null}
          </div>

          <div className="bw-nav">
            {step > 0 ? (
              <button type="button" className="btn bw-back" onClick={() => go(step - 1)} disabled={delivery === "sending"}>
                {t.back}
              </button>
            ) : (
              <span />
            )}
            <div className="bw-nav-end">
              {step === 2 || step === 3 ? (
                <button type="button" className="bw-skip" onClick={() => go(step + 1)}>
                  {t.skip}
                </button>
              ) : null}
              <button type="submit" className="btn btn-primary bw-next-btn" disabled={delivery === "sending"} aria-busy={delivery === "sending"}>
                {step < LAST ? t.next : delivery === "sending" ? progress : t.send}
                {delivery === "sending" ? <span className="bw-spinner" aria-hidden="true" /> : <Icon name="arrow" className="ic-move" />}
              </button>
            </div>
          </div>
          {step === LAST ? (
            <p className="bw-legal">
              <LegalText text={t.legal} newTab />
            </p>
          ) : null}
          <p className={`bw-status${delivery === "failed" ? " is-error" : ""}`} role="status" aria-live="polite">
            {problem}
          </p>
          {delivery === "failed" && draftText ? (
            <div className="bw-alt">
              <span>{t.alt}</span>
              <div className="bw-actions">
                {channels.map((channel) =>
                  channel.kind === "whatsapp" ? (
                    <a key="whatsapp" className="btn" href={whatsappLink(lang, draftText)} target="_blank" rel="noopener">
                      <Icon name="whatsapp" />
                      {t.altWhatsApp}
                    </a>
                  ) : channel.kind === "email" ? (
                    <a key="email" className="btn" href={`${channel.href}?subject=${subject}&body=${encodeURIComponent(draftText)}`}>
                      <Icon name="mail" />
                      {t.altEmail}
                    </a>
                  ) : null,
                )}
                <button type="button" className="btn" onClick={() => void copy(draftText)}>
                  <Icon name="copy" />
                  {t.copy}
                </button>
              </div>
              <p className="bw-status" role="status">
                {copied}
              </p>
            </div>
          ) : null}
        </form>
      </div>
      {side}
    </div>
  );
}
