"use client";

import { useId, useMemo, useState } from "react";
import { qrShape, webAddress, wifiText } from "@/lib/tools/qr";
import { waLink, waNumber } from "@/lib/tools/whatsapp";
import { useLang } from "../LangProvider";
import { Choices, Field, TextField, Toggle } from "./Fields";
import { QrPreview } from "./QrPreview";

type Kind = "link" | "wifi" | "wa" | "text";

/** Dark enough on white for any camera. */
const COLORS = ["#0b1020", "#14532d", "#1e3a8a", "#7f1d1d", "#581c87", "#713f12"];

const text = {
  en: {
    kind: "What should it open?",
    kinds: { link: "Link", wifi: "Wi-Fi", wa: "WhatsApp", text: "Text" },
    url: "Web address",
    network: "Network name (SSID)",
    password: "Password",
    passwordHint: "Leave it empty for an open network. Capitals matter.",
    hidden: "The network is hidden",
    number: "WhatsApp number",
    numberHint: "With the country code, such as +44 7700 900123",
    numberBad: "Check the number and its country code.",
    message: "Opening message (optional)",
    words: "Text",
    label: "Text under the code (optional)",
    labelPlaceholder: "Scan to see the menu",
    color: "Colour",
    colors: ["Navy", "Green", "Blue", "Red", "Purple", "Brown"],
    dots: "Dots",
    square: "Square",
    round: "Round",
  },
  id: {
    kind: "QR ini membuka apa?",
    kinds: { link: "Link", wifi: "WiFi", wa: "WhatsApp", text: "Teks" },
    url: "Alamat website",
    network: "Nama WiFi (SSID)",
    password: "Kata sandi",
    passwordHint: "Kosongkan kalau tanpa sandi. Huruf besar dan kecil berpengaruh.",
    hidden: "Nama WiFi disembunyikan",
    number: "Nomor WhatsApp",
    numberHint: "Boleh 0812..., 62812..., atau +62 812...",
    numberBad: "Periksa lagi nomornya.",
    message: "Pesan pembuka (opsional)",
    words: "Teks",
    label: "Tulisan di bawah kode (opsional)",
    labelPlaceholder: "Pindai untuk melihat menu",
    color: "Warna",
    colors: ["Biru tua", "Hijau", "Biru", "Merah", "Ungu", "Cokelat"],
    dots: "Bentuk titik",
    square: "Kotak",
    round: "Bulat",
  },
};

export function QrCode() {
  const lang = useLang();
  const t = text[lang];
  const colorName = useId();
  const [kind, setKind] = useState<Kind>("link");
  const [url, setUrl] = useState("");
  const [wifi, setWifi] = useState({ name: "", password: "", hidden: false });
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [words, setWords] = useState("");
  const [label, setLabel] = useState("");
  const [color, setColor] = useState(COLORS[0]!);
  const [dots, setDots] = useState<"square" | "round">("square");

  const wa = waNumber(phone, lang);
  const content = kind === "link" ? webAddress(url) : kind === "wifi" ? (wifi.name ? wifiText(wifi) : "") : kind === "wa" ? (wa.number && !wa.problem ? waLink(wa.number, message) : "") : words;
  const shape = useMemo(() => qrShape(content, dots === "round"), [content, dots]);

  return (
    <div className="tl-grid">
      <div className="tl-form">
        <Choices label={t.kind} value={kind} onChange={setKind} options={(["link", "wifi", "wa", "text"] as const).map((id) => ({ id, label: t.kinds[id] }))} />
        {kind === "link" ? <TextField label={t.url} type="text" inputMode="url" value={url} onChange={setUrl} placeholder={lang === "id" ? "tokoanda.com/menu" : "yourshop.com/menu"} /> : null}
        {kind === "wifi" ? (
          <>
            <TextField label={t.network} value={wifi.name} onChange={(name) => setWifi({ ...wifi, name })} maxLength={32} />
            <TextField label={t.password} value={wifi.password} onChange={(password) => setWifi({ ...wifi, password })} hint={t.passwordHint} maxLength={63} />
            <Toggle label={t.hidden} checked={wifi.hidden} onChange={(hidden) => setWifi({ ...wifi, hidden })} />
          </>
        ) : null}
        {kind === "wa" ? (
          <>
            <TextField label={t.number} type="tel" inputMode="tel" value={phone} onChange={setPhone} hint={t.numberHint} error={wa.problem && phone.replace(/\D/g, "").length >= 8 ? t.numberBad : undefined} maxLength={24} />
            <TextField label={t.message} rows={3} value={message} onChange={setMessage} maxLength={400} />
          </>
        ) : null}
        {kind === "text" ? <TextField label={t.words} rows={4} value={words} onChange={setWords} maxLength={1200} /> : null}
        <TextField label={t.label} value={label} onChange={setLabel} placeholder={t.labelPlaceholder} maxLength={40} />
        <div className="tl-pair">
          <Field label={t.color}>
            <div className="tl-colors" role="radiogroup" aria-label={t.color}>
              {COLORS.map((value, index) => (
                <label key={value} style={{ "--ink-color": value } as React.CSSProperties} title={t.colors[index]}>
                  <input type="radio" name={colorName} checked={color === value} onChange={() => setColor(value)} aria-label={t.colors[index]} />
                  <span />
                </label>
              ))}
            </div>
          </Field>
          <Choices label={t.dots} value={dots} onChange={setDots} options={[{ id: "square", label: t.square }, { id: "round", label: t.round }]} />
        </div>
      </div>
      <div className="tl-out">
        <QrPreview shape={shape} color={color} label={label} name={`qr-${kind}`} filled={Boolean(content)} />
        {kind !== "wifi" && content ? <p className="tl-content">{content}</p> : null}
      </div>
    </div>
  );
}
