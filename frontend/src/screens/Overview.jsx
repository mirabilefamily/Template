import { motion } from "framer-motion";
import { ArrowRight, ChevronRight, AlertTriangle, Gavel, FileText } from "lucide-react";
import { toast } from "sonner";
import { KPIS_COMPACT, PIPELINE, STATUS_MIX, ATTENTION, CARGO_DATES } from "../data/mock";
import { Panel, Eyebrow, Pill, Reveal, CountUp, fmt, ease } from "../components/planner/ui";
import { WeeklyVolume } from "../components/planner/OverviewCharts";

const ACTIONS = {
  a1: { icon: AlertTriangle, cls: "bg-rose-50 text-rose-600", bar: "bg-rose-500", cta: "Review", tab: "recommendations" },
  a2: { icon: Gavel, cls: "bg-amber-50 text-amber-600", bar: "bg-amber-400", cta: "Award", tab: "bids" },
  a3: { icon: FileText, cls: "bg-indigo-50 text-indigo-600", bar: "bg-indigo-400", cta: "Remind" },
};

const Today = ({ onGo }) => (
  <Panel data-testid="needs-attention" className="relative flex h-full flex-col overflow-hidden p-5 sm:p-6">
    <div className="pointer-events-none absolute -right-20 -top-28 h-64 w-64 rounded-full bg-[#F0624D] opacity-[0.09] blur-3xl" />
    <div className="relative flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">
      <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F0624D] opacity-60" /><span className="relative h-1.5 w-1.5 rounded-full bg-[#F0624D]" /></span>Today · Wed, Dec 9
    </div>
    <h2 className="relative mt-2.5 overflow-hidden text-[28px] font-semibold leading-tight tracking-tight text-slate-950 sm:text-[32px]">
      <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.8, ease }}><span className="text-[#F0624D]">3</span> things need you</motion.span>
    </h2>
    <div className="relative mt-5 flex flex-1 flex-col justify-end gap-2">
      {ATTENTION.map((a, i) => {
        const { icon: Icon, cls, bar, cta, tab } = ACTIONS[a.id];
        return (
          <motion.div key={a.id} data-testid={`attention-${a.id}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease, delay: 0.25 + i * 0.08 }} className="relative flex items-center gap-3 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 pl-4 transition-all duration-200 hover:border-slate-300 hover:shadow-[0_8px_20px_-12px_rgba(24,24,27,0.25)] sm:gap-4 sm:p-3.5 sm:pl-5">
            <span className={`absolute inset-y-0 left-0 w-[3px] ${bar}`} />
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${cls}`}><Icon size={17} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium leading-snug text-slate-950 sm:truncate sm:text-base">{a.title}</span>
              <span className="hidden truncate text-[13px] font-light text-slate-500 sm:block">{a.sub}</span>
            </span>
            <button data-testid={`attention-cta-${a.id}`} onClick={() => (tab ? onGo(tab) : toast.success("Reminder sent to U-Jump (Indonesia)"))} className={`${i === 0 ? "ip-btn-ink" : "ip-btn-ghost"} !h-9 shrink-0`}>
              {cta}<ArrowRight size={14} />
            </button>
          </motion.div>
        );
      })}
    </div>
  </Panel>
);

const Kpis = () => (
  <div className="grid h-full grid-cols-2 gap-3" data-testid="kpi-strip">
    {KPIS_COMPACT.map((k) => (
      <Panel key={k.id} className="flex flex-col justify-between p-4 sm:p-5" data-testid={`kpi-${k.id}`}>
        <Eyebrow className="truncate">{k.label}</Eyebrow>
        <div>
          <div className={`mt-3 font-display text-3xl font-semibold leading-none tracking-tight sm:text-[34px] ${k.tone === "good" ? "text-emerald-700" : "text-slate-950"}`}>
            {k.prefix}<CountUp value={k.value} />{k.suffix}
          </div>
          <div className="mt-2 truncate text-[13px] font-light text-slate-500">{k.sub}</div>
        </div>
      </Panel>
    ))}
  </div>
);

