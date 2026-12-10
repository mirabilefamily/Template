import { useState } from "react";
import { ArrowLeft, Bell, Pencil, Share2 } from "lucide-react";
import { ME, daysTo, dueLabel, fmtDate, initials, who } from "../../data/tracker";
import { Panel, Reveal, LABEL, META, FIELD } from "../../components/dev/ui";
import { ProjectSteps } from "../../components/tracker/ProjectSteps";
import { SubProjects, People, Reminders, History } from "../../components/tracker/ProjectSide";

const Status = ({ steps }) => {
  const open = steps.filter((s) => !s.done);
  const late = open.filter((s) => daysTo(s.due) < 0).length;
  const [cls, dot, text] = steps.length && !open.length ? ["bg-emerald-50 text-emerald-700", "bg-emerald-500", "Complete"] : late ? ["bg-rose-50 text-rose-700", "bg-rose-500", `${late} overdue`] : ["bg-indigo-50 text-indigo-700", "bg-indigo-500", "Active"];
  return <span data-testid="project-status" className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[13px] font-medium ${cls}`}><span className={`h-1.5 w-1.5 rounded-full ${dot}`} />{text}</span>;
};

const Cell = ({ label, children, sub, i, testId }) => (
  <div data-testid={testId} className={`border-slate-100 px-5 py-4 ${i % 2 === 1 ? "border-l" : ""} ${i > 1 ? "max-lg:border-t" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
    <div className={LABEL}>{label}</div>
    <div className="mt-1.5 text-base font-semibold text-slate-950">{children}</div>
    {sub && <div className={`mt-0.5 ${META}`}>{sub}</div>}
  </div>
);

const Summary = ({ project, steps }) => {
  const done = steps.filter((s) => s.done).length;
  const next = steps.filter((s) => !s.done).sort((a, b) => a.due.localeCompare(b.due))[0];
  const n = daysTo(project.due);
  return (
    <Panel className="grid grid-cols-2 lg:grid-cols-4" data-testid="project-summary">
      <Cell i={0} label="Deadline" sub={dueLabel(n)} testId="project-deadline">{fmtDate(project.due)}</Cell>
      <Cell i={1} label="Progress" sub={next ? `Next: ${next.title}` : steps.length ? "All steps done" : "No steps yet"} testId="project-progress">
        <span className="flex items-center gap-3"><span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${steps.length ? (done / steps.length) * 100 : 0}%`, background: project.color }} /></span><span className="tabular-nums">{done}/{steps.length}</span></span>
      </Cell>
      <Cell i={2} label="Owner" sub={project.owner === ME ? "You" : "Shared with you"}><span className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[10px] font-semibold text-white">{initials(project.owner)}</span>{project.owner}</span></Cell>
      <Cell i={3} label="Started" sub={`${-daysTo(project.started)} days ago`}>{fmtDate(project.started)}</Cell>
    </Panel>
  );
};

export default function ProjectPage({ project, projects, steps, reminders, activity, api }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ name: project.name, due: project.due });
  const [inviting, setInviting] = useState(false);
  const [reminding, setReminding] = useState(false);
  const parent = projects.find((p) => p.id === project.parent);
  const mine = steps.filter((s) => s.projectId === project.id);
  const save = (e) => { e.preventDefault(); if (!draft.name.trim() || !draft.due) return; api.updateProject(project.id, { name: draft.name.trim(), due: draft.due }, "edited the project details"); setEditing(false); };
  const focus = (id, on) => { on(true); document.querySelector(`[data-testid="${id}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" }); };

  return (
    <div data-testid="project-page" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button data-testid="project-back" onClick={api.back} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-slate-600 transition-colors hover:border-slate-400 hover:text-slate-950"><ArrowLeft size={15} />Back to <span className="font-medium text-slate-950">Project Tracker</span></button>
        {parent && <button data-testid="project-parent" onClick={() => api.open(parent.id)} className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-950"><span className="h-2 w-2 rounded-full" style={{ background: parent.color }} />Part of <span className="font-medium text-slate-950">{parent.name}</span></button>}
      </div>
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-start lg:justify-between">
        {editing ? (
          <form onSubmit={save} data-testid="project-edit-form" className="flex flex-1 flex-wrap items-end gap-3">
            <label className="min-w-[200px] flex-1"><span className={LABEL}>Project name</span><input data-testid="project-edit-name" autoFocus value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} className={`${FIELD} mt-1.5`} /></label>
            <label><span className={LABEL}>Deadline</span><input data-testid="project-edit-due" type="date" value={draft.due} onChange={(e) => setDraft((d) => ({ ...d, due: e.target.value }))} className={`${FIELD} mt-1.5`} /></label>
            <button type="submit" data-testid="project-edit-save" className="ip-btn-ink">Save</button>
            <button type="button" data-testid="project-edit-cancel" onClick={() => { setEditing(false); setDraft({ name: project.name, due: project.due }); }} className="ip-btn-ghost">Cancel</button>
          </form>
        ) : (
          <>
            <div>
              <div className="flex flex-wrap items-center gap-3"><span className="h-3.5 w-3.5 rounded-full" style={{ background: project.color }} /><h1 data-testid="page-title" className="text-[28px] font-semibold leading-tight tracking-tight text-slate-950 sm:text-[32px]">{project.name}</h1><Status steps={mine} /></div>
              <p className="mt-1 text-sm font-light text-slate-600">{project.owner === ME ? "Your project" : `Shared with you by ${project.owner}`}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button data-testid="project-remind-btn" onClick={() => focus("project-reminders", setReminding)} className="ip-btn-ghost"><Bell size={15} />Remind</button>
              <button data-testid="project-share-btn" onClick={() => focus("project-people", setInviting)} className="ip-btn-ghost"><Share2 size={15} />Share</button>
              <button data-testid="project-edit-btn" onClick={() => setEditing(true)} className="ip-btn-ink"><Pencil size={15} />Edit</button>
            </div>
          </>
        )}
      </header>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-4">
          <Reveal><Summary project={project} steps={mine} /></Reveal>
          <Reveal delay={0.05}><ProjectSteps project={project} steps={mine} reminders={reminders} api={api} /></Reveal>
          <Reveal delay={0.1}><SubProjects project={project} projects={projects} steps={steps} api={api} /></Reveal>
        </div>
        <div className="space-y-4">
          <Reveal delay={0.05}><People project={project} api={api} inviting={inviting} setInviting={setInviting} /></Reveal>
          <Reveal delay={0.1}><Reminders project={project} steps={mine} reminders={reminders} api={api} adding={reminding} setAdding={setReminding} /></Reveal>
          <Reveal delay={0.15}><History activity={activity} /></Reveal>
        </div>
      </div>
    </div>
  );
}
