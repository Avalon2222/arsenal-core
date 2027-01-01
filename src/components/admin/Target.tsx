"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Icon } from "@/components/Icon";
import { MAX_TARGET } from "@/lib/analytics/board";
import { targetAction } from "@/lib/auth/admin-actions";
import type { Lang } from "@/lib/i18n";
import { adminText } from "./text";

/** Minus and plus for the number of deals a month should bring. Saved a moment after the last press. */
export function TargetStepper({ target, lang }: { target: number; lang: Lang }) {
  const t = adminText[lang].target;
  const [value, setValue] = useState(target);
  const [saving, start] = useTransition();
  const timer = useRef(0);
  useEffect(() => {
    if (!timer.current) setValue(target);
  }, [target]);
  const change = (next: number) => {
    setValue(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = 0;
      start(() => targetAction(next));
    }, 500);
  };
  return (
    <div className="stepper" role="group" aria-label={t.change}>
      <span>{t.change}</span>
      <button type="button" onClick={() => change(value - 1)} disabled={value <= 1} aria-label={t.less}>
        <Icon name="minus" />
      </button>
      <output aria-live="polite" data-busy={saving || undefined}>
        {value}
      </output>
      <button type="button" onClick={() => change(value + 1)} disabled={value >= MAX_TARGET} aria-label={t.more}>
        <Icon name="plus" />
      </button>
    </div>
  );
}
