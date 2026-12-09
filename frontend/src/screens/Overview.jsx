import { motion } from "framer-motion";
import { ArrowRight, ChevronRight, AlertTriangle, Gavel, FileText } from "lucide-react";
import { toast } from "sonner";
import { KPIS_COMPACT, PIPELINE, ATTENTION, CARGO_DATES, RECOMMENDATIONS, ACTIVITY } from "../data/mock";
import { Panel, Pill, Reveal, CountUp, fmt, ease } from "../components/planner/ui";

/* One type scale for the whole page */
const TITLE = "text-base font-semibold text-slate-950";
const LABEL = "text-[13px] text-slate-500";
const META = "text-[13px] font-light text-slate-500";
const NUM = "font-display text-[28px] font-semibold leading-none tracking-tight";
const HEAD = "flex h-14 items-center justify-between px-5";
const LINK = "flex items-center gap-1 text-[13px] font-medium text-slate-600 transition-colors hover:text-slate-950";

const Kpis = () => (
  <Panel className="grid grid-cols-2 lg:grid-cols-4" data-testid="kpi-strip">
    {KPIS_COMPACT.map((k, i) => (
      <div key={k.id} data-testid={`kpi-${k.id}`} className={`border-slate-100 px-5 py-4 ${i % 2 === 1 ? "border-l" : ""} ${i > 1 ? "max-lg:border-t" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
        <div className={`truncate ${LABEL}`}>{k.label}</div>
        <div className={`mt-2 ${NUM} ${k.tone === "good" ? "text-emerald-700" : "text-slate-950"}`}>{k.prefix}<CountUp value={k.value} />{k.suffix}</div>
        <div className={`mt-1.5 truncate ${META}`}>{k.sub}</div>
      </div>
    ))}
  </Panel>
);

const ACTIONS = {
  a1: { icon: AlertTriangle, cls: "bg-rose-50 text-rose-600", cta: "Review", tab: "recommendations" },
  a2: { icon: Gavel, cls: "bg-amber-50 text-amber-600", cta: "Award", tab: "bids" },
  a3: { icon: FileText, cls: "bg-indigo-50 text-indigo-600", cta: "Remind" },
};

const Today = ({ onGo }) => (
  <Panel data-testid="needs-attention" className="flex h-full flex-col overflow-hidden">
    <div className={HEAD}>
      <h2 className={TITLE}>Needs you today</h2>
      <span data-testid="needs-attention-count" className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EC6B5A] px-1.5 text-[11px] font-medium leading-none text-white">{ATTENTION.length}</span>
    </div>
    {ATTENTION.map((a, i) => {
      const { icon: Icon, cls, cta, tab } = ACTIONS[a.id];
      return (
        <motion.div key={a.id} data-testid={`attention-${a.id}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease, delay: 0.1 + i * 0.07 }} className="flex flex-1 items-center gap-3.5 border-t border-slate-100 px-5 py-3 transition-colors duration-200 hover:bg-slate-50/70">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${cls}`}><Icon size={16} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-slate-950 sm:truncate">{a.title}</span>
            <span className={`block truncate ${META}`}>{a.sub}</span>
          </span>
          <button data-testid={`attention-cta-${a.id}`} onClick={() => (tab ? onGo(tab) : toast.success("Reminder sent to U-Jump (Indonesia)"))} className={`${i === 0 ? "ip-btn-ink" : "ip-btn-ghost"} !h-9 shrink-0`}>
            {cta}<ArrowRight size={14} />
          </button>
        </motion.div>
      );
    })}
  </Panel>
);

const CargoDates = ({ onGo }) => (
  <Panel className="flex h-full flex-col overflow-hidden" data-testid="cargo-dates">
    <div className={HEAD}>
      <h2 className={TITLE}>Next cargo-ready</h2>
      <button data-testid="cargo-dates-all-btn" onClick={() => onGo("recommendations")} className={LINK}>All <ArrowRight size={14} /></button>
    </div>
    {CARGO_DATES.slice(0, 3).map((c, i) => (
      <div key={i} data-testid={`cargo-date-row-${i}`} className="flex flex-1 items-center gap-3.5 border-t border-slate-100 px-5 py-3 transition-colors hover:bg-slate-50/70">
        <span className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg bg-slate-100 text-slate-900">
          <span className="text-[9px] font-medium uppercase leading-none tracking-[0.1em] text-slate-500">Dec</span>
          <span className="mt-0.5 text-sm font-semibold leading-none">{c.date.slice(8)}</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-slate-950">{c.supplier}</span>
          <span className={`block truncate ${META}`}>{c.pos} POs · {fmt(c.units)} units</span>
        </span>
        <span className={`shrink-0 ${META}`}>in {Number(c.date.slice(8)) - 9}d</span>
      </div>
    ))}
  </Panel>
);

const Stage = ({ s, i, onGo }) => (
  <button data-testid={`pipeline-stage-${s.key}`} onClick={() => onGo(s.tab)} className={`group relative min-w-0 border-slate-100 px-5 py-4 text-left transition-colors duration-200 hover:bg-slate-50 ${i > 0 ? "lg:border-l" : ""} ${i % 2 === 1 ? "max-lg:border-l" : ""} ${i > 1 ? "max-lg:border-t" : ""} ${i === 4 ? "max-lg:col-span-2" : ""}`}>
    {i > 0 && <span className="absolute -left-[10px] top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 lg:flex"><ChevronRight size={11} /></span>}
    <div className={`truncate ${LABEL}`}>{s.n}. {s.label}</div>
    <div className="mt-2 flex items-baseline gap-1.5 whitespace-nowrap">
      <span className={`${NUM} text-slate-950`}>{s.count}</span>
      <span className={META}>{s.unit}</span>
    </div>
    <div className={`mt-1.5 flex h-5 items-center gap-1.5 ${META}`}>
      {s.todo ? <Pill tone="risk" className="!px-1.5 !text-[11px]" data-testid={`pipeline-todo-${s.key}`}>{s.todo}</Pill> : <span className="truncate">{s.note}</span>}
    </div>
  </button>
);

const Pipeline = ({ onGo }) => (
  <Panel className="overflow-hidden" data-testid="pipeline-panel">
    <div className={HEAD}>
      <h2 className={TITLE}>Inbound pipeline</h2>
      <button data-testid="all-groups-btn" onClick={() => onGo("groups")} className={LINK}>All groups <ArrowRight size={14} /></button>
    </div>
    <div className="grid grid-cols-2 border-t border-slate-100 lg:grid-cols-5">
      {PIPELINE.map((s, i) => <Stage key={s.key} s={s} i={i} onGo={onGo} />)}
    </div>
  </Panel>
);

const fillColor = (f) => (f >= 85 ? "#3FA878" : f >= 60 ? "#6FC29A" : "#F59E0B");

const Fill = ({ onGo }) => (
  <Panel className="flex h-full flex-col overflow-hidden" data-testid="fill-summary">
    <div className={HEAD}>
      <h2 className={TITLE}>Container fill</h2>
      <button data-testid="fill-summary-all-btn" onClick={() => onGo("recommendations")} className={LINK}>Recommendations <ArrowRight size={14} /></button>
    </div>
    {RECOMMENDATIONS.filter((r) => r.mode === "Ocean").map((r) => (
      <div key={r.id} data-testid={`fill-row-${r.id}`} className="flex flex-1 items-center gap-3.5 border-t border-slate-100 px-5 py-3">
        <span className="w-12 shrink-0 rounded-md bg-slate-100 py-1 text-center font-mono text-[11px] font-medium text-slate-700">{r.box}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-slate-950">{r.supplier}</span>
          <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-slate-100">
            <motion.span className="block h-full rounded-full" style={{ background: fillColor(r.fill) }} initial={{ width: 0 }} whileInView={{ width: `${r.fill}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease }} />
          </span>
        </span>
        <span className="w-10 shrink-0 text-right text-sm font-medium text-slate-950">{r.fill}%</span>
      </div>
    ))}
  </Panel>
);

