import { motion } from "framer-motion";
import { ChevronRight, ChevronDown, Check, ShieldCheck } from "lucide-react";
import { STAGES, CHECKS, stageOf, nextStage, SEASON } from "../../data/dev";
import { Panel, CountUp, Badge, LABEL, META, NUM, ease } from "./ui";

/* Numbered step strip used for season flow and for Dev List > Product page > Tech pack */
export const Stepper = ({ steps, lead, testId }) => (
  <div data-testid={testId} className="ip-noscroll inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1">
    {lead}
    {steps.map((s, i) => (
      <div key={s.label} className="flex shrink-0 items-center gap-1">
        {i > 0 && <ChevronRight size={14} className="text-slate-300" />}
        <button data-testid={s.testId} onClick={s.onClick} className={`flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-left transition-colors duration-200 ${s.on ? "bg-[#FFF1EE] ring-1 ring-inset ring-[#FBD5CD]" : "hover:bg-slate-50"}`}>
          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium ${s.on ? "bg-[#EC6B5A] text-white" : "border border-slate-300 text-slate-600"}`}>{i + 1}</span>
          <span className="leading-tight">
            <span className="block whitespace-nowrap text-sm font-medium text-slate-950">{s.label}</span>
            <span className={`block whitespace-nowrap text-xs ${s.on ? "text-[#C2412D]" : "font-light text-slate-500"}`}>{s.sub}</span>
          </span>
        </button>
      </div>
    ))}
  </div>
);

export const SeasonLead = () => (
  <div className="mr-1 flex shrink-0 items-center gap-2 border-r border-slate-200 py-1.5 pl-3 pr-4" data-testid="season-picker">
    <span className="leading-tight"><span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500">Season</span><span className="flex items-center gap-1 text-sm font-semibold text-slate-950">{SEASON}<ChevronDown size={13} /></span></span>
  </div>
);

export const StatStrip = ({ stats }) => (
  <Panel className="grid grid-cols-2 lg:grid-cols-4" data-testid="stat-strip">
    {stats.map((k, i) => { const Tag = k.onClick ? "button" : "div"; return (
      <Tag key={k.id} data-testid={`stat-${k.id}`} onClick={k.onClick} className={`border-slate-100 px-5 py-4 text-left ${k.onClick ? "transition-colors duration-200 hover:bg-slate-50" : ""} ${i % 2 === 1 ? "border-l" : ""} ${i > 1 ? "max-lg:border-t" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
        <div className={`truncate ${LABEL}`}>{k.label}</div>
        <div className={`mt-2 ${NUM} ${k.tone === "good" ? "text-emerald-700" : k.tone === "warn" ? "text-[#C2412D]" : "text-slate-950"}`}><CountUp value={k.value} /></div>
        {k.sub && <div className={`mt-1.5 truncate ${META}`}>{k.sub}</div>}
      </Tag>
    ); })}
  </Panel>
);

export const TABS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "devlist", label: "Dev List" },
  { id: "libraries", label: "Libraries" },
  { id: "projects", label: "Projects" },
  { id: "messages", label: "Messages", count: 2 },
  { id: "settings", label: "Settings" },
];

export const Segmented = ({ items, active, onChange, layoutId, testPrefix }) => (
  <div className="ip-noscroll -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
    <div className="inline-flex min-w-max items-center gap-1 rounded-xl bg-[#EFEFEF] p-1">
      {items.map(({ id, label, count, quiet }) => {
        const on = active === id;
        return (
          <button key={id} data-testid={`${testPrefix}-${id}`} onClick={() => onChange(id)} className={`relative flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm transition-colors duration-200 ${on ? "font-semibold text-slate-950" : "text-slate-600 hover:text-slate-950"}`}>
            {on && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.04)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative">{label}</span>
            {count != null && (quiet ? <span className="relative font-normal tabular-nums text-slate-400">{count}</span> : <span className="relative"><Badge>{count}</Badge></span>)}
          </button>
        );
      })}
    </div>
  </div>
);

/* Current stage, progress across the five stages, and the gate to the next one */
export const StageCard = ({ cw, style, onMove, compact }) => {
  const idx = STAGES.findIndex((s) => s.key === cw.stage);
  const next = nextStage(cw.stage);
  const checks = CHECKS[cw.stage];
  const done = checks.filter(([, ok]) => ok).length;
  const ready = next && done === checks.length;
  return (
    <Panel className="p-5" data-testid="stage-card">
      <div className={LABEL}>Current stage</div>
      <div className="mt-1 text-2xl font-semibold tracking-tight text-slate-950" data-testid="stage-card-current">{stageOf(cw.stage).label}</div>
      <div className="mt-4 grid grid-cols-5 gap-1.5">
        {STAGES.map((s, i) => (
          <div key={s.key} className="min-w-0">
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
              <motion.div className="h-full rounded-full bg-[#EC6B5A]" initial={false} animate={{ width: i <= idx ? "100%" : "0%" }} transition={{ duration: 0.5, ease, delay: i * 0.05 }} />
            </div>
            <div className={`mt-2 truncate text-[13px] ${i === idx ? "font-medium text-slate-950" : "font-light text-slate-500"}`}>{s.label}</div>
          </div>
        ))}
      </div>
      {next ? (
        <div className="mt-4 rounded-xl bg-slate-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-slate-700">Next: <span className="font-semibold text-slate-950">{next.label}</span> · {done} of {checks.length} checks done</div>
            <button data-testid="stage-move-btn" disabled={!ready} onClick={() => onMove(cw.id)} className={`${ready ? "ip-btn-ink" : "ip-btn-ghost opacity-60"} !h-9 disabled:cursor-not-allowed`}><ShieldCheck size={15} />Move</button>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 border-t border-slate-200 pt-3">
            {checks.map(([label, ok]) => (
              <span key={label} className={`inline-flex items-center gap-2 text-[13px] ${ok ? "text-slate-500" : "font-medium text-slate-950"}`}>
                <span className={`flex h-4 w-4 items-center justify-center rounded-full ${ok ? "bg-emerald-100 text-emerald-700" : "border border-slate-300"}`}>{ok && <Check size={11} strokeWidth={3} />}</span>{label}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-700"><Check size={15} />Approved and on the line sheet</div>
      )}
      <div className={`mt-5 grid gap-x-6 gap-y-4 ${compact ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-4"}`}>
        <Fact label="Project" value={style.project} extra={<span className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-medium text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />On track</span>} />
        <Fact label="Target" value={style.target} />
        <Fact label="Next milestone" value={cw.held ? "Proto sample · late" : "None set"} muted={!cw.held} />
        <Fact label="Tech pack" value={cw.stage === "concept" ? "Not issued" : "Rev 1 issued"} muted={cw.stage === "concept"} />
      </div>
    </Panel>
  );
};

const Fact = ({ label, value, extra, muted }) => (
  <div className="min-w-0"><div className={LABEL}>{label}</div><div className={`mt-1 truncate text-sm ${muted ? "font-light text-slate-500" : "font-medium text-slate-950"}`}>{value}</div>{extra}</div>
);
