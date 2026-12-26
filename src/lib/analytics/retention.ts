import { pruneLimits } from "../auth/limits.ts";
import { pruneSessions } from "../auth/store.ts";
import { sql } from "../db/index.ts";

/**
 * How long the database keeps things. The privacy policy (content/legal/privacy.ts) promises
 * these periods to visitors, so change both together.
 */
export const RETENTION = {
  /** Page views and events. */
  statisticsDays: 400,
  /** Questions to the assistant and its answers. */
  chatDays: 90,
  /** Messages on the WhatsApp number, and the contact once its last message is gone. */
  whatsappDays: 90,
  /** Briefs that did not become a project, counted from their last change. */
  briefMonths: 24,
} as const;

/** Removes everything that is past its period. Briefs marked "won" are project records and stay. */
export async function pruneOld(): Promise<void> {
  await sql(`delete from pageviews where at < now() - make_interval(days => $1)`, [RETENTION.statisticsDays]);
  await sql(`delete from events where at < now() - make_interval(days => $1)`, [RETENTION.statisticsDays]);
  await sql(`delete from chat_messages where at < now() - make_interval(days => $1)`, [RETENTION.chatDays]);
  await sql(`delete from wa_messages where at < now() - make_interval(days => $1)`, [RETENTION.whatsappDays]);
  await sql(`delete from wa_contacts where last_at < now() - make_interval(days => $1)`, [RETENTION.whatsappDays]);
  await sql(`delete from briefs where status <> 'won' and updated_at < now() - make_interval(months => $1)`, [RETENTION.briefMonths]);
  await pruneLimits();
  await pruneSessions();
}

const HOUR_MS = 60 * 60 * 1000;
let lastTry = 0;

/**
 * Cleans up at most once every six hours, whoever triggers it: a visit or an admin opening the
 * dashboard. The row in `meta` makes sure that only one server instance does the work.
 */
export async function pruneSometimes(now = Date.now()): Promise<boolean> {
  if (now - lastTry < HOUR_MS) return false;
  lastTry = now;
  const claimed = await sql(
    `insert into meta (key, value) values ('pruned_at', $1)
     on conflict (key) do update set value = excluded.value where meta.value::bigint < $2::bigint
     returning key`,
    [String(now), String(now - 6 * HOUR_MS)],
  );
  if (!claimed.length) return false;
  await pruneOld();
  return true;
}
