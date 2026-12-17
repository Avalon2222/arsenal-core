import type { ReactNode } from "react";

const paths: Record<string, ReactNode> = {
  browser: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
      <path d="M3 9h18M6.5 6.8h.01M9.2 6.8h.01" />
    </>
  ),
  chat: (
    <>
      <path d="M20 12.2c0 3.8-3.6 6.8-8 6.8-1 0-2-.15-2.9-.45L4.5 20l1.2-3.5C4.6 15.3 4 13.8 4 12.2c0-3.8 3.6-6.8 8-6.8s8 3 8 6.8z" />
      <path d="M9 12.2h.01M12 12.2h.01M15 12.2h.01" />
    </>
  ),
  chart: (
    <>
      <path d="M4 4.5v15h16" />
      <path d="M8 15.5v-4M12 15.5v-8M16 15.5v-5.5" />
    </>
  ),
  flow: (
    <>
      <rect x="3.5" y="4" width="6" height="5" rx="1.4" />
      <rect x="14.5" y="15" width="6" height="5" rx="1.4" />
      <path d="M9.5 6.5H14a3 3 0 0 1 3 3V15M14.9 12.9 17 15l2.1-2.1" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.5 5 6v5.5c0 4.2 2.9 7.4 7 9 4.1-1.6 7-4.8 7-9V6z" />
      <path d="m9.2 12.1 2 2 3.7-4" />
    </>
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  "arrow-up": <path d="M7 17 17 7M8 7h9v9" />,
  "arrow-down": <path d="M12 5v14M6 13l6 6 6-6" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  menu: <path d="M4 7.5h16M4 12h16M4 16.5h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  send: <path d="M12 19V5M6 11l6-6 6 6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  phone: (
    <>
      <path d="M20 12.2c0 3.8-3.6 6.8-8 6.8-1 0-2-.15-2.9-.45L4.5 20l1.2-3.5C4.6 15.3 4 13.8 4 12.2c0-3.8 3.6-6.8 8-6.8s8 3 8 6.8z" />
    </>
  ),
  copy: (
    <>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 19.5c1-3.4 3.7-5 7-5s6 1.6 7 5" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3.5 13.9 9.6 20 11.5l-6.1 1.9L12 19.5l-1.9-6.1L4 11.5l6.1-1.9z" />
    </>
  ),
};

const github =
  "M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z";

export type IconName = keyof typeof paths | "github";

export function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  if (name === "github") {
    return (
      <svg className={`ic ic-fill ${className}`.trim()} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d={github} />
      </svg>
    );
  }
  return (
    <svg className={`ic ${className}`.trim()} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  );
}
