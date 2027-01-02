"use client";

import { useMemo, useState } from "react";
import { qrShape } from "@/lib/tools/qr";
import { waDisplay, waLink, waNumber } from "@/lib/tools/whatsapp";
import { Icon } from "../Icon";
import { useLang } from "../LangProvider";
import { CopyButton, TextField } from "./Fields";
import { QrPreview } from "./QrPreview";

const text = {
  en: {
    number: "WhatsApp number",
    numberHint: "With the country code, such as +44 7700 900123",
    country: "Start with the country code instead of a zero, such as +44 or +62.",
    length: "This number looks incomplete.",
    message: "Opening message",
    examples: "Examples",
    picks: [
      ["Ask about stock", "Hi, I saw your product. Is it still available?"],
      ["Order", "Hi, I would like to order.\n\nName:\nProduct:\nQuantity:\nAddress:"],
      ["Book", "Hi, I would like to book.\n\nName:\nDate and time:\nNumber of people:"],
      ["Ask for a price", "Hi, could you send me the price list?"],
    ],
    preview: "What your customer sees",
    empty: "Your message appears here",
    unnamed: "Your number",
    send: "Send",
    link: "Your link",
    placeholder: "Type a number first",
    copy: "Copy link",
    open: "Try it",
  },
  id: {
    number: "Nomor WhatsApp",
    numberHint: "Boleh 0812..., 62812..., atau +62 812...",
    country: "Mulai dengan kode negara, misalnya +62 atau +60.",
    length: "Nomornya sepertinya belum lengkap.",
    message: "Pesan pembuka",
    examples: "Contoh",
    picks: [
      ["Tanya stok", "Halo, saya lihat produknya. Masih ada?"],
      ["Pesan", "Halo, saya mau pesan.\n\nNama:\nProduk:\nJumlah:\nAlamat:"],
      ["Reservasi", "Halo, saya mau reservasi.\n\nNama:\nTanggal dan jam:\nJumlah orang:"],
      ["Tanya harga", "Halo, boleh minta daftar harganya?"],
    ],
    preview: "Yang dilihat pelanggan",
    empty: "Pesan Anda muncul di sini",
    unnamed: "Nomor Anda",
    send: "Kirim",
    link: "Link Anda",
    placeholder: "Ketik nomornya dulu",
    copy: "Salin link",
    open: "Coba buka",
  },
};

export function LinkWa() {
  const lang = useLang();
  const t = text[lang];
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState(t.picks[0]![1]!);
  const [left, setLeft] = useState(false);
  const { number, problem } = waNumber(phone, lang);
  const link = number && !problem ? waLink(number, message) : "";
  const shape = useMemo(() => qrShape(link), [link]);
  // While the number is still being typed it is short by nature, so only say so afterwards.
  const error = problem && (left || problem === "country") ? t[problem] : undefined;

  return (
    <div className="tl-grid">
      <div className="tl-form" onBlur={() => setLeft(Boolean(phone))}>
        <TextField label={t.number} type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={setPhone} hint={t.numberHint} error={error} placeholder={lang === "id" ? "0812 3456 7890" : "+44 7700 900123"} maxLength={24} />
        <TextField label={t.message} rows={5} value={message} onChange={setMessage} maxLength={800} />
        <div className="tl-chips" role="group" aria-label={t.examples}>
          {t.picks.map(([label, words]) => (
            <button key={label} type="button" className="chip" aria-pressed={message === words} onClick={() => setMessage(words!)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="tl-out">
        <div className="tl-chat" aria-label={t.preview} role="group">
          <p className="tl-chat-top">
            <span>
              <Icon name="user" />
            </span>
            {number && !problem ? waDisplay(number) : t.unnamed}
          </p>
          <div className="tl-chat-body">
            <p className="tl-bubble">{message.trim() || t.empty}</p>
            <span className="tl-chat-send" aria-hidden="true">
              <Icon name="send" />
            </span>
          </div>
        </div>
        <p className="tl-label">{t.link}</p>
        <output className={link ? "tl-link" : "tl-link is-empty"}>{link || t.placeholder}</output>
        <div className="tl-actions">
          <CopyButton primary value={link} label={t.copy} disabled={!link} />
          {link ? (
            <a className="btn" href={link} target="_blank" rel="noopener">
              <Icon name="whatsapp" />
              {t.open}
            </a>
          ) : null}
        </div>
        <QrPreview shape={shape} name={`qr-wa-${number || "link"}`} filled={Boolean(link)} />
      </div>
    </div>
  );
}
