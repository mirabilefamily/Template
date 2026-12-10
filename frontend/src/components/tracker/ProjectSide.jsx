import { useState } from "react";
import { BellRing, ChevronDown, ChevronRight, FolderTree, Plus, X } from "lucide-react";
import { PEOPLE, REMIND_WHEN, ROLES, fmtDate, initials, who } from "../../data/tracker";
import { Panel, TITLE, META, HEAD, FIELD } from "../dev/ui";
import { ProgressBar } from "./StepRow";
import { Pick } from "./ProjectSteps";

const Avatar = ({ name, dark }) => <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${dark ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-700"}`}>{initials(name)}</span>;
const ADD = "flex items-center gap-1 text-[13px] font-medium text-slate-600 transition-colors hover:text-slate-950";
const Count = ({ children }) => <span className="ml-1 font-normal text-slate-400">{children}</span>;

export const SubProjects = ({ project, projects, steps, api }) => {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const subs = projects.filter((p) => p.parent === project.id);
  const submit = (e) => { e.preventDefault(); if (!name.trim()) return; api.addSub(project.id, name.trim()); setName(""); setAdding(false); };
  return (
    <Panel className="overflow-hidden" data-testid="project-subs">
      <div className="flex flex-wrap items-center gap-3 px-5 py-3.5">
        <FolderTree size={17} className="shrink-0 text-slate-500" />
        <div className="min-w-0 flex-1"><h2 className={TITLE}>Sub-projects{subs.length > 0 && <Count>{subs.length}</Count>}</h2>{!subs.length && <p className={META}>Split this into smaller projects, each with its own steps, people and deadline.</p>}</div>
        {!adding && <button data-testid="sub-add-btn" onClick={() => setAdding(true)} className="ip-btn-ghost !h-9"><Plus size={15} />Add sub-project</button>}
      </div>
      {subs.map((p) => {
        const mine = steps.filter((s) => s.projectId === p.id);
        return (
          <button key={p.id} data-testid={`sub-row-${p.id}`} onClick={() => api.open(p.id)} className="group flex w-full items-center gap-3 border-t border-slate-100 px-5 py-3 text-left transition-colors duration-200 hover:bg-slate-50/70">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: p.color }} />
            <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-950">{p.name}</span><span className={`block ${META}`}>{who(p.owner)} · due {fmtDate(p.due)}</span></span>
            <ProgressBar done={mine.filter((s) => s.done).length} total={mine.length} color={p.color} />
            <ChevronRight size={15} className="text-slate-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-slate-900" />
          </button>
        );
      })}
      {adding && (
        <form onSubmit={submit} className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-5 py-3">
          <input data-testid="sub-add-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Sub-project name" className={`${FIELD} !h-9 min-w-[160px] flex-1`} />
          <button type="submit" data-testid="sub-add-save" disabled={!name.trim()} className="ip-btn-ink !h-9 disabled:opacity-50">Add</button>
          <button type="button" data-testid="sub-add-cancel" onClick={() => setAdding(false)} className="ip-btn-ghost !h-9">Cancel</button>
        </form>
      )}
    </Panel>
  );
};

