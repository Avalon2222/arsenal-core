import { useId } from "react";
import { GOLD_STOPS, KEYSTONE_A_PATH, KEYSTONE_PATH } from "@/lib/keystone";

/** The keystone mark drawn inline, so it stays sharp at every size. */
export function KeystoneMark() {
  const id = useId();
  const [top, mid, bottom] = GOLD_STOPS;
  return (
    <svg viewBox="8 8 48 48" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.5" stopColor={mid} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <path fill={`url(#${id})`} d={KEYSTONE_PATH} />
      <path fill="#070a12" d={KEYSTONE_A_PATH} />
    </svg>
  );
}

/** The keystone tile, the same mark used for the favicon and social image. */
export function Monogram({ className = "brand-mark" }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      <KeystoneMark />
    </span>
  );
}
