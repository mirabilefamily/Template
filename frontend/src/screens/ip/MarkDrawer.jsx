import { useEffect, useState } from "react";
import { Archive, Check, Lock, Pencil, Plus, Trash2, X } from "lucide-react";
import { KINDS, TM_STATUS, TM_TYPES, catOf, ipDate, officeOf } from "../../data/ip";
import { LABEL, META, FIELD } from "../../components/dev/ui";
import { Pick } from "../../components/inbound/bits";
import { MarkTile, ProgressPick, DueText } from "../../components/ip/bits";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "../../components/ui/sheet";

const Fact = ({ label, children }) => <div><div className={LABEL}>{label}</div><div className="mt-0.5 text-sm font-medium text-slate-950">{children || <span className="font-light text-slate-400">Not set</span>}</div></div>;
const H = ({ children }) => <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">{children}</h3>;

const AddDeadline = ({ onAdd }) => {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState(KINDS[0]);
  const [due, setDue] = useState("2027-12-10");
  if (!open) return <button data-testid="ip-add-deadline" onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-sm font-medium text-slate-700 transition-colors hover:text-slate-950"><Plus size={15} />Add deadline</button>;
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3" data-testid="ip-add-deadline-form">
      <Pick testId="ip-add-deadline-kind" value={kind} onChange={setKind} options={KINDS} />
      <input data-testid="ip-add-deadline-due" type="date" aria-label="Due date" value={due} onChange={(e) => setDue(e.target.value)} className={`${FIELD} !w-auto`} />
      <button data-testid="ip-add-deadline-save" disabled={!due} onClick={() => { onAdd(kind, due); setOpen(false); }} className="ip-btn-ink disabled:opacity-50">Add</button>
      <button data-testid="ip-add-deadline-cancel" onClick={() => setOpen(false)} className="ip-btn-ghost">Cancel</button>
    </div>
  );
};

const EDITABLE = [["reg", "Registration no."], ["app", "Application no."], ["classes", "Classes"], ["owner", "Owner"], ["applied", "Applied", "date"], ["regDate", "Registered", "date"]];
const EditForm = ({ mark, onSave, onCancel }) => {
  const [d, setD] = useState({ reg: mark.reg, app: mark.app || "", classes: mark.classes, owner: mark.owner, applied: mark.applied || "", regDate: mark.regDate, type: mark.type, route: mark.route });
  const set = (k) => (e) => setD((p) => ({ ...p, [k]: e.target ? e.target.value : e }));
  return (
    <form data-testid="ip-edit-form" onSubmit={(e) => { e.preventDefault(); if (d.reg.trim() && d.classes.trim() && d.regDate) onSave(d); }} className="flex-1 space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="grid grid-cols-2 gap-3">
        {EDITABLE.map(([k, label, type]) => <label key={k} className="block"><span className={LABEL}>{label}</span><input data-testid={`ip-edit-${k}`} type={type || "text"} value={d[k]} onChange={set(k)} className={`${FIELD} mt-1`} /></label>)}
        <div><div className={`mb-1 ${LABEL}`}>Type</div><Pick testId="ip-edit-type" value={d.type} onChange={set("type")} options={TM_TYPES} /></div>
        <div><div className={`mb-1 ${LABEL}`}>Filing route</div><Pick testId="ip-edit-route" value={d.route} onChange={set("route")} options={["Local", "Madrid (WIPO)"]} /></div>
      </div>
      <div className="flex gap-2"><button type="submit" data-testid="ip-edit-save" className="ip-btn-ink">Save</button><button type="button" data-testid="ip-edit-cancel" onClick={onCancel} className="ip-btn-ghost">Cancel</button></div>
    </form>
  );
};

