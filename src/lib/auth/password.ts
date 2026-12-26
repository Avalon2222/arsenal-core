import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback) as (password: string, salt: Buffer, keylen: number, options: { N: number; r: number; p: number; maxmem: number }) => Promise<Buffer>;

const N = 16384;
const R = 8;
const P = 1;
const KEY_LENGTH = 64;

/** Passwords are stored as scrypt hashes with a random salt, never as text. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(password.normalize("NFKC"), salt, KEY_LENGTH, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 });
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, n, r, p, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !n || !r || !p || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64url");
  const key = await scrypt(password.normalize("NFKC"), Buffer.from(salt, "base64url"), expected.length, { N: Number(n), r: Number(r), p: Number(p), maxmem: 64 * 1024 * 1024 });
  return key.length === expected.length && timingSafeEqual(key, expected);
}

export const MIN_PASSWORD = 8;
/** Admins open every client's data, so theirs is longer. */
export const MIN_ADMIN_PASSWORD = 12;
export const MAX_PASSWORD = 200;

/** A password is fine when it is long enough and not just one character repeated. */
export function passwordProblem(password: string, admin = false): "short" | "short_admin" | "long" | "weak" | null {
  if (password.length < MIN_PASSWORD) return admin ? "short_admin" : "short";
  if (admin && password.length < MIN_ADMIN_PASSWORD) return "short_admin";
  if (password.length > MAX_PASSWORD) return "long";
  if (new Set(password).size < 4) return "weak";
  return null;
}

const WORDS = ["agate", "amber", "basalt", "cobalt", "ember", "flint", "garnet", "granite", "ivory", "jasper", "marble", "obsidian", "onyx", "opal", "quartz", "slate", "topaz", "umber"];

/** A password a person can read out: three stones and a number, like "quartz-ember-onyx-4821". */
export function temporaryPassword(): string {
  const pick = () => WORDS[randomBytes(1)[0]! % WORDS.length];
  const number = 1000 + (randomBytes(2).readUInt16BE(0) % 9000);
  return `${pick()}-${pick()}-${pick()}-${number}`;
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function validEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) && value.length <= 254;
}
