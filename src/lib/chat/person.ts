import type { Lang } from "../i18n.ts";

/** What the assistant may know about the signed-in visitor. Nothing here comes from the visitor's message. */
export type Person = {
  name: string;
  role: "admin" | "member";
  company?: string;
  city?: string;
  /** The briefs this person sent, newest first. */
  briefs: { business: string; status: string; at: string; services: string[] }[];
  /** For admins: briefs on the dashboard that nobody has answered yet. */
  newBriefs?: number;
};

export function firstNameOf(name: string): string {
  return name.trim().split(/\s+/)[0] || "";
}

const STATUS_WORDS: Record<string, { en: string; id: string }> = {
  new: { en: "new, not answered yet", id: "baru, belum dibalas" },
  contacted: { en: "the studio has replied", id: "sudah dibalas studio" },
  quoted: { en: "a quote was sent", id: "penawaran sudah dikirim" },
  won: { en: "accepted, in progress", id: "disetujui, sedang dikerjakan" },
  lost: { en: "closed", id: "ditutup" },
};

export function statusWord(status: string, lang: Lang): string {
  return STATUS_WORDS[status]?.[lang] ?? status;
}

/** The extra block for the system prompt when someone is signed in. */
export function personContext(person: Person): string {
  const name = person.name.trim().slice(0, 80);
  const where = [person.company, person.city].filter(Boolean).join(", ");
  if (person.role === "admin") {
    const waiting = person.newBriefs ? `There are ${person.newBriefs} new briefs waiting on [the briefs page](/admin/briefs).` : "No new briefs are waiting right now.";
    return `SIGNED-IN VISITOR: ${name} is signed in and is a founder and admin of the studio, not a prospective client. Greet them by first name ("${firstNameOf(name)}") once at the start, then talk as a colleague: no selling, no invitation to send a brief. They can open [the dashboard](/admin). ${waiting} Everything else you know stays the same.`;
  }
  const briefs = person.briefs.slice(0, 5);
  const list = briefs.length
    ? `Their briefs with the studio, newest first: ${briefs
        .map((brief, index) => `${index + 1}) "${brief.business || "untitled"}" sent ${brief.at.slice(0, 10)}${brief.services.length ? `, about ${brief.services.join(", ")}` : ""}, status: ${statusWord(brief.status, "en")} (${statusWord(brief.status, "id")})`)
        .join("; ")}. When they ask about a brief, answer from this list, say a founder replies by email, and point to [their account page](/account) for details.`
    : `They have not sent a brief yet; when it fits, invite them to [the brief form](/#contact), which already knows their name.`;
  return `SIGNED-IN VISITOR: ${name} is signed in with a client account${where ? ` (${where})` : ""}. Greet them by first name ("${firstNameOf(name)}") once at the start, then use the name sparingly. ${list} Never invent other history about them.`;
}
