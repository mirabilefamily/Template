import { motion } from "framer-motion";
import { ArrowRight, ChevronRight, ShieldCheck, Clock, CalendarClock } from "lucide-react";
import { STAGES, STYLES, DUE } from "../../data/dev";
import { Panel, Badge, Reveal, TITLE, LABEL, META, NUM, HEAD, LINK, ease } from "../../components/dev/ui";

const styleOf = (cw) => STYLES.find((s) => s.id === cw.styleId);

const Attention = ({ cws, onOpen }) => {
  const rows = [
    ...cws.filter((c) => c.pending).map((c) => ({ c, icon: ShieldCheck, cls: "bg-rose-50 text-rose-600", title: `Approve ${styleOf(c).name}`, sub: `${c.name} · Review is complete and waiting for your sign-off`, cta: "Review" })),
    ...cws.filter((c) => c.held).map((c) => ({ c, icon: Clock, cls: "bg-amber-50 text-amber-600", title: `${styleOf(c).name} is held up`, sub: `${c.name} · ${c.held}`, cta: "Open" })),
  ];
  return (
    <Panel className="flex h-full flex-col overflow-hidden" data-testid="needs-attention">
      <div className={HEAD}><h2 className={TITLE}>Needs you today</h2><Badge data-testid="needs-attention-count">{rows.length}</Badge></div>
      {rows.map(({ c, icon: Icon, cls, title, sub, cta }, i) => (
        <div key={c.id} data-testid={`attention-${c.id}`} className="flex flex-1 items-center gap-3.5 border-t border-slate-100 px-5 py-3 transition-colors duration-200 hover:bg-slate-50/70">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${cls}`}><Icon size={16} /></span>
          <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-950 sm:truncate">{title}</span><span className={`block truncate ${META}`}>{sub}</span></span>
          <button data-testid={`attention-cta-${c.id}`} onClick={() => onOpen(c)} className={`${i === 0 ? "ip-btn-ink" : "ip-btn-ghost"} !h-9 shrink-0`}>{cta}<ArrowRight size={14} /></button>
        </div>
      ))}
      {rows.length === 0 && <div className={`flex flex-1 items-center border-t border-slate-100 px-5 py-6 ${META}`} data-testid="attention-empty">Nothing is waiting for you.</div>}
    </Panel>
  );
};

const Due = () => (
  <Panel className="flex h-full flex-col overflow-hidden" data-testid="due-soon">
    <div className={HEAD}><h2 className={`${TITLE} flex items-center gap-2`}><CalendarClock size={16} className="text-slate-500" />Due in the next 14 days</h2><span className={META}>{DUE.length}</span></div>
    {DUE.map((d) => (
      <div key={d.title} data-testid={`due-row-${d.d}`} className="flex flex-1 items-center gap-3.5 border-t border-slate-100 px-5 py-3">
        <span className={`flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg ${d.late ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-900"}`}>
          <span className="text-[9px] font-medium uppercase leading-none tracking-[0.1em] opacity-70">Dec</span><span className="mt-0.5 text-sm font-semibold leading-none">{d.d}</span>
        </span>
        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-950">{d.title}</span><span className={`block truncate ${META}`}>{d.sub}</span></span>
        <span className={`shrink-0 text-[13px] ${d.late ? "font-medium text-rose-600" : "font-light text-slate-500"}`}>in {Number(d.d) - 9}d</span>
      </div>
    ))}
  </Panel>
);

const Pipeline = ({ cws, onStage, onLineSheet }) => {
  const approved = cws.filter((c) => c.stage === "approved").length;
  const held = cws.filter((c) => c.held).length;
  const steps = [
    { key: "dev", label: "In development", count: cws.length, note: `${STYLES.length} styles`, todo: held ? `${held} held up` : null, go: () => onStage("all") },
    { key: "approved", label: "Approved", count: approved, note: `${Math.round((approved / cws.length) * 100)}% of colorways`, go: () => onStage("approved") },
    { key: "linesheet", label: "On the line sheet", count: approved, note: "ready to sell", go: onLineSheet },
  ];
  return (
    <Panel className="overflow-hidden" data-testid="pipeline-panel">
      <div className={HEAD}><h2 className={TITLE}>FW27 pipeline</h2><button data-testid="pipeline-devlist-btn" onClick={() => onStage("all")} className={LINK}>Dev List <ArrowRight size={14} /></button></div>
      <div className="grid grid-cols-1 border-t border-slate-100 sm:grid-cols-3">
        {steps.map((s, i) => (
          <button key={s.key} data-testid={`pipeline-step-${s.key}`} onClick={s.go} className={`relative border-slate-100 px-5 py-4 text-left transition-colors duration-200 hover:bg-slate-50 ${i > 0 ? "max-sm:border-t sm:border-l" : ""}`}>
            {i > 0 && <span className="absolute -left-[10px] top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 sm:flex"><ChevronRight size={11} /></span>}
            <div className={LABEL}>{i + 1}. {s.label}</div>
            <div className={`mt-2 ${NUM} text-slate-950`} data-testid={`pipeline-count-${s.key}`}>{s.count}</div>
            <div className={`mt-1.5 flex h-5 items-center gap-2 ${META}`}>{s.note}{s.todo && <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">{s.todo}</span>}</div>
          </button>
        ))}
      </div>
      <div className="border-t border-slate-100 px-5 py-4">
        <div className={`mb-3 ${LABEL}`}>In development by stage</div>
        <div className="flex h-2 gap-1 overflow-hidden rounded-full">
          {STAGES.map((s, i) => {
            const n = cws.filter((c) => c.stage === s.key).length;
            return n ? <motion.div key={s.key} style={{ background: s.color }} className="h-full rounded-full" initial={{ flexGrow: 0.001 }} animate={{ flexGrow: n }} transition={{ duration: 0.8, delay: 0.06 * i, ease }} /> : null;
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {STAGES.map((s) => {
            const n = cws.filter((c) => c.stage === s.key).length;
            return (
              <button key={s.key} data-testid={`stage-chip-${s.key}`} onClick={() => onStage(s.key)} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[13px] text-slate-700 transition-colors hover:border-slate-400">
                <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}<span className="font-medium text-slate-950">{n}</span><span className="font-light text-slate-400">{Math.round((n / cws.length) * 100)}%</span>
              </button>
            );
          })}
        </div>
      </div>
    </Panel>
  );
};

export default function Dashboard({ cws, onStage, onOpen, onLineSheet }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Reveal className="h-full"><Attention cws={cws} onOpen={onOpen} /></Reveal>
        <Reveal delay={0.05} className="h-full"><Due /></Reveal>
      </div>
      <Reveal delay={0.1}><Pipeline cws={cws} onStage={onStage} onLineSheet={onLineSheet} /></Reveal>
    </div>
  );
}
