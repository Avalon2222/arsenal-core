import type { ReactNode } from "react";

/** The title of a page, and whatever it can do on the right. */
export function PageHead({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <header className="dash-head">
      <div>
        <h1>{title}</h1>
        {lead ? <p className="lead">{lead}</p> : null}
      </div>
      {children ? <div className="dash-tools">{children}</div> : null}
    </header>
  );
}

/** One number with a small line under it. */
export function Tile({ label, value, note, lead = false }: { label: string; value: ReactNode; note?: string; lead?: boolean }) {
  return (
    <div className={`tile${lead ? " tile-lead" : ""}`}>
      <p className="tile-label">{label}</p>
      <p className="tile-value">{value}</p>
      {note ? <p className="tile-delta">{note}</p> : null}
    </div>
  );
}
