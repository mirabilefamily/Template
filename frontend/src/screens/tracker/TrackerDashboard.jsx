import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { ME, NEXT_14, daysTo, fmtDate, initials } from "../../data/tracker";
import { Panel, Badge, Reveal, TITLE, META, HEAD } from "../../components/dev/ui";
import { StepGroups, StepRow, ProgressBar } from "../../components/tracker/StepRow";

const Scope = ({ value, onChange }) => (
  <div className="inline-flex rounded-lg bg-[#EFEFEF] p-0.5" data-testid="deadline-scope">
    {[["all", "Everyone"], ["mine", "Mine"]].map(([id, label]) => (
      <button key={id} data-testid={`deadline-scope-${id}`} onClick={() => onChange(id)} className={`rounded-md px-3 py-1 text-[13px] transition-colors ${value === id ? "bg-white font-semibold text-slate-950 shadow-[0_1px_2px_rgba(0,0,0,0.12)]" : "text-slate-600 hover:text-slate-950"}`}>{label}</button>
    ))}
  </div>
);

/* Two-week strip: one dot per open step, tinted by project. Click a day to show only that day. */
const DayStrip = ({ rows, projects, day, onDay }) => (
  <div className="ip-noscroll overflow-x-auto border-t border-slate-100 px-5 py-3" data-testid="deadline-strip">
    <div className="grid min-w-[560px] grid-cols-[repeat(14,minmax(0,1fr))] gap-1">
      {NEXT_14.map((d, i) => {
        const due = rows.filter((s) => s.due === d.iso);
        const on = day === d.iso;
        return (
          <button key={d.iso} data-testid={`deadline-day-${d.iso}`} aria-pressed={on} disabled={!due.length} onClick={() => onDay(on ? null : d.iso)} className={`flex flex-col items-center rounded-lg py-1.5 transition-colors duration-200 ${on ? "bg-slate-900 text-white" : due.length ? "hover:bg-slate-100" : "cursor-default"} ${d.weekend && !on ? "opacity-50" : ""}`}>
            <span className={`text-[10px] font-medium uppercase tracking-[0.08em] ${on ? "text-white/70" : i === 0 ? "text-[#C2412D]" : "text-slate-500"}`}>{i === 0 ? "Today" : d.dow}</span>
            <span className={`mt-0.5 text-sm font-semibold ${on ? "" : due.length ? "text-slate-950" : "text-slate-400"}`}>{d.day}</span>
            <span className="mt-1 flex h-1.5 gap-0.5">{due.slice(0, 4).map((s) => <span key={s.id} className="h-1.5 w-1.5 rounded-full" style={{ background: on ? "#fff" : projects.find((p) => p.id === s.projectId).color }} />)}</span>
          </button>
        );
      })}
    </div>
  </div>
);

const Deadlines = ({ steps, projects, onToggle, onOpen }) => {
  const [scope, setScope] = useState("all");
  const [day, setDay] = useState(null);
  const inScope = steps.filter((s) => !s.done && daysTo(s.due) <= 14 && (scope === "all" || s.owner === ME));
  const picked = day && inScope.some((s) => s.due === day) ? day : null;
  const rows = picked ? inScope.filter((s) => s.due === picked) : inScope;
  return (
    <Panel className="overflow-hidden" data-testid="tracker-deadlines">
      <div className={HEAD}>
        <div><h2 className={TITLE}>Deadlines <span className="ml-1 font-normal text-slate-400" data-testid="deadline-count">{rows.length}</span></h2></div>
        <div className="flex items-center gap-3"><span className={`hidden sm:inline ${META}`}>Overdue and next 14 days</span><Scope value={scope} onChange={setScope} /></div>
      </div>
      <DayStrip rows={inScope} projects={projects} day={picked} onDay={setDay} />
      <StepGroups steps={rows} projects={projects} onToggle={onToggle} onOpen={onOpen} empty="Nothing is due in the next 14 days." />
      {picked && <button data-testid="deadline-day-clear" onClick={() => setDay(null)} className="w-full border-t border-slate-100 px-5 py-3 text-left text-[13px] font-medium text-slate-600 transition-colors hover:text-slate-950">Show all {inScope.length} deadlines</button>}
    </Panel>
  );
};

