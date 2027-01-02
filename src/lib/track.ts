/**
 * Browser side of the site statistics. Safe to import from any Client Component.
 * Everything is best effort: a failed beacon is ignored and never shown to the visitor.
 */
import { settings } from "./keep.ts";

export type TrackEvent =
  | "chat_open"
  | "chat_message"
  | "search"
  | "search_empty"
  | "brief_start"
  | "brief_step"
  | "brief_built"
  | "brief_sent"
  | "contact_view"
  | "cta"
  | "demo_click"
  | "outbound"
  | "lang_switch"
  | "currency_switch"
  | "package_click"
  | "service_click";

let pageId = "";

/** A random id for the current page view; `leave` and events refer to it. */
export function currentPageId(): string {
  return pageId;
}

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID().replace(/-/g, "").slice(0, 24);
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
}

export function startPage(): string {
  pageId = newId();
  return pageId;
}

/** Sends a small JSON body that survives the page closing. */
export function beacon(body: Record<string, unknown>): void {
  if (typeof window === "undefined" || !settings().statistics) return;
  const data = JSON.stringify(body);
  try {
    if (navigator.sendBeacon && navigator.sendBeacon("/api/track", new Blob([data], { type: "application/json" }))) return;
  } catch {
    /* fall through */
  }
  void fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: data, keepalive: true }).catch(() => undefined);
}

/** Counts something that happened on the page: a demo opened, a brief sent, the assistant used. */
export function track(name: TrackEvent, label?: string, meta?: Record<string, unknown>): void {
  if (typeof window === "undefined" || !pageId) return;
  beacon({ type: "event", id: pageId, path: window.location.pathname, name, label, meta });
}
