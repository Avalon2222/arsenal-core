import { getImageProps } from "next/image";
import { servicesFor } from "@/content/services";
import { conceptWorkFor, demoLink, primaryService } from "@/content/work";
import type { Lang } from "@/lib/i18n";
import { workImages } from "@/lib/workImages";

/** One demo as the home page opener shows it: a stone in the arch and an entry in the room behind it. */
export type GateDemo = {
  slug: string;
  title: string;
  /** The full category line, e.g. "Website · Wedding organizer". */
  kind: string;
  /** The business or the job alone, e.g. "Wedding organizer". */
  label: string;
  /** Service slug the demo is filed under. */
  group: string;
  hook: string;
  live: string;
  /** The link that opens it, in the language of the page. */
  open: string;
  /** The address as shown in the browser frame. */
  address: string;
  /** A small copy of the screenshot, and a set of small ones to pick from for a stone. */
  thumb: string;
  stone: string;
  /** A larger copy, for the view through the arch on wide screens. */
  wide: string;
  /** The screenshot for the browser frame. */
  shot: { src: string; srcSet: string };
  alt: string;
};

export type GateGroup = { slug: string; label: string };

const THUMB_WIDTH = 640;
const WIDE_WIDTH = 1200;
const STONE_WIDTHS = [256, 384, 640, 828];
const SHOT_SIZES = "(min-width: 960px) 680px, 100vw";

/** Every concept project that has a screenshot, with the image addresses the opener needs. */
export function gateDemos(lang: Lang): GateDemo[] {
  return conceptWorkFor(lang).flatMap((item) => {
    const image = item.image ? workImages[item.image] : undefined;
    if (!image) return [];
    const { props } = getImageProps({ src: image, alt: "", sizes: SHOT_SIZES });
    const small = getImageProps({ src: image, alt: "", sizes: "320px" }).props.srcSet || "";
    const sized = (width: number) => small.split(", ").find((entry) => entry.endsWith(` ${width}w`))?.split(" ")[0] ?? props.src;
    return [
      {
        slug: item.slug,
        title: item.title,
        kind: item.kind,
        label: item.kind.split(" · ").pop() || item.kind,
        group: primaryService(item),
        hook: item.hook,
        live: item.live,
        open: demoLink(item.live, lang),
        address: item.live.replace(/^https?:\/\//, "").replace(/\/$/, ""),
        thumb: sized(THUMB_WIDTH),
        stone: small.split(", ").filter((entry) => STONE_WIDTHS.some((width) => entry.endsWith(` ${width}w`))).join(", "),
        wide: sized(WIDE_WIDTH),
        shot: { src: props.src, srcSet: props.srcSet || "" },
        alt: item.imageAlt ?? "",
      },
    ];
  });
}

/** The services that have at least one demo, in the order of the services list. */
export function gateGroups(lang: Lang, demos: GateDemo[]): GateGroup[] {
  return servicesFor(lang)
    .filter((service) => demos.some((demo) => demo.group === service.slug))
    .map((service) => ({ slug: service.slug, label: service.shortName }));
}
