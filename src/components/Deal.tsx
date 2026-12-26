import { discountOf, formatIdr, LAUNCH_CLIENTS, pricingFor } from "@/content/pricing";
import type { Money } from "@/content/pricing";
import type { Lang } from "@/lib/i18n";
import { KEYSTONE_PATH } from "@/lib/keystone";
import { Icon } from "./Icon";
import { LaunchPlaces } from "./LaunchPlaces";
import { RollPrice } from "./RollPrice";
import "./deal.css";

/** Two brush strokes across a price. They are drawn by sliding a clip over them, so they scale to any width. */
const STROKES = ["M.6 14.7C24 11.9 62 6.8 99 .9c.9-.1.9 1.6.1 1.9C63 9.8 27 15.2 1 18.1c-.8.1-1.2-3.2-.4-3.4Z", "M34 16.9C56 14.6 78 11.4 97.4 7.9c.6-.1.6.7 0 .9C79 12.6 57 15.9 34.2 17.8c-.5 0-.7-.8-.2-.9Z"];

/** A regular price, crossed out by hand. `live` draws the stroke as soon as it appears instead of waiting for the scroll. */
export function Was({ amount, lang, label, live = false }: { amount: number; lang: Lang; label?: string; live?: boolean }) {
  return (
    <s className={`was${live ? " is-live" : ""}`}>
      <span className="sr">{label ?? pricingFor(lang).regular}: </span>
      {formatIdr(amount, lang)}
      <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {STROKES.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    </s>
  );
}

/** The percentage on a small tag, for lists and cards without room for the seal. */
export function CutTag({ price }: { price: Money }) {
  const cut = discountOf(price);
  return cut ? <span className="cut-tag">−{cut.percent}%</span> : null;
}

/** The percentage stamped on a keystone, the stone of the logo. */
function Seal({ percent, word }: { percent: number; word: string }) {
  return (
    <svg className="deal-seal" viewBox="12 9 40 45" aria-hidden="true" focusable="false">
      <path className="seal-stone" d={KEYSTONE_PATH} />
      <path className="seal-edge" d={KEYSTONE_PATH} transform="translate(32 31) scale(.9) translate(-32 -31)" />
      <text className="seal-word" x="32" y="21.8" textAnchor="middle">
        {word.toUpperCase()}
      </text>
      <text className="seal-percent" x="32" y="34.2" textAnchor="middle">
        {percent}%
      </text>
    </svg>
  );
}

type DealProps = {
  lang: Lang;
  price: Money;
  /** Stands above the price to pay. */
  label: string;
  /** What the crossed-out figure is, when it is not our regular price. */
  wasLabel?: string;
  period?: string;
  size?: "lg" | "md" | "sm";
  /** Counts down from the regular price to the launch price when it scrolls into view. */
  roll?: boolean;
  live?: boolean;
};

/**
 * A discount, shown as one: the regular price struck through by hand, the percentage on a seal,
 * the price to pay in gold and the saving in full. Everything is in the page from the start;
 * the motion only plays on top of it.
 */
export function Deal({ lang, price, label, wasLabel, period, size = "md", roll = false, live = false }: DealProps) {
  const p = pricingFor(lang);
  const cut = discountOf(price);
  const now = formatIdr(price.launch, lang);
  if (!cut) return null;
  return (
    <div className={`deal deal-${size}${live ? " is-live" : ""}`}>
      <div className="deal-was">
        {/* Small cards keep the short label; the note beside them says when the regular price starts. */}
        <small>{wasLabel ?? (size === "sm" ? p.regular : p.regularFrom)}</small>
        <Was amount={price.regular} lang={lang} label={wasLabel ?? p.regularFrom} live={live} />
      </div>
      <Seal percent={cut.percent} word={p.sealWord} />
      <div className="deal-pay">
        <small>{label}</small>
        <strong className="deal-now">{roll ? <RollPrice from={price.regular} to={price.launch} lang={lang} /> : now}</strong>
        {period ? <span className="deal-period">{period}</span> : null}
      </div>
      <p className="deal-save">
        <Icon name="spark" />
        <span>
          {p.save} <strong>{formatIdr(cut.saved, lang)}</strong>
        </span>
      </p>
    </div>
  );
}

/** The ticket above the packages: the largest saving, who it is for and what comes with it. */
export function LaunchTicket({ lang, percent }: { lang: Lang; percent: number }) {
  const { ticket } = pricingFor(lang);
  return (
    <aside className="ticket" aria-label={ticket.title}>
      <p className="ticket-cut">
        <small>{ticket.upTo}</small>
        <strong>{percent}%</strong>
      </p>
      <div className="ticket-body">
        <p className="ticket-title">{ticket.title}</p>
        <p>{ticket.text}</p>
        <p className="ticket-perk">
          <Icon name="check" />
          {ticket.perk}
        </p>
        <LaunchPlaces lang={lang} />
      </div>
      <p className="ticket-count" aria-hidden="true">
        <b>{LAUNCH_CLIENTS}</b>
        <small>{lang === "id" ? "klien pertama" : "first clients"}</small>
      </p>
    </aside>
  );
}
