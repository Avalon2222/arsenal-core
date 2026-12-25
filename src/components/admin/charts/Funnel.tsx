import type { Funnel as FunnelData } from "@/lib/analytics/queries";
import { formatNumber } from "@/lib/format";
import type { Lang } from "@/lib/i18n";

/** Four steps from a visit to a sent brief, each as a share of all visits. */
export function Funnel({ data, lang, labels, empty }: { data: FunnelData; lang: Lang; labels: Record<keyof FunnelData, string>; empty: string }) {
  if (!data.visits) return <p className="card-empty">{empty}</p>;
  const steps = (["visits", "contact", "built", "sent"] as const).map((key) => ({ key, value: data[key], share: Math.round((data[key] / data.visits) * 100) }));
  return (
    <ol className="funnel">
      {steps.map((step, index) => (
        <li key={step.key}>
          <span className="funnel-name">{labels[step.key]}</span>
          <span className="funnel-track" aria-hidden="true">
            <span className="funnel-fill" style={{ width: `${Math.max(1.5, step.share)}%`, opacity: 1 - index * 0.18 }} />
          </span>
          <span className="funnel-value">
            <b>{formatNumber(step.value, lang)}</b>
            <small>{step.share}%</small>
          </span>
        </li>
      ))}
    </ol>
  );
}
