"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

/**
 * A panel on the browser's own <dialog>: it keeps the focus inside, closes on Esc and on a click
 * beside it, and gives the focus back. `side` slides in from the right (from below on a phone).
 */
export function Modal({ open, onClose, label, kind = "side", children }: { open: boolean; onClose: () => void; label: string; kind?: "side" | "box" | "top"; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  // The page behind stays where it is.
  useEffect(() => {
    if (!open) return;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = overflow;
    };
  }, [open]);
  const pressed = useRef(false);
  return (
    <dialog
      ref={ref}
      className={`modal modal-${kind}`}
      aria-label={label}
      onClose={() => open && onClose()}
      onPointerDown={(event) => {
        pressed.current = event.target === ref.current;
      }}
      // Only a press that both starts and ends outside closes: selecting text and letting go outside does not.
      onClick={(event) => event.target === ref.current && pressed.current && onClose()}
    >
      {open ? <div className="modal-body">{children}</div> : null}
    </dialog>
  );
}
