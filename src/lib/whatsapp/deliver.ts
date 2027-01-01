import { sendInstagram, INSTAGRAM_MAX_BYTES } from "../instagram/api.ts";
import { splitBytes } from "./format.ts";
import { sendText } from "./send.ts";
import { saveSent } from "./store.ts";
import type { WaChat } from "./store.ts";

/** Sends an answer over the channel the chat is on and stores it. Instagram takes short messages only, so a long answer goes in parts. */
export async function deliver(chat: WaChat, body: string, author: "bot" | "founder", userId?: number): Promise<{ error?: string }> {
  const parts = chat.channel === "instagram" ? splitBytes(body, INSTAGRAM_MAX_BYTES) : [body];
  for (const part of parts) {
    const result = chat.channel === "instagram" ? await sendInstagram(chat.waId, part) : await sendText(chat, part);
    await saveSent(chat.id, { author, body: part, wamid: result.wamid, error: result.error, userId });
    if (result.error) return { error: result.error };
  }
  return {};
}
