import { useEffect, useRef, useState } from "react";
import { motion, animate, useInView } from "framer-motion";

export const ease = [0.22, 1, 0.36, 1];

export const Panel = ({ className = "", children, ...rest }) => (
  <div className={`ip-panel ${className}`} {...rest}>{children}</div>
);

export const Eyebrow = ({ children, className = "" }) => (
  <div className={`text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 ${className}`}>{children}</div>
);

const TONES = {
  risk: "bg-rose-50 text-rose-700 ring-rose-200/70",
  warn: "bg-amber-50 text-amber-800 ring-amber-200/70",
  ok: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
  info: "bg-indigo-50 text-indigo-700 ring-indigo-200/70",
  ink: "bg-slate-900 text-white ring-slate-900",
  muted: "bg-slate-100 text-slate-600 ring-slate-200/70",
};

export const Pill = ({ tone = "muted", children, className = "", ...rest }) => (
  <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[tone]} ${className}`} {...rest}>
    {children}
  </span>
);

export const Reveal = ({ children, delay = 0, className = "", y = 14 }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0.001, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.1 }}
    transition={{ duration: 0.7, ease, delay }}
  >
    {children}
  </motion.div>
);

export const CountUp = ({ value, decimals = 0, className = "" }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(value);
  useEffect(() => {
    if (!inView) return undefined;
    const c = animate(0, value, { duration: 1.2, ease, onUpdate: (x) => setV(x) });
    return () => c.stop();
  }, [inView, value]);
  return (
    <span ref={ref} className={className}>
      {v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </span>
  );
};

export const fmt = (n) => n.toLocaleString("en-US");

export const Mark = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="7" fill="#18181B" />
    <rect x="8" y="7" width="5" height="18" fill="#FAFAFA" />
    <rect x="19" y="7" width="5" height="18" fill="#FAFAFA" opacity="0.55" />
    <rect x="8" y="14.5" width="16" height="3" fill="#5B5BD6" />
  </svg>
);

/* One type scale for every Development screen */
export const TITLE = "text-base font-semibold text-slate-950";
export const LABEL = "text-[13px] text-slate-500";
export const META = "text-[13px] font-light text-slate-500";
export const NUM = "font-display text-[28px] font-semibold leading-none tracking-tight";
export const HEAD = "flex min-h-14 items-center justify-between gap-3 px-5";
export const LINK = "flex items-center gap-1 text-[13px] font-medium text-slate-600 transition-colors hover:text-slate-950";
export const FIELD = "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-950 outline-none transition-shadow focus:border-slate-400 focus:ring-4 focus:ring-slate-100";

export const Badge = ({ children, ...rest }) => (
  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EC6B5A] px-1.5 text-[11px] font-medium leading-none text-white" {...rest}>{children}</span>
);

const STAGE_CLS = {
  concept: "bg-slate-100 text-slate-700",
  spec: "bg-indigo-50 text-indigo-700",
  sampling: "bg-amber-50 text-amber-800",
  review: "bg-pink-50 text-pink-700",
  approved: "bg-emerald-50 text-emerald-700",
};

export const StagePill = ({ stage, label, ...rest }) => (
  <span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-[13px] font-medium ${STAGE_CLS[stage]}`} {...rest}>{label}</span>
);

/* Simple drawn product thumbnail, tinted with the colorway colour (stands in for product photos) */
export const Hat = ({ color = "#18181B", shape = "Trucker", className = "" }) => (
  <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
    <rect width="120" height="120" fill="#EDEBE6" />
    <ellipse cx="60" cy="98" rx="38" ry="5" fill="#000" opacity="0.08" />
    {shape === "Beanie" ? (
      <g>
        <path d="M30 78 C30 38 90 38 90 78 Z" fill={color} />
        <rect x="27" y="74" width="66" height="18" rx="5" fill={color} />
        <rect x="27" y="74" width="66" height="18" rx="5" fill="#fff" opacity="0.12" />
        <rect x="52" y="78" width="16" height="10" rx="2" fill="#fff" opacity="0.85" />
      </g>
    ) : (
      <g>
        <path d="M28 80 C28 40 86 34 92 80 Z" fill={color} />
        <path d="M62 37 C82 40 90 58 92 80 L62 80 Z" fill="#fff" opacity="0.14" />
        <path d="M26 80 C10 82 6 90 14 92 C30 95 52 88 64 80 Z" fill={color} />
        <path d="M26 80 C10 82 6 90 14 92 C30 95 52 88 64 80 Z" fill="#000" opacity="0.18" />
        <rect x="34" y="52" width="24" height="20" rx="3" fill="#F0624D" />
        <rect x="38" y="56" width="16" height="12" rx="2" fill="#fff" opacity="0.35" />
      </g>
    )}
  </svg>
);