const Recent = ({ onGo }) => (
  <Panel className="flex h-full flex-col overflow-hidden" data-testid="recent-activity">
    <div className={HEAD}>
      <h2 className={TITLE}>Done for you</h2>
      <button data-testid="recent-activity-all-btn" onClick={() => onGo("automation")} className={LINK}>Automation <ArrowRight size={14} /></button>
    </div>
    {ACTIVITY.map((a, i) => (
      <div key={i} data-testid={`activity-row-${i}`} className="flex flex-1 items-center gap-3.5 border-t border-slate-100 px-5 py-3">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
        <span className="min-w-0 flex-1 truncate text-sm text-slate-800">{a.text}</span>
        <span className={`shrink-0 ${META}`}>{a.t}</span>
      </div>
    ))}
  </Panel>
);

export default function Overview({ onGo }) {
  return (
    <div className="space-y-4">
      <Reveal><Kpis /></Reveal>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Reveal delay={0.05} className="h-full"><Today onGo={onGo} /></Reveal>
        <Reveal delay={0.1} className="h-full"><CargoDates onGo={onGo} /></Reveal>
      </div>
      <Reveal delay={0.12}><Pipeline onGo={onGo} /></Reveal>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Reveal className="h-full"><Fill onGo={onGo} /></Reveal>
        <Reveal delay={0.05} className="h-full"><Recent onGo={onGo} /></Reveal>
      </div>
      <p className="text-xs font-light text-slate-500">As of Dec 9, 2026. Fulfil is in dry run, so nothing is sent to it.</p>
    </div>
  );
}
