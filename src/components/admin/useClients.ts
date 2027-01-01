"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { startTransition, useCallback, useEffect, useOptimistic, useState } from "react";
import { clientDeleteAction, clientUpdateAction } from "@/lib/auth/admin-actions";
import type { Brief, BriefPatch } from "@/lib/analytics/queries";

/** What the server will work out from the patch, guessed early so the cards do not jump twice. */
function withPatch(brief: Brief, patch: BriefPatch): Brief {
  const next = { ...brief, ...patch } as Brief;
  if (patch.status && patch.status !== brief.status) next.wonAt = patch.status === "won" ? (brief.wonAt ?? new Date().toISOString()) : null;
  return next;
}

/**
 * The clients as the founder sees them: a change shows at once, and gives way to what the server
 * stored as soon as that arrives. A change that did not get through falls back and says so.
 */
export function useClients(stored: Brief[]) {
  const [clients, apply] = useOptimistic(stored, (list: Brief[], { id, patch }: { id: number; patch: BriefPatch | null }) => (patch ? list.map((brief) => (brief.id === id ? withPatch(brief, patch) : brief)) : list.filter((brief) => brief.id !== id)));
  const [failed, setFailed] = useState(false);
  const change = useCallback(
    (id: number, patch: BriefPatch) =>
      new Promise<boolean>((done) => {
        startTransition(async () => {
          apply({ id, patch });
          const ok = await clientUpdateAction(id, patch).then(
            (result) => result.ok,
            () => false,
          );
          setFailed(!ok);
          done(ok);
        });
      }),
    [apply],
  );
  const remove = useCallback(
    (id: number) =>
      startTransition(async () => {
        apply({ id, patch: null });
        await clientDeleteAction(id).then(
          () => setFailed(false),
          () => setFailed(true),
        );
      }),
    [apply],
  );
  return { clients, change, remove, failed };
}

/** Which client is open, kept in the address: a link opens the same client, and Back closes it. */
export function useOpenClient(): [number | null, (id: number | null) => void] {
  const pathname = usePathname();
  const params = useSearchParams();
  const id = Number(params.get("client")) || null;
  const open = useCallback(
    (next: number | null) => {
      const query = new URLSearchParams(window.location.search);
      if (next) query.set("client", String(next));
      else query.delete("client");
      window.history[next ? "pushState" : "replaceState"](null, "", `${window.location.pathname}${query.size ? `?${query}` : ""}`);
    },
    [],
  );
  // Older links, such as those in emails, point at #brief-12.
  useEffect(() => {
    const old = /^#brief-(\d+)$/.exec(window.location.hash);
    if (!old) return;
    // The router starts following the address after this effect, so wait for it.
    const later = window.setTimeout(() => window.history.replaceState(null, "", `${window.location.pathname}?client=${old[1]}`));
    return () => window.clearTimeout(later);
  }, [pathname]);
  return [id, open];
}
