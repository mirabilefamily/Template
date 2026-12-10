import { useState } from "react";
import { Bell, BellRing, CalendarDays, ChevronDown, Pencil, Plus, Trash2, User } from "lucide-react";
import { PEOPLE, daysTo, dueLabel, fmtDate, who } from "../../data/tracker";
import { Panel, TITLE, META, FIELD, LABEL } from "../dev/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { CheckDot, ProgressBar } from "./StepRow";

export const Pick = ({ value, onChange, options, testId, prefix, className = "" }) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger data-testid={testId} className={`h-9 w-auto gap-2 rounded-lg border-slate-200 bg-white text-sm ${className}`}>{prefix && <span className="text-slate-500">{prefix}</span>}<SelectValue /></SelectTrigger>
    <SelectContent>{options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
  </Select>
);

const CHIP = "inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[13px] text-slate-700";
const ICON_BTN = "flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950";

const StepEdit = ({ step, onSave, onCancel }) => {
  const [d, setD] = useState({ title: step.title, due: step.due, owner: step.owner, note: step.note || "" });
  const set = (k) => (e) => setD((p) => ({ ...p, [k]: e.target ? e.target.value : e }));
  return (
    <form data-testid={`step-edit-${step.id}`} onSubmit={(e) => { e.preventDefault(); if (d.title.trim() && d.due) onSave({ ...d, title: d.title.trim() }); }} className="space-y-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4">
      <input data-testid="step-edit-title" autoFocus value={d.title} onChange={set("title")} className={FIELD} aria-label="Step name" />
      <div className="flex flex-wrap gap-3">
        <label className="flex items-center gap-2"><span className={LABEL}>Due</span><input data-testid="step-edit-due" type="date" value={d.due} onChange={set("due")} className={`${FIELD} !h-9 !w-auto`} /></label>
        <label className="flex items-center gap-2"><span className={LABEL}>Assigned to</span><Pick testId="step-edit-owner" value={d.owner} onChange={set("owner")} options={PEOPLE} /></label>
      </div>
      <textarea data-testid="step-edit-note" value={d.note} onChange={set("note")} rows={2} placeholder="Add a note (optional)" className={`${FIELD} !h-auto py-2`} />
      <div className="flex gap-2"><button type="submit" data-testid="step-edit-save" className="ip-btn-ink !h-9">Save</button><button type="button" data-testid="step-edit-cancel" onClick={onCancel} className="ip-btn-ghost !h-9">Cancel</button></div>
    </form>
  );
};

