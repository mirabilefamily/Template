import { useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { ME, TODAY, TRACKER_PROJECTS, TRACKER_STEPS, TRACKER_ACTIVITY, daysTo } from "../../data/tracker";
import { ease, FIELD, LABEL } from "../../components/dev/ui";
import { Segmented, StatStrip } from "../../components/dev/shared";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../../components/ui/dialog";
import TrackerDashboard from "./TrackerDashboard";
import { AllProjects, MyTasks } from "./TrackerProjects";

const COLORS = ["#D97706", "#DB2777", "#0891B2", "#7C3AED"];
const todayIso = "2026-12-09";

const NewProject = ({ open, onClose, onCreate }) => {
  const [name, setName] = useState("");
  const [due, setDue] = useState("2027-01-31");
  const submit = (e) => { e.preventDefault(); if (!name.trim() || !due) return; onCreate(name.trim(), due); setName(""); };
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent data-testid="new-project-dialog" className="sm:max-w-md">
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader><DialogTitle>New project</DialogTitle><DialogDescription>Give it a name and a deadline. You can add steps next.</DialogDescription></DialogHeader>
          <label className="block"><span className={LABEL}>Project name</span><input data-testid="new-project-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="For example: Year-end close" className={`${FIELD} mt-1.5`} /></label>
          <label className="block"><span className={LABEL}>Deadline</span><input data-testid="new-project-due" type="date" min={todayIso} value={due} onChange={(e) => setDue(e.target.value)} className={`${FIELD} mt-1.5`} /></label>
          <DialogFooter className="gap-2"><button type="button" data-testid="new-project-cancel" onClick={onClose} className="ip-btn-ghost">Cancel</button><button type="submit" data-testid="new-project-create" disabled={!name.trim() || !due} className="ip-btn-ink disabled:cursor-not-allowed disabled:opacity-50">Create project</button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default function ProjectTracker() {
  const [projects, setProjects] = useState(TRACKER_PROJECTS);
  const [steps, setSteps] = useState(TRACKER_STEPS);
  const [activity, setActivity] = useState(TRACKER_ACTIVITY);
  const [tab, setTab] = useState("dashboard");
  const [open, setOpen] = useState(["finance"]);
  const [dialog, setDialog] = useState(false);

  const log = (text) => setActivity((a) => [{ id: `a-${Date.now()}`, who: ME, text, when: "Just now" }, ...a]);
  const setDone = (id, done) => setSteps((p) => p.map((s) => (s.id === id ? { ...s, done, doneOn: done ? todayIso : undefined } : s)));
  const toggle = (id) => {
    const step = steps.find((s) => s.id === id);
    setDone(id, !step.done);
    if (step.done) { log(`reopened “${step.title}”`); return; }
    log(`completed “${step.title}”`);
    toast.success("Step marked done", { action: { label: "Undo", onClick: () => setDone(id, false) } });
  };
  const openProject = (id) => {
    const parent = projects.find((p) => p.id === id).parent;
    setOpen((o) => [...new Set([...o, id, ...(parent ? [parent] : [])])]);
    setTab("projects");
    window.scrollTo({ top: 0 });
  };
  const addStep = (projectId, title) => {
    const project = projects.find((p) => p.id === projectId);
    setSteps((p) => [...p, { id: `s-${Date.now()}`, projectId, title, owner: ME, due: project.due }]);
    log(`added “${title}” to ${project.name}`);
  };
  const create = (name, due) => {
    const id = `p-${Date.now()}`;
    setProjects((p) => [...p, { id, name, due, owner: ME, color: COLORS[p.length % COLORS.length] }]);
    setOpen((o) => [...o, id]);
    log(`created ${name}`);
    setDialog(false);
    setTab("projects");
    toast.success(`${name} created`);
  };

  const live = steps.filter((s) => !s.done);
  const doneWeek = steps.filter((s) => s.done && (TODAY - new Date(`${s.doneOn}T00:00:00`)) / 864e5 < 7).length;
  const overdue = live.filter((s) => daysTo(s.due) < 0).length;
  const stats = [
    { id: "active", label: "Active projects", value: projects.length, sub: `${live.length} open steps` },
    { id: "overdue", label: "Overdue", value: overdue, sub: overdue ? "needs attention" : "nothing late", tone: overdue ? "warn" : undefined },
    { id: "due7", label: "Due in 7 days", value: live.filter((s) => daysTo(s.due) >= 0 && daysTo(s.due) <= 7).length, sub: "steps" },
    { id: "doneweek", label: "Steps done this week", value: doneWeek, sub: "last 7 days", tone: doneWeek ? "good" : undefined },
  ];
  const tabs = [
    { id: "dashboard", label: "Dashboard" },
    { id: "mytasks", label: "My tasks", count: live.filter((s) => s.owner === ME).length || undefined },
    { id: "projects", label: "All projects" },
  ];

  return (
    <div data-testid="project-tracker">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 data-testid="page-title" className="text-[28px] font-semibold leading-tight tracking-tight text-slate-950 sm:text-[32px]">Project Tracker</h1>
          <p className="mt-1 text-sm font-light text-slate-600">Your projects and the ones shared with you: steps, deadlines and reminders.</p>
        </div>
        <button data-testid="tracker-new-project" onClick={() => setDialog(true)} className="ip-btn-ink shrink-0 self-start"><Plus size={15} />New project</button>
      </header>
      <div className="py-4" data-testid="tracker-tabs"><Segmented items={tabs} active={tab} onChange={setTab} layoutId="tracker-tab-pill" testPrefix="tracker-tab" /></div>
      <motion.main key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }} className="space-y-4" data-testid={`tracker-screen-${tab}`}>
        {tab === "dashboard" && <StatStrip stats={stats} />}
        {tab === "dashboard" && <TrackerDashboard steps={steps} projects={projects} activity={activity} onToggle={toggle} onOpen={openProject} onMyTasks={() => setTab("mytasks")} />}
        {tab === "mytasks" && <MyTasks steps={steps} projects={projects} onToggle={toggle} onOpen={openProject} />}
        {tab === "projects" && <AllProjects steps={steps} projects={projects} open={open} onOpenToggle={(id) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]))} onToggle={toggle} onAdd={addStep} />}
      </motion.main>
      <NewProject open={dialog} onClose={() => setDialog(false)} onCreate={create} />
    </div>
  );
}
