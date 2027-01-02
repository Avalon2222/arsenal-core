"use client";

import { useRef, useState } from "react";
import { formatAmount, formatCash, moneyDecimals, moneyMark } from "@/lib/tools/amount";
import type { Money } from "@/lib/tools/amount";
import { costPrice, ingredientCost } from "@/lib/tools/calc";
import type { Ingredient } from "@/lib/tools/calc";
import { Icon } from "../Icon";
import { useLang } from "../LangProvider";
import { AmountField, AmountInput, Choices, CopyButton, LiveBar, MoneyPicker, PercentField, Result } from "./Fields";

type Row = Ingredient & { id: number; name: string };

const text = {
  en: {
    ingredients: "Ingredients and packaging",
    unitHint: "Pack size and amount used share one unit: grams, ml or pieces. One kilo is 1,000 grams.",
    name: "Name",
    price: "Purchase price",
    pack: "Pack size",
    used: "Amount used",
    cost: "Cost",
    add: "Add ingredient",
    remove: (name: string) => `Remove ${name || "this line"}`,
    yield: "Yield",
    yieldHint: "Portions made from the amounts above. For one cup or plate, keep 1.",
    monthly: "Monthly costs",
    monthlyHint: "Wages, rent, power, internet.",
    sold: "Portions sold a month",
    margin: "Margin",
    marginHint: "The share of the selling price left as profit.",
    commission: "App commission",
    commissionHint: "For delivery apps. Set it to 0 if you do not use one.",
    step: "Round prices up to",
    none: "No rounding",
    sell: "Selling price",
    app: "Price in the app",
    full: "Full cost per portion",
    fullNote: (a: string, b: string) => `${a} ingredients + ${b} monthly costs`,
    profit: "Profit per portion",
    profitApp: "Profit per portion in the app",
    even: "Break-even",
    evenValue: (count: string) => `${count} portions a month`,
    evenNote: (count: string) => `About ${count} a day over 26 days`,
    tooMuch: "Margin and commission together take the whole price. Lower one of them.",
    empty: "Enter an ingredient or a monthly cost to see the price.",
    copy: "Copy result",
    example: [
      ["Coffee beans", 20, 1000, 18],
      ["Milk", 2, 1000, 120],
      ["Palm sugar", 4, 1000, 20],
      ["Cup, lid and straw", 6, 50, 1],
    ] as const,
  },
  id: {
    ingredients: "Bahan dan kemasan",
    unitHint: "Isi kemasan dan jumlah dipakai memakai satuan yang sama: gram, ml, atau buah. Satu kilo ditulis 1.000 gram.",
    name: "Nama",
    price: "Harga beli",
    pack: "Isi kemasan",
    used: "Dipakai",
    cost: "Biaya",
    add: "Tambah bahan",
    remove: (name: string) => `Hapus ${name || "baris ini"}`,
    yield: "Hasil jadi",
    yieldHint: "Berapa porsi dari bahan di atas. Untuk satu gelas atau piring, biarkan 1.",
    monthly: "Biaya bulanan",
    monthlyHint: "Gaji, sewa, listrik, internet.",
    sold: "Porsi terjual sebulan",
    margin: "Margin",
    marginHint: "Bagian dari harga jual yang menjadi laba.",
    commission: "Komisi aplikasi",
    commissionHint: "Untuk penjualan lewat aplikasi pesan antar. Isi 0 kalau tidak dipakai.",
    step: "Bulatkan harga ke atas",
    none: "Tanpa pembulatan",
    sell: "Harga jual",
    app: "Harga di aplikasi",
    full: "Biaya penuh per porsi",
    fullNote: (a: string, b: string) => `${a} bahan + ${b} biaya bulanan`,
    profit: "Laba per porsi",
    profitApp: "Laba per porsi di aplikasi",
    even: "Titik impas (BEP)",
    evenValue: (count: string) => `${count} porsi sebulan`,
    evenNote: (count: string) => `Sekitar ${count} porsi sehari kalau buka 26 hari`,
    tooMuch: "Margin dan komisi menghabiskan seluruh harga jual. Kecilkan salah satunya.",
    empty: "Isi bahan atau biaya bulanan untuk melihat harganya.",
    copy: "Salin hasil",
    example: [
      ["Biji kopi", 200000, 1000, 18],
      ["Susu", 20000, 1000, 120],
      ["Gula aren", 40000, 1000, 20],
      ["Gelas, tutup, sedotan", 60000, 50, 1],
    ] as const,
  },
};

const STEPS = { whole: ["0", "100", "500", "1000"], cents: ["0", "0.05", "0.1", "0.5"] } as const;

