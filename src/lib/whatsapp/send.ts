/** Sends through the WhatsApp provider. The request has the shape of Meta's Cloud API, so another provider only needs another address. */

const DEFAULT_URL = "https://api.kapso.ai/meta/whatsapp/v24.0";

export function whatsappConfig() {
  return {
    url: (process.env.WHATSAPP_API_URL || DEFAULT_URL).replace(/\/+$/, ""),
    key: process.env.WHATSAPP_API_KEY || "",
    numberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
    secret: process.env.WHATSAPP_WEBHOOK_SECRET || "",
  };
}

/** True once the number is connected: a key to send with, the number to send from and a secret to trust incoming calls. */
export function whatsappReady(): boolean {
  const { key, numberId, secret } = whatsappConfig();
  return Boolean(key && numberId && secret);
}

export type SendResult = { wamid: string; error?: undefined } | { wamid?: undefined; error: string };

/** Sends one text message. Never throws: a failure comes back as a short reason for the dashboard. */
export async function sendText(to: { phone: string; waId: string }, body: string): Promise<SendResult> {
  const { url, key, numberId } = whatsappConfig();
  if (!key || !numberId) return { error: "not connected" };
  const target = to.phone ? { to: to.phone } : { recipient: to.waId };
  try {
    const response = await fetch(`${url}/${numberId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": key },
      body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", ...target, type: "text", text: { body, preview_url: false } }),
      signal: AbortSignal.timeout(12_000),
    });
    const data = (await response.json().catch(() => ({}))) as { messages?: { id?: string }[]; error?: { code?: number; message?: string } | string };
    const wamid = data.messages?.[0]?.id;
    if (response.ok && wamid) return { wamid };
    const detail = typeof data.error === "string" ? data.error : [data.error?.code, data.error?.message].filter(Boolean).join(" ");
    return { error: (detail || `HTTP ${response.status}`).slice(0, 200) };
  } catch (error) {
    return { error: error instanceof Error ? error.name : "failed" };
  }
}
