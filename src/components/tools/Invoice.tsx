"use client";

import { useEffect, useId, useRef, useState } from "react";
import { formatAmount, formatCash, moneyDecimals, moneyMark } from "@/lib/tools/amount";
import type { Money } from "@/lib/tools/amount";
import { addDays, documentNumber, invoiceTotals, PPN } from "@/lib/tools/calc";
import type { Line } from "@/lib/tools/calc";
import { Icon } from "../Icon";
import { useLang } from "../LangProvider";
import { AmountField, AmountInput, Choices, CopyButton, LiveBar, MoneyPicker, TextField, Toggle } from "./Fields";
import { longDate, PrintButton, Sheet, today } from "./PrintSheet";

type Kind = "invoice" | "nota";
type Row = Line & { id: number };

const text = {
  en: {
    kind: "Document",
    kinds: { invoice: "Invoice", nota: "Sales receipt" },
    prefix: { invoice: "INV", nota: "SR" },
    from: "From",
    fromSample: "Your business",
    details: "Address and contact",
    to: "Bill to",
    toSample: "Customer name",
    number: "Number",
    date: "Date",
    due: "Due date",
    logo: "Add logo",
    logoChange: "Change logo",
    logoRemove: "Remove logo",
    items: "Goods or services",
    item: "Description",
    itemSample: "Description of the first item",
    quantity: "Quantity",
    price: "Unit price",
    amount: "Amount",
    add: "Add line",
    remove: (name: string) => `Remove ${name || "this line"}`,
    discount: "Discount",
    tax: "Add tax",
    rate: "Tax rate",
    taxLine: (rate: string) => `Tax ${rate}%`,
    paid: "Deposit received",
    paidNota: "Cash received",
    bank: "Payment details",
    bankSample: "Bank, account number, account holder",
    note: "Note",
    noteSample: "Thank you for your order.",
    subtotal: "Subtotal",
    total: "Total",
    left: "Amount due",
    change: "Change",
    dueBy: "Due",
    payTo: "Pay to",
    print: "Print or save PDF",
    message: "Copy chat message",
    hint: "In the print window, choose Save as PDF.",
    chat: (number: string, amount: string, due: string) => `Hello, here is invoice ${number} for ${amount}${due ? `, due on ${due}` : ""}. The details are in the attached PDF. Thank you.`,
  },
  id: {
    kind: "Jenis dokumen",
    kinds: { invoice: "Invoice", nota: "Nota" },
    prefix: { invoice: "INV", nota: "NOTA" },
    from: "Dari",
    fromSample: "Nama usaha Anda",
    details: "Alamat dan kontak",
    to: "Kepada",
    toSample: "Nama pelanggan",
    number: "Nomor",
    date: "Tanggal",
    due: "Jatuh tempo",
    logo: "Tambah logo",
    logoChange: "Ganti logo",
    logoRemove: "Hapus logo",
    items: "Barang atau jasa",
    item: "Keterangan",
    itemSample: "Keterangan barang pertama",
    quantity: "Jumlah",
    price: "Harga satuan",
    amount: "Total",
    add: "Tambah baris",
    remove: (name: string) => `Hapus ${name || "baris ini"}`,
    discount: "Diskon",
    tax: "Tambahkan PPN",
    rate: "Tarif pajak",
    taxLine: (rate: string) => `PPN ${rate}%`,
    paid: "Uang muka diterima",
    paidNota: "Uang diterima",
    bank: "Rekening pembayaran",
    bankSample: "Bank, nomor rekening, nama pemilik",
    note: "Catatan",
    noteSample: "Terima kasih atas pesanannya.",
    subtotal: "Subtotal",
    total: "Total",
    left: "Sisa pembayaran",
    change: "Kembalian",
    dueBy: "Jatuh tempo",
    payTo: "Pembayaran ke",
    print: "Cetak atau simpan PDF",
    message: "Salin pesan chat",
    hint: "Di jendela cetak, pilih Simpan sebagai PDF.",
    chat: (number: string, amount: string, due: string) => `Halo, ini invoice ${number} sebesar ${amount}${due ? `, jatuh tempo ${due}` : ""}. Rinciannya ada di PDF terlampir. Terima kasih.`,
  },
};