export function Hpp() {
  const lang = useLang();
  const t = text[lang];
  const [money, setMoney] = useState<Money>(lang === "id" ? "IDR" : "USD");
  const [rows, setRows] = useState<Row[]>(() => t.example.map(([name, price, pack, used], id) => ({ id, name, price, pack, used })));
  const nextId = useRef(rows.length);
  const [portions, setPortions] = useState(1);
  const [monthly, setMonthly] = useState(lang === "id" ? 6000000 : 600);
  const [sold, setSold] = useState(1500);
  const [margin, setMargin] = useState(40);
  const [commission, setCommission] = useState(20);
  const [step, setStep] = useState<string>(lang === "id" ? "500" : "0.1");

  const decimals = moneyDecimals(money);
  const cash = (value: number) => formatCash(value, money, lang);
  const change = (id: number, part: Partial<Row>) => setRows((list) => list.map((row) => (row.id === id ? { ...row, ...part } : row)));
  const cost = costPrice({ ingredients: rows, yield: portions, monthly, sold, margin, commission, step: Number(step) });
  const steps = decimals ? STEPS.cents : STEPS.whole;
  const day = cost.breakEven ? formatAmount(Math.ceil(cost.breakEven / 26), lang, 0) : "";

  const lines: { label: string; value: string; note?: string; big?: boolean }[] = cost.shop
    ? [
        { label: t.sell, value: cash(cost.shop.rounded), big: true },
        ...(cost.app ? [{ label: t.app, value: cash(cost.app.rounded) }] : []),
        { label: t.full, value: cash(cost.full), note: t.fullNote(cash(cost.ingredient), cash(cost.overhead)) },
        { label: t.profit, value: `${cash(cost.shop.profit)} (${formatAmount(cost.shop.margin, lang, 1)}%)` },
        ...(cost.app ? [{ label: t.profitApp, value: `${cash(cost.app.profit)} (${formatAmount(cost.app.margin, lang, 1)}%)` }] : []),
        ...(cost.breakEven ? [{ label: t.even, value: t.evenValue(formatAmount(cost.breakEven, lang, 0)), note: t.evenNote(day) }] : []),
      ]
    : [];

  return (
    <div className="tl-grid tl-grid-wide">
      <div className="tl-form">
        <LiveBar label={t.sell} value={cost.shop ? cash(cost.shop.rounded) : "-"} />
        <MoneyPicker
          value={money}
          onChange={(value) => {
            if (moneyDecimals(value) !== decimals) setStep(moneyDecimals(value) ? "0.1" : "500");
            setMoney(value);
          }}
        />
        <fieldset className="field tl-field tl-rows">
          <legend>{t.ingredients}</legend>
          <p className="tl-hint">{t.unitHint}</p>
          <ul>
            {rows.map((row) => (
              <li key={row.id} className="tl-row">
                <label className="tl-cell is-name">
                  <span>{t.name}</span>
                  <input type="text" autoComplete="off" value={row.name} maxLength={60} onChange={(event) => change(row.id, { name: event.target.value })} />
                </label>
                <div className="tl-cell">
                  <span aria-hidden="true">{t.price}</span>
                  <AmountInput label={`${t.price} ${row.name}`} value={row.price} onChange={(price) => change(row.id, { price })} decimals={decimals} prefix={moneyMark(money)} />
                </div>
                <div className="tl-cell">
                  <span aria-hidden="true">{t.pack}</span>
                  <AmountInput label={`${t.pack} ${row.name}`} value={row.pack} onChange={(pack) => change(row.id, { pack })} />
                </div>
                <div className="tl-cell">
                  <span aria-hidden="true">{t.used}</span>
                  <AmountInput label={`${t.used} ${row.name}`} value={row.used} onChange={(used) => change(row.id, { used })} />
                </div>
                <p className="tl-row-cost">
                  <span>{t.cost}</span>
                  {cash(ingredientCost(row))}
                </p>
                <button type="button" className="tl-remove" aria-label={t.remove(row.name)} onClick={() => setRows((list) => list.filter((other) => other.id !== row.id))}>
                  <Icon name="close" />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              const id = nextId.current++;
              setRows((list) => [...list, { id, name: "", price: 0, pack: 0, used: 0 }]);
            }}
          >
            <Icon name="plus" />
            {t.add}
          </button>
        </fieldset>
        <AmountField label={t.yield} hint={t.yieldHint} value={portions} onChange={setPortions} />
        <div className="tl-pair">
          <AmountField label={t.monthly} hint={t.monthlyHint} value={monthly} onChange={setMonthly} decimals={decimals} prefix={moneyMark(money)} />
          <AmountField label={t.sold} value={sold} onChange={setSold} decimals={0} />
        </div>
        <PercentField label={t.margin} hint={t.marginHint} value={margin} onChange={setMargin} max={90} />
        <PercentField label={t.commission} hint={t.commissionHint} value={commission} onChange={setCommission} max={50} />
        <Choices label={t.step} value={step} onChange={setStep} options={steps.map((id) => ({ id, label: id === "0" ? t.none : cash(Number(id)) }))} />
      </div>
      <div className="tl-out">
        {lines.length ? (
          <>
            <dl className="tl-results" aria-live="polite">
              {lines.map((line) => (
                <Result key={line.label} {...line} />
              ))}
            </dl>
            {commission > 0 && !cost.app ? <p className="tl-warn">{t.tooMuch}</p> : null}
            <div className="tl-actions">
              <CopyButton value={lines.map((line) => `${line.label}: ${line.value}`).join("\n")} label={t.copy} />
            </div>
          </>
        ) : (
          <p className="tl-warn">{t.empty}</p>
        )}
      </div>
    </div>
  );
}
