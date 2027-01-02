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
  upload: <path d="M12 15.5V5M7.5 9.5 12 5l4.5 4.5M5 15.5v2A1.5 1.5 0 0 0 6.5 19h11a1.5 1.5 0 0 0 1.5-1.5v-2" />,
  download: <path d="M12 5v10.5M7.5 11l4.5 4.5L16.5 11M5 15.5v2A1.5 1.5 0 0 0 6.5 19h11a1.5 1.5 0 0 0 1.5-1.5v-2" />,
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14" rx="2.2" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
  arch: (
    <>
      <path d="M4 20v-7a8 8 0 0 1 16 0v7h-4.5v-7a3.5 3.5 0 0 0-7 0v7z" />
      <path d="M10.6 5.2 11 9.6M13.4 5.2 13 9.6" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 14.5v2" />
    </>
  ),
  file: (
    <>
      <path d="M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-9.5A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z" />
      <path d="M14 3.5V8h4M8.5 12.5h7M8.5 16h5" />
    </>
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  "arrow-up": <path d="M7 17 17 7M8 7h9v9" />,
  "arrow-down": <path d="M12 5v14M6 13l6 6 6-6" />,
  chevron: <path d="m6 9.5 6 6 6-6" />,
  spin: <path d="M4.5 12a7.5 7.5 0 0 1 13-5.1L20 9.5M20 4.5v5h-5M19.5 12a7.5 7.5 0 0 1-13 5.1L4 14.5M4 19.5v-5h5" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.6 2.6 3.8 5.4 3.8 8.5s-1.2 5.9-3.8 8.5c-2.6-2.6-3.8-5.4-3.8-8.5s1.2-5.9 3.8-8.5z" />
    </>
  ),
  inbox: (
    <>
      <path d="M4 13.5 6.2 6h11.6L20 13.5V19H4z" />
      <path d="M4 13.5h4.5l1.2 2.5h4.6l1.2-2.5H20" />
    </>
  ),
  users: (
    <>
      <circle cx="9.5" cy="8.5" r="3.2" />
      <path d="M3.5 19.5c.4-3.3 2.9-5.3 6-5.3s5.6 2 6 5.3M15.5 5.8a3 3 0 0 1 0 5.6M18 14.6c1.6.6 2.6 2 2.9 4" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4.5H6a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 6 19.5h4" />
      <path d="M14 8l4 4-4 4M18 12H9.5" />
    </>
  ),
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
  whatsapp: (
    <>
      <path d="M4 20l1.1-4A8.4 8.4 0 1 1 8.2 19z" />
      <path d="M9 8.6c-.5 3.1 3.2 6.8 6.4 6.3l.8-1.6-1.9-1-.9.8a4.6 4.6 0 0 1-2.4-2.4l.8-.9-1-1.9z" />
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
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.6" />
      <circle cx="12" cy="12" r="3.7" />
      <path d="M16.4 7.6h.01" />
    </>
  ),
  x: <path d="M5 4.5 19 19.5M18.6 4.5 5.4 19.5" />,
  tiktok: <path d="M13.2 4v11.1a3.6 3.6 0 1 1-3.6-3.6M13.2 4c.3 2.9 2.2 4.8 5 5" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  expand: <path d="M14.5 4.5h5v5M19.5 4.5l-6 6M9.5 19.5h-5v-5M4.5 19.5l6-6" />,
  shrink: <path d="M19.5 9.5h-5v-5M14.5 9.5l5.5-5.5M4.5 14.5h5v5M9.5 14.5 4 20" />,
  play: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m10.2 9.2 4.6 2.8-4.6 2.8z" />
    </>
  ),
  minus: <path d="M5 12h14" />,
  qr: (
    <>
      <rect x="4" y="4" width="6" height="6" rx="1.2" />
      <rect x="14" y="4" width="6" height="6" rx="1.2" />
      <rect x="4" y="14" width="6" height="6" rx="1.2" />
      <path d="M14 14h2.5v2.5M20 14v6h-6M17 20v-.5" />
    </>
  ),
  tag: (
    <>
      <path d="M12.6 4H19a1 1 0 0 1 1 1v6.4a1.5 1.5 0 0 1-.44 1.06l-7.1 7.1a1.5 1.5 0 0 1-2.12 0l-5.9-5.9a1.5 1.5 0 0 1 0-2.12l7.1-7.1A1.5 1.5 0 0 1 12.6 4z" />
      <path d="M16 8h.01" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 3.5h12v17l-2.4-1.6-2.4 1.6-2.4-1.6-2.4 1.6L6 18.9z" />
      <path d="M9 8h6M9 11.5h6M9 15h3.5" />
    </>
  ),
  print: (
    <>
      <path d="M7.5 8.5v-5h9v5M7.5 16.5H6A1.5 1.5 0 0 1 4.5 15v-5A1.5 1.5 0 0 1 6 8.5h12a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-1.5" />
      <path d="M7.5 13.5h9v7h-9z" />
    </>
  ),
  sliders: <path d="M4 7h10M18 7h2M4 17h4M12 17h8M14 4.5v5M8 14.5v5" />,
  spark: (
    <>
      <path d="M12 3.5 13.9 9.6 20 11.5l-6.1 1.9L12 19.5l-1.9-6.1L4 11.5l6.1-1.9z" />
    </>
  ),
};

export type IconName = keyof typeof paths;

export function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg className={`ic ${className}`.trim()} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  );
}