const Mine = ({ steps, projects, onToggle, onOpen, onAll }) => {
  const rows = steps.filter((s) => !s.done && s.owner === ME).sort((a, b) => a.due.localeCompare(b.due));
  return (
    <Panel className="overflow-hidden" data-testid="tracker-mine">
      <div className={HEAD}><h2 className={`${TITLE} flex items-center gap-2`}>Assigned to me {rows.length > 0 && <Badge data-testid="mine-count">{rows.length}</Badge>}</h2><button data-testid="mine-view-all" onClick={onAll} className="flex items-center gap-1 text-[13px] font-medium text-slate-600 transition-colors hover:text-slate-950">My tasks<ChevronRight size={14} /></button></div>
      {rows.map((s) => <StepRow key={s.id} step={s} project={projects.find((p) => p.id === s.projectId)} onToggle={onToggle} onOpen={onOpen} showTile={false} showOwner={false} />)}
      {!rows.length && <div className={`border-t border-slate-100 px-5 py-6 ${META}`}>You are all caught up.</div>}
    </Panel>
  );
};

const Progress = ({ steps, projects, onOpen }) => (
  <Panel className="overflow-hidden" data-testid="tracker-progress">
    <div className={HEAD}><h2 className={TITLE}>Progress <span className="ml-1 font-normal text-slate-400">{projects.length}</span></h2></div>
    {projects.map((p) => {
      const mine = steps.filter((s) => s.projectId === p.id);
      const next = mine.filter((s) => !s.done).sort((a, b) => a.due.localeCompare(b.due))[0];
      const parent = projects.find((x) => x.id === p.parent);
      const subs = projects.filter((x) => x.parent === p.id).length;
      return (
        <button key={p.id} data-testid={`progress-row-${p.id}`} onClick={() => onOpen(p.id)} className="group flex w-full items-center gap-3 border-t border-slate-100 px-5 py-3 text-left transition-colors duration-200 hover:bg-slate-50/70">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: p.color }} />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-slate-950">{p.name}{parent && <span className="ml-2 text-[13px] font-light text-slate-500">in {parent.name}</span>}</span>
            <span className={`block truncate ${META}`}>{next ? `Next: ${next.title} · ${fmtDate(next.due)}` : mine.length ? "All steps done" : "No steps yet"}{subs > 0 && ` · ${subs} sub-project`}</span>
          </span>
          <ProgressBar done={mine.filter((s) => s.done).length} total={mine.length} color={p.color} />
        </button>
      );
    })}
  </Panel>
);

const Activity = ({ activity }) => {
  const [open, setOpen] = useState(false);
  return (
    <Panel className="overflow-hidden" data-testid="tracker-activity">
      <button data-testid="activity-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={`${HEAD} w-full text-left`}>
        <h2 className={TITLE}>Recent activity <span className="ml-1 font-normal text-slate-400" data-testid="activity-count">{activity.length}</span></h2>
        <ChevronDown size={16} className={`text-slate-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && activity.map((a) => (
        <div key={a.id} data-testid={`activity-${a.id}`} className="flex items-start gap-3 border-t border-slate-100 px-5 py-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-700">{initials(a.who)}</span>
          <span className="min-w-0 flex-1 text-sm text-slate-700"><span className="font-medium text-slate-950">{a.who}</span> {a.text}</span>
          <span className={`shrink-0 ${META}`}>{a.when}</span>
        </div>
      ))}
    </Panel>
  );
};

export default function TrackerDashboard({ steps, projects, activity, onToggle, onOpen, onMyTasks }) {
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
      <Reveal><Deadlines steps={steps} projects={projects} onToggle={onToggle} onOpen={onOpen} /></Reveal>
      <div className="space-y-4">
        <Reveal delay={0.05}><Mine steps={steps} projects={projects} onToggle={onToggle} onOpen={onOpen} onAll={onMyTasks} /></Reveal>
        <Reveal delay={0.1}><Progress steps={steps} projects={projects} onOpen={onOpen} /></Reveal>
        <Reveal delay={0.15}><Activity activity={activity} /></Reveal>
      </div>
    </div>
  );
}
