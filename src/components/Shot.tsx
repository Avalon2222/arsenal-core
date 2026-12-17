import Image from "next/image";
import type { WorkItem } from "@/content/work";
import { workImages } from "@/lib/workImages";

/** A browser-frame screenshot, or a typographic cover when the project has no image. */
export function Shot({ item, sizes, priority = false }: { item: WorkItem; sizes: string; priority?: boolean }) {
  const image = item.image ? workImages[item.image] : undefined;
  const address = (item.live ?? item.code ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "");
  return (
    <>
      <span className="shot-bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <b>{address}</b>
      </span>
      {image ? (
        <Image src={image} alt={item.imageAlt ?? ""} sizes={sizes} priority={priority} placeholder="blur" />
      ) : (
        <span className="cover">
          <span>{item.hook}</span>
        </span>
      )}
    </>
  );
}
