import { useId } from "react";
import { motion } from "framer-motion";
import { load } from "../../data/inbound";

const NAVY = "#0F172A";
const CORAL = "#EC6B5A";
const SHADE = [1, 0.8, 0.9];

/* One unit of cargo. Parcels get a strip of tape so they read as boxes rather than containers. */
const Box = ({ i, x, y, w = 33, h = 19, r = 5, on, tone, tape, shade = 1 }) => (
  <motion.g initial={{ opacity: 0, y: -6 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.35, delay: on ? i * 0.02 : 0 }}>
    <rect x={x} y={y} width={w} height={h} rx={r} fill={on ? tone : "#EEEEF1"} opacity={on ? shade : 1} />
    {tape && on && <rect x={x + w / 2 - 2.5} y={y} width="5" height={h} fill="#fff" opacity="0.4" />}
  </motion.g>
);

const Wheel = ({ cx, cy }) => <g><circle cx={cx} cy={cy} r="11.5" fill={NAVY} stroke="#fff" strokeWidth="3" /><circle cx={cx} cy={cy} r="4.5" fill="#CBD5E1" /></g>;

const Defs = ({ id, children }) => (
  <defs>
    <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#334155" /><stop offset="1" stopColor={NAVY} /></linearGradient>
    <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#CBD5E1" stopOpacity="0" /><stop offset="0.5" stopColor="#CBD5E1" /><stop offset="1" stopColor="#CBD5E1" stopOpacity="0" /></linearGradient>
    {children}
  </defs>
);
const Ground = ({ id, y }) => <rect x="20" y={y} width="600" height="2" rx="1" fill={`url(#${id}-fade)`} />;

/* Container ship: four bays of three stacks, each three high, filled stack by stack from the stern */
const HULL = "M14 92 H592 L634 78 C630 96 622 108 608 114 C602 117 596 118 588 118 H44 C28 118 18 108 14 92 Z";
const wave = (y) => `M20 ${y} ${"q12.5 -5 25 0 t25 0 ".repeat(12)}`;
const Vessel = ({ id, filled, tone }) => (
  <>
    <Defs id={id}><clipPath id={`${id}-clip`}><path d={HULL} /></clipPath></Defs>
    <path d="M44 34 V16 M38 21 H50" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
    <path d="M57 36 V24 a3 3 0 0 1 3 -3 h8 a3 3 0 0 1 3 3 V36 Z" fill={CORAL} />
    <rect x="57" y="26" width="14" height="3.5" fill={NAVY} />
    <rect x="32" y="34" width="40" height="22" rx="5" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
    <rect x="26" y="52" width="52" height="42" rx="5" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
    <rect x="37" y="40" width="30" height="6" rx="3" fill={NAVY} />
    {[63, 76].flatMap((y) => [0, 1, 2, 3].map((k) => <rect key={`${y}-${k}`} x={33 + k * 10.5} y={y} width="6.5" height="4.5" rx="1.5" fill="#94A3B8" />))}
    {Array.from({ length: 36 }, (_, i) => { const col = Math.floor(i / 3); return <Box key={i} i={i} x={92 + col * 38 + Math.floor(col / 3) * 12} y={72 - (i % 3) * 20} w={34} h={18} r={3.5} on={i < filled} tone={tone} shade={SHADE[(col + i) % 3]} />; })}
    <path d={HULL} fill={`url(#${id}-body)`} />
    <rect x="0" y="109" width="640" height="12" fill={CORAL} clipPath={`url(#${id}-clip)`} />
    <rect x="34" y="99" width="548" height="1.5" rx="0.75" fill="#fff" opacity="0.3" />
    <path d={wave(127)} fill="none" stroke={`url(#${id}-fade)`} strokeWidth="2" strokeLinecap="round" />
    <path d={wave(133)} fill="none" stroke={`url(#${id}-fade)`} strokeWidth="2" strokeLinecap="round" opacity="0.5" transform="translate(12 0)" />
  </>
);

