/**
 * The currency a visitor picked with the USD | IDR switch, shared by every price on the page and
 * kept for the next visit. Until they pick, the page language decides (see currencyOf).
 */
import { isCurrency } from "../content/pricing.ts";
import type { Currency } from "../content/pricing.ts";
import { keep, readKept } from "./keep.ts";

const KEY = "adfa.currency";
const listeners = new Set<() => void>();
let picked: Currency | null | undefined;

export function pickedCurrency(): Currency | null {
  if (picked === undefined) {
    const stored = readKept(KEY);
    picked = isCurrency(stored) ? stored : null;
  }
  return picked;
}

/** @param remember false for a currency that came with a shared link: it holds for this visit only. */
export function pickCurrency(value: Currency, remember = true): void {
  picked = value;
  if (remember) keep(KEY, value);
  listeners.forEach((listener) => listener());
}

export function onCurrencyChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
