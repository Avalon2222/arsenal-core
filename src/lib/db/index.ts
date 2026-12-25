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

/** A Postgres inside the process, kept in .pglite/ between restarts of `next dev`. */
export async function openLocal(dataDir = process.env.PGLITE_DIR ?? ".pglite"): Promise<Query> {
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = dataDir ? new PGlite(dataDir) : new PGlite();
  await pg.waitReady;
  return async (text, params = []) => (await pg.query(text, params)).rows as Row[];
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

export const SCHEMA_VERSION = 1;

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
];

let schemaReady: Promise<void> | null = null;

/** Creates the tables once per process. A version row makes later starts one query. */
export function ensureSchema(fn: Query): Promise<void> {
  schemaReady ??= (async () => {
    const rows = await fn(`select to_regclass('public.meta') as t`);
    if (rows[0]?.t) {
      const version = await fn(`select value from meta where key = 'schema'`);
      if (version[0]?.value === String(SCHEMA_VERSION)) return;
    }
    for (const statement of SCHEMA) await fn(statement);
    await fn(`insert into meta (key, value) values ('schema', $1) on conflict (key) do update set value = excluded.value`, [String(SCHEMA_VERSION)]);
  })();
  return schemaReady;
}

/** Forgets the open connection and schema state, for the tests. */
export function resetDatabase() {
  query = null;
  opening = null;
  schemaReady = null;
}
