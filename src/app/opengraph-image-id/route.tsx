import { shareImage } from "@/lib/brandImage";

export const dynamic = "force-static";

/** The share card for the Indonesian pages. The English one is app/opengraph-image.tsx. */
export function GET() {
  return shareImage({
    eyebrow: "Untuk semua jenis bisnis dan perusahaan",
    lead: "Teknologi digital yang",
    em: "benar-benar menghasilkan.",
    services: "Website · Chatbot AI · Data analytics & dashboard · Workflow optimization",
  });
}