export const People = ({ project, api, inviting, setInviting }) => {
  const left = PEOPLE.filter((n) => n !== project.owner && !project.people.some((p) => p.name === n));
  const setPeople = (people, text) => api.updateProject(project.id, { people }, text);
  return (
    <Panel className="overflow-hidden" data-testid="project-people">
      <div className={HEAD}><h2 className={TITLE}>People<Count>{project.people.length + 1}</Count></h2>{left.length > 0 && !inviting && <button data-testid="people-add-btn" onClick={() => setInviting(true)} className={ADD}><Plus size={14} />Add</button>}</div>
      <div className="flex items-center gap-3 border-t border-slate-100 px-5 py-3"><Avatar name={project.owner} dark /><span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-950">{project.owner}</span><span className={META}>Owner</span></div>
      {project.people.map((p) => (
        <div key={p.name} data-testid={`person-${initials(p.name)}`} className="flex items-center gap-3 border-t border-slate-100 px-5 py-2.5">
          <Avatar name={p.name} /><span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-950">{p.name}</span>
          <Pick testId={`person-role-${initials(p.name)}`} value={p.role} options={ROLES} onChange={(role) => setPeople(project.people.map((x) => (x.name === p.name ? { ...x, role } : x)), `changed ${p.name} to “${role}”`)} />
          <button data-testid={`person-remove-${initials(p.name)}`} aria-label={`Remove ${p.name}`} onClick={() => setPeople(project.people.filter((x) => x.name !== p.name), `removed ${p.name}`)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-950"><X size={15} /></button>
        </div>
      ))}
      {inviting && left.length > 0 && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3" data-testid="people-invite">
          <div className={`mb-2 ${META}`}>Share with</div>
          <div className="flex flex-wrap gap-2">
            {left.map((n) => <button key={n} data-testid={`people-invite-${initials(n)}`} onClick={() => { setPeople([...project.people, { name: n, role: "Can edit" }], `shared the project with ${n}`); setInviting(false); }} className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 text-sm text-slate-950 transition-colors hover:border-slate-400"><Avatar name={n} />{n}</button>)}
            <button data-testid="people-invite-cancel" onClick={() => setInviting(false)} className="px-2 text-[13px] text-slate-600 hover:text-slate-950">Cancel</button>
          </div>
        </div>
      )}
    </Panel>
  );
};

export const Reminders = ({ project, steps, reminders, api, adding, setAdding }) => {
  const open = steps.filter((s) => !s.done);
  const [target, setTarget] = useState("Whole project");
  const [when, setWhen] = useState(REMIND_WHEN[1]);
  const label = (r) => (r.stepId ? steps.find((s) => s.id === r.stepId)?.title : `${project.name} deadline`);
  const save = () => { api.addReminder({ projectId: project.id, stepId: open.find((s) => s.title === target)?.id, when }); setAdding(false); setTarget("Whole project"); };
  return (
    <Panel className="overflow-hidden" data-testid="project-reminders">
      <div className={HEAD}><h2 className={TITLE}>Reminders{reminders.length > 0 && <Count>{reminders.length}</Count>}</h2>{!adding && <button data-testid="reminder-add-btn" onClick={() => setAdding(true)} className={ADD}><Plus size={14} />Add</button>}</div>
      {reminders.map((r) => (
        <div key={r.id} data-testid={`reminder-${r.id}`} className="flex items-center gap-3 border-t border-slate-100 px-5 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFF1EE] text-[#C2412D]"><BellRing size={15} /></span>
          <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-950">{label(r)}</span><span className={`block ${META}`}>{r.when}</span></span>
          <button data-testid={`reminder-remove-${r.id}`} aria-label="Remove reminder" onClick={() => api.removeReminder(r.id)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-950"><X size={15} /></button>
        </div>
      ))}
      {!reminders.length && !adding && <p className={`border-t border-slate-100 px-5 py-4 ${META}`} data-testid="reminders-empty">No reminders. They show up in the bell at the time you pick.</p>}
      {adding && (
        <div className="space-y-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3" data-testid="reminder-form">
          <Pick testId="reminder-target" prefix="For" value={target} onChange={setTarget} options={["Whole project", ...open.map((s) => s.title)]} className="!w-full [&>span:last-of-type]:truncate" />
          <Pick testId="reminder-when" prefix="When" value={when} onChange={setWhen} options={REMIND_WHEN} className="!w-full" />
          <div className="flex gap-2 pt-1"><button data-testid="reminder-save" onClick={save} className="ip-btn-ink !h-9">Set reminder</button><button data-testid="reminder-cancel" onClick={() => setAdding(false)} className="ip-btn-ghost !h-9">Cancel</button></div>
        </div>
      )}
    </Panel>
  );
};

export const History = ({ activity }) => {
  const [open, setOpen] = useState(false);
  return (
    <Panel className="overflow-hidden" data-testid="project-history">
      <button data-testid="history-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={`${HEAD} w-full text-left`}>
        <h2 className={TITLE}>History<Count>{activity.length}</Count></h2>
        <span className="flex items-center gap-2"><span className={META}>{activity[0] ? `Last change ${activity[0].when}` : "No changes yet"}</span><ChevronDown size={16} className={`text-slate-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`} /></span>
      </button>
      {open && activity.map((a) => (
        <div key={a.id} data-testid={`history-${a.id}`} className="flex items-start gap-3 border-t border-slate-100 px-5 py-3">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300" />
          <span className="min-w-0 flex-1 text-[13px] text-slate-700"><span className="font-medium text-slate-950">{who(a.who)}</span> {a.text}</span>
          <span className={`shrink-0 ${META}`}>{a.when}</span>
        </div>
      ))}
    </Panel>
  );
};
