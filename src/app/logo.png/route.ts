import { monogramIcon } from "@/lib/brandImage";

export const dynamic = "force-static";

/** The logo at a lasting address, for search engines and anyone who links to the studio. */
export function GET() {
  return monogramIcon(512, true);
}
