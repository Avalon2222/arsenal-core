"use client";

import { useEffect, useState } from "react";
import { formatCash, moneyDecimals, moneyMark } from "@/lib/tools/amount";
import type { Money } from "@/lib/tools/amount";
import { documentNumber } from "@/lib/tools/calc";
import { amountWords } from "@/lib/tools/words";
import { useLang } from "../LangProvider";
import { AmountField, MoneyPicker, TextField } from "./Fields";
import { longDate, PrintButton, Sheet, today } from "./PrintSheet";

/** Above this amount a receipt in Indonesia carries stamp duty. */
const STAMP_FROM = 5_000_000;

const text = {
  en: {
    title: "Receipt",
    prefix: "RCP",
    number: "Number",
    from: "Received from",
    fromSample: "Name of the payer",
    amount: "Amount",
    words: "The sum of",
    purpose: "For",
    purposeSample: "Final payment of invoice INV/2027/01/001",
    place: "Place",
    placeSample: "City",
    date: "Date",
    receiver: "Received by",
    receiverSample: "Name of the receiver",
    business: "Business name (optional)",
    stamp: "In Indonesia, a receipt for more than Rp 5,000,000 carries a stamp duty of Rp 10,000. Stick the stamp on before you sign.",
    stampHere: "Stamp Rp 10,000",
    print: "Print or save PDF",
    hint: "In the print window, choose Save as PDF.",
  },
  id: {
    title: "Kwitansi",
    prefix: "KW",
    number: "Nomor",
    from: "Sudah terima dari",
    fromSample: "Nama pembayar",
    amount: "Jumlah uang",
    words: "Uang sejumlah",
    purpose: "Untuk pembayaran",
    purposeSample: "Pelunasan invoice INV/2027/01/001",
    place: "Tempat",
    placeSample: "Kota",
    date: "Tanggal",
    receiver: "Nama penerima",
    receiverSample: "Nama penerima",
    business: "Nama usaha (opsional)",
    stamp: "Jumlahnya lebih dari Rp 5.000.000, jadi kwitansi ini dikenai bea meterai Rp 10.000. Tempel meterainya sebelum tanda tangan.",
    stampHere: "Meterai Rp 10.000",
    print: "Cetak atau simpan PDF",
    hint: "Di jendela cetak, pilih Simpan sebagai PDF.",
  },
};

export function Kwitansi() {
  const lang = useLang();
  const t = text[lang];
  const [money, setMoney] = useState<Money>(lang === "id" ? "IDR" : "USD");
  const [number, setNumber] = useState("");
  const [business, setBusiness] = useState("");
  const [from, setFrom] = useState("");
  const [amount, setAmount] = useState(0);
  const [purpose, setPurpose] = useState("");
  const [place, setPlace] = useState("");
  const [date, setDate] = useState("");
  const [receiver, setReceiver] = useState("");

  // The page is built ahead of time, so today is only known once it is open.
  useEffect(() => {
    const now = today();
    setDate(now);
    setNumber(documentNumber(t.prefix, now));
  }, [t.prefix]);

  const stamp = money === "IDR" && amount > STAMP_FROM;
  const row = (label: string, value: string, sample: string) => (
    <div>
      <dt>{label}</dt>
      <dd className={value ? "" : "is-sample"}>{value || sample}</dd>
    </div>
  );

  return (
    <div className="tl-grid tl-grid-wide">
      <div className="tl-form">
        <MoneyPicker value={money} onChange={setMoney} />
        <TextField label={t.from} value={from} onChange={setFrom} placeholder={t.fromSample} maxLength={100} />
        <AmountField label={t.amount} value={amount} onChange={setAmount} decimals={moneyDecimals(money)} prefix={moneyMark(money)} hint={amount ? amountWords(amount, money, lang) : undefined} />
        <TextField label={t.purpose} rows={2} value={purpose} onChange={setPurpose} placeholder={t.purposeSample} maxLength={240} />
        <div className="tl-pair">
          <TextField label={t.place} value={place} onChange={setPlace} placeholder={t.placeSample} maxLength={40} />
          <TextField label={t.date} type="date" value={date} onChange={setDate} />
        </div>
        <div className="tl-pair">
          <TextField label={t.receiver} value={receiver} onChange={setReceiver} maxLength={80} />
          <TextField label={t.number} value={number} onChange={setNumber} maxLength={40} />
        </div>
        <TextField label={t.business} value={business} onChange={setBusiness} maxLength={80} />
      </div>
      <div className="tl-out">
        <Sheet>
          <article className="paper paper-kw" lang={lang}>
            <header className="paper-top">
              <div>
                {business ? <p className="paper-name">{business}</p> : null}
                <p className="paper-lines">
                  {t.number} {number}
                </p>
              </div>
              <div className="paper-title">
                <p>{t.title}</p>
              </div>
            </header>
            <dl className="paper-rows">
              {row(t.from, from, t.fromSample)}
              {row(t.words, amount ? amountWords(amount, money, lang) : "", "...")}
              {row(t.purpose, purpose, t.purposeSample)}
            </dl>
            <div className="paper-sign">
              <p className="paper-sum">{formatCash(amount, money, lang)}</p>
              <div>
                <p>
                  {place ? `${place}, ` : ""}
                  {longDate(date, lang)}
                </p>
                <div className="paper-ink">{stamp ? <span>{t.stampHere}</span> : null}</div>
                <p className={receiver ? "paper-who" : "paper-who is-sample"}>{receiver || t.receiverSample}</p>
              </div>
            </div>
          </article>
        </Sheet>
        {stamp ? <p className="tl-warn">{t.stamp}</p> : null}
        <div className="tl-actions">
          <PrintButton label={t.print} name={`${number} ${from}`} />
        </div>
        <p className="tl-hint">{t.hint}</p>
      </div>
    </div>
  );
}
