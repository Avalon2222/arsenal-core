/**
 * The answers a brief carries beyond the basics: read from untrusted input, counted for the
 * progress meter, and turned into readable rows for the email, the dashboard and the copy
 * a visitor can take along. The questions themselves live in content/intake.ts.
 */
import { FILE_LIMITS, GROUPS, SERVICE_GROUPS, optionLabel, relevantGroups } from "../content/intake.ts";
import type { Field, Group, GroupId } from "../content/intake.ts";
import type { Lang } from "./i18n.ts";

export type Answer = string | string[];
export type Answers = Partial<Record<GroupId, Record<string, Answer>>>;

/** `services` holds slugs, so the answers can be read again in either language. */
export type Intake = { v: 1; services: string[]; answers: Answers; files: number };

export const EMPTY_INTAKE: Intake = { v: 1, services: [], answers: {}, files: 0 };

const DEFAULT_MAX = { text: 200, long: 1000 };
const OTHER_MAX = 60;
const OTHERS = 3;
const COLORS = 3;

const clean = (value: unknown, max: number, lines = false): string => {
  if (typeof value !== "string") return "";
  // Control characters never belong in an answer; line breaks stay only where they mean something.
  const text = value.replace(/\r\n?/g, "\n").replace(lines ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, " ");
  return text.slice(0, max).trim();
};

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}

/** One answer, cleaned to what its question allows. Undefined when nothing usable is left. */
export function readAnswer(field: Field, value: unknown): Answer | undefined {
  switch (field.kind) {
    case "text":
      return clean(value, field.max ?? DEFAULT_MAX.text) || undefined;
    case "long":
      return clean(value, field.max ?? DEFAULT_MAX.long, true) || undefined;
    case "date":
      return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) ? value : undefined;
    case "one":
      return typeof value === "string" && field.options.some((option) => option.id === value) ? value : undefined;
    case "many": {
      if (!Array.isArray(value)) return undefined;
      const known = field.options.map((option) => option.id).filter((id) => value.includes(id));
      const own = field.other
        ? value
            .filter((item) => typeof item === "string" && !field.options.some((option) => option.id === item))
            .map((item) => clean(item, OTHER_MAX))
            .filter(Boolean)
            .slice(0, OTHERS)
        : [];
      const all = [...known, ...own];
      return all.length ? all : undefined;
    }
    case "colors": {
      if (!Array.isArray(value)) return undefined;
      const colors = [...new Set(value.filter(isHexColor).map((color) => color.toLowerCase()))].slice(0, COLORS);
      return colors.length ? colors : undefined;
    }
  }
}

/** The cleaned answers, or null when the payload is not an intake at all (briefs from the older form). */
export function readIntake(value: unknown): Intake | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const services = SERVICE_GROUPS.filter((slug) => Array.isArray(raw.services) && raw.services.includes(slug));
  const given = raw.answers && typeof raw.answers === "object" && !Array.isArray(raw.answers) ? (raw.answers as Record<string, unknown>) : {};
  const answers: Answers = {};
  for (const group of relevantGroups(services)) {
    const from = given[group.id];
    if (!from || typeof from !== "object" || Array.isArray(from)) continue;
    const kept: Record<string, Answer> = {};
    for (const field of group.fields) {
      const answer = readAnswer(field, (from as Record<string, unknown>)[field.id]);
      if (answer !== undefined) kept[field.id] = answer;
    }
    if (Object.keys(kept).length) answers[group.id] = kept;
  }
  const files = Number.isInteger(raw.files) ? Math.max(0, Math.min(FILE_LIMITS.count, raw.files as number)) : 0;
  return { v: 1, services: [...services], answers, files };
}

export function hasAnswers(intake: Intake | null | undefined): boolean {
  return Boolean(intake && (Object.keys(intake.answers).length || intake.files));
}

/** "2027-02-14" → "14 February 2027", without the reader's time zone moving the day. */
export function formatDay(value: string, lang: Lang): string {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}

/** An answer as a person would read it. */
export function answerText(field: Field, answer: Answer | undefined, lang: Lang, usd = false): string {
  if (answer === undefined) return "";
  if (field.kind === "one") {
    const option = field.options.find((item) => item.id === answer);
    return option ? optionLabel(option, lang, usd) : "";
  }
  if (field.kind === "many") {
    return (Array.isArray(answer) ? answer : [])
      .map((item) => {
        const option = field.options.find((known) => known.id === item);
        return option ? optionLabel(option, lang, usd) : item;
      })
      .join(", ");
  }
  if (field.kind === "colors") return (Array.isArray(answer) ? answer : []).join(", ");
  if (field.kind === "date") return typeof answer === "string" ? formatDay(answer, lang) : "";
  return typeof answer === "string" ? answer : "";
}