const Stage = ({ s, i, onGo }) => (
  <button data-testid={`pipeline-stage-${s.key}`} onClick={() => onGo(s.tab)} className={`group relative min-w-0 border-slate-100 px-5 py-4 text-left transition-colors duration-200 hover:bg-slate-50 ${i > 0 ? "lg:border-l" : ""} ${i % 2 === 1 ? "max-lg:border-l" : ""} ${i > 1 ? "max-lg:border-t" : ""} ${i === 4 ? "max-lg:col-span-2" : ""}`}>
    {i > 0 && <span className="absolute -left-[10px] top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 lg:flex"><ChevronRight size={11} /></span>}
    <div className="flex items-center gap-2">
      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold ${s.key === "delivered" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"}`}>{s.n}</span>
      <span className="min-w-0 truncate text-[13px] font-medium text-slate-700">{s.label}</span>
    </div>
    <div className="mt-2.5 flex items-baseline gap-1.5 whitespace-nowrap">
      <span className="font-display text-[28px] font-semibold leading-none tracking-tight text-slate-950">{s.count}</span>
      <span className="text-sm font-light text-slate-500">{s.unit}</span>
    </div>
    <div className="mt-1 truncate text-[13px] font-light text-slate-500">{s.note}</div>
    <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-100">
      <motion.div className="ip-bar h-full rounded-full" initial={{ width: 0 }} whileInView={{ width: `${s.pct}%` }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.2 + i * 0.08, ease }} />
    </div>
  </button>
);

const Pipeline = ({ onGo }) => {
  const total = STATUS_MIX.reduce((a, b) => a + b.count, 0);
  return (
    <Panel className="overflow-hidden" data-testid="pipeline-panel">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 className="font-display text-base font-semibold tracking-tight text-slate-950">Inbound pipeline</h2>
          <span className="text-[13px] font-light text-slate-500">266 of 637 POs grouped · {total} active groups</span>
        </div>
        <button data-testid="all-groups-btn" onClick={() => onGo("groups")} className="flex items-center gap-1 text-sm font-medium text-slate-900 hover:underline">All groups <ArrowRight size={14} /></button>
      </div>
      <div className="grid grid-cols-2 border-t border-slate-100 lg:grid-cols-5">
        {PIPELINE.map((s, i) => <Stage key={s.key} s={s} i={i} onGo={onGo} />)}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
        <div className="flex h-1.5 min-w-[160px] flex-1 gap-1 overflow-hidden rounded-full">
          {STATUS_MIX.map((s, i) => (
            <motion.div key={s.label} style={{ background: s.color }} className="h-full rounded-full" initial={{ flexGrow: 0.001 }} whileInView={{ flexGrow: s.count }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.1 * i, ease }} />
          ))}
        </div>
        {STATUS_MIX.map((s) => (
          <button key={s.label} data-testid={`status-chip-${s.label.toLowerCase().replace(/\s/g, "-")}`} onClick={() => onGo("groups")} className="flex items-center gap-1.5 text-[13px] text-slate-600 transition-colors hover:text-slate-950">
            <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}<span className="font-medium text-slate-950">{s.count}</span>
          </button>
        ))}
      </div>
    </Panel>
  );
};

const CargoDates = ({ onGo }) => (
  <Panel className="flex h-full flex-col overflow-hidden" data-testid="cargo-dates">
    <div className="flex items-center justify-between px-5 py-4">
      <h2 className="font-display text-base font-semibold tracking-tight">Next cargo-ready</h2>
      <button data-testid="cargo-dates-all-btn" onClick={() => onGo("recommendations")} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">All <ArrowRight size={14} /></button>
    </div>
    {CARGO_DATES.slice(0, 4).map((c, i) => (
      <div key={i} data-testid={`cargo-date-row-${i}`} className="grid flex-1 grid-cols-[48px_1fr] items-center gap-3.5 border-t border-slate-100 px-5 py-2.5 transition-colors hover:bg-slate-50/70">
        <div className={`rounded-lg py-1.5 text-center ${c.risk ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-900"}`}>
          <div className="text-[9px] font-medium uppercase tracking-[0.12em] opacity-70">Dec</div>
          <div className="font-display text-base font-semibold leading-none">{c.date.slice(8)}</div>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2"><span className="truncate text-sm font-medium text-slate-900">{c.supplier}</span>{c.risk && <Pill tone="risk" className="!px-1.5 !text-[10px]">At risk</Pill>}</div>
          <div className="truncate text-[13px] font-light text-slate-500">{c.pos} POs · {fmt(c.units)} units · {c.lane}</div>
        </div>
      </div>
    ))}
  </Panel>
);

export default function Overview({ onGo }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.45fr_1fr]">
        <Reveal><Today onGo={onGo} /></Reveal>
        <Reveal delay={0.06}><Kpis /></Reveal>
      </div>
      <Reveal delay={0.1}><Pipeline onGo={onGo} /></Reveal>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.45fr_1fr]">
        <Reveal><WeeklyVolume /></Reveal>
        <Reveal delay={0.06}><CargoDates onGo={onGo} /></Reveal>
      </div>
      <p className="text-xs font-light text-slate-500">Dates as of 2026-12-09 (UTC). Overdue POs count as ready today. Fulfil is in dry run, so nothing is sent to it.</p>
    </div>
  );
}
