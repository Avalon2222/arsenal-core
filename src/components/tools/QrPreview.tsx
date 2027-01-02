"use client";

import { labelSize, qrSvg } from "@/lib/tools/qr";
import type { QrShape } from "@/lib/tools/qr";
import { Icon } from "../Icon";
import { useLang } from "../LangProvider";

const text = {
  en: { png: "Download PNG", svg: "SVG", alt: "QR code", empty: "Your QR code appears here", long: "This text is too long for a QR code. Shorten it a little." },
  id: { png: "Unduh PNG", svg: "SVG", alt: "QR code", empty: "QR code Anda muncul di sini", long: "Teksnya terlalu panjang untuk satu QR code. Pendekkan sedikit." },
};

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Large enough for a poster: about 1200 pixels wide, in whole pixels per dot so edges stay sharp. */
function drawPng(shape: QrShape, color: string, label: string): Promise<Blob | null> {
  const dot = Math.max(8, Math.round(1200 / shape.size));
  const width = shape.size * dot;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = label ? width + Math.round(shape.size * 0.12) * dot : width;
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#ffffff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = color;
  if (label) {
    pen.font = `700 ${labelSize(shape.size, label) * dot}px Helvetica, Arial, sans-serif`;
    pen.textAlign = "center";
    pen.fillText(label, width / 2, width * 1.045, width * 0.92);
  }
  pen.scale(dot, dot);
  pen.fill(new Path2D(shape.path));
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

export function QrPreview({ shape, color = "#0b1020", label = "", name, filled }: { shape: QrShape | null; color?: string; label?: string; name: string; /** Something was typed, so no shape means it did not fit. */ filled: boolean }) {
  const t = text[useLang()];
  const caption = label.trim();
  return (
    <div className="tl-qr">
      <div className={shape ? "tl-qr-card" : "tl-qr-card is-empty"}>
        {shape ? (
          <>
            <svg viewBox={`0 0 ${shape.size} ${shape.size}`} role="img" aria-label={t.alt}>
              <path d={shape.path} fill={color} shapeRendering={shape.path.includes("a.35") ? "auto" : "crispEdges"} />
            </svg>
            {caption ? <p style={{ color }}>{caption}</p> : null}
          </>
        ) : (
          <p role={filled ? "alert" : undefined}>
            <Icon name="qr" />
            {filled ? t.long : t.empty}
          </p>
        )}
      </div>
      <div className="tl-actions">
        <button
          type="button"
          className="btn"
          disabled={!shape}
          onClick={async () => {
            const blob = shape && (await drawPng(shape, color, caption));
            if (blob) save(blob, `${name}.png`);
          }}
        >
          <Icon name="download" />
          {t.png}
        </button>
        <button type="button" className="btn" disabled={!shape} aria-label={`${t.png.replace("PNG", "SVG")}`} onClick={() => shape && save(new Blob([qrSvg(shape, color, caption)], { type: "image/svg+xml" }), `${name}.svg`)}>
          {t.svg}
        </button>
      </div>
    </div>
  );
}
