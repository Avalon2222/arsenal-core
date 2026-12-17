import { site } from "@/content/site";

/** The company initials set in a Didone face, the same mark used for the favicon and social image. */
export function Monogram({ className = "brand-mark" }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <span>{site.initials}</span>
    </span>
  );
}
