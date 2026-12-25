import type { StaticImageData } from "next/image";
import adam from "@/images/team/adam.webp";
import alfarez from "@/images/team/alfarez.webp";

/** Square portraits by founder id. A founder without one gets their initials instead. */
export const teamImages: Record<string, StaticImageData | undefined> = { adam, alfarez };
