import { useId } from "react";
import { motion } from "framer-motion";
import { load } from "../../data/inbound";

const COLS = 14;
const SLOTS = COLS * 2;
const HULL = "M8 72 H604 L638 62 C634 84 616 97 592 97 H46 C26 97 13 87 8 72 Z";

/* Container load drawn as a cargo ship: each box on deck is a share of the space, filled from the stern */
export const ShipFill = ({ cbm, lclLimit, testId }) => {
  const id = useId().replace(/:/g, "");
  const l = load(cbm, lclLimit);
  const filled = Math.max(cbm > 0 ? 1 : 0, Math.round((l.pct / 100) * SLOTS));
  const tone = l.pct >= 75 ? "#10B981" : l.pct >= 40 ? "#64748B" : "#EC6B5A";
  return (
    <div data-testid={testId}>
      <div className="mb-2 flex items-end justify-between gap-3">
        <span className="rounded-full bg-slate-900 px-2.5 py-1 font-mono text-[11px] font-medium text-white">{l.type}</span>
        <span className="text-right leading-tight"><span className="text-lg font-semibold tabular-nums text-slate-950" data-testid={testId && `${testId}-pct`}>{l.pct}%</span> <span className="text-[13px] font-light text-slate-500">of {l.unit}</span></span>
      </div>
      <svg viewBox="0 0 640 106" className="block w-full" role="img" aria-label={`${l.pct}% full, ${l.type}`}>
        <defs>
          <linearGradient id={`${id}-hull`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3F3F46" /><stop offset="1" stopColor="#18181B" /></linearGradient>
          <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#CBD5E1" stopOpacity="0" /><stop offset="0.5" stopColor="#CBD5E1" /><stop offset="1" stopColor="#CBD5E1" stopOpacity="0" /></linearGradient>
          <clipPath id={`${id}-clip`}><path d={HULL} /></clipPath>
        </defs>
        <rect x="46" y="14" width="3" height="14" rx="1.5" fill="#A1A1AA" />
        <rect x="26" y="26" width="46" height="50" rx="9" fill="#27272A" />
        <rect x="33" y="35" width="32" height="7" rx="3.5" fill="#fff" opacity="0.55" />
        {Array.from({ length: SLOTS }, (_, i) => {
          const on = i < filled;
          return (
            <motion.rect key={i} x={84 + Math.floor(i / 2) * 36.5} y={i % 2 ? 28 : 50} width="33" height="19" rx="5" fill={on ? tone : "#EFEFF1"}
              initial={{ opacity: 0, y: -6 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.35, delay: on ? i * 0.02 : 0 }} />
          );
        })}
        <path d={HULL} fill={`url(#${id}-hull)`} />
        <rect x="0" y="92" width="640" height="6" fill="#EC6B5A" clipPath={`url(#${id}-clip)`} />
        <rect x="0" y="100" width="640" height="2" rx="1" fill={`url(#${id}-sea)`} />
        <rect x="150" y="104" width="340" height="2" rx="1" fill={`url(#${id}-sea)`} opacity="0.6" />
      </svg>
    </div>
  );
};
