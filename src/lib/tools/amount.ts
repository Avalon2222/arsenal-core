/**
 * Numbers as people type them. Indonesian writes 1.500.000,5 and English 1,500,000.5; both may be
 * pasted into either version of the site, so reading is forgiving and writing follows the page.
 */
export type Lang = "en" | "id";

export const MONEY = ["IDR", "USD", "EUR", "GBP", "SGD", "MYR", "AUD"] as const;
export type Money = (typeof MONEY)[number];

const marks: Record<Money, string> = { IDR: "Rp", USD: "US$", EUR: "€", GBP: "£", SGD: "S$", MYR: "RM", AUD: "A$" };

export const moneyMark = (money: Money) => marks[money];

/** Rupiah has no cents in daily use. */
export const moneyDecimals = (money: Money) => (money === "IDR" ? 0 : 2);

const locale = (lang: Lang) => (lang === "id" ? "id-ID" : "en-US");
const groupChar = (lang: Lang) => (lang === "id" ? "." : ",");
const decimalChar = (lang: Lang) => (lang === "id" ? "," : ".");

const clean = (text: string) => text.replace(/[^\d.,]/g, "").replace(/^[.,]+(?=\d)/, (start) => (start.length === 1 && /^\D*[.,]/.test(text) ? `0${start}` : ""));

/** "Rp 1.500.000", "1,500.50" or "0.5" as a number. Empty or unreadable text is 0. */
export function parseAmount(text: string, lang: Lang, decimals = 3): number {
  const value = clean(text);
  if (!value) return 0;
  const digits = value.replace(/\D/g, "");
  if (!digits) return 0;
  const dots = value.split(".").length - 1;
  const commas = value.split(",").length - 1;
  let at = -1;
  if (dots && commas) at = Math.max(value.lastIndexOf("."), value.lastIndexOf(","));
  else if (dots + commas === 1) {
    const index = value.search(/[.,]/);
    // One mark with three digits behind it groups thousands, unless it is the decimal mark of the page.
    const thousands = /^[1-9]\d{0,2}[.,]\d{3}$/.test(value) && (value[index] === groupChar(lang) || decimals === 0);
    if (!thousands) at = index;
  }
  const number = at < 0 ? Number(digits) : Number(`${value.slice(0, at).replace(/\D/g, "") || "0"}.${value.slice(at + 1).replace(/\D/g, "") || "0"}`);
  if (!Number.isFinite(number)) return 0;
  const scale = 10 ** decimals;
  return Math.round(number * scale) / scale;
}

/** A number the way the page writes it, without a currency. */
export function formatAmount(value: number, lang: Lang, decimals = 3): string {
  return new Intl.NumberFormat(locale(lang), { maximumFractionDigits: decimals }).format(value);
}

/** "Rp 20.000", "US$12.50". Cents are shown for currencies that have them. */
export function formatCash(value: number, money: Money, lang: Lang): string {
  const decimals = moneyDecimals(money);
  const number = new Intl.NumberFormat(locale(lang), { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(Math.abs(value));
  return `${value < 0 && /[1-9]/.test(number) ? "-" : ""}${marks[money]}${money === "IDR" || money === "MYR" ? "\u00a0" : ""}${number}`;
}

/** At most this many digits before the decimal mark, so sums stay exact. */
const MAX_DIGITS = 12;

const groupDigits = (digits: string, lang: Lang) => {
  const value = digits.replace(/^0+(?=\d)/, "").slice(0, MAX_DIGITS);
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, groupChar(lang));
};

/** What a field shows after a keystroke: thousands are grouped while typing, decimals are left alone. */
export function typeAmount(before: string, after: string, lang: Lang, decimals = 3): string {
  const group = groupChar(lang);
  const point = decimalChar(lang);
  const next = after.replace(/[^\d.,]/g, "");
  if (!next) return "";
  // More than one character at once is a paste or a suggestion from the keyboard.
  if (after.length - before.length > 1) {
    const value = parseAmount(after, lang, decimals);
    return value ? formatAmount(Math.min(value, 10 ** MAX_DIGITS - 1), lang, decimals) : groupDigits(next.replace(/\D/g, "") || "0", lang);
  }
  if (!decimals) return groupDigits(next.replace(/\D/g, ""), lang);
  const grouped = (text: string) => new RegExp(`^[1-9]\\d{0,2}(\\${group}\\d{3})*$`).test(text);
  const count = (text: string) => text.replace(/\d/g, "").length;
  const added = next.length === before.length + 1 && count(next) === count(before) + 1;
  if (added) {
    // Either key of the keyboard may be the decimal one. A second one is ignored.
    if (before.includes(point) || !/\d/.test(next)) return before;
    const last = next.at(-1);
    if (last === point || last === group) return next.slice(0, -1) + (before.includes(group) ? point : last);
    return next.includes(point) ? next : before;
  }
  if (next.includes(point)) {
    const [whole, ...rest] = next.split(point) as [string, ...string[]];
    return `${groupDigits(whole.replace(/\D/g, "") || "0", lang)}${point}${rest.join("").replace(/\D/g, "").slice(0, decimals)}`;
  }
  if (grouped(next)) return next;
  if (grouped(before) || !next.includes(group)) return groupDigits(next.replace(/\D/g, ""), lang);
  return next;
}
