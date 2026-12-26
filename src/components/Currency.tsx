"use client";

import { useSyncExternalStore } from "react";
import { CURRENCIES, currencyOf, fillAmounts, formatMoney, pricingFor } from "@/content/pricing";
import type { Amount, Currency } from "@/content/pricing";
import { onCurrencyChange, pickCurrency, pickedCurrency } from "@/lib/currency";
import { track } from "@/lib/track";
import { useLang } from "./LangProvider";
import "./currency.css";

/** The currency on screen: the visitor's pick, otherwise the one that goes with the page language. */
export function useCurrency(): Currency {
  const lang = useLang();
  return useSyncExternalStore(onCurrencyChange, pickedCurrency, () => null) ?? currencyOf(lang);
}

/** One figure, in the currency on screen. */
export function Price({ of }: { of: Amount }) {
  const lang = useLang();
  const currency = useCurrency();
  return <>{formatMoney(of[currency], currency, lang)}</>;
}

/** A sentence that may hold a price (see fillAmounts). */
export function PriceText({ children }: { children: string }) {
  const lang = useLang();
  const currency = useCurrency();
  return <>{fillAmounts(children, currency, lang)}</>;
}

/** USD | IDR. Switches every price on the site at once; only one currency is ever shown. */
export function CurrencySwitch({ note = true, className = "" }: { note?: boolean; className?: string }) {
  const lang = useLang();
  const currency = useCurrency();
  const t = pricingFor(lang).currency;
  return (
    <div className={`currency ${className}`.trim()}>
      <div className="currency-switch" role="group" aria-label={t.label}>
        {CURRENCIES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === currency}
            aria-label={`${option}, ${t.names[option]}`}
            onClick={() => {
              if (option === currency) return;
              pickCurrency(option);
              track("currency_switch", option);
            }}
          >
            {option}
          </button>
        ))}
      </div>
      {note ? <p className="currency-note">{t.note}</p> : null}
    </div>
  );
}
