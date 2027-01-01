/**
 * One small door to the database. Production talks to Neon Postgres over HTTP
 * (DATABASE_URL, set by the Vercel integration); local development and the tests run
 * the same SQL on PGlite, a Postgres that lives inside the Node process. Nothing else
 * in the code base knows which of the two is answering.
 */

export type Row = Record<string, unknown>;
export type Query = (text: string, params?: unknown[]) => Promise<Row[]>;

let query: Query | null = null;
let opening: Promise<Query> | null = null;

/** True when there is somewhere to store data: a DATABASE_URL, or a local PGlite in development and tests. */
export function hasDatabase(): boolean {
  return Boolean(query || databaseUrl() || process.env.NODE_ENV !== "production");
}

function databaseUrl(): string {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
}

/** Points every query at a given function, for the tests. */
export function useDatabase(fn: Query | null) {
  query = fn;
  opening = null;
}

async function open(): Promise<Query> {
  const url = databaseUrl();
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    return async (text, params = []) => (await sql.query(text, params)) as Row[];
  }
  if (process.env.NODE_ENV === "production") throw new Error("DATABASE_URL is not set");
  return openLocal();
}

/**
 * A Postgres inside the process, kept in .pglite/ between restarts of `next dev`.
 * The development server compiles pages and API routes into separate bundles, each
 * with its own copy of this module, so the one open database is shared through
 * `globalThis`: a second copy on the same folder would not see the first one's writes.
 */
export async function openLocal(dataDir = process.env.PGLITE_DIR ?? ".pglite"): Promise<Query> {
  const shared = globalThis as { __adfaLocalDb?: Map<string, Promise<Query>> };
  shared.__adfaLocalDb ??= new Map();
  const key = dataDir || `:memory:${Math.random()}`;
  let pending = shared.__adfaLocalDb.get(key);
  if (!pending) {
    pending = (async () => {
      const { PGlite } = await import("@electric-sql/pglite");
      const pg = dataDir ? new PGlite(dataDir) : new PGlite();
      await pg.waitReady;
      return async (text: string, params: unknown[] = []) => (await pg.query(text, params)).rows as Row[];
    })();
    shared.__adfaLocalDb.set(key, pending);
  }
  return pending;
}

/** Runs one statement and returns its rows. Opens the connection and creates the tables on first use. */
export async function sql(text: string, params: unknown[] = []): Promise<Row[]> {
  if (!query) {
    opening ??= open().then(async (fn) => {
      query = fn;
      await ensureSchema(fn);
      return fn;
    });
    await opening;
  }
  return query!(text, params);
}

export const SCHEMA_VERSION = 11;

