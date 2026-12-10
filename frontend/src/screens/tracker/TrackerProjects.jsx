import { useState } from "react";
import { ArrowUpRight, ChevronDown, Plus, Search, Users } from "lucide-react";
import { daysTo, fmtDate, who } from "../../data/tracker";
import { Panel, META, FIELD } from "../../components/dev/ui";
import { StepRow, StepGroups, ProgressBar } from "../../components/tracker/StepRow";

const AddStep = ({ projectId, onAdd }) => {
  const [title, setTitle] = useState("");
  const submit = (e) => { e.preventDefault(); if (!title.trim()) return; onAdd(projectId, title.trim()); setTitle(""); };
  return (
    <form onSubmit={submit} className="flex items-center gap-2 border-t border-slate-100 px-5 py-3">
      <Plus size={16} className="shrink-0 text-slate-400" />
      <input data-testid={`add-step-input-${projectId}`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a step and press Enter" className="h-9 min-w-0 flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400" />
      {title.trim() && <button data-testid={`add-step-btn-${projectId}`} type="submit" className="ip-btn-ink !h-8">Add</button>}
    </form>
  );
};

const ProjectCard = ({ project, all, steps, open, onOpenToggle, onToggle, onAdd, onOpen, nested }) => {
  const mine = steps.filter((s) => s.projectId === project.id).sort((a, b) => (!!a.done - !!b.done) || a.due.localeCompare(b.due));
  const openN = mine.filter((s) => !s.done).length;
  const late = mine.filter((s) => !s.done && daysTo(s.due) < 0).length;
  const subs = all.filter((p) => p.parent === project.id);
  const isOpen = open.includes(project.id);
  const [showDone, setShowDone] = useState(false);
  const doneN = mine.length - openN;
  const Wrap = nested ? "div" : Panel;
  return (
    <Wrap className={nested ? "border-t border-slate-100 bg-slate-50/60" : "overflow-hidden"} data-testid={`project-card-${project.id}`}>
      <div className={`flex items-center transition-colors duration-200 hover:bg-slate-50 ${nested ? "pl-4" : ""}`}>
      <button data-testid={`project-toggle-${project.id}`} aria-expanded={isOpen} onClick={() => onOpenToggle(project.id)} className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2 py-4 pl-5 pr-3 text-left">
        <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: project.color }} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-base font-semibold text-slate-950">{project.name}{project.shared && <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600"><Users size={11} />Shared with you</span>}</span>
          <span className={`block ${META}`}>{who(project.owner)} · due {fmtDate(project.due)} · {openN} open{subs.length > 0 && ` · ${subs.length} sub-project`}</span>
        </span>
        {late > 0 && <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[13px] font-medium text-rose-700">{late} overdue</span>}
        <ProgressBar done={mine.length - openN} total={mine.length} color={project.color} />
        <ChevronDown size={16} className={`text-slate-500 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>
      <button data-testid={`project-open-${project.id}`} onClick={() => onOpen(project.id)} className="ip-btn-ghost mr-5 !h-9 shrink-0">Open<ArrowUpRight size={14} /></button>
      </div>
      {isOpen && (
        <div data-testid={`project-body-${project.id}`} className={nested ? "bg-white" : ""}>
          {mine.filter((s) => !s.done).map((s) => <StepRow key={s.id} step={s} project={project} onToggle={onToggle} onOpen={onOpen} showProject={false} />)}
          {!mine.length && <div className={`border-t border-slate-100 px-5 py-4 ${META}`}>No steps yet. Add the first one below.</div>}
          <AddStep projectId={project.id} onAdd={onAdd} />
          {doneN > 0 && <button data-testid={`project-done-toggle-${project.id}`} aria-expanded={showDone} onClick={() => setShowDone((v) => !v)} className="flex w-full items-center gap-1.5 border-t border-slate-100 px-5 py-2.5 text-left text-[13px] font-medium text-slate-600 transition-colors hover:text-slate-950"><ChevronDown size={14} className={`transition-transform duration-200 ${showDone ? "rotate-180" : ""}`} />{showDone ? "Hide" : "Show"} {doneN} completed</button>}
          {showDone && mine.filter((s) => s.done).map((s) => <StepRow key={s.id} step={s} project={project} onToggle={onToggle} onOpen={() => {}} showProject={false} />)}
          {subs.map((p) => <ProjectCard key={p.id} project={p} all={all} steps={steps} open={open} onOpenToggle={onOpenToggle} onToggle={onToggle} onAdd={onAdd} onOpen={onOpen} nested />)}
        </div>
      )}
    </Wrap>
  );
};

export function AllProjects({ projects, steps, open, onOpenToggle, onToggle, onAdd, onOpen }) {
  const [q, setQ] = useState("");
  const match = (p) => !q || `${p.name} ${p.owner}`.toLowerCase().includes(q.toLowerCase()) || steps.some((s) => s.projectId === p.id && s.title.toLowerCase().includes(q.toLowerCase()));
  const roots = projects.filter((p) => !p.parent && (match(p) || projects.some((c) => c.parent === p.id && match(c))));
  return (
    <div className="space-y-4" data-testid="tracker-projects">
      <div className="relative">
        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input data-testid="tracker-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects and steps…" className={`${FIELD} pl-10`} />
      </div>
      {roots.map((p) => <ProjectCard key={p.id} project={p} all={projects} steps={steps} open={open} onOpenToggle={onOpenToggle} onToggle={onToggle} onAdd={onAdd} onOpen={onOpen} />)}
      {!roots.length && <Panel className={`px-5 py-8 ${META}`} data-testid="tracker-projects-empty">No projects match “{q}”.</Panel>}
    </div>
  );
}

export function MyTasks({ projects, steps, onToggle, onOpen }) {
  const [view, setView] = useState("open");
  const mine = steps.filter((s) => who(s.owner) === "You");
  const rows = mine.filter((s) => (view === "done" ? s.done : !s.done));
  return (
    <Panel className="overflow-hidden" data-testid="tracker-mytasks">
      <div className="flex min-h-14 items-center justify-between gap-3 px-5">
        <span className={META} data-testid="mytasks-count">{rows.length} {view === "done" ? "completed" : "open"} step{rows.length === 1 ? "" : "s"} assigned to you</span>
        <div className="inline-flex rounded-lg bg-[#EFEFEF] p-0.5">
          {[["open", "Open"], ["done", "Done"]].map(([id, label]) => (
            <button key={id} data-testid={`mytasks-view-${id}`} onClick={() => setView(id)} className={`rounded-md px-3 py-1 text-[13px] transition-colors ${view === id ? "bg-white font-semibold text-slate-950 shadow-[0_1px_2px_rgba(0,0,0,0.12)]" : "text-slate-600 hover:text-slate-950"}`}>{label}</button>
          ))}
        </div>
      </div>
      {view === "open"
        ? <StepGroups steps={rows} projects={projects} onToggle={onToggle} onOpen={onOpen} showOwner={false} empty="You are all caught up." />
        : rows.length ? rows.map((s) => <StepRow key={s.id} step={s} project={projects.find((p) => p.id === s.projectId)} onToggle={onToggle} onOpen={onOpen} showOwner={false} />) : <div className={`border-t border-slate-100 px-5 py-8 ${META}`}>Nothing completed yet.</div>}
    </Panel>
  );
}
