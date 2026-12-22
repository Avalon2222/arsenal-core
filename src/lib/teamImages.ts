import type { StaticImageData } from "next/image";
import alfarez from "@/images/team/alfarez.webp";

/** Square portraits by founder id. A founder without one gets their initials instead. */
export const teamImages: Record<string, StaticImageData | undefined> = { alfarez };
