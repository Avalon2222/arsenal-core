import type { Lang } from "./amount.ts";

/**
 * A phone number the way wa.me needs it: digits only, with the country code. Indonesian numbers may be
 * typed as 0812..., 812... or +62 812...; anything that starts with a plus is taken as it is.
 */
export function waNumber(text: string, lang: Lang): { number: string; problem?: "country" | "length" } {
  const plus = /^\s*(\+|00)/.test(text);
  let digits = text.replace(/\D/g, "");
  if (!digits) return { number: "" };
  if (plus) digits = digits.replace(/^00/, "");
  else if (digits.startsWith("08")) digits = `62${digits.slice(1)}`;
  else if (lang === "id" && /^8\d/.test(digits) && digits.length >= 9 && digits.length <= 12) digits = `62${digits}`;
  // "+62 0812..." is a common slip.
  digits = digits.replace(/^620+/, "62");
  if (digits.startsWith("0")) return { number: digits, problem: "country" };
  if (digits.length < 8 || digits.length > 15) return { number: digits, problem: "length" };
  return { number: digits };
}

/** "6281234567890" → "+62 812-3456-7890". Other countries keep their digits in one piece. */
export const waDisplay = (number: string) => `+${number.replace(/^62(\d{3})(\d{3,4})(\d{3,})$/, "62 $1-$2-$3")}`;

/** Percent-encodes a text; half an emoji, as a cut-off paste can leave behind, becomes a question mark. */
const encodeText = (text: string) => encodeURIComponent(text.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "?"));

export const waLink = (number: string, message = "") => `https://wa.me/${number}${message.trim() ? `?text=${encodeText(message.trim())}` : ""}`;
