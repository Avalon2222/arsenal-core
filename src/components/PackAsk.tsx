"use client";

import { formatMoney, getBundle, pricingFor } from "@/content/pricing";
import type { BundleId } from "@/content/pricing";
import { whatsappLink } from "@/content/site";
import { useCurrency } from "./Currency";
import { Icon } from "./Icon";
import { useLang } from "./LangProvider";

/** A WhatsApp link that opens with the package and its price already written, in the currency on screen. */
export function PackAsk({ bundle, label }: { bundle: BundleId; label: string }) {
  const lang = useLang();
  const currency = useCurrency();
  const p = pricingFor(lang);
  const price = getBundle(bundle)!.price[currency].launch;
  return (
    <a className="pack-sub pack-wa" href={whatsappLink(lang, p.askPack(p.bundles[bundle].name, formatMoney(price, currency, lang)))} target="_blank" rel="noopener">
      <Icon name="whatsapp" />
      {label}
    </a>
  );
}
