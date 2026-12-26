"use client";

import { useEffect, useState } from "react";
import { pricingFor } from "@/content/pricing";
import type { Lang } from "@/lib/i18n";

/**
 * The launch places still open, read from the dashboard's count of won briefs. Nothing is shown
 * until the real number has arrived, and nothing at all once the places are gone.
 */
export function LaunchPlaces({ lang }: { lang: Lang }) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/launch")
      // The answer is read even when it is an error, so the connection is given back straight away.
      .then((response) => response.json().then((data) => (response.ok ? data : null), () => null))
      .then((data: { left?: unknown } | null) => {
        if (alive && data && typeof data.left === "number" && data.left > 0) setLeft(data.left);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  if (left === null) return null;
  return (
    <p className="ticket-left" role="status">
      <i aria-hidden="true" />
      {pricingFor(lang).placesLeft(left)}
    </p>
  );
}