/** Every table, written so that running it twice changes nothing. */
export const SCHEMA: string[] = [
  `create table if not exists meta (key text primary key, value text not null)`,
  `create table if not exists users (
    id bigserial primary key,
    email text not null unique,
    name text not null,
    password_hash text not null,
    role text not null default 'member',
    created_at timestamptz not null default now(),
    last_login_at timestamptz
  )`,
  `alter table users add column if not exists phone text not null default ''`,
  `alter table users add column if not exists company text not null default ''`,
  `alter table users add column if not exists city text not null default ''`,
  `alter table users add column if not exists bio text not null default ''`,
  `alter table users add column if not exists avatar_at timestamptz`,
  // Which version of the legal texts the person accepted, and when.
  `alter table users add column if not exists consent_version text`,
  `alter table users add column if not exists consent_at timestamptz`,
  `create table if not exists avatars (
    user_id bigint primary key references users(id) on delete cascade,
    type text not null,
    data text not null,
    updated_at timestamptz not null default now()
  )`,
  `create table if not exists sessions (
    token_hash text primary key,
    user_id bigint not null references users(id) on delete cascade,
    created_at timestamptz not null default now(),
    expires_at timestamptz not null,
    user_agent text
  )`,
  `create index if not exists sessions_user on sessions(user_id)`,
  `create table if not exists salts (day date primary key, salt text not null)`,
  `create table if not exists pageviews (
    id bigserial primary key,
    client_id text unique,
    at timestamptz not null default now(),
    visitor text not null,
    path text not null,
    lang text not null default 'en',
    referrer text,
    source text not null default 'Direct',
    medium text,
    campaign text,
    country text,
    city text,
    device text not null default 'desktop',
    browser text,
    os text,
    width integer,
    duration integer,
    scroll integer
  )`,
  `create index if not exists pageviews_at on pageviews(at)`,
  `create index if not exists pageviews_visitor on pageviews(visitor, at)`,
  `create table if not exists events (
    id bigserial primary key,
    at timestamptz not null default now(),
    visitor text not null,
    path text,
    name text not null,
    label text,
    meta jsonb
  )`,
  `create index if not exists events_at on events(at)`,
  `create index if not exists events_name on events(name, at)`,
  `create index if not exists events_visitor on events(visitor, at)`,
  `create table if not exists briefs (
    id bigserial primary key,
    client_id text unique,
    at timestamptz not null default now(),
    visitor text,
    name text not null,
    business text,
    reach text not null,
    services text[] not null default '{}',
    pack text,
    timeline text,
    details text not null,
    lang text not null default 'en',
    country text,
    source text,
    path text,
    delivered boolean,
    status text not null default 'new',
    notes text not null default '',
    updated_at timestamptz not null default now()
  )`,
  `create index if not exists briefs_at on briefs(at)`,
  `alter table briefs add column if not exists user_id bigint`,
  `alter table briefs add column if not exists consent_version text`,
  // Version 5: the package a visitor put together and its estimate at the published prices.
  `alter table briefs add column if not exists selection jsonb`,
  `alter table briefs add column if not exists estimate jsonb`,
  // Before version 4 an account showed every brief with the same email address. Only accounts and briefs from that time are linked that way.
  `update briefs b set user_id = u.id from users u where b.user_id is null and lower(b.reach) = u.email and b.at < '2026-12-27' and u.created_at < '2026-12-27'`,
  `create table if not exists chat_messages (
    id bigserial primary key,
    at timestamptz not null default now(),
    visitor text,
    conversation text,
    lang text,
    question text not null,
    reply text,
    mode text,
    ms integer
  )`,
  `create index if not exists chat_at on chat_messages(at)`,
  `alter table chat_messages add column if not exists user_id bigint`,
  // Version 6: chats on the studio's WhatsApp number. A person is known by phone number, by WhatsApp's own id, or by both.
  `create table if not exists wa_contacts (
    id bigserial primary key,
    phone text unique,
    wa_id text unique,
    name text not null default '',
    created_at timestamptz not null default now(),
    last_at timestamptz not null default now(),
    last_in_at timestamptz,
    bot boolean not null default true,
    resumed_at timestamptz,
    needs_human boolean not null default false,
    handled_at timestamptz,
    answered_id bigint not null default 0
  )`,
  `create index if not exists wa_contacts_last on wa_contacts(last_at)`,
  `create table if not exists wa_messages (
    id bigserial primary key,
    contact_id bigint not null references wa_contacts(id) on delete cascade,
    wamid text unique,
    at timestamptz not null default now(),
    author text not null,
    origin text not null,
    kind text not null default 'text',
    body text not null default '',
    status text,
    error text,
    user_id bigint
  )`,
  `create index if not exists wa_messages_contact on wa_messages(contact_id, at)`,
  `create index if not exists wa_messages_at on wa_messages(at)`,
  // Version 7: the code after the password, and limits shared by every server instance.
  `alter table users add column if not exists totp_secret text`,
  `alter table users add column if not exists totp_pending text`,
  `alter table users add column if not exists totp_step bigint not null default 0`,
  `create table if not exists login_tickets (
    token_hash text primary key,
    user_id bigint not null references users(id) on delete cascade,
    expires_at timestamptz not null
  )`,
  `create table if not exists rate_limits (key text primary key, hits integer not null, until timestamptz not null)`,
  // Version 8: the longer brief form. Its answers travel as one document, and files sit beside the brief they belong to.
  `alter table briefs add column if not exists intake jsonb`,
  `create table if not exists brief_files (
    id bigserial primary key,
    brief_id bigint not null references briefs(id) on delete cascade,
    at timestamptz not null default now(),
    slot text not null,
    name text not null,
    type text not null,
    size integer not null,
    data text not null
  )`,
  `create index if not exists brief_files_brief on brief_files(brief_id)`,
  // Version 9: Instagram messages live in the same two tables as WhatsApp. There wa_id holds the Instagram-scoped id.
  `alter table wa_contacts add column if not exists channel text not null default 'whatsapp'`,
  `alter table wa_contacts add column if not exists handle text not null default ''`,
  // Version 10: comments under posts are kept in the chat of whoever wrote them, with the address of the post.
  `alter table wa_messages add column if not exists link text not null default ''`,
  // Version 11: what the founders keep about a client beside the brief. "manual" clients were written down by a founder, not sent through the site.
  `alter table briefs add column if not exists origin text not null default 'web'`,
  `alter table briefs add column if not exists owner_id bigint references users(id) on delete set null`,
  `alter table briefs add column if not exists value bigint`,
  `alter table briefs add column if not exists currency text`,
  `alter table briefs add column if not exists paid bigint not null default 0`,
  `alter table briefs add column if not exists follow_at date`,
  `alter table briefs add column if not exists due_at date`,
  `alter table briefs add column if not exists stage text not null default 'blueprint'`,
  `alter table briefs add column if not exists answered_at timestamptz`,
  `alter table briefs add column if not exists won_at timestamptz`,
  `update briefs set won_at = updated_at where status = 'won' and won_at is null`,
  `create table if not exists brief_log (
    id bigserial primary key,
    brief_id bigint not null references briefs(id) on delete cascade,
    at timestamptz not null default now(),
    user_id bigint references users(id) on delete set null,
    kind text not null,
    detail text not null default ''
  )`,
  `create index if not exists brief_log_brief on brief_log(brief_id, at)`,
];

