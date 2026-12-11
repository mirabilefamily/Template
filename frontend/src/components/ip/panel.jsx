import { Check, Info, Trash2 } from "lucide-react";
import { META } from "../dev/ui";
import { SheetTitle, SheetDescription } from "../ui/sheet";

/* Shared building blocks so the trademark and copyright side panels read as one design */
export const Stat = ({ label, tone = "text-slate-950", children }) => <div className="min-w-0 py-3 pr-3 sm:px-4 sm:first:pl-0"><div className="text-[12px] text-slate-500">{label}</div><div className={`mt-0.5 truncate text-sm font-medium ${tone}`}>{children || <span className="font-light text-slate-400">Not set</span>}</div></div>;
export const StatSub = ({ children }) => <span className="block truncate text-[12px] font-light text-slate-500">{children}</span>;

/* steps: [label, date?]; at = index of the current step; done = everything finished; closed = a note instead of steps */
export const Steps = ({ steps, at, done, closed }) => {
  if (closed) return <div className="flex items-center gap-2.5 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700" data-testid="ip-panel-steps"><Info size={15} className="shrink-0" />{closed}</div>;
  return (
    <ol className="flex items-start" data-testid="ip-panel-steps">
      {steps.map(([label, when], i) => { const past = done || i < at; const now = !done && i === at; return (
        <li key={label} className="relative flex flex-1 flex-col items-center text-center">
          {i > 0 && <span className={`absolute right-1/2 top-[9px] h-0.5 w-full -translate-y-1/2 ${done || i <= at ? "bg-slate-900" : "bg-slate-200"}`} />}
          <span className={`relative z-10 flex h-[18px] w-[18px] items-center justify-center rounded-full ${past ? "bg-slate-900 text-white" : now ? "bg-white ring-[5px] ring-inset ring-slate-900" : "bg-white ring-2 ring-inset ring-slate-200"}`}>{past && <Check size={11} strokeWidth={3} />}</span>
          <span className={`mt-1.5 text-[12px] ${now || past ? "font-medium text-slate-950" : "text-slate-400"}`}>{label}</span>
          <span className="text-[11px] font-light text-slate-500">{when || (now ? "Now" : "\u00a0")}</span>
        </li>
      ); })}
    </ol>
  );
};

export const PanelHead = ({ art, eyebrow, title, sub, titleTestId, steps, children }) => (
  <div className="border-b border-slate-200 bg-white px-6 pt-6">
    <div className="flex items-center gap-4 pr-20">
      {art}
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">{eyebrow}</div>
        <SheetTitle className="mt-1 text-xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-2xl" data-testid={titleTestId}>{title}</SheetTitle>
        <SheetDescription className={`mt-1 ${META}`}>{sub}</SheetDescription>
      </div>
    </div>
    <div className="mt-5">{steps}</div>
    <div className="mt-4 grid grid-cols-2 divide-slate-100 border-t border-slate-100 sm:grid-cols-4 sm:divide-x" data-testid="ip-panel-facts">{children}</div>
  </div>
);
export const StatusCell = ({ children }) => <div className="py-3 pr-3 sm:px-4 sm:first:pl-0"><div className="mb-1 text-[12px] text-slate-500">Status</div>{children}</div>;

export const PanelTabs = ({ tabs, value, onChange, testPrefix }) => (
  <div className="border-b border-slate-200 bg-white px-6 py-2.5">
    <div className="ip-noscroll flex gap-1 overflow-x-auto" role="tablist">
      {tabs.map(([id, label, dot]) => <button key={id} role="tab" aria-selected={value === id} data-testid={`${testPrefix}-${id}`} onClick={() => onChange(id)} className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] transition-colors duration-200 ${value === id ? "bg-slate-900 font-medium text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`}>{label}{dot && <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />}</button>)}
    </div>
  </div>
);

export const ConfirmBar = ({ testId, onKeep, onDelete, children }) => (
  <div className="flex items-center gap-2 border-t border-rose-200 bg-rose-50 px-6 py-4" data-testid={testId}>
    <span className="min-w-0 flex-1 text-sm text-rose-900">{children}</span>
    <button data-testid={`${testId}-cancel`} onClick={onKeep} className="ip-btn-ghost shrink-0">Keep it</button>
    <button data-testid={`${testId}-delete`} onClick={onDelete} className="inline-flex h-[38px] shrink-0 items-center gap-2 rounded-[10px] bg-rose-600 px-3.5 text-sm font-medium text-white transition-colors hover:bg-rose-700"><Trash2 size={15} />Delete</button>
  </div>
);

export const DateChip = ({ due, late }) => { const [m] = new Date(`${due}T00:00:00`).toLocaleDateString("en-US", { month: "short" }).split(" "); return <span className={`flex h-[52px] w-[52px] shrink-0 flex-col items-center justify-center rounded-xl ${late ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-950"}`}><span className="text-[10px] font-semibold uppercase leading-none tracking-[0.1em] opacity-70">{m}</span><span className="mt-1 font-display text-lg font-semibold leading-none">{+due.slice(8)}</span></span>; };
export const DuePill = ({ tone, children }) => <span className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-medium ${tone === "late" ? "bg-rose-50 text-rose-700" : tone === "soon" ? "bg-amber-50 text-amber-800" : tone === "done" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-700"}`}>{children}</span>;
