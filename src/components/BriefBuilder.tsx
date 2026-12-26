"use client";

import { useEffect, useRef, useState } from "react";
import { whatsappLink } from "@/content/site";
import type { ContactChannel } from "@/content/site";
import { useAccount } from "@/lib/auth/me-client";
import { briefAllowed, briefRequests, readBrief, SEND_TIMEOUT_MS } from "@/lib/brief";
import { newId, track } from "@/lib/track";
import { Icon } from "./Icon";
import { useLang } from "./LangProvider";
import { LegalText } from "./legal/LegalText";
import "./legal/legal.css";

type ServiceOption = { slug: string; name: string };

const TEXT = {
  en: {
    unsure: "Not sure yet",
    timelines: ["As soon as possible", "Within a month", "No fixed date"],
    errName: "Please tell us your name.",
    errReach: "Please add an email address or WhatsApp number so we can reply.",
    errDetails: "A sentence or two about what you need is enough.",
    briefFor: "Project brief for",
    name: "Name",
    business: "Business",
    reachAt: "Reach me at",
    services: "Services",
    pack: "Package",
    timeline: "Timeline",
    need: "What I need:",
    copied: "Brief copied to your clipboard.",
    copyBlocked: "Copying was blocked by the browser. Select the text above and copy it manually.",
    subject: "Project brief from",
    newClient: "a new client",
    title: "Build your brief",
    intro: "About a minute. You review the text before anything is sent.",
    yourName: "Your name",
    optional: "optional",
    reach: "Email or WhatsApp number",
    what: "What do you need?",
    pickAny: "pick any",
    when: "When do you need it?",
    tell: "Tell us about it",
    placeholder: "What does your business do, what should this project fix, and is there a site or tool you like?",
    create: "Create my brief",
    ready: "Your brief is ready",
    check: "Check it over, then send it the way that suits you.",
    byEmail: "Send by email",
    onWhatsApp: "Send on WhatsApp",
    copyAnd: "Copy and",
    copy: "Copy brief",
    send: "Send brief",
    sending: "Sending...",
    sent: "Sent. Your brief is in our inbox and we will reply within one working day.",
    sendFailed: "We could not send it from here. Please use the email button instead, your brief is already filled in.",
    tooMany: "Too many briefs from this connection. Please wait a few minutes or send it by email.",
    orAlso: "Prefer your own app?",
    honeypot: "Leave this field empty",
    consent: "Use my details to answer this brief, as described in the [Privacy policy](/privacy), including by providers outside Indonesia.",
    errConsent: "Please tick this box so we may use your details to reply.",
    legal: "Sending a brief is free and obliges you to nothing. The [Terms of service](/terms) apply.",
  },
  id: {
    unsure: "Belum yakin",
    timelines: ["Secepatnya", "Dalam sebulan", "Belum ada tanggal"],
    errName: "Mohon isi nama Anda.",
    errReach: "Mohon isi email atau nomor WhatsApp supaya kami bisa membalas.",
    errDetails: "Satu atau dua kalimat tentang kebutuhan Anda sudah cukup.",
    briefFor: "Brief proyek untuk",
    name: "Nama",
    business: "Bisnis",
    reachAt: "Hubungi saya di",
    services: "Layanan",
    pack: "Paket",
    timeline: "Waktu",
    need: "Yang saya butuhkan:",
    copied: "Brief sudah disalin ke clipboard.",
    copyBlocked: "Browser memblokir penyalinan. Pilih teks di atas lalu salin manual.",
    subject: "Brief proyek dari",
    newClient: "klien baru",
    title: "Susun brief Anda",
    intro: "Sekitar satu menit. Anda cek dulu teksnya sebelum dikirim.",
    yourName: "Nama Anda",
    optional: "opsional",
    reach: "Email atau nomor WhatsApp",
    what: "Apa yang Anda butuhkan?",
    pickAny: "boleh pilih beberapa",
    when: "Kapan dibutuhkan?",
    tell: "Ceritakan kebutuhannya",
    placeholder: "Bisnis Anda bergerak di bidang apa, masalah apa yang ingin diselesaikan proyek ini, dan ada situs atau tool yang Anda suka?",
    create: "Buat brief saya",
    ready: "Brief Anda sudah siap",
    check: "Cek dulu, lalu kirim lewat cara yang paling nyaman.",
    byEmail: "Kirim lewat email",
    onWhatsApp: "Kirim lewat WhatsApp",
    copyAnd: "Salin lalu",
    copy: "Salin brief",
    send: "Kirim brief",
    sending: "Mengirim...",
    sent: "Terkirim. Brief Anda sudah masuk ke inbox kami dan akan kami balas dalam satu hari kerja.",
    sendFailed: "Brief belum bisa dikirim dari sini. Silakan pakai tombol email, isinya sudah otomatis terisi.",
    tooMany: "Terlalu banyak brief dari koneksi ini. Tunggu beberapa menit atau kirim lewat email.",
    orAlso: "Lebih suka lewat aplikasi sendiri?",
    honeypot: "Kosongkan kolom ini",
    consent: "Pakai data saya untuk membalas brief ini sesuai [Kebijakan privasi](/privacy), termasuk oleh penyedia di luar Indonesia.",
    errConsent: "Centang kotak ini supaya kami boleh memakai data Anda untuk membalas.",
    legal: "Mengirim brief gratis dan tidak mengikat apa pun. [Syarat layanan](/terms) berlaku.",
  },
};

