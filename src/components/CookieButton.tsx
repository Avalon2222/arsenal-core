"use client";

import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import { useLang } from "./LangProvider";

const OPEN_EVENT = "adfa:cookies";
const TEXT = { en: "Cookie settings", id: "Pengaturan cookie" };

/** Opens the cookie settings from the footer and the privacy policy. */
export function CookieButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      {TEXT[useLang()]}
    </button>
  );
}

type Panel = ComponentType<{ onClose: () => void }>;

/** The panel itself is fetched when someone asks for it. */
export function CookieRoot() {
  const [Panel, setPanel] = useState<Panel | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onOpen = () => {
      setOpen(true);
      import("./CookieSettings").then(
        (module) => setPanel(() => module.CookieSettings),
        () => setOpen(false),
      );
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);
  return Panel && open ? <Panel onClose={() => setOpen(false)} /> : null;
}