/* Semi truck: pallets in a 13-column trailer, cab-over tractor at the front */
const TRAILER = 13 * 36.5 + 7.5;
const Truck = ({ id, filled, tone }) => {
  const x0 = 38;
  const cx = x0 + TRAILER + 8;
  return (
    <>
      <Defs id={id} />
      <rect x={x0 + 14} y="78" width={TRAILER + 40} height="5" rx="2.5" fill={NAVY} />
      <rect x={x0} y="18" width={TRAILER} height="60" rx="8" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
      {Array.from({ length: 26 }, (_, i) => <Box key={i} i={i} x={x0 + 6 + Math.floor(i / 2) * 36.5} y={i % 2 ? 25 : 47} on={i < filled} tone={tone} shade={SHADE[(Math.floor(i / 2) + i) % 3]} />)}
      <rect x={x0 + 8} y="71" width={TRAILER - 16} height="2.5" rx="1.25" fill={CORAL} />
      <path d={`M${cx + 4} 30 c0 -9 10 -13 30 -13 v13 z`} fill="#475569" />
      <path d={`M${cx} 30 h44 c12 0 17 6 20 16 l6 20 c2 3 4 6 4 10 v12 h-74 z`} fill={`url(#${id}-body)`} />
      <path d={`M${cx + 34} 37 h10 c7 0 10 4 12 10 l4 13 h-26 z`} fill="#fff" opacity="0.6" />
      <rect x={cx + 8} y="64" width="16" height="2.5" rx="1.25" fill="#fff" opacity="0.35" />
      <rect x={cx + 66} y="75" width="8" height="5" rx="2.5" fill={CORAL} />
      {[x0 + 44, x0 + 72, x0 + TRAILER - 18, cx + 50].map((w) => <Wheel key={w} cx={w} cy={90} />)}
      <Ground id={id} y={104} />
    </>
  );
};

/* Delivery van with a cut-away side: ten parcels in the cargo bay */
const Van = ({ id, filled, tone }) => (
  <>
    <Defs id={id} />
    <path d="M175 22 H387 c22 0 34 10 44 26 l8 14 c14 2 20 8 20 18 v6 H165 V32 a10 10 0 0 1 10 -10 z" fill={`url(#${id}-body)`} />
    <rect x="173" y="28" width="195" height="48" rx="7" fill="#fff" />
    {Array.from({ length: 10 }, (_, i) => <Box key={i} i={i} x={179 + Math.floor(i / 2) * 36.5} y={i % 2 ? 31 : 53} on={i < filled} tone={tone} tape />)}
    <path d="M378 29 h10 c16 0 26 8 34 20 l5 8 h-49 z" fill="#fff" opacity="0.6" />
    <rect x="378" y="64" width="14" height="2.5" rx="1.25" fill="#fff" opacity="0.4" />
    <rect x="165" y="80" width="294" height="2.5" fill={CORAL} />
    <rect x="451" y="70" width="8" height="5" rx="2.5" fill="#FDE68A" />
    {[217, 413].map((w) => <Wheel key={w} cx={w} cy={88} />)}
    <Ground id={id} y={102} />
  </>
);

const KIND = { ocean: [Vessel, 36, "0 0 640 138"], truck: [Truck, 26, "0 0 640 108"], parcel: [Van, 10, "0 0 640 108"] };

/* Load drawn as the vehicle that carries it: a ship for ocean, a truck for road, a van for parcel */
export const ShipFill = ({ cbm, lclLimit, mode = "ocean", testId }) => {
  const id = useId().replace(/:/g, "");
  const l = load(cbm, lclLimit, mode);
  const [Art, slots, box] = KIND[mode];
  const filled = Math.max(cbm > 0 ? 1 : 0, Math.round((l.pct / 100) * slots));
  const tone = l.pct >= 75 ? "#10B981" : l.pct >= 40 ? "#64748B" : CORAL;
  return (
    <div data-testid={testId} data-mode={mode}>
      <div className="mb-2 flex items-end justify-between gap-3">
        <span className="rounded-full bg-slate-900 px-2.5 py-1 font-mono text-[11px] font-medium text-white">{l.type}</span>
        <span className="text-right leading-tight"><span className="text-lg font-semibold tabular-nums text-slate-950" data-testid={testId && `${testId}-pct`}>{l.pct}%</span> <span className="text-[13px] font-light text-slate-500">of {l.unit}</span></span>
      </div>
      <svg viewBox={box} className="block w-full" role="img" aria-label={`${l.pct}% full, ${l.type}`}><Art id={id} filled={filled} tone={tone} /></svg>
    </div>
  );
};
