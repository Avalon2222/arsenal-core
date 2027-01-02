/**
 * What the package builder needs to know about each choice, in one language, small enough to
 * send to the browser. Prices come from content/pricing.ts on both sides; the words come from
 * the service pages so the two never disagree.
 */
import { CARE_IDS, POST_COUNTS, SINGLE_IDS, pricingFor } from "../content/pricing.ts";
import type { CareId, PostCount, SingleId, VideoId } from "../content/pricing.ts";
import { carePlansFor, projectServicesFor, videoServiceFor } from "../content/services.ts";
import type { Lang } from "./i18n.ts";

export type BuilderChoice = { id: string; name: string; meta: string; bestFor: string; features: string[]; slug: string };

export type BuilderData = {
  services: (BuilderChoice & { id: SingleId })[];
  video: (BuilderChoice & { id: Exclude<VideoId, "none"> })[];
  posts: (BuilderChoice & { count: PostCount })[];
  care: (BuilderChoice & { id: CareId })[];
};

export function builderData(lang: Lang): BuilderData {
  const t = pricingFor(lang);
  const services = projectServicesFor(lang);
  const video = videoServiceFor(lang);
  const care = carePlansFor(lang);
  return {
    services: SINGLE_IDS.map((id) => {
      const service = services.find((item) => item.slug === id)!;
      const pack = service.packages[0]!;
      return { id, slug: service.slug, name: t.single[id], meta: pack.meta, bestFor: pack.bestFor, features: pack.features.slice(0, 4) };
    }),
    video: (["one", "monthly"] as const).map((id) => {
      const pack = video.packages.find((item) => item.id === id)!;
      return { id, slug: video.slug, name: pack.name, meta: pack.meta, bestFor: pack.bestFor, features: pack.features.slice(0, 3) };
    }),
    posts: POST_COUNTS.map((count) => {
      const pack = video.packages.find((item) => item.id === `posts-${count}`)!;
      return { id: pack.id, count, slug: video.slug, name: pack.name, meta: pack.meta, bestFor: pack.bestFor, features: pack.features.slice(0, 3) };
    }),
    care: CARE_IDS.map((id) => {
      const pack = care.packages.find((item) => item.id === id)!;
      return { id, slug: care.slug, name: pack.name, meta: pack.meta, bestFor: pack.bestFor, features: pack.features.slice(0, 3) };
    }),
  };
}
