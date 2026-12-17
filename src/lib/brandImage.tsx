import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";

const font = (file: string) => readFile(join(process.cwd(), "assets/og", file));

/**
 * The monogram tile used for the favicon and the home-screen icon.
 * Phones round the corners themselves, so the home-screen version is a full square.
 */
export async function monogramIcon(size: number, fullBleed = false) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#070a12",
          borderRadius: fullBleed ? 0 : size * 0.22,
          border: fullBleed ? "none" : `${Math.max(1, Math.round(size * 0.03))}px solid rgba(242, 198, 109, 0.5)`,
          color: "#f2c66d",
          fontFamily: "Monogram",
          fontSize: size * 0.52,
          letterSpacing: size * 0.52 * -0.07,
          paddingLeft: size * 0.52 * 0.07 * 0.5,
          paddingBottom: size * 0.04,
        }}
      >
        {site.initials}
      </div>
    ),
    { width: size, height: size, fonts: [{ name: "Monogram", data: await font("monogram.ttf"), weight: 600, style: "normal" }] },
  );
}

/** The 1200 × 630 card shown when a page is shared. */
export async function shareImage({ eyebrow, lead, em }: { eyebrow: string; lead: string; em: string }) {
  const [monogram, serif, serifItalic, sans, mono] = await Promise.all([
    font("monogram.ttf"),
    font("instrument-serif.ttf"),
    font("instrument-serif-italic.ttf"),
    font("inter.ttf"),
    font("jetbrains-mono.ttf"),
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#070a12",
          backgroundImage:
            "radial-gradient(circle at 88% 8%, rgba(242,198,109,0.20), rgba(242,198,109,0) 46%), radial-gradient(circle at 0% 100%, rgba(80,120,220,0.16), rgba(80,120,220,0) 50%)",
          color: "#e6e8ee",
          fontFamily: "Inter",
        }}
      >
        {[560, 400, 240].map((diameter, index) => (
          <div
            key={diameter}
            style={{
              position: "absolute",
              left: 975 - diameter / 2,
              top: 285 - diameter / 2,
              width: diameter,
              height: diameter,
              borderRadius: "50%",
              border: `1px solid rgba(242,198,109,${0.1 + index * 0.06})`,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 975 - 62,
            top: 285 - 62,
            width: 124,
            height: 124,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "50%",
            border: "1px solid rgba(242,198,109,0.55)",
            backgroundColor: "#0b101c",
            color: "#f2c66d",
            fontFamily: "Monogram",
            fontSize: 50,
            letterSpacing: -3.5,
            paddingLeft: 2,
            paddingBottom: 4,
          }}
        >
          {site.initials}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 68,
              height: 68,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 16,
              border: "2px solid rgba(242,198,109,0.5)",
              color: "#f2c66d",
              fontFamily: "Monogram",
              fontSize: 36,
              letterSpacing: -2.5,
              paddingLeft: 1,
              paddingBottom: 3,
            }}
          >
            {site.initials}
          </div>
          <div style={{ display: "flex", fontFamily: "Instrument Serif", fontSize: 44 }}>{site.name}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "JetBrains Mono", fontSize: 20, letterSpacing: 4, color: "#f2c66d", textTransform: "uppercase" }}>
            {eyebrow}
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 22, fontFamily: "Instrument Serif", fontSize: 98, lineHeight: 1.02, letterSpacing: -1 }}>
            <div style={{ display: "flex" }}>{lead}</div>
            <div style={{ display: "flex", fontStyle: "italic", color: "#f2c66d" }}>{em}</div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 26,
            borderTop: "1px solid rgba(255,255,255,0.14)",
            fontSize: 23,
            color: "#9aa3b5",
          }}
        >
          <div style={{ display: "flex" }}>Websites · AI chatbots · Dashboards · Automation · Monthly care</div>
          <div style={{ display: "flex", fontFamily: "JetBrains Mono", fontSize: 19, color: "#7f899c" }}>{new URL(site.url).host}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Monogram", data: monogram, weight: 600, style: "normal" },
        { name: "Instrument Serif", data: serif, weight: 400, style: "normal" },
        { name: "Instrument Serif", data: serifItalic, weight: 400, style: "italic" },
        { name: "Inter", data: sans, weight: 400, style: "normal" },
        { name: "JetBrains Mono", data: mono, weight: 500, style: "normal" },
      ],
    },
  );
}