const Row = ({ step, reminded, api, onEdit }) => {
  const n = daysTo(step.due);
  const tone = step.done ? "" : n < 0 ? "!border-rose-200 !bg-rose-50 !text-rose-700" : n <= 2 ? "!border-amber-200 !bg-amber-50 !text-amber-800" : "";
  return (
    <div data-testid={`pstep-${step.id}`} className="group flex items-start gap-3.5 border-t border-slate-100 px-5 py-3.5 transition-colors duration-200 hover:bg-slate-50/70">
      <span className="pt-0.5"><CheckDot done={step.done} onClick={() => api.toggle(step.id)} testId={`pstep-check-${step.id}`} label={`Mark ${step.title} ${step.done ? "not done" : "done"}`} /></span>
      <div className="min-w-0 flex-1">
        <div className={`text-sm ${step.done ? "font-light text-slate-500 line-through" : "font-medium text-slate-950"}`}>{step.title}</div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          <span data-testid={`pstep-due-${step.id}`} className={`${CHIP} ${tone}`}><CalendarDays size={13} />{fmtDate(step.due)}{!step.done && ` · ${dueLabel(n)}`}</span>
          <span className={CHIP}><User size={13} />{who(step.owner)}</span>
          {reminded && <span data-testid={`pstep-reminder-${step.id}`} className={`${CHIP} !border-[#FBD5CD] !bg-[#FFF1EE]`}><BellRing size={13} />{reminded.when}</span>}
        </div>
        {step.note && <p className="mt-2 text-[13px] font-light leading-relaxed text-slate-600">{step.note}</p>}
      </div>
      <div className="flex shrink-0 gap-0.5 transition-opacity duration-200 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        <button data-testid={`pstep-remind-${step.id}`} aria-label={reminded ? "Remove reminder" : "Remind me"} title={reminded ? "Remove reminder" : "Remind me 1 day before"} onClick={() => api.toggleReminder(step)} className={ICON_BTN}>{reminded ? <BellRing size={15} className="text-[#C2412D]" /> : <Bell size={15} />}</button>
        <button data-testid={`pstep-edit-${step.id}`} aria-label="Edit step" title="Edit" onClick={onEdit} className={ICON_BTN}><Pencil size={15} /></button>
        <button data-testid={`pstep-delete-${step.id}`} aria-label="Delete step" title="Delete" onClick={() => api.deleteStep(step.id)} className={`${ICON_BTN} hover:!text-rose-600`}><Trash2 size={15} /></button>
      </div>
    </div>
  );
};

const AddStep = ({ project, onAdd }) => {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(project.due);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!title.trim() || !due) return; onAdd(project.id, title.trim(), due); setTitle(""); }} className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-5 py-3">
      <Plus size={16} className="shrink-0 text-slate-400" />
      <input data-testid="pstep-add-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a step and press Enter" className="h-9 min-w-[160px] flex-1 bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400" />
      {title.trim() && <><input data-testid="pstep-add-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due date" className={`${FIELD} !h-9 !w-auto`} /><button data-testid="pstep-add-btn" type="submit" className="ip-btn-ink !h-9">Add step</button></>}
    </form>
  );
};

const SORTS = { "Due date": (a, b) => a.due.localeCompare(b.due), Name: (a, b) => a.title.localeCompare(b.title), "Assigned to": (a, b) => a.owner.localeCompare(b.owner) || a.due.localeCompare(b.due) };

export const ProjectSteps = ({ project, steps, reminders, api }) => {
  const [sort, setSort] = useState("Due date");
  const [editing, setEditing] = useState(null);
  const [showDone, setShowDone] = useState(false);
  const sorted = [...steps].sort(SORTS[sort]);
  const done = sorted.filter((s) => s.done);
  const render = (s) => (editing === s.id
    ? <StepEdit key={s.id} step={s} onCancel={() => setEditing(null)} onSave={(patch) => { api.updateStep(s.id, patch); setEditing(null); }} />
    : <Row key={s.id} step={s} reminded={reminders.find((r) => r.stepId === s.id)} api={api} onEdit={() => setEditing(s.id)} />);
  return (
    <Panel className="overflow-hidden" data-testid="project-steps">
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 px-5 py-2.5">
        <div className="flex items-center gap-3"><h2 className={TITLE}>Steps</h2><ProgressBar done={done.length} total={steps.length} color={project.color} /></div>
        <Pick testId="project-steps-sort" prefix="Sort" value={sort} onChange={setSort} options={Object.keys(SORTS)} />
      </div>
      {sorted.filter((s) => !s.done).map(render)}
      {!steps.length && <div className={`border-t border-slate-100 px-5 py-6 ${META}`} data-testid="project-steps-empty">No steps yet. Add the first one below.</div>}
      {steps.length > 0 && done.length === steps.length && <div className="border-t border-slate-100 bg-emerald-50/60 px-5 py-3 text-sm font-medium text-emerald-700">Every step is done.</div>}
      <AddStep project={project} onAdd={api.addStep} />
      {done.length > 0 && <button data-testid="project-steps-done-toggle" aria-expanded={showDone} onClick={() => setShowDone((v) => !v)} className="flex w-full items-center gap-1.5 border-t border-slate-100 px-5 py-2.5 text-left text-[13px] font-medium text-slate-600 transition-colors hover:text-slate-950"><ChevronDown size={14} className={`transition-transform duration-200 ${showDone ? "rotate-180" : ""}`} />{showDone ? "Hide" : "Show"} {done.length} completed</button>}
      {showDone && done.map(render)}
    </Panel>
  );
};