export type IntakeRow = { id: string; label: string; value: string; kind: Field["kind"]; raw: Answer };
export type IntakeSection = { id: GroupId; title: string; rows: IntakeRow[] };

/** The answered questions, group by group, in the order the form asks them. */
export function intakeSections(intake: Intake | null | undefined, lang: Lang, usd = false): IntakeSection[] {
  if (!intake) return [];
  const sections: IntakeSection[] = [];
  // Every group is looked at, not only the relevant ones: what was stored is shown, even if the form changed since.
  for (const group of GROUPS) {
    const answers = intake.answers[group.id];
    if (!answers) continue;
    const rows = group.fields
      .map((field) => ({ id: field.id, label: field.label[lang], value: answerText(field, answers[field.id], lang, usd), kind: field.kind, raw: answers[field.id]! }))
      .filter((row) => row.value);
    if (rows.length) sections.push({ id: group.id, title: group.title[lang], rows });
  }
  return sections;
}

/** The same rows as plain lines, for the email and for the text a visitor can copy. */
export function intakeLines(intake: Intake | null | undefined, lang: Lang, usd = false): string[] {
  return intakeSections(intake, lang, usd).flatMap((section) => ["", `[ ${section.title} ]`, ...section.rows.map((row) => (row.value.includes("\n") ? `${row.label}:\n${row.value}` : `${row.label}: ${row.value}`))]);
}

function answered(answer: Answer | undefined): boolean {
  return Array.isArray(answer) ? answer.length > 0 : Boolean(answer && answer.trim());
}

/** How many of the questions that apply have an answer. The basics count too, so an empty form starts above zero only once something is typed. */
export function completeness(input: { services: readonly string[]; answers: Answers; basics: boolean[]; files: number }): { done: number; total: number; percent: number } {
  const groups: Group[] = relevantGroups(input.services).filter((group) => group.id !== "invoice");
  let total = input.basics.length + 1;
  let done = input.basics.filter(Boolean).length + (input.files > 0 ? 1 : 0);
  for (const group of groups) {
    for (const field of group.fields) {
      total += 1;
      if (answered(input.answers[group.id]?.[field.id])) done += 1;
    }
  }
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
}

/* ---------- attached files ---------- */

export type FileKind = { type: string; ext: string; image: boolean };

const starts = (bytes: Uint8Array, signature: number[], at = 0) => signature.every((byte, index) => bytes[at + index] === byte);
const ascii = (bytes: Uint8Array, from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));

/**
 * What a file really is, judged by its first bytes and its ending together. Null for anything
 * the brief does not take: programs, archives, scripts, videos and files that claim to be
 * something they are not.
 */
export function fileKind(name: string, bytes: Uint8Array): FileKind | null {
  const ext = (name.toLowerCase().match(/\.([a-z0-9]{1,5})$/)?.[1] ?? "").replace("jpeg", "jpg");
  if (starts(bytes, [0x89, 0x50, 0x4e, 0x47]) && ext === "png") return { type: "image/png", ext, image: true };
  if (starts(bytes, [0xff, 0xd8, 0xff]) && ext === "jpg") return { type: "image/jpeg", ext, image: true };
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP" && ext === "webp") return { type: "image/webp", ext, image: true };
  if (ascii(bytes, 4, 8) === "ftyp" && /^(heic|heix|hevc|mif1|msf1|heif)/.test(ascii(bytes, 8, 12)) && (ext === "heic" || ext === "heif")) return { type: "image/heic", ext, image: false };
  if (ascii(bytes, 0, 5) === "%PDF-" && ext === "pdf") return { type: "application/pdf", ext, image: false };
  if (starts(bytes, [0x50, 0x4b, 0x03, 0x04])) {
    if (ext === "xlsx") return { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ext, image: false };
    if (ext === "docx") return { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ext, image: false };
    return null;
  }
  if (starts(bytes, [0xd0, 0xcf, 0x11, 0xe0])) {
    if (ext === "xls") return { type: "application/vnd.ms-excel", ext, image: false };
    if (ext === "doc") return { type: "application/msword", ext, image: false };
    return null;
  }
  if (ext === "svg" || ext === "csv" || ext === "txt") {
    // Text formats have no signature; they must at least be text.
    const head = bytes.subarray(0, 4096);
    if (head.includes(0)) return null;
    if (ext === "svg") return /<svg[\s>]/i.test(new TextDecoder().decode(head)) ? { type: "image/svg+xml", ext, image: false } : null;
    return { type: ext === "csv" ? "text/csv" : "text/plain", ext, image: false };
  }
  return null;
}

/** A file name that is safe to store and to hand back in a download header. */
export function safeFileName(name: string): string {
  const base = name
    .normalize("NFKC")
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[.\s]+/, "")
    .trim();
  return (base || "file").slice(-120);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
