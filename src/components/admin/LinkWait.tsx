"use client";

import { useLinkStatus } from "next/link";

/** A glint over a link of the dashboard while the numbers or the chat behind it are being fetched. Goes inside the link. */
export function LinkWait() {
  const { pending } = useLinkStatus();
  return <span className="link-wait" data-on={pending || undefined} aria-hidden="true" />;
}
