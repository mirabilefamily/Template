import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronDown, ChevronRight, AlertTriangle, Clock, FileText, ArrowUpRight, Gavel } from "lucide-react";
import { KPIS, PIPELINE, STATUS_MIX, ATTENTION, CARGO_DATES } from "../data/mock";
import { WeeklyVolume, FillSummary } from "../components/planner/OverviewCharts";
import { Panel, Eyebrow, Pill, Reveal, CountUp, fmt, ease } from "../components/planner/ui";

const Kpis = () => (
  <Panel className="grid grid-cols-2 divide-slate-100 lg:grid-cols-4 lg:divide-x" data-testid="kpi-strip">
    {KPIS.map((k, i) => (
      <div key={k.id} className={`p-5 sm:p-6 ${i < 2 ? "border-b border-slate-100 lg:border-b-0" : ""} ${i % 2 === 0 ? "border-r border-slate-100 lg:border-r-0" : ""}`} data-testid={`kpi-${k.id}`}>
        <Eyebrow className="truncate">{k.label}</Eyebrow>
        <div className={`mt-3 font-display text-4xl font-semibold tracking-[-0.03em] sm:text-[44px] ${k.tone === "risk" ? "text-rose-600" : "text-slate-950"}`}>
          <CountUp value={k.value} />
        </div>
        <div className="mt-1.5 text-[13px] font-light leading-snug text-slate-500">{k.sub}</div>
      </div>
    ))}
  </Panel>
);

const Stage = ({ s, i, onGo }) => (
  <motion.button
    data-testid={`pipeline-stage-${s.key}`}
    onClick={() => onGo(s.tab)}
    whileHover={{ y: -3 }}
    transition={{ duration: 0.25, ease }}
    className={`group relative flex min-h-[156px] ${s.key === "delivered" ? "col-span-2 lg:col-span-1" : ""} min-w-0 flex-col rounded-xl border p-4 text-left sm:p-5 transition-colors duration-200 ${s.key === "delivered" ? "border-emerald-200 bg-gradient-to-b from-emerald-50/80 to-white" : "border-slate-200 bg-white hover:border-slate-300"}`}
  >
    {i < 4 && <span className="absolute -right-[17px] top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 lg:flex"><ChevronRight size={11} /></span>}
    <div className="flex items-center gap-2">
      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold ${s.key === "delivered" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"}`}>{s.n}</span>
      <Eyebrow className="min-w-0 truncate !text-slate-600">{s.label}</Eyebrow>
      <ArrowUpRight size={14} className="ml-auto shrink-0 text-slate-300 transition-colors group-hover:text-slate-900" />
    </div>
    <div className="mt-4 flex items-baseline gap-1.5 whitespace-nowrap">
      <span className="font-display text-4xl font-semibold tracking-tight text-slate-950">{s.count}</span>
      <span className="text-sm text-slate-500">{s.unit}</span>
    </div>
    <div className="mb-4 mt-1 text-[13px] font-light leading-snug text-slate-500">{s.note}</div>
    <div className="mt-auto h-1.5 overflow-hidden rounded-full bg-slate-100">
      <motion.div className={`h-full rounded-full ${s.key === "delivered" ? "ip-bar" : "ip-bar"}`} initial={{ width: 0 }} whileInView={{ width: `${s.pct}%` }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.2 + i * 0.08, ease }} />
    </div>
  </motion.button>
);

