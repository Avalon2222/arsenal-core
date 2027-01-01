import { KEYSTONE_A_PATH } from "@/lib/keystone";

const CX = 180;
const CY = 168;
const INNER = 92;
const OUTER = 148;
/** Half the angle the keystone takes, in degrees from the top. */
const KEY = 13;

const at = (radius: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  return `${(CX + radius * Math.sin(a)).toFixed(2)} ${(CY - radius * Math.cos(a)).toFixed(2)}`;
};
/** A wedge of the ring between two angles, measured clockwise from the top. */
const wedge = (from: number, to: number) => `M${at(OUTER, from)}A${OUTER} ${OUTER} 0 0 1 ${at(OUTER, to)}L${at(INNER, to)}A${INNER} ${INNER} 0 0 0 ${at(INNER, from)}Z`;

export type Stone = { path: string; x: number; y: number; key: boolean };

/**
 * The stones of an arch in the order a mason lays them: from both feet upwards, left first,
 * and the keystone at the very end. One stone is one deal, so `count` is the target.
 */
export function stonesOf(count: number): Stone[] {
  const sides = Math.max(0, count - 1);
  const left = Math.ceil(sides / 2);
  const right = Math.floor(sides / 2);
  const stones: Stone[] = [];
  for (let row = 0; row < left; row++) {
    for (const side of [-1, 1]) {
      const rows = side < 0 ? left : right;
      if (row >= rows) continue;
      const step = (90 - KEY) / rows;
      const low = 90 - row * step;
      const high = low - step;
      const middle = (((low + high) / 2) * Math.PI) / 180;
      const radius = (INNER + OUTER) / 2;
      stones.push({ path: side < 0 ? wedge(-low, -high) : wedge(high, low), x: CX + side * radius * Math.sin(middle), y: CY - radius * Math.cos(middle), key: false });
    }
  }
  const half = (radius: number) => radius * Math.tan((KEY * Math.PI) / 180);
  const top = OUTER + 14;
  const bottom = INNER - 9;
  stones.push({ path: `M${(CX - half(top)).toFixed(2)} ${CY - top}H${(CX + half(top)).toFixed(2)}L${(CX + half(bottom)).toFixed(2)} ${CY - bottom}H${(CX - half(bottom)).toFixed(2)}Z`, x: CX, y: CY - (top + bottom) / 2, key: true });
  return stones;
}

/** The month as an arch: laid stones are deals, the dashed ones are still to come. */
export function Arch({ target, names, label, emptyLabel, big, small }: { target: number; names: string[]; label: string; emptyLabel: string; big: string; small: string }) {
  const stones = stonesOf(target);
  const laid = Math.min(names.length, target);
  const bare = target === 1 ? [-1, 1] : target === 2 ? [1] : [];
  return (
    <svg className="vault" viewBox="0 0 360 214" role="img" aria-label={label}>
      <defs>
        <linearGradient id="arch-stone" x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#f3ecdc" />
          <stop offset="0.55" stopColor="#d9ccb0" />
          <stop offset="1" stopColor="#ab9a78" />
        </linearGradient>
        <linearGradient id="arch-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8dc96" />
          <stop offset="0.5" stopColor="#f2c66d" />
          <stop offset="1" stopColor="#c8943c" />
        </linearGradient>
        <linearGradient id="arch-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2740" />
          <stop offset="1" stopColor="#111829" />
        </linearGradient>
        {/* Veins: the same noise for every stone, drawn once over the whole arch. */}
        <filter id="arch-marble" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.016 0.024" numOctaves="5" seed="4" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.34  0 0 0 0 0.27  0 0 0 0 0.17  1 0 0 0 0" result="height" />
          <feComponentTransfer in="height" result="veins">
            <feFuncA type="table" tableValues="0 0 0 0 0 0.06 0.1 0.18 0.62 0.1 0.04 0.1 0.4 0.05 0 0 0 0 0" />
          </feComponentTransfer>
          <feComposite in="veins" in2="SourceGraphic" operator="in" result="cut" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="cut" />
          </feMerge>
        </filter>
      </defs>
      <g className="vault-ground">
        <path d="M6 200H354" />
        {[-1, 1].map((side) => (
          <g key={side}>
            <rect x={CX + side * ((INNER + OUTER) / 2) - 37} y={CY + 2} width="74" height="11" rx="2" fill="url(#arch-base)" />
            <rect x={CX + side * ((INNER + OUTER) / 2) - 31} y={CY + 15} width="62" height="17" rx="1.5" fill="url(#arch-base)" />
          </g>
        ))}
        {bare.map((side) => (
          <path key={side} d={side < 0 ? wedge(-90, -KEY) : wedge(KEY, 90)} fill="url(#arch-base)" />
        ))}
      </g>
      <g className="vault-plan">
        {stones.slice(laid).map((stone, index) => (
          <path key={laid + index} d={stone.path} className={stone.key ? "is-key" : undefined}>
            <title>{emptyLabel}</title>
          </path>
        ))}
      </g>
      <g className="vault-stones" filter="url(#arch-marble)">
        {stones.slice(0, laid).map((stone, index) =>
          stone.key ? null : (
            <path key={index} d={stone.path} fill="url(#arch-stone)" style={{ animationDelay: `${120 + index * 90}ms` }}>
              <title>{names[index]}</title>
            </path>
          ),
        )}
      </g>
      {laid === target ? (
        <g className="vault-key" style={{ animationDelay: `${200 + laid * 90}ms` }}>
          <title>{names[target - 1]}</title>
          <path d={stones[target - 1]!.path} fill="url(#arch-gold)" />
          <path d={KEYSTONE_A_PATH} fill="#17130a" transform={`translate(${CX - 47.5} ${CY - 170}) scale(1.48)`} />
        </g>
      ) : null}
      <text x={CX} y={CY - 6} className="vault-big">
        {big}
      </text>
      <text x={CX} y={CY + 16} className="vault-small">
        {small}
      </text>
    </svg>
  );
}
