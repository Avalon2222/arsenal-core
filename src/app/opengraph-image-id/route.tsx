import { shareImage } from "@/lib/brandImage";

export const dynamic = "force-static";

/** The share card for the Indonesian pages. The English one is app/opengraph-image.tsx. */
export function GET() {
  return shareImage({
    eyebrow: "Untuk semua jenis bisnis dan perusahaan",
    lead: ["Sovereign.", "Professional."],
    em: "Precise.",
    services: "Website · Chatbot AI · Data analytics & dashboard · Workflow optimization",
  });
}