const StatusBar = ({ onGo }) => {
  const total = STATUS_MIX.reduce((a, b) => a + b.count, 0);
  return (
    <div className="border-t border-slate-100 px-5 py-5 sm:px-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Eyebrow>Active groups by status · {total}</Eyebrow>
        <span className="text-xs text-slate-500">Select a status to open its groups</span>
      </div>
      <div className="mt-4 flex h-2.5 gap-1 overflow-hidden rounded-full">
        {STATUS_MIX.map((s, i) => (
          <motion.div key={s.label} style={{ background: s.color }} className="h-full rounded-full" initial={{ flexGrow: 0.001 }} whileInView={{ flexGrow: s.count }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.1 * i, ease }} />
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {STATUS_MIX.map((s) => (
          <button key={s.label} data-testid={`status-chip-${s.label.toLowerCase().replace(/\s/g, "-")}`} onClick={() => onGo("groups")} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 transition-colors hover:border-slate-400">
            <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
            {s.label}<span className="font-medium text-slate-950">{s.count}</span><span className="text-xs font-light text-slate-400">{Math.round((s.count / total) * 100)}%</span>
          </button>
        ))}
        <button data-testid="all-groups-btn" onClick={() => onGo("groups")} className="ml-auto flex items-center gap-1 text-sm font-medium text-slate-900 hover:underline">All groups <ArrowRight size={14} /></button>
      </div>
    </div>
  );
};

const Pipeline = ({ onGo }) => (
  <Panel data-testid="pipeline-panel">
    <div className="flex flex-wrap items-center justify-between gap-4 px-5 pt-6 sm:px-7">
      <div>
        <h2 className="font-display text-lg font-semibold tracking-tight text-slate-950">Inbound pipeline</h2>
        <p className="mt-0.5 text-sm text-slate-500">6 active groups, plus 2 cancelled.</p>
      </div>
      <div className="flex items-center gap-3">
        <svg width="44" height="44" viewBox="0 0 44 44" className="-rotate-90">
          <circle cx="22" cy="22" r="18" stroke="#F4F4F5" strokeWidth="5" fill="none" />
          <motion.circle cx="22" cy="22" r="18" stroke="#18181B" strokeWidth="5" fill="none" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 0.42 }} viewport={{ once: true }} transition={{ duration: 1.4, ease }} />
        </svg>
        <div><div className="font-display text-base font-semibold">42%</div><div className="text-xs text-slate-500">266 of 637 POs grouped</div></div>
      </div>
    </div>
    <div className="grid grid-cols-1 gap-3 p-5 grid-cols-2 sm:px-7 lg:grid-cols-5">
      {PIPELINE.map((s, i) => <Stage key={s.key} s={s} i={i} onGo={onGo} />)}
    </div>
    <StatusBar onGo={onGo} />
    <div className="rounded-b-[20px] border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 text-xs text-slate-500 sm:px-7">
      637 eligible POs in 7 warehouses · 2 with no deadline · Fulfil is in dry run, so nothing is sent to it.
    </div>
  </Panel>
);

const ICON = { risk: AlertTriangle, warn: Clock, info: FileText };
const ICON_CLS = { risk: "bg-rose-50 text-rose-600", warn: "bg-amber-50 text-amber-600", info: "bg-indigo-50 text-indigo-600" };

const TILES = [
  { n: 23, label: "At risk POs", icon: AlertTriangle, cls: "bg-rose-50 text-rose-600", tab: "recommendations" },
  { n: 2, label: "To award", icon: Gavel, cls: "bg-amber-50 text-amber-600", tab: "bids" },
  { n: 1, label: "Lists overdue", icon: FileText, cls: "bg-indigo-50 text-indigo-600", tab: "groups" },
  { n: 1, label: "Expiring soon", icon: Clock, cls: "bg-slate-100 text-slate-600", tab: "bids" },
];