let schemaReady: Promise<void> | null = null;

/** Creates the tables once per process. A version row makes later starts one query. */
export function ensureSchema(fn: Query): Promise<void> {
  schemaReady ??= (async () => {
    const rows = await fn(`select to_regclass('public.meta') as t`);
    const version = rows[0]?.t ? await fn(`select value from meta where key = 'schema'`) : [];
    if (version[0]?.value !== String(SCHEMA_VERSION)) {
      for (const statement of SCHEMA) await fn(statement);
      await fn(`insert into meta (key, value) values ('schema', $1) on conflict (key) do update set value = excluded.value`, [String(SCHEMA_VERSION)]);
    }
    await bootstrapAdmins(fn);
  })();
  return schemaReady;
}

/**
 * The first admins, from the ADMIN_BOOTSTRAP environment variable: a JSON array of
 * `{ "email", "name", "hash" }` where `hash` is a password hash made with
 * `hashPassword` in src/lib/auth/password.ts. Runs once per cold start, so a fresh
 * database starts with its admins and no one has to touch it by hand. An address
 * that already has an account is left alone; registration never grants the role.
 */
export async function bootstrapAdmins(fn: Query, raw = process.env.ADMIN_BOOTSTRAP): Promise<number> {
  if (!raw) return 0;
  let entries: unknown;
  try {
    entries = JSON.parse(raw);
  } catch {
    return 0;
  }
  if (!Array.isArray(entries)) return 0;
  let added = 0;
  for (const entry of entries) {
    if (!entry || typeof entry !== "object") continue;
    const { email, name, hash } = entry as Record<string, unknown>;
    if (typeof email !== "string" || typeof hash !== "string" || !email.includes("@")) continue;
    const rows = await fn(
      `insert into users (email, name, password_hash, role) values ($1, $2, $3, 'admin') on conflict (email) do nothing returning id`,
      [email.trim().toLowerCase(), typeof name === "string" && name.trim() ? name.trim() : email, hash],
    );
    added += rows.length;
  }
  return added;
}

/** Forgets the open connection and schema state, for the tests. */
export function resetDatabase() {
  query = null;
  opening = null;
  schemaReady = null;
}
