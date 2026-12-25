import { formatNumber } from "@/lib/format";
import type { Lang } from "@/lib/i18n";

/** Page views per weekday and hour. One hue, light to dark, with the busiest cell labelled. */
export function Heatmap({ grid, lang, weekdays, empty }: { grid: number[][]; lang: Lang; weekdays: string[]; empty: string }) {
  const max = Math.max(0, ...grid.flat());
  if (!max) return <p className="card-empty">{empty}</p>;
  // Monday first, like a calendar.
  const order = [1, 2, 3, 4, 5, 6, 0];
  const hours = Array.from({ length: 24 }, (_, hour) => hour);
  let best = { day: 0, hour: 0, value: -1 };
  for (const day of order) for (const hour of hours) if (grid[day]![hour]! > best.value) best = { day, hour, value: grid[day]![hour]! };
  return (
    <div className="heat">
      <div className="heat-grid" role="img" aria-label={`${weekdays[best.day]} ${best.hour}:00, ${formatNumber(best.value, lang)}`}>
        <span />
        {hours.map((hour) => (
          <span key={hour} className="heat-hour">
            {hour % 3 === 0 ? String(hour).padStart(2, "0") : ""}
          </span>
        ))}
        {order.map((day) => (
          <HeatRow key={day} label={weekdays[day]!} values={grid[day]!} max={max} lang={lang} />
        ))}
      </div>
      <p className="heat-note">
        {lang === "id" ? "Paling ramai" : "Busiest"}: <b>{weekdays[best.day]}</b> {String(best.hour).padStart(2, "0")}:00 · {formatNumber(best.value, lang)} {lang === "id" ? "halaman" : "views"}
      </p>
    </div>
  );
}

function HeatRow({ label, values, max, lang }: { label: string; values: number[]; max: number; lang: Lang }) {
  return (
    <>
      <span className="heat-day">{label}</span>
      {values.map((value, hour) => (
        <span key={hour} className="heat-cell" style={{ opacity: value ? 0.18 + (value / max) * 0.82 : 0 }} title={`${label} ${String(hour).padStart(2, "0")}:00 · ${formatNumber(value, lang)}`} />
      ))}
    </>
  );
}
