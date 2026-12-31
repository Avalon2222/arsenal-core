/**
 * Files sent with a brief: a logo, a few photos, a price list or a sample of data.
 * They live in the studio's own database beside the brief, are never emailed, and are
 * deleted together with the brief. Only the founders and the account that sent the brief
 * can open them (see app/api/brief/file).
 */
import { FILE_LIMITS } from "../content/intake.ts";
import type { FileSlot } from "../content/intake.ts";
import { sql } from "./db/index.ts";
import { fileKind, safeFileName } from "./intake.ts";

/** A brief takes files for this long after it was sent; the form uploads them right away. */
export const UPLOAD_WINDOW_MINUTES = 60;
/**
 * Everything stored for all briefs together. Past this, new files are refused and the form points to a
 * folder link instead. Files are kept as base64, which takes a third more room than the files themselves,
 * so this stays well under what the database plan holds.
 */
export const STORAGE_BUDGET_BYTES = 150 * 1024 * 1024;

export type SaveResult = { ok: true; id: number; name: string; size: number } | { ok: false; reason: "no_brief" | "type" | "size" | "count" | "full" };

/** Stores one file for the brief with this client id. Every limit is checked here, whatever the browser claimed. */
export async function saveBriefFile(clientId: string, input: { slot: FileSlot; name: string; bytes: Uint8Array }): Promise<SaveResult> {
  if (!input.bytes.byteLength || input.bytes.byteLength > FILE_LIMITS.bytes) return { ok: false, reason: "size" };
  const name = safeFileName(input.name);
  const kind = fileKind(name, input.bytes);
  if (!kind) return { ok: false, reason: "type" };
  const briefs = await sql(`select id from briefs where client_id = $1 and at > now() - make_interval(mins => $2)`, [clientId, UPLOAD_WINDOW_MINUTES]);
  if (!briefs[0]) return { ok: false, reason: "no_brief" };
  const briefId = Number(briefs[0].id);
  const held = await sql(`select slot, count(*)::int as n from brief_files where brief_id = $1 group by slot`, [briefId]);
  const inSlot = Number(held.find((row) => row.slot === input.slot)?.n ?? 0);
  const inAll = held.reduce((total, row) => total + Number(row.n), 0);
  if (inAll >= FILE_LIMITS.count || inSlot >= FILE_LIMITS.perSlot[input.slot]) return { ok: false, reason: "count" };
  const used = await sql(`select coalesce(sum(size), 0)::bigint as bytes from brief_files`);
  if (Number(used[0]!.bytes) + input.bytes.byteLength > STORAGE_BUDGET_BYTES) return { ok: false, reason: "full" };
  const rows = await sql(`insert into brief_files (brief_id, slot, name, type, size, data) values ($1, $2, $3, $4, $5, $6) returning id`, [
    briefId,
    input.slot,
    name,
    kind.type,
    input.bytes.byteLength,
    Buffer.from(input.bytes).toString("base64"),
  ]);
  return { ok: true, id: Number(rows[0]!.id), name, size: input.bytes.byteLength };
}

export type StoredFile = { id: number; briefId: number; ownerId: number | null; name: string; type: string; size: number; bytes: Uint8Array };

/** One file with its contents, and the account its brief belongs to. */
export async function getBriefFile(id: number): Promise<StoredFile | null> {
  const rows = await sql(`select f.id, f.brief_id, f.name, f.type, f.size, f.data, b.user_id from brief_files f join briefs b on b.id = f.brief_id where f.id = $1`, [id]);
  const row = rows[0];
  if (!row) return null;
  return {
    id: Number(row.id),
    briefId: Number(row.brief_id),
    ownerId: row.user_id == null ? null : Number(row.user_id),
    name: String(row.name),
    type: String(row.type),
    size: Number(row.size),
    bytes: new Uint8Array(Buffer.from(String(row.data), "base64")),
  };
}

/** Picture formats a browser may show in place. Everything else is only ever downloaded. */
export const INLINE_TYPES = ["image/png", "image/jpeg", "image/webp"];
