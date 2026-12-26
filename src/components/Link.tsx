"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { ComponentProps } from "react";

/**
 * A link that fetches its page when someone is about to use it: under the cursor, under a finger or with
 * the keyboard focus. Left alone, Next.js fetches every page whose link scrolls into view, which on a phone
 * adds up to dozens of downloads nobody asked for. A link to a section of the page itself fetches nothing.
 */
export function Link({ href, onPointerEnter, onTouchStart, onFocus, ...rest }: Omit<ComponentProps<typeof NextLink>, "href" | "prefetch"> & { href: string }) {
  const pathname = usePathname();
  const [wanted, setWanted] = useState(false);
  const elsewhere = href.split(/[?#]/)[0] !== pathname;
  const want = () => {
    if (elsewhere && !wanted) setWanted(true);
  };
  return (
    <NextLink
      {...rest}
      href={href}
      prefetch={wanted && elsewhere ? null : false}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") want();
        onPointerEnter?.(event);
      }}
      onTouchStart={(event) => {
        want();
        onTouchStart?.(event);
      }}
      onFocus={(event) => {
        want();
        onFocus?.(event);
      }}
    />
  );
}
