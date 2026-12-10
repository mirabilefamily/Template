import { motion } from "framer-motion";
import { load } from "../../data/inbound";

const COLS = 14;
const SLOTS = COLS * 2;

/* Container load drawn as a cargo ship: each box on deck is a share of the space, filled from the stern */
export const ShipFill = ({ cbm, lclLimit, testId }) => {
  const l = load(cbm, lclLimit);
  const filled = Math.max(cbm > 0 ? 1 : 0, Math.round((l.pct / 100) * SLOTS));
  const tone = l.pct >= 75 ? "#10B981" : l.pct >= 40 ? "#64748B" : "#EC6B5A";
  return (
    <div data-testid={testId}>
      <div className="mb-1 flex items-end justify-between gap-3">
        <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-medium text-slate-700">{l.type}</span>
        <span className="text-right leading-tight"><span className="text-lg font-semibold tabular-nums text-slate-950" data-testid={testId && `${testId}-pct`}>{l.pct}%</span> <span className="text-[13px] font-light text-slate-500">of {l.unit}</span></span>
      </div>
      <svg viewBox="0 0 640 122" className="block w-full" role="img" aria-label={`${l.pct}% full, ${l.type}`}>
        <rect x="40" y="26" width="10" height="16" rx="2" fill="#EC6B5A" />
        <path d="M28 40 H72 a4 4 0 0 1 4 4 V82 H24 V44 a4 4 0 0 1 4 -4 Z" fill="#3F3F46" />
        {[0, 1, 2].map((i) => <rect key={i} x={32 + i * 13} y="48" width="9" height="7" rx="1.5" fill="#E4E4E7" />)}
        {Array.from({ length: SLOTS }, (_, i) => {
          const col = Math.floor(i / 2);
          const on = i < filled;
          return (
            <motion.rect key={i} x={86 + col * 36} y={i % 2 ? 34 : 58} width="32" height="21" rx="3" fill={on ? tone : "#F4F4F5"} stroke={on ? "none" : "#D4D4D8"} strokeDasharray={on ? undefined : "3 3"}
              initial={{ opacity: 0, y: -6 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: on ? i * 0.02 : 0 }} />
          );
        })}
        <path d="M10 82 H632 L604 108 Q600 112 594 112 H46 Q38 112 34 106 Z" fill="#18181B" />
        <path d="M22 96 H616" stroke="#EC6B5A" strokeWidth="3" />
        <path d="M0 117 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
};
