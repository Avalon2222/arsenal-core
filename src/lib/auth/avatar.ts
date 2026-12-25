import { teamImages } from "@/lib/teamImages";
import { founderIdFor } from "./profile";
import type { User } from "./store";

/**
 * Where a user's picture lives: the photo they uploaded, else the founder portrait
 * from the team section for the two founders, else nothing (the initials are drawn).
 * The version in the address lets the browser cache a photo until it changes.
 */
export function avatarUrl(user: Pick<User, "id" | "name" | "role" | "avatarAt">): string | null {
  if (user.avatarAt) return `/api/avatar/${user.id}?v=${Date.parse(user.avatarAt)}`;
  const founder = founderIdFor(user);
  return founder ? (teamImages[founder]?.src ?? null) : null;
}

/** What the header and the dashboard need to show who is signed in. */
export function publicProfile(user: User): { id: number; name: string; role: User["role"]; avatar: string | null } {
  return { id: user.id, name: user.name, role: user.role, avatar: avatarUrl(user) };
}
