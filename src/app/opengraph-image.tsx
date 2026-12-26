import { shareImage } from "@/lib/brandImage";
import { site } from "@/content/site";

export const alt = `${site.name}. ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return shareImage({ eyebrow: "Digital studio for every type of business and company", lead: "Digital tools that", em: "earn their keep." });
}
