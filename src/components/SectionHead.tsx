import type { ReactNode } from "react";

export function SectionHead({
  number,
  label,
  title,
  children,
  id,
  aside,
  after,
}: {
  number?: string;
  label: string;
  title: ReactNode;
  children?: ReactNode;
  id?: string;
  aside?: ReactNode;
  /** Extra content under the heading that is not a paragraph. */
  after?: ReactNode;
}) {
  const head = (
    <>
      <p className="label">
        {number ? <span>{number}</span> : null}
        <span>{label}</span>
      </p>
      <h2 id={id}>{title}</h2>
      {children ? <p className="sub">{children}</p> : null}
      {after}
    </>
  );
  if (aside) {
    return (
      <header className="section-head section-head-row reveal">
        <div>{head}</div>
        {aside}
      </header>
    );
  }
  return <header className="section-head reveal">{head}</header>;
}