export default function MarkDrawer({ mark, onClose, api }) {
  const [editing, setEditing] = useState(false);
  useEffect(() => setEditing(false), [mark?.id]);
  if (!mark) return <Sheet open={false} />;
  const o = officeOf(mark);
  const deadlines = [...mark.deadlines].sort((a, b) => a.due.localeCompare(b.due));
  return (
    <Sheet open onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" data-testid="ip-drawer" data-lenis-prevent className="ip-root flex w-full flex-col gap-0 overflow-hidden border-slate-200 bg-[#FAFAFA] p-0 sm:max-w-[600px]">
        <div className="border-b border-slate-200 bg-white px-6 py-5">
          <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">Trademark · {mark.country}</div>
          <SheetTitle className="mt-1 pr-8 text-2xl font-semibold tracking-tight text-slate-950" data-testid="ip-drawer-title">{mark.mark}</SheetTitle>
          <SheetDescription className={`mt-1 ${META}`}>Reg. {mark.reg}{mark.app && ` · App. ${mark.app}`}</SheetDescription>
        </div>
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <section className="flex flex-col gap-5 sm:flex-row">
            <MarkTile mark={mark} size="h-28 w-28 !rounded-xl" icon={44} />
            {editing ? <EditForm mark={mark} onCancel={() => setEditing(false)} onSave={(d) => { api.update(mark.id, d); setEditing(false); }} /> : <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-3.5">
              <Fact label="Type">{mark.type}</Fact><Fact label="Filing route">{mark.route}</Fact>
              <Fact label="Classes">{mark.classes}</Fact><Fact label="Owner">{mark.owner}</Fact>
              <Fact label="Applied">{mark.applied && ipDate(mark.applied)}</Fact><Fact label="Registered">{ipDate(mark.regDate)}</Fact>
              <div className="col-span-2"><div className={`mb-1 ${LABEL}`}>Status</div><Pick testId="ip-drawer-status" value={mark.status} onChange={(s) => api.setStatus(mark.id, s)} options={TM_STATUS} /></div>
              <button data-testid="ip-edit-btn" onClick={() => setEditing(true)} className="col-span-2 flex items-center gap-1.5 justify-self-start text-sm font-medium text-slate-700 transition-colors hover:text-slate-950"><Pencil size={14} />Edit details</button>
            </div>}
          </section>
          {mark.goods && <p className="text-sm font-light leading-relaxed text-slate-700">{mark.goods}</p>}
          <section data-testid="ip-drawer-deadlines">
            <H>Deadlines</H>
            <div className="space-y-2.5">
              {deadlines.map((d) => (
                <div key={d.id} data-testid={`ip-drawer-dl-${d.id}`} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-3"><div><div className="text-sm font-semibold text-slate-950">{d.kind}</div><div className={META}>{catOf(d.kind)}</div></div><DueText d={d} /></div>
                  <div className="mt-3 flex items-center justify-between gap-2"><ProgressPick testId={`ip-drawer-progress-${d.id}`} value={d.progress} onChange={(p) => api.setProgress(mark.id, d.id, p)} /><button data-testid={`ip-drawer-dl-remove-${d.id}`} aria-label="Remove deadline" onClick={() => api.removeDeadline(mark.id, d.id)} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-rose-600"><X size={15} /></button></div>
                </div>
              ))}
              {!deadlines.length && <p className={META} data-testid="ip-drawer-dl-empty">No deadlines tracked for this mark yet.</p>}
              <AddDeadline onAdd={(kind, due) => api.addDeadline(mark.id, kind, due)} />
            </div>
          </section>
          <section data-testid="ip-drawer-office">
            <H>Filing office</H>
            <div className={`flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 text-sm ${o.state === "issue" ? "bg-amber-50 text-amber-800" : o.state === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-700"}`}>
              {o.state === "ok" ? <Check size={16} className="shrink-0" /> : o.state === "locked" ? <Lock size={15} className="shrink-0" /> : null}
              <span className="min-w-0 flex-1" data-testid="ip-drawer-office-text">{o.text}</span>
              {o.state === "issue" && <button data-testid="ip-drawer-office-fix" onClick={() => api.addDeadline(mark.id, "Renewal", mark.office.expiry)} className="ip-btn-ghost !h-9"><Plus size={14} />Add renewal</button>}
            </div>
          </section>
          <section data-testid="ip-drawer-history">
            <H>History</H>
            {mark.history.map((h, i) => <div key={i} className="flex items-start justify-between gap-3 border-t border-slate-200 py-2 text-[13px] first:border-t-0"><span className="text-slate-700">{h.text}</span><span className={`shrink-0 ${META}`}>{h.when}</span></div>)}
          </section>
        </div>
        <div className="flex items-center gap-2 border-t border-slate-200 bg-white px-6 py-4">
          <button data-testid="ip-drawer-close" onClick={onClose} className="mr-auto text-sm text-slate-600 hover:text-slate-950">Close</button>
          <button data-testid="ip-drawer-archive" onClick={() => api.remove(mark.id, "archived")} className="ip-btn-ghost"><Archive size={15} />Archive</button>
          <button data-testid="ip-drawer-delete" onClick={() => api.remove(mark.id, "deleted")} className="inline-flex h-[38px] items-center gap-2 rounded-[10px] border border-rose-200 bg-white px-3.5 text-sm font-medium text-rose-700 transition-colors hover:border-rose-400"><Trash2 size={15} />Delete</button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
