"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * On a slow connection people start typing before the script has arrived. Those
 * letters show in the field while the result knows nothing about them. Once the
 * form is ready, every field that no longer holds its first value is played again.
 */
export function KeepTyped({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea").forEach((field) => {
      if (field instanceof HTMLInputElement && (field.type === "radio" || field.type === "checkbox")) {
        if (field.checked === field.defaultChecked || (field.type === "radio" && !field.checked)) return;
        field.checked = !field.checked;
        field.click();
        return;
      }
      if (field.type === "file" || field.value === field.defaultValue) return;
      const typed = field.value;
      const kind = field instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
      field.value = field.defaultValue;
      // React only hears a change that goes past its own setter.
      Object.getOwnPropertyDescriptor(kind.prototype, "value")?.set?.call(field, typed);
      field.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }, []);
  return <div ref={box}>{children}</div>;
}
