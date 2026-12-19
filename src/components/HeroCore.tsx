import Link from "next/link";
import { servicesFor } from "@/content/services";
import { localize } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { Icon } from "./Icon";
import { KeystoneMark } from "./Monogram";

/** Where each service sits around the core, as a percentage of the square. */
const positions: Record<string, { x: number; y: number; sx: number; sy: number }> = {
  websites: { x: 73.1, y: 10, sx: 380, sy: 52 },
  "ai-chatbots": { x: 82.2, y: 52.8, sx: 427, sy: 275 },
  "data-dashboards": { x: 65.8, y: 93.4, sx: 342, sy: 486 },
  automation: { x: 22, y: 66.2, sx: 115, sy: 344 },
  "care-plans": { x: 12.2, y: 23.5, sx: 63, sy: 122 },
};

/** The hero illustration: five services in orbit around the studio. Decorative on small screens. */
export async function HeroCore() {
  const lang = await getLang();
  const services = servicesFor(lang);
  return (
    <div className="core">
      <svg viewBox="0 0 520 520" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="spoke" gradientUnits="userSpaceOnUse" cx="260" cy="260" r="240">
            <stop offset="0.2" stopColor="#f2c66d" stopOpacity="0.55" />
            <stop offset="1" stopColor="#f2c66d" stopOpacity="0.06" />
          </radialGradient>
        </defs>
        <circle className="ring" cx="260" cy="260" r="96" />
        <circle className="ring" cx="260" cy="260" r="168" />
        <circle className="ring" cx="260" cy="260" r="240" />
        <circle className="ring-dash" cx="260" cy="260" r="204" />
        {Object.entries(positions).map(([slug, point]) => (
          <line key={slug} className="spoke" x1="260" y1="260" x2={point.sx} y2={point.sy} />
        ))}
        <path className="tick" d="M260 12v16M260 492v16M12 260h16M492 260h16" />
        <g className="orbiters">
          <circle className="sat" cx="356" cy="260" r="3.5" />
          <circle className="sat sat-dim" cx="260" cy="20" r="3" />
        </g>
        <g className="orbiters orbiters-2">
          <circle className="sat sat-dim" cx="92" cy="260" r="3" />
          <circle className="sat" cx="260" cy="500" r="3.5" />
        </g>
      </svg>
      <span className="core-center" aria-hidden="true">
        <KeystoneMark />
      </span>
      {services.map((service) => {
        const point = positions[service.slug];
        if (!point) return null;
        return (
          <Link key={service.slug} className="core-node" href={localize(lang, `/services/${service.slug}`)} style={{ left: `${point.x}%`, top: `${point.y}%` }} aria-label={service.name}>
            <i>
              <Icon name={service.icon} />
            </i>
            {service.shortName}
          </Link>
        );
      })}
    </div>
  );
}
