import type { Lang, Money } from "./amount.ts";

/** Amounts written out in words, as a receipt needs them. */

const satuan = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];

function indonesian(value: number): string {
  if (value < 12) return satuan[value]!;
  if (value < 20) return `${satuan[value - 10]} belas`;
  if (value < 100) return `${satuan[Math.floor(value / 10)]} puluh ${indonesian(value % 10)}`;
  if (value < 200) return `seratus ${indonesian(value - 100)}`;
  if (value < 1000) return `${satuan[Math.floor(value / 100)]} ratus ${indonesian(value % 100)}`;
  if (value < 2000) return `seribu ${indonesian(value - 1000)}`;
  for (const [size, name] of [[1e12, "triliun"], [1e9, "miliar"], [1e6, "juta"], [1e3, "ribu"]] as const) {
    if (value >= size) return `${indonesian(Math.floor(value / size))} ${name} ${indonesian(value % size)}`;
  }
  return "";
}

const small = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function english(value: number): string {
  if (value < 20) return small[value]!;
  if (value < 100) return `${tens[Math.floor(value / 10)]}${value % 10 ? `-${small[value % 10]}` : ""}`;
  if (value < 1000) return `${small[Math.floor(value / 100)]} hundred ${english(value % 100)}`;
  for (const [size, name] of [[1e12, "trillion"], [1e9, "billion"], [1e6, "million"], [1e3, "thousand"]] as const) {
    if (value >= size) return `${english(Math.floor(value / size))} ${name} ${english(value % size)}`;
  }
  return "";
}

export function numberWords(value: number, lang: Lang): string {
  const whole = Math.floor(Math.abs(value));
  if (!whole) return lang === "id" ? "nol" : "zero";
  return (lang === "id" ? indonesian(whole) : english(whole)).replace(/\s+/g, " ").trim();
}

const names: Record<Lang, Record<Money, [string, string]>> = {
  id: { IDR: ["rupiah", "sen"], USD: ["dolar AS", "sen"], EUR: ["euro", "sen"], GBP: ["pound sterling", "penny"], SGD: ["dolar Singapura", "sen"], MYR: ["ringgit Malaysia", "sen"], AUD: ["dolar Australia", "sen"] },
  en: { IDR: ["rupiah", "cents"], USD: ["US dollars", "cents"], EUR: ["euros", "cents"], GBP: ["pounds sterling", "pence"], SGD: ["Singapore dollars", "cents"], MYR: ["Malaysian ringgit", "sen"], AUD: ["Australian dollars", "cents"] },
};

/** 1250000 → "Satu juta dua ratus lima puluh ribu rupiah". */
export function amountWords(value: number, money: Money, lang: Lang): string {
  const total = Math.round(Math.abs(value) * (money === "IDR" ? 1 : 100));
  const whole = money === "IDR" ? total : Math.floor(total / 100);
  const cents = money === "IDR" ? 0 : total % 100;
  const [unit, part] = names[lang][money];
  const text = `${numberWords(whole, lang)} ${unit}${cents ? ` ${lang === "id" ? "" : "and "}${numberWords(cents, lang)} ${part}` : ""}`;
  return text[0]!.toUpperCase() + text.slice(1);
}
