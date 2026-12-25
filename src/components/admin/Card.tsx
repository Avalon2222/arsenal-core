import type { ReactNode } from "react";

/** A titled box on the dashboard grid. `span` widens it on large screens. */
export function Card({ title, sub, children, span = 1, action }: { title: string; sub?: string; children: ReactNode; span?: 1 | 2 | 3; action?: ReactNode }) {
  return (
    <section className={`card card-span-${span}`}>
      <header className="card-head">
        <div>
          <h2>{title}</h2>
          {sub ? <p>{sub}</p> : null}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
