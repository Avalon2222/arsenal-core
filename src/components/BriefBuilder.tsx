"use client";

import { useEffect, useRef, useState } from "react";
import type { ContactChannel } from "@/content/site";
import { Icon } from "./Icon";

type ServiceOption = { slug: string; name: string };

const PACKAGES = [
  { value: "starter", label: "Starter" },
  { value: "growth", label: "Growth" },
  { value: "pro", label: "Pro" },
  { value: "unsure", label: "Not sure yet" },
];
const TIMELINES = ["As soon as possible", "Within a month", "No fixed date"];

/**
 * A short form that turns into a tidy written brief. Nothing is sent to a server:
 * the visitor reviews the text and sends it through one of the configured channels.
 */
export function BriefBuilder({ companyName, services, channels }: { companyName: string; services: ServiceOption[]; channels: ContactChannel[] }) {
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [reach, setReach] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [pack, setPack] = useState("unsure");
  const [timeline, setTimeline] = useState(TIMELINES[1]!);
  const [details, setDetails] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [brief, setBrief] = useState("");
  const [status, setStatus] = useState("");
  const outRef = useRef<HTMLHeadingElement>(null);

  // Package cards link here with ?service=…&package=… so the right options arrive ticked.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const service = params.get("service");
    const chosen = params.get("package");
    if (service && services.some((option) => option.slug === service)) setPicked([service]);
    if (chosen && PACKAGES.some((option) => option.value === chosen)) setPack(chosen);
  }, [services]);

  const toggle = (slug: string) => setPicked((current) => (current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]));

  const build = (event: React.FormEvent) => {
    event.preventDefault();
    const found: Record<string, string> = {};
    if (!name.trim()) found.name = "Please tell us your name.";
    if (!reach.trim()) found.reach = "Please add an email address or WhatsApp number so we can reply.";
    if (details.trim().length < 10) found.details = "A sentence or two about what you need is enough.";
    setErrors(found);
    setStatus("");
    if (Object.keys(found).length) {
      setBrief("");
      const first = ["name", "reach", "details"].find((key) => found[key]);
      document.getElementById(`brief-${first}`)?.focus();
      return;
    }
    const chosenServices = services.filter((option) => picked.includes(option.slug)).map((option) => option.name);
    const lines = [
      `Project brief for ${companyName}`,
      "",
      `Name: ${name.trim()}`,
      business.trim() ? `Business: ${business.trim()}` : "",
      `Reach me at: ${reach.trim()}`,
      `Services: ${chosenServices.length ? chosenServices.join(", ") : "Not sure yet"}`,
      `Package: ${PACKAGES.find((option) => option.value === pack)?.label}`,
      `Timeline: ${timeline}`,
      "",
      "What I need:",
      details.trim(),
    ].filter((line, index) => line !== "" || index === 1 || index === 8);
    setBrief(lines.join("\n"));
    requestAnimationFrame(() => outRef.current?.focus());
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(brief);
      setStatus("Brief copied to your clipboard.");
      return true;
    } catch {
      setStatus("Copying was blocked by the browser. Select the text above and copy it manually.");
      return false;
    }
  };

  const subject = encodeURIComponent(`Project brief from ${name.trim() || "a new client"}`);
  const body = encodeURIComponent(brief);

  return (
    <div className="brief">
      <h2>Build your brief</h2>
      <p>About a minute. You review the text before anything is sent.</p>
      <form className="fields" onSubmit={build} noValidate>
        <div className="half">
          <div className="field">
            <label htmlFor="brief-name">Your name</label>
            <input id="brief-name" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "brief-name-error" : undefined} />
            {errors.name ? (
              <p className="error" id="brief-name-error">
                {errors.name}
              </p>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="brief-business">
              Business <i>optional</i>
            </label>
            <input id="brief-business" name="organization" autoComplete="organization" value={business} onChange={(event) => setBusiness(event.target.value)} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="brief-reach">Email or WhatsApp number</label>
          <input id="brief-reach" name="reach" inputMode="email" autoComplete="email" value={reach} onChange={(event) => setReach(event.target.value)} aria-invalid={Boolean(errors.reach)} aria-describedby={errors.reach ? "brief-reach-error" : undefined} />
          {errors.reach ? (
            <p className="error" id="brief-reach-error">
              {errors.reach}
            </p>
          ) : null}
        </div>
        <fieldset className="field">
          <legend>
            What do you need? <i>pick any</i>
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
          <legend>Package</legend>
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
          <legend>When do you need it?</legend>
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
          <label htmlFor="brief-details">Tell us about it</label>
          <textarea
            id="brief-details"
            name="details"
            placeholder="What does your business do, what should this project fix, and is there a site or tool you like?"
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
        <div className="brief-actions" style={{ marginTop: 0 }}>
          <button type="submit" className="btn btn-primary">
            Create my brief
            <Icon name="arrow" className="ic-move" />
          </button>
        </div>
      </form>

      {brief ? (
        <div className="brief-out">
          <h3 ref={outRef} tabIndex={-1}>
            Your brief is ready
          </h3>
          <p>Check it over, then send it the way that suits you.</p>
          <pre>{brief}</pre>
          <div className="brief-actions">
            {channels.map((channel) => {
              if (channel.kind === "email") {
                return (
                  <a key="email" className="btn btn-primary" href={`${channel.href}?subject=${subject}&body=${body}`}>
                    <Icon name="mail" />
                    Send by email
                  </a>
                );
              }
              if (channel.kind === "whatsapp") {
                return (
                  <a key="whatsapp" className="btn btn-primary" href={`${channel.href}?text=${body}`} target="_blank" rel="noopener">
                    <Icon name="phone" />
                    Send on WhatsApp
                  </a>
                );
              }
              return (
                <a
                  key="fallback"
                  className="btn btn-primary"
                  href={channel.href}
                  target="_blank"
                  rel="noopener"
                  onClick={() => {
                    void copy();
                  }}
                >
                  Copy and {channel.label.toLowerCase()}
                  <Icon name="arrow-up" />
                </a>
              );
            })}
            <button type="button" className="btn" onClick={() => void copy()}>
              <Icon name="copy" />
              Copy brief
            </button>
          </div>
          <p className="status" role="status">
            {status}
          </p>
        </div>
      ) : null}
    </div>
  );
}
