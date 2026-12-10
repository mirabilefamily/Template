import { Check } from "lucide-react";
import { BUCKETS, daysTo, dueLabel, monthOf, dayOf, fmtDate, who } from "../../data/tracker";
import { META } from "../dev/ui";

export const CheckDot = ({ done, onClick, testId, label }) => (
  <button data-testid={testId} role="checkbox" aria-checked={!!done} aria-label={label} onClick={onClick} className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${done ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 bg-white text-transparent hover:border-emerald-500 hover:text-emerald-500"}`}>
    <Check size={12} strokeWidth={3} />
  </button>
);

const dueTone = (n) => (n < 0 ? "bg-rose-50 font-medium text-rose-700" : n <= 2 ? "bg-amber-50 font-medium text-amber-800" : "font-light text-slate-500");

export const StepRow = ({ step, project, onToggle, onOpen, showProject = true, showTile = true, showOwner = true }) => {
  const n = daysTo(step.due);
  return (
    <div data-testid={`step-row-${step.id}`} className="flex items-center gap-3.5 border-t border-slate-100 px-5 py-3 transition-colors duration-200 hover:bg-slate-50/70">
      <CheckDot done={step.done} onClick={() => onToggle(step.id)} testId={`step-check-${step.id}`} label={`Mark ${step.title} ${step.done ? "not done" : "done"}`} />
      {showTile && (
        <span className={`hidden h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg sm:flex ${!step.done && n < 0 ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-900"}`}>
          <span className="text-[9px] font-medium uppercase leading-none tracking-[0.1em] opacity-70">{monthOf(step.due)}</span>
          <span className="mt-0.5 text-sm font-semibold leading-none">{dayOf(step.due)}</span>
        </span>
      )}
      <button data-testid={`step-open-${step.id}`} onClick={() => onOpen(step.projectId)} className="min-w-0 flex-1 text-left">
        <span className={`line-clamp-2 text-sm ${step.done ? "font-light text-slate-500 line-through" : "font-medium text-slate-950"}`}>{step.title}</span>
        <span className={`mt-0.5 flex flex-wrap items-center gap-x-1.5 ${META}`}>
          {showProject && <><span className="h-2 w-2 rounded-full" style={{ background: project.color }} /><span className="text-slate-700">{project.name}</span></>}
          {showProject && showOwner && <span>·</span>}
          {showOwner && <span>{who(step.owner)}</span>}
          {!showTile && <><span>·</span><span>{fmtDate(step.due)}</span></>}
        </span>
      </button>
      {step.done
        ? <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-0.5 text-[13px] font-medium text-emerald-700">Done</span>
        : <span data-testid={`step-due-${step.id}`} className={`shrink-0 whitespace-nowrap rounded-md px-2 py-0.5 text-[13px] ${dueTone(n)}`}>{dueLabel(n)}</span>}
    </div>
  );
};

/* Steps grouped under Overdue / This week / Next week / Later */
export const StepGroups = ({ steps, projects, onToggle, onOpen, empty, showOwner }) => {
  const sorted = [...steps].sort((a, b) => a.due.localeCompare(b.due));
  if (!sorted.length) return <div className={`border-t border-slate-100 px-5 py-8 ${META}`} data-testid="steps-empty">{empty}</div>;
  return BUCKETS.map((b) => {
    const rows = sorted.filter((s) => b.test(daysTo(s.due)));
    if (!rows.length) return null;
    return (
      <div key={b.id} data-testid={`step-group-${b.id}`}>
        <div className={`flex items-center gap-2 border-t border-slate-100 bg-slate-50 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] ${b.id === "overdue" ? "text-rose-700" : "text-slate-500"}`}>{b.label}<span className="font-normal text-slate-400">{rows.length}</span></div>
        {rows.map((s) => <StepRow key={s.id} step={s} project={projects.find((p) => p.id === s.projectId)} onToggle={onToggle} onOpen={onOpen} showOwner={showOwner} />)}
      </div>
    );
  });
};

export const ProgressBar = ({ done, total, color }) => (
  <span className="flex items-center gap-2.5">
    <span className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${total ? (done / total) * 100 : 0}%`, background: color }} /></span>
    <span className="w-8 text-right text-[13px] tabular-nums text-slate-700">{done}/{total}</span>
  </span>
);