export function Invoice() {
  const lang = useLang();
  const t = text[lang];
  const logoId = useId();
  const [kind, setKind] = useState<Kind>("invoice");
  const [money, setMoney] = useState<Money>(lang === "id" ? "IDR" : "USD");
  const [from, setFrom] = useState("");
  const [fromDetails, setFromDetails] = useState("");
  const [to, setTo] = useState("");
  const [toDetails, setToDetails] = useState("");
  const [number, setNumber] = useState("");
  const [date, setDate] = useState("");
  const [due, setDue] = useState("");
  const [logo, setLogo] = useState("");
  const [rows, setRows] = useState<Row[]>([{ id: 0, text: "", quantity: 1, price: 0 }]);
  const nextId = useRef(1);
  const [discount, setDiscount] = useState(0);
  const [taxed, setTaxed] = useState(false);
  const [rate, setRate] = useState(PPN);
  const [paid, setPaid] = useState(0);
  const [bank, setBank] = useState("");
  const [note, setNote] = useState("");

  // The page is built ahead of time, so today is only known once it is open.
  useEffect(() => {
    const now = today();
    setDate(now);
    setDue(addDays(now, 7));
    setNumber(documentNumber("INV", now));
  }, []);

  const isNota = kind === "nota";
  const decimals = moneyDecimals(money);
  const cash = (value: number) => formatCash(value, money, lang);
  const change = (id: number, part: Partial<Row>) => setRows((list) => list.map((row) => (row.id === id ? { ...row, ...part } : row)));
  const totals = invoiceTotals(rows, { discount, tax: taxed ? rate : 0, paid, decimals });
  const shownDue = isNota ? "" : longDate(due, lang);
  const lines = rows.filter((row) => row.text.trim() || row.price > 0);

  const paper = (
    <article className="paper" lang={lang}>
      <header className="paper-top">
        <div>
          {/* A picture from the visitor's own device: there is nothing to optimise on a server. */}
          {logo ? <img src={logo} alt="" /> : null}
          <p className={from ? "paper-name" : "paper-name is-sample"}>{from || t.fromSample}</p>
          {fromDetails ? <p className="paper-lines">{fromDetails}</p> : null}
        </div>
        <div className="paper-title">
          <p>{t.kinds[kind]}</p>
          <dl>
            <div>
              <dt>{t.number}</dt>
              <dd>{number}</dd>
            </div>
            <div>
              <dt>{t.date}</dt>
              <dd>{longDate(date, lang)}</dd>
            </div>
            {shownDue ? (
              <div>
                <dt>{t.dueBy}</dt>
                <dd>{shownDue}</dd>
              </div>
            ) : null}
          </dl>
        </div>
      </header>
      <section className="paper-to">
        <p className="paper-label">{t.to}</p>
        <p className={to ? "paper-name" : "paper-name is-sample"}>{to || t.toSample}</p>
        {toDetails ? <p className="paper-lines">{toDetails}</p> : null}
      </section>
      <table className="paper-items">
        <thead>
          <tr>
            <th scope="col">{t.item}</th>
            <th scope="col">{t.quantity}</th>
            <th scope="col">{t.price}</th>
            <th scope="col">{t.amount}</th>
          </tr>
        </thead>
        <tbody>
          {lines.length ? (
            lines.map((row) => (
              <tr key={row.id}>
                <td>{row.text}</td>
                <td data-label={t.quantity}>{formatAmount(row.quantity, lang)}</td>
                <td data-label={t.price}>{cash(row.price)}</td>
                <td data-label={t.amount}>{cash(row.quantity * row.price)}</td>
              </tr>
            ))
          ) : (
            <tr className="is-sample">
              <td>{t.itemSample}</td>
              <td data-label={t.quantity}>1</td>
              <td data-label={t.price}>{cash(0)}</td>
              <td data-label={t.amount}>{cash(0)}</td>
            </tr>
          )}
        </tbody>
      </table>
      <div className="paper-end">
        <div>
          {bank && !isNota ? (
            <>
              <p className="paper-label">{t.payTo}</p>
              <p className="paper-lines">{bank}</p>
            </>
          ) : null}
          {note ? (
            <>
              <p className="paper-label">{t.note}</p>
              <p className="paper-lines">{note}</p>
            </>
          ) : null}
        </div>
        <dl className="paper-sums">
          {totals.discount || totals.tax ? (
            <div>
              <dt>{t.subtotal}</dt>
              <dd>{cash(totals.subtotal)}</dd>
            </div>
          ) : null}
          {totals.discount ? (
            <div>
              <dt>
                {t.discount} {formatAmount(discount, lang, 1)}%
              </dt>
              <dd>{cash(-totals.discount)}</dd>
            </div>
          ) : null}
          {totals.tax ? (
            <div>
              <dt>{t.taxLine(formatAmount(rate, lang, 1))}</dt>
              <dd>{cash(totals.tax)}</dd>
            </div>
          ) : null}
          <div className={paid ? "" : "is-total"}>
            <dt>{t.total}</dt>
            <dd>{cash(totals.total)}</dd>
          </div>
          {paid ? (
            <>
              <div>
                <dt>{isNota ? t.paidNota : t.paid}</dt>
                <dd>{cash(isNota ? paid : -paid)}</dd>
              </div>
              <div className="is-total">
                <dt>{isNota && totals.due <= 0 ? t.change : t.left}</dt>
                <dd>{cash(isNota && totals.due <= 0 ? -totals.due : totals.due)}</dd>
              </div>
            </>
          ) : null}
        </dl>
      </div>
    </article>
  );

  return (
    <div className="tl-grid tl-grid-wide">
      <div className="tl-form">
        <LiveBar label={paid && !isNota ? t.left : t.total} value={cash(paid && !isNota ? totals.due : totals.total)} />
        <MoneyPicker value={money} onChange={setMoney} />
        <Choices
          label={t.kind}
          value={kind}
          onChange={(value) => {
            setKind(value);
            // Only a number nobody has changed follows the kind of document.
            if (date && number === documentNumber(t.prefix[kind], date)) setNumber(documentNumber(t.prefix[value], date));
          }}
          options={[{ id: "invoice", label: t.kinds.invoice }, { id: "nota", label: t.kinds.nota }]}
        />
        <div className="tl-pair">
          <TextField label={t.from} value={from} onChange={setFrom} placeholder={t.fromSample} maxLength={80} autoComplete="organization" />
          <div className="field tl-field tl-logo">
            <span className="field-label">Logo</span>
            <div className="tl-actions">
              <label className="btn btn-sm" htmlFor={logoId}>
                <Icon name="upload" />
                {logo ? t.logoChange : t.logo}
                <input
                  id={logoId}
                  className="sr"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (!file?.type.startsWith("image/")) return;
                    const reader = new FileReader();
                    reader.onload = () => setLogo(String(reader.result));
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
              {logo ? (
                <button type="button" className="tl-remove" aria-label={t.logoRemove} onClick={() => setLogo("")}>
                  <Icon name="close" />
                </button>
              ) : null}
            </div>
          </div>
        </div>
        <TextField label={t.details} rows={2} value={fromDetails} onChange={setFromDetails} maxLength={240} />
        <div className="tl-pair">
          <TextField label={t.to} value={to} onChange={setTo} placeholder={t.toSample} maxLength={80} />
          <TextField label={t.details} rows={2} value={toDetails} onChange={setToDetails} maxLength={240} />
        </div>
        <div className="tl-pair">
          <TextField label={t.number} value={number} onChange={setNumber} maxLength={40} />
          <TextField label={t.date} type="date" value={date} onChange={setDate} />
          {isNota ? null : <TextField label={t.due} type="date" value={due} onChange={setDue} />}
        </div>
        <fieldset className="field tl-field tl-rows">
          <legend>{t.items}</legend>
          <ul>
            {rows.map((row) => (
              <li key={row.id} className="tl-row is-three">
                <label className="tl-cell is-name">
                  <span>{t.item}</span>
                  <input type="text" autoComplete="off" value={row.text} maxLength={160} onChange={(event) => change(row.id, { text: event.target.value })} />
                </label>
                <div className="tl-cell">
                  <span aria-hidden="true">{t.quantity}</span>
                  <AmountInput label={`${t.quantity} ${row.text}`} value={row.quantity} onChange={(quantity) => change(row.id, { quantity })} />
                </div>
                <div className="tl-cell">
                  <span aria-hidden="true">{t.price}</span>
                  <AmountInput label={`${t.price} ${row.text}`} value={row.price} onChange={(price) => change(row.id, { price })} decimals={decimals} prefix={moneyMark(money)} />
                </div>
                <p className="tl-row-cost">
                  <span>{t.amount}</span>
                  {cash(row.quantity * row.price)}
                </p>
                {rows.length > 1 ? (
                  <button type="button" className="tl-remove" aria-label={t.remove(row.text)} onClick={() => setRows((list) => list.filter((other) => other.id !== row.id))}>
                    <Icon name="close" />
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              const id = nextId.current++;
              setRows((list) => [...list, { id, text: "", quantity: 1, price: 0 }]);
            }}
          >
            <Icon name="plus" />
            {t.add}
          </button>
        </fieldset>
        <div className="tl-pair">
          <AmountField label={t.discount} value={discount} onChange={setDiscount} decimals={1} suffix="%" max={100} />
          <AmountField label={isNota ? t.paidNota : t.paid} value={paid} onChange={setPaid} decimals={decimals} prefix={moneyMark(money)} />
        </div>
        <Toggle label={t.tax} checked={taxed} onChange={setTaxed}>
          <AmountField label={t.rate} value={rate} onChange={setRate} decimals={1} suffix="%" max={100} />
        </Toggle>
        {isNota ? null : <TextField label={t.bank} rows={2} value={bank} onChange={setBank} placeholder={t.bankSample} maxLength={240} />}
        <TextField label={t.note} rows={2} value={note} onChange={setNote} placeholder={t.noteSample} maxLength={400} />
      </div>
      <div className="tl-out">
        <Sheet>{paper}</Sheet>
        <div className="tl-actions">
          <PrintButton label={t.print} name={`${number} ${to}`} />
          {isNota ? null : <CopyButton value={t.chat(number, cash(totals.due), shownDue)} label={t.message} />}
        </div>
        <p className="tl-hint">{t.hint}</p>
      </div>
    </div>
  );
}
