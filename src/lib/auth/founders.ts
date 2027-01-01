import { avatarUrl } from "./avatar";
import { listUsers } from "./store";

/** The admins, as the people who can take care of a client. */
export async function founders(): Promise<{ id: number; name: string; avatar: string | null }[]> {
  return (await listUsers()).filter((user) => user.role === "admin").map((user) => ({ id: user.id, name: user.name, avatar: avatarUrl(user) }));
}
