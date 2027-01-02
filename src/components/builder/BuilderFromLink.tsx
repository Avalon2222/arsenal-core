"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { ComponentProps } from "react";
import { isCurrency, selectionFromParams } from "@/content/pricing";
import { PackageBuilder } from "./PackageBuilder";

/**
 * The builder with the package named in the address (?bundle=…&video=…). It is read in the browser, so
 * the page itself is the same for everyone and comes ready-made from the nearest server.
 */
export function BuilderFromLink(props: Omit<ComponentProps<typeof PackageBuilder>, "initial" | "initialCurrency">) {
  const params = useSearchParams();
  // Only the address the page was opened with counts: from then on the builder writes the address itself.
  const [start] = useState(() => {
    const currency = (params.get("currency") || "").toUpperCase();
    return { initial: selectionFromParams(new URLSearchParams(params)), initialCurrency: isCurrency(currency) ? currency : undefined };
  });
  return <PackageBuilder {...props} {...start} />;
}
