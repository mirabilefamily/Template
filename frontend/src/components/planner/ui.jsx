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
  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[tone]} ${className}`} {...rest}>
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
    <rect width="32" height="32" rx="9" fill="#0B1220" />
    <rect x="7" y="9" width="11" height="3.2" rx="1.6" fill="#fff" opacity="0.45" />
    <rect x="7" y="14.4" width="15" height="3.2" rx="1.6" fill="#fff" opacity="0.75" />
    <rect x="7" y="19.8" width="11" height="3.2" rx="1.6" fill="#fff" opacity="0.45" />
    <circle cx="25" cy="16" r="2.4" fill="#34D399" />
  </svg>
);