const Attention = ({ onGo }) => {
  const [open, setOpen] = useState("a1");
  return (
    <Panel className="overflow-hidden" data-testid="needs-attention">
      <div className="flex items-center justify-between px-6 pt-5">
        <h2 className="font-display text-lg font-semibold tracking-tight">Needs attention</h2>
        <span className="text-sm font-medium text-rose-600">3 waiting for you</span>
      </div>
      <div className="grid grid-cols-2 gap-3 px-6 py-5 md:grid-cols-4">
        {TILES.map(({ n, label, icon: Icon, cls, tab }) => (
          <button key={label} data-testid={`attention-tile-${label.toLowerCase().replace(/\s/g, "-")}`} onClick={() => onGo(tab)} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3 text-left transition-colors duration-200 hover:border-slate-300 hover:bg-white">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${cls}`}><Icon size={16} /></span>
            <span className="min-w-0"><span className="block font-display text-lg font-semibold leading-none text-slate-950">{n}</span><span className="mt-1 block truncate text-[13px] font-light text-slate-500">{label}</span></span>
          </button>
        ))}
      </div>
      {ATTENTION.map((a) => {
        const Icon = ICON[a.tone];
        const isOpen = open === a.id;
        return (
          <div key={a.id} className="border-t border-slate-100">
            <button data-testid={`attention-${a.id}`} onClick={() => setOpen(isOpen ? null : a.id)} className="flex w-full items-start gap-4 px-6 py-4 text-left transition-colors hover:bg-slate-50/70">
              <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${ICON_CLS[a.tone]}`}><Icon size={17} /></span>
              <span className="flex-1"><span className="block font-medium text-slate-900">{a.title}</span><span className="block text-sm text-slate-500">{a.sub}</span></span>
              <ChevronDown size={18} className={`mt-1 text-slate-400 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease }} className="overflow-hidden">
                  <div className="space-y-2 px-6 pb-5 pl-[76px]">
                    {a.detail.map((d) => <div key={d} className="font-mono text-xs text-slate-600">{d}</div>)}
                    <button data-testid={`attention-cta-${a.id}`} onClick={() => onGo(a.tone === "warn" ? "bids" : a.tone === "risk" ? "recommendations" : "groups")} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-slate-900 hover:underline">{a.cta}<ArrowRight size={14} /></button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </Panel>
  );
};

const CargoDates = ({ onGo }) => (
  <Panel className="overflow-hidden" data-testid="cargo-dates">
    <div className="flex items-center justify-between px-6 py-5">
      <h2 className="font-display text-lg font-semibold tracking-tight">Next cargo-ready dates</h2>
      <button data-testid="cargo-dates-all-btn" onClick={() => onGo("recommendations")} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">All <ArrowRight size={14} /></button>
    </div>
    {CARGO_DATES.map((c, i) => (
      <div key={i} data-testid={`cargo-date-row-${i}`} className="grid grid-cols-[64px_1fr] gap-4 border-t border-slate-100 px-6 py-3.5 transition-colors hover:bg-slate-50/70">
        <div>
          <div className={`rounded-lg px-2 py-1.5 text-center ${c.risk ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-900"}`}>
            <div className="text-[10px] font-medium uppercase tracking-[0.12em] opacity-70">Dec</div>
            <div className="font-display text-lg font-semibold leading-none">{c.date.slice(8)}</div>
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2"><span className="font-medium text-slate-900">{c.supplier}</span>{c.risk && <Pill tone="risk">At risk</Pill>}</div>
          <div className="mt-0.5 truncate text-sm text-slate-500">{c.pos} POs · {fmt(c.units)} units · {c.lane}</div>
        </div>
      </div>
    ))}
  </Panel>
);

export default function Overview({ onGo }) {
  return (
    <div className="space-y-6">
      <Reveal><Kpis /></Reveal>
      <Reveal delay={0.05}><Pipeline onGo={onGo} /></Reveal>
      <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Reveal><Attention onGo={onGo} /></Reveal>
        <Reveal delay={0.08}><CargoDates onGo={onGo} /></Reveal>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Reveal><WeeklyVolume /></Reveal>
        <Reveal delay={0.08} className="h-full"><FillSummary onGo={onGo} /></Reveal>
      </div>
      <p className="text-xs text-slate-500">Dates as of 2026-12-09 (UTC). Overdue POs count as ready today.</p>
    </div>
  );
}
