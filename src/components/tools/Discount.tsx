"use client";

import { useState } from "react";
import { formatAmount, formatCash, moneyDecimals, moneyMark } from "@/lib/tools/amount";
import type { Money } from "@/lib/tools/amount";
import { discounted, percentOff, PPN, priceBefore } from "@/lib/tools/calc";
import { useLang } from "../LangProvider";
import { AmountField, Choices, CopyButton, LiveBar, MoneyPicker, PercentField, Result, Toggle } from "./Fields";

type Mode = "final" | "percent" | "before";

const text = {
  en: {
    mode: "What do you want to know?",
    modes: { final: "Final price", percent: "Percent off", before: "Original price" },
    price: "Original price",
    paid: "Price after discount",
    off: "Discount",
    extra: "Extra discount",
    extraHint: "For deals such as 50% + 20%. Leave it at 0 if there is none.",
    tax: "Add tax",
    rate: "Tax rate",
    pay: "You pay",
    save: "You save",
    real: "Real discount",
    net: "Price after discount",
    taxLine: (rate: string) => `Tax ${rate}%`,
    percent: "Discount",
    up: "Price increase",
    before: "Original price",
    copy: "Copy result",
  },
  id: {
    mode: "Apa yang dicari?",
    modes: { final: "Harga akhir", percent: "Persen diskon", before: "Harga awal" },
    price: "Harga awal",
    paid: "Harga setelah diskon",
    off: "Diskon",
    extra: "Diskon tambahan",
    extraHint: "Untuk promo seperti 50% + 20%. Biarkan 0 kalau tidak ada.",
    tax: "Tambahkan PPN",
    rate: "Tarif pajak",
    pay: "Yang dibayar",
    save: "Hemat",
    real: "Diskon sebenarnya",
    net: "Harga setelah diskon",
    taxLine: (rate: string) => `PPN ${rate}%`,
    percent: "Besar diskon",
    up: "Kenaikan harga",
    before: "Harga awal",
    copy: "Salin hasil",
  },
};

export function Discount() {
  const lang = useLang();
  const t = text[lang];
  const [money, setMoney] = useState<Money>(lang === "id" ? "IDR" : "USD");
  const [mode, setMode] = useState<Mode>("final");
  const [price, setPrice] = useState(lang === "id" ? 200000 : 200);
  const [paid, setPaid] = useState(lang === "id" ? 140000 : 140);
  const [off, setOff] = useState(50);
  const [extra, setExtra] = useState(20);
  const [single, setSingle] = useState(30);
  const [taxed, setTaxed] = useState(false);
  const [rate, setRate] = useState(PPN);

  const cash = (value: number) => formatCash(value, money, lang);
  const percent = (value: number) => `${formatAmount(value, lang, 1)}%`;
  const field = { decimals: moneyDecimals(money), prefix: moneyMark(money) };
  const result = discounted(price, [off, extra], taxed ? rate : 0);
  const change = percentOff(price, paid);
  const before = priceBefore(paid, single);

  const lines: [string, string][] =
    mode === "final"
      ? [
          [t.pay, cash(result.total)],
          [t.save, cash(result.off)],
          ...(extra > 0 ? [[t.real, percent(result.percent)] as [string, string]] : []),
          ...(taxed ? ([[t.net, cash(result.net)], [t.taxLine(formatAmount(rate, lang, 1)), cash(result.tax)]] as [string, string][]) : []),
        ]
      : mode === "percent"
        ? [
            [change < 0 ? t.up : t.percent, percent(Math.abs(change))],
            [t.save, cash(Math.max(price - paid, 0))],
          ]
        : [
            [t.before, cash(before)],
            [t.save, cash(Math.max(before - paid, 0))],
          ];

  return (
    <div className="tl-grid">
      <div className="tl-form">
        <LiveBar label={lines[0]![0]} value={lines[0]![1]} />
        <MoneyPicker value={money} onChange={setMoney} />
        <Choices label={t.mode} value={mode} onChange={setMode} options={(["final", "percent", "before"] as const).map((id) => ({ id, label: t.modes[id] }))} />
        {mode !== "before" ? <AmountField label={t.price} value={price} onChange={setPrice} {...field} /> : null}
        {mode !== "final" ? <AmountField label={t.paid} value={paid} onChange={setPaid} {...field} /> : null}
        {mode === "final" ? (
          <>
            <PercentField label={t.off} value={off} onChange={setOff} max={100} />
            <PercentField label={t.extra} hint={t.extraHint} value={extra} onChange={setExtra} max={100} />
            <Toggle label={t.tax} checked={taxed} onChange={setTaxed}>
              <AmountField label={t.rate} value={rate} onChange={setRate} decimals={1} suffix="%" max={100} />
            </Toggle>
          </>
        ) : null}
        {mode === "before" ? <PercentField label={t.off} value={single} onChange={setSingle} max={99} /> : null}
      </div>
      <div className="tl-out">
        <dl className="tl-results" aria-live="polite">
          {lines.map(([label, value], index) => (
            <Result key={label} label={label} value={value} big={index === 0} />
          ))}
        </dl>
        <div className="tl-actions">
          <CopyButton value={lines.map((line) => line.join(": ")).join("\n")} label={t.copy} />
        </div>
      </div>
    </div>
  );
}
