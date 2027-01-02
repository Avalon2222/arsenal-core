import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { keystoneDataUri } from "./keystone";

const font = (file: string) => readFile(join(process.cwd(), "assets/og", file));

/**
 * The keystone tile used for the favicon and the home-screen icon.
 * Phones round the corners themselves, so the home-screen version is a full square.
 */
export async function monogramIcon(size: number, fullBleed = false) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={keystoneDataUri({ frame: true, fullBleed })} width={size} height={size} alt="" />
      </div>
    ),
    { width: size, height: size },
  );
}

/** The 1200 × 630 card shown when a page is shared. `lead` may be several lines; the `em` line is the gold one. */
export async function shareImage({
  eyebrow,
  lead,
  em,
  services = "Websites · AI chatbots · Data analytics & dashboard · Workflow optimization",
}: {
  eyebrow: string;
  lead: string | string[];
  em: string;
  services?: string;
}) {
  const leads = Array.isArray(lead) ? lead : [lead];
  /** Three lines need a little less height than two. */
  const headline = leads.length > 1 ? 88 : 98;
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
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={keystoneDataUri()} width={80} height={80} alt="" />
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
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={keystoneDataUri()} width={50} height={50} alt="" />
          </div>
          <div style={{ display: "flex", fontFamily: "Monogram", fontSize: 36, letterSpacing: 7, color: "#f2c66d" }}>{site.name}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "JetBrains Mono", fontSize: 20, letterSpacing: 4, color: "#f2c66d", textTransform: "uppercase" }}>
            {eyebrow}
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 22, fontFamily: "Instrument Serif", fontSize: headline, lineHeight: 1.02, letterSpacing: -1 }}>
            {leads.map((line) => (
              <div key={line} style={{ display: "flex" }}>
                {line}
              </div>
            ))}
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
          <div style={{ display: "flex" }}>{services}</div>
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