/**
 * A short form that turns into a tidy written brief. The visitor reviews the text, then
 * sends it straight to the studio inbox (Web3Forms or FormSubmit, from the browser) or through their own email or WhatsApp.
 */
export function BriefBuilder({ companyName, services, channels }: { companyName: string; services: ServiceOption[]; channels: ContactChannel[] }) {
  const lang = useLang();
  const t = TEXT[lang];
  const PACKAGES = [
    { value: "starter", label: "Starter" },
    { value: "growth", label: "Growth" },
    { value: "pro", label: "Pro" },
    { value: "unsure", label: t.unsure },
  ];
  const TIMELINES = t.timelines;
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [reach, setReach] = useState("");
  const { me } = useAccount();

  // Someone who is signed in does not have to type what their account already knows.
  useEffect(() => {
    if (!me) return;
    setName((value) => value || me.name);
    setReach((value) => value || me.email);
    setBusiness((value) => value || me.company);
  }, [me]);
  const [picked, setPicked] = useState<string[]>([]);
  const [pack, setPack] = useState("unsure");
  const [timeline, setTimeline] = useState(TIMELINES[1]!);
  const [details, setDetails] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [brief, setBrief] = useState("");
  const [status, setStatus] = useState("");
  const [trap, setTrap] = useState("");
  const [consent, setConsent] = useState(false);
  const [delivery, setDelivery] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const outRef = useRef<HTMLHeadingElement>(null);
  const briefIdRef = useRef("");

  // Package cards link here with ?service=…&package=… so the right options arrive ticked.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const service = params.get("service");
    const chosen = params.get("package");
    if (service && services.some((option) => option.slug === service)) setPicked([service]);
    if (chosen && ["starter", "growth", "pro", "unsure"].includes(chosen)) setPack(chosen);
  }, [services]);

  const toggle = (slug: string) => setPicked((current) => (current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]));

  const build = (event: React.FormEvent) => {
    event.preventDefault();
    const found: Record<string, string> = {};
    if (!name.trim()) found.name = t.errName;
    if (!reach.trim()) found.reach = t.errReach;
    if (details.trim().length < 10) found.details = t.errDetails;
    if (!consent) found.consent = t.errConsent;
    setErrors(found);
    setStatus("");
    setDelivery("idle");
    if (Object.keys(found).length) {
      setBrief("");
      const first = ["name", "reach", "details", "consent"].find((key) => found[key]);
      document.getElementById(`brief-${first}`)?.focus();
      return;
    }
    const chosenServices = services.filter((option) => picked.includes(option.slug)).map((option) => option.name);
    const lines = [
      `${t.briefFor} ${companyName}`,
      "",
      `${t.name}: ${name.trim()}`,
      business.trim() ? `${t.business}: ${business.trim()}` : "",
      `${t.reachAt}: ${reach.trim()}`,
      `${t.services}: ${chosenServices.length ? chosenServices.join(", ") : t.unsure}`,
      `${t.pack}: ${PACKAGES.find((option) => option.value === pack)?.label}`,
      `${t.timeline}: ${timeline}`,
      "",
      t.need,
      details.trim(),
    ].filter((line, index) => line !== "" || index === 1 || index === 8);
    setBrief(lines.join("\n"));
    briefIdRef.current = newId();
    track("brief_built", pack);
    requestAnimationFrame(() => outRef.current?.focus());
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(brief);
      setStatus(t.copied);
      return true;
    } catch {
      setStatus(t.copyBlocked);
      return false;
    }
  };

  const send = async () => {
    if (delivery === "sending" || delivery === "sent") return;
    setDelivery("sending");
    setStatus("");
    const chosen = services.filter((option) => picked.includes(option.slug)).map((option) => option.name);
    const clean = readBrief({ name, business, reach, services: chosen, pack: PACKAGES.find((option) => option.value === pack)?.label, timeline, details, lang, website: trap });
    // A filled hidden field means a bot: act as if it worked and send nothing.
    if (!clean) {
      setDelivery("sent");
      setStatus(t.sent);
      return;
    }
    if (!briefAllowed("this-tab")) {
      setDelivery("failed");
      setStatus(t.tooMany);
      return;
    }
    const targets = briefRequests(clean, companyName, channels.find((channel) => channel.kind === "email")?.value);
    // Every inbox gets its own copy; the brief counts as sent once any of them has it.
    const send = async (target: (typeof targets)[number]) => {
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
    const id = briefIdRef.current || (briefIdRef.current = newId());
    const store = async (delivered: boolean | null) => {
      const response = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, brief: clean, consent, delivered, path: window.location.pathname }),
        signal: AbortSignal.timeout(15_000),
        keepalive: true,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    };
    const emails = targets.length ? Promise.any(targets.map(send)) : Promise.reject(new Error("no endpoint"));
    emails.then(() => store(true), () => store(false)).catch(() => undefined);
    try {
      await Promise.any([emails, store(null)]);
      setDelivery("sent");
      setStatus(t.sent);
      track("brief_sent", pack, { services: chosen.length });
    } catch {
      setDelivery("failed");
      setStatus(t.sendFailed);
    }
  };

  const subject = encodeURIComponent(`${t.subject} ${name.trim() || t.newClient}`);
  const body = encodeURIComponent(brief);

  return (
    <div className="brief">
      <h3 className="brief-title">{t.title}</h3>
      <p>{t.intro}</p>
      <form className="fields" onSubmit={build} noValidate>
        <div className="half">
          <div className="field">
            <label htmlFor="brief-name">{t.yourName}</label>
            <input id="brief-name" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "brief-name-error" : undefined} />
            {errors.name ? (
              <p className="error" id="brief-name-error">
                {errors.name}
              </p>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="brief-business">
              {t.business} <i>{t.optional}</i>
            </label>
            <input id="brief-business" name="organization" autoComplete="organization" value={business} onChange={(event) => setBusiness(event.target.value)} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="brief-reach">{t.reach}</label>
          <input id="brief-reach" name="reach" inputMode="email" autoComplete="email" value={reach} onChange={(event) => setReach(event.target.value)} aria-invalid={Boolean(errors.reach)} aria-describedby={errors.reach ? "brief-reach-error" : undefined} />
          {errors.reach ? (
            <p className="error" id="brief-reach-error">
              {errors.reach}
            </p>
          ) : null}
        </div>
        <fieldset className="field">
          <legend>
            {t.what} <i>{t.pickAny}</i>
          </legend>
          <div className="choices">
            {services.map((option) => (
              <label key={option.slug} className="choice">
                <input type="checkbox" name="services" value={option.slug} checked={picked.includes(option.slug)} onChange={() => toggle(option.slug)} />
                <span>{option.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend>{t.pack}</legend>
          <div className="choices">
            {PACKAGES.map((option) => (
              <label key={option.value} className="choice">
                <input type="radio" name="package" value={option.value} checked={pack === option.value} onChange={() => setPack(option.value)} />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend>{t.when}</legend>
          <div className="choices">
            {TIMELINES.map((option) => (
              <label key={option} className="choice">
                <input type="radio" name="timeline" value={option} checked={timeline === option} onChange={() => setTimeline(option)} />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="field">
          <label htmlFor="brief-details">{t.tell}</label>
          <textarea
            id="brief-details"
            name="details"
            placeholder={t.placeholder}
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            aria-invalid={Boolean(errors.details)}
            aria-describedby={errors.details ? "brief-details-error" : undefined}
          />
          {errors.details ? (
            <p className="error" id="brief-details-error">
              {errors.details}
            </p>
          ) : null}
        </div>
        <div className="field hp" aria-hidden="true">
          <label htmlFor="brief-website">{t.honeypot}</label>
          <input id="brief-website" name="website" tabIndex={-1} autoComplete="off" value={trap} onChange={(event) => setTrap(event.target.value)} />
        </div>
        <div className="consent">
          <label className="consent-row">
            <input id="brief-consent" type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? "brief-consent-error" : undefined} />
            <span>
              <LegalText text={t.consent} newTab />
            </span>
          </label>
          {errors.consent ? (
            <p className="error" id="brief-consent-error">
              {errors.consent}
            </p>
          ) : null}
        </div>
        <div className="brief-actions" style={{ marginTop: 0 }}>
          <button type="submit" className="btn btn-primary">
            {t.create}
            <Icon name="arrow" className="ic-move" />
          </button>
        </div>
        <p className="brief-privacy">
          <LegalText text={t.legal} newTab />
        </p>
      </form>

      {brief ? (
        <div className="brief-out">
          <h4 ref={outRef} tabIndex={-1}>
            {t.ready}
          </h4>
          <p>{t.check}</p>
          <pre>{brief}</pre>
          <div className="brief-actions">
            <button type="button" className="btn btn-primary" onClick={() => void send()} disabled={delivery === "sending" || delivery === "sent"} aria-busy={delivery === "sending"}>
              <Icon name={delivery === "sent" ? "check" : "arrow"} />
              {delivery === "sending" ? t.sending : delivery === "sent" ? t.sent.split(".")[0] : t.send}
            </button>
          </div>
          <p className={delivery === "failed" ? "status is-error" : "status"} role="status">
            {status}
          </p>
          <p className="brief-alt">{t.orAlso}</p>
          <div className="brief-actions">
            {channels.map((channel) => {
              if (channel.kind === "email") {
                return (
                  <a key="email" className="btn" href={`${channel.href}?subject=${subject}&body=${body}`}>
                    <Icon name="mail" />
                    {t.byEmail}
                  </a>
                );
              }
              if (channel.kind === "whatsapp") {
                return (
                  <a key="whatsapp" className="btn" href={whatsappLink(lang, brief)} target="_blank" rel="noopener">
                    <Icon name="whatsapp" />
                    {t.onWhatsApp}
                  </a>
                );
              }
              return (
                <a
                  key="fallback"
                  className="btn"
                  href={channel.href}
                  target="_blank"
                  rel="noopener"
                  onClick={() => {
                    void copy();
                  }}
                >
                  {t.copyAnd} {channel.label.toLowerCase()}
                  <Icon name="arrow-up" />
                </a>
              );
            })}
            <button type="button" className="btn" onClick={() => void copy()}>
              <Icon name="copy" />
              {t.copy}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
