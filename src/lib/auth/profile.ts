import { founders } from "../../content/team.ts";

/** What a person may fill in about themselves, besides name, email and password. */
export type Profile = { phone: string; company: string; city: string; bio: string };

export const PROFILE_LIMITS: Record<keyof Profile, number> = { phone: 32, company: 80, city: 60, bio: 400 };

/** Trims every profile field to its limit. Nothing here is required. */
export function cleanProfile(input: Partial<Record<keyof Profile, unknown>>): Profile {
  const take = (key: keyof Profile) => (typeof input[key] === "string" ? (input[key] as string).replace(/\s+/g, " ").trim().slice(0, PROFILE_LIMITS[key]) : "");
  return { phone: take("phone"), company: take("company"), city: take("city"), bio: take("bio") };
}

/** Two letters for people without a photo: "Adam Mucoffa" becomes "AM". */
export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0]!.toUpperCase());
  return letters.join("") || "?";
}

/** The founder whose card on the site shows this admin, by name. Members never match. */
export function founderIdFor(user: { name: string; role: string }): string | undefined {
  if (user.role !== "admin") return undefined;
  const wanted = user.name.trim().toLowerCase().replace(/\s+/g, " ");
  return founders.find((founder) => founder.name.toLowerCase() === wanted)?.id;
}

export type AvatarImage = { type: "image/webp" | "image/jpeg" | "image/png"; data: string };

/** The biggest photo we keep, in bytes after decoding. The browser shrinks photos to 320 px before sending. */
export const AVATAR_MAX_BYTES = 160_000;

const SIGNATURES: Record<AvatarImage["type"], (bytes: Uint8Array) => boolean> = {
  "image/webp": (b) => b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50,
  "image/jpeg": (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) => b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
};

/**
 * Reads the data URL a form sends for a photo. Returns null for anything that is not a
 * small WebP, JPEG or PNG, so a form can never store an arbitrary file.
 */
export function parseAvatar(value: unknown): AvatarImage | null {
  if (typeof value !== "string") return null;
  const match = /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/]+=*)$/.exec(value);
  if (!match) return null;
  const type = match[1] as AvatarImage["type"];
  const data = match[2]!;
  if (data.length > Math.ceil(AVATAR_MAX_BYTES / 3) * 4) return null;
  const bytes = Buffer.from(data, "base64");
  if (bytes.length === 0 || bytes.length > AVATAR_MAX_BYTES) return null;
  if (!SIGNATURES[type](bytes)) return null;
  return { type, data: bytes.toString("base64") };
}
