import { encode } from "uqr";

export type Wifi = { name: string; password: string; hidden: boolean };

/** The text a phone camera reads as "join this network". */
export function wifiText({ name, password, hidden }: Wifi): string {
  const safe = (value: string) => value.replace(/([\\;,:"])/g, "\\$1");
  return `WIFI:T:${password ? "WPA" : "nopass"};S:${safe(name)};${password ? `P:${safe(password)};` : ""}${hidden ? "H:true;" : ""};`;
}

/** "tokosaya.com" becomes "https://tokosaya.com". An address that names its own kind is kept. */
export function webAddress(text: string): string {
  const value = text.trim();
  if (!value) return "";
  return /^[a-z][a-z0-9+.-]*:/i.test(value) && !/^[^/]+\.[a-z]{2,}:\d/i.test(value) ? value : `https://${value}`;
}

export type QrShape = { size: number; path: string };

const MARGIN = 4;

/** One SVG path for the whole code, margin included. Null when the text does not fit. */
export function qrShape(text: string, round = false): QrShape | null {
  if (!text) return null;
  let code;
  try {
    code = encode(text, { ecc: "M", border: 0 });
  } catch {
    return null;
  }
  const { size, data } = code;
  const corner = (x: number, y: number) => (y < 7 && (x < 7 || x >= size - 7)) || (x < 7 && y >= size - 7);
  const parts: string[] = [];
  data.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (!dark) return;
      const left = x + MARGIN;
      const top = y + MARGIN;
      // The three big corners stay square, because that is what a camera looks for first. The dots keep
      // some of their square: full circles leave gaps that a strict reader fails on.
      if (round && !corner(x, y)) parts.push(`M${left + 0.35} ${top}h.3a.35 .35 0 0 1 .35 .35v.3a.35 .35 0 0 1 -.35 .35h-.3a.35 .35 0 0 1 -.35 -.35v-.3a.35 .35 0 0 1 .35 -.35z`);
      else parts.push(`M${left} ${top}h1v1h-1z`);
    }),
  );
  return { size: size + MARGIN * 2, path: parts.join("") };
}

const escapeXml = (text: string) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/** The downloadable drawing, with an optional line of text under the code. */
export function qrSvg({ size, path }: QrShape, color: string, label = ""): string {
  const height = label ? size + Math.round(size * 0.12) : size;
  const font = labelSize(size, label);
  const caption = label ? `<text x="${size / 2}" y="${size + size * 0.045}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="${font.toFixed(2)}" fill="${color}">${escapeXml(label)}</text>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${height}" width="1024" height="${Math.round((1024 * height) / size)}" shape-rendering="${path.includes("a.35") ? "auto" : "crispEdges"}"><rect width="${size}" height="${height}" fill="#ffffff"/><path d="${path}" fill="${color}"/>${caption}</svg>`;
}

/** Small enough for the label to fit in the width of the code. */
export const labelSize = (size: number, label: string) => Math.min(size * 0.075, (size * 0.9) / Math.max(label.length * 0.6, 1));
