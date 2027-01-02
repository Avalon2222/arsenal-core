import type { ReactNode } from "react";

/** One grey shape of a skeleton. Width takes any CSS length, so a line can be "62%" and an icon "30px". */
export function Bone({ w = "100%", h = 12, round = false, className = "" }: { w?: number | string; h?: number | string; round?: boolean; className?: string }) {
  return <span className={`bone${round ? " bone-round" : ""}${className ? ` ${className}` : ""}`} style={{ width: w, height: h }} />;
}

/** The outline of something that is still on its way. Screen readers hear the label instead of the shapes. */
export function Bones({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <>
      <p className="sr-only" role="status">
        {label}
      </p>
      <div className={`bones${className ? ` ${className}` : ""}`} aria-hidden="true">
        {children}
      </div>
    </>
  );
}
