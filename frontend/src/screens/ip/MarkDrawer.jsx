import { useEffect, useState } from "react";
import { Archive, Check, FileSignature, ImagePlus, Info, Lock, Pencil, Plus, RefreshCw, Send, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { KINDS, TM_TYPES, catOf, ipDate, isLate, officeOf, officeInfo } from "../../data/ip";
import { LABEL, META, FIELD } from "../../components/dev/ui";
import { Pick } from "../../components/inbound/bits";
import { MarkTile, ProgressPick, StatusPick, DueText, PhotoPick } from "../../components/ip/bits";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "../../components/ui/sheet";

const Fact = ({ label, children }) => <div><div className={LABEL}>{label}</div><div className="mt-0.5 text-sm font-medium text-slate-950">{children || <span className="font-light text-slate-400">Not set</span>}</div></div>;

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
    <form data-testid="ip-edit-form" onSubmit={(e) => { e.preventDefault(); if (d.reg.trim() && d.classes.trim() && d.regDate) onSave(d); }} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="grid grid-cols-2 gap-3">
        {EDITABLE.map(([k, label, type]) => <label key={k} className="block"><span className={LABEL}>{label}</span><input data-testid={`ip-edit-${k}`} type={type || "text"} value={d[k]} onChange={set(k)} className={`${FIELD} mt-1`} /></label>)}
        <div><div className={`mb-1 ${LABEL}`}>Type</div><Pick testId="ip-edit-type" value={d.type} onChange={set("type")} options={TM_TYPES} /></div>
        <div><div className={`mb-1 ${LABEL}`}>Filing route</div><Pick testId="ip-edit-route" value={d.route} onChange={set("route")} options={["Local", "Madrid (WIPO)"]} /></div>
      </div>
      <div className="flex gap-2"><button type="submit" data-testid="ip-edit-save" className="ip-btn-ink">Save</button><button type="button" data-testid="ip-edit-cancel" onClick={onCancel} className="ip-btn-ghost">Cancel</button></div>
    </form>
  );
};

const TONE = { issue: "border-amber-200 bg-amber-50 text-amber-900", ok: "border-emerald-200 bg-emerald-50 text-emerald-800", locked: "border-slate-200 bg-slate-100 text-slate-700", manual: "border-slate-200 bg-slate-100 text-slate-700" };
const ICON_BTN = "flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-950";
const Card = ({ className = "", ...p }) => <div className={`rounded-xl border border-slate-200 bg-white ${className}`} {...p} />;
const Head = ({ title, children }) => <div className="mb-2.5 flex items-center justify-between gap-3"><h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">{title}</h3>{children}</div>;
const LINK = "flex items-center gap-1.5 text-[13px] font-medium text-slate-700 transition-colors hover:text-slate-950";

/* A vertical timeline: newest first, a dot per entry */
const Timeline = ({ rows }) => (
  <ol className="relative ml-1.5 space-y-4 border-l border-slate-200 pl-5">
    {rows.map((r, i) => (
      <li key={i} className="relative">
        <span className={`absolute -left-[25.5px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-[#FAFAFA] ${i === 0 ? "bg-slate-900" : "bg-slate-300"}`} />
        <div className="text-sm text-slate-900">{r.text}</div>
        <div className={META}>{[r.when, r.by].filter(Boolean).join(" · ")}</div>
      </li>
    ))}
  </ol>
);

const DeadlineCard = ({ mark, d, api }) => {
  const [editing, setEditing] = useState(false);
  const [due, setDue] = useState(d.due);
  return (
    <Card data-testid={`ip-drawer-dl-${d.id}`} className={`p-4 ${isLate(d) ? "!border-rose-200" : ""}`}>
      <div className="flex items-start justify-between gap-3"><div><div className="text-sm font-semibold text-slate-950">{d.kind}</div>{catOf(d.kind) !== d.kind && <div className={META}>{catOf(d.kind)}</div>}</div><DueText d={d} /></div>
      {editing ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input data-testid={`ip-drawer-dl-due-${d.id}`} type="date" aria-label="Due date" value={due} onChange={(e) => setDue(e.target.value)} className={`${FIELD} !w-auto`} />
          <button data-testid={`ip-drawer-dl-save-${d.id}`} disabled={!due} onClick={() => { api.setDue(mark.id, d.id, due); setEditing(false); }} className="ip-btn-ink">Save</button>
          <button onClick={() => { setDue(d.due); setEditing(false); }} className="ip-btn-ghost">Cancel</button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-2">
          <ProgressPick testId={`ip-drawer-progress-${d.id}`} value={d.progress} onChange={(p) => api.setProgress(mark.id, d.id, p)} />
          {d.progress === "Not started" && <button data-testid={`ip-drawer-dl-send-${d.id}`} onClick={() => api.setProgress(mark.id, d.id, "Sent to counsel")} className={`ml-2 whitespace-nowrap ${LINK}`}><Send size={13} />Send to counsel</button>}
          <button data-testid={`ip-drawer-dl-edit-${d.id}`} aria-label="Change due date" title="Change due date" onClick={() => setEditing(true)} className={`ml-auto ${ICON_BTN}`}><Pencil size={14} /></button>
          <button data-testid={`ip-drawer-dl-remove-${d.id}`} aria-label="Remove deadline" title="Remove deadline" onClick={() => api.removeDeadline(mark.id, d.id)} className={`${ICON_BTN} hover:!text-rose-600`}><X size={15} /></button>
        </div>
      )}
    </Card>
  );
};

const Details = ({ mark, api }) => {
  const [editing, setEditing] = useState(false);
  const deadlines = [...mark.deadlines].sort((a, b) => a.due.localeCompare(b.due));
  return (
    <>
      <section>
        <Head title="Details">{!editing && <button data-testid="ip-edit-btn" onClick={() => setEditing(true)} className={LINK}><Pencil size={13} />Edit</button>}</Head>
        {editing ? <EditForm mark={mark} onCancel={() => setEditing(false)} onSave={(d) => { api.update(mark.id, d); setEditing(false); }} /> : (
          <Card className="grid grid-cols-2 gap-x-6 gap-y-4 p-4 sm:grid-cols-3">
            <Fact label="Type">{mark.type}</Fact><Fact label="Filing route">{mark.route}</Fact><Fact label="Classes">{mark.classes}</Fact>
            <Fact label="Applied">{mark.applied && ipDate(mark.applied)}</Fact><Fact label="Registered">{mark.status === "Registered" && ipDate(mark.regDate)}</Fact><Fact label="Owner">{mark.owner}</Fact>
            {mark.goods && <p className="col-span-full border-t border-slate-100 pt-3.5 text-[13px] font-light leading-relaxed text-slate-600">{mark.goods}</p>}
          </Card>
        )}
      </section>
      <section data-testid="ip-drawer-deadlines">
        <Head title={`Deadlines${deadlines.length ? ` · ${deadlines.length}` : ""}`} />
        <div className="space-y-2.5">
          {deadlines.map((d) => <DeadlineCard key={d.id} mark={mark} d={d} api={api} />)}
          {!deadlines.length && <p className={`rounded-xl border border-dashed border-slate-300 px-4 py-5 text-center ${META}`} data-testid="ip-drawer-dl-empty">No deadlines tracked for this mark yet.</p>}
          <AddDeadline onAdd={(kind, due) => api.addDeadline(mark.id, kind, due)} />
        </div>
      </section>
      <section data-testid="ip-drawer-docs">
        <Head title="Documents"><button data-testid="ip-drawer-send-sign" onClick={() => api.sendDoc(mark.id)} className={LINK}><Send size={13} />Send for signature</button></Head>
        {mark.docs?.length ? <Card className="divide-y divide-slate-100">{mark.docs.map((doc, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700"><FileSignature size={16} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-950">{doc.name}</span><span className={`block ${META}`}>{doc.when}</span></span><span className="rounded-md bg-amber-50 px-2 py-0.5 text-[13px] font-medium text-amber-800">{doc.state}</span></div>
        ))}</Card> : <p className={`rounded-xl border border-dashed border-slate-300 px-4 py-5 text-center ${META}`} data-testid="ip-drawer-docs-empty">Nothing sent for signature from here yet.</p>}
      </section>
    </>
  );
};

const Office = ({ mark, api }) => {
  const o = officeOf(mark);
  const info = officeInfo(mark);
  const [checked, setChecked] = useState(info?.checked);
  return (
    <>
      <section data-testid="ip-drawer-office">
        <Head title="Filing office check">{info && <button data-testid="ip-drawer-check" onClick={() => { setChecked("Just now"); toast.success(`Checked with ${info.src}`); }} className={LINK}><RefreshCw size={13} />Check now</button>}</Head>
        <div className={`rounded-xl border p-4 ${TONE[o.state]}`}>
          <div className="flex items-start gap-3">
            <span className="mt-0.5 shrink-0">{o.state === "ok" ? <Check size={16} /> : o.state === "locked" ? <Lock size={15} /> : <Info size={16} />}</span>
            <span className="min-w-0 flex-1 text-sm font-medium" data-testid="ip-drawer-office-text">{o.text}</span>
            {o.state === "issue" && <button data-testid="ip-drawer-office-fix" onClick={() => api.addDeadline(mark.id, "Renewal", mark.office.expiry)} className="ip-btn-ghost !h-9 shrink-0"><Plus size={14} />Add renewal</button>}
          </div>
          {info && <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2.5 border-t border-current/10 pt-3 text-[13px] sm:grid-cols-3">
            <div><div className="opacity-70">{info.src} status</div><div className="font-medium">{info.status}</div></div>
            <div><div className="opacity-70">Office expiry</div><div className="font-medium">{ipDate(mark.office.expiry)}</div></div>
            <div><div className="opacity-70">Last checked</div><div className="font-medium" data-testid="ip-drawer-checked">{checked}</div></div>
          </div>}
        </div>
      </section>
      {info && <>
        <section data-testid="ip-drawer-attorney">
          <Head title="Attorney"><span className={META}>From {info.src}</span></Head>
          <Card className="flex items-center gap-3.5 p-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[13px] font-semibold text-white">{info.attorney.name.split(" ").slice(0, 2).map((w) => w[0]).join("")}</span><span className="min-w-0"><span className="block text-sm font-medium text-slate-950">{info.attorney.name}</span><span className={`block ${META}`}>{info.attorney.firm} · {info.attorney.address}</span></span></Card>
        </section>
        <section data-testid="ip-drawer-office-history">
          <Head title="Office history"><span className={META}>From {info.src}</span></Head>
          <Timeline rows={info.events} />
        </section>
      </>}
    </>
  );
};

export default function MarkDrawer({ mark, onClose, api }) {
  const [tab, setTab] = useState("details");
  useEffect(() => setTab("details"), [mark?.id]);
  if (!mark) return <Sheet open={false} />;
  const o = officeOf(mark);
  const late = mark.deadlines.filter(isLate).length;
  const tabs = [["details", "Details", late, "bg-rose-600"], ["office", "Filing office", o.state === "issue" ? 1 : 0, "bg-amber-500"], ["history", "History", 0]];
  return (
    <Sheet open onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" data-testid="ip-drawer" data-lenis-prevent className="ip-root flex w-full flex-col gap-0 overflow-hidden border-slate-200 bg-[#FAFAFA] p-0 sm:max-w-[600px]">
        <div className="border-b border-slate-200 bg-white px-6 pt-5">
          <div className="flex items-start gap-4 pr-8">
            <PhotoPick testId="ip-drawer-picture" onPick={(photo) => api.setPhoto(mark.id, photo)} className="group relative shrink-0">
              <MarkTile mark={mark} size="h-16 w-16 !rounded-xl" icon={26} />
              <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-slate-900/70 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100" title={mark.photo ? "Change picture" : "Add picture"}><ImagePlus size={18} /></span>
            </PhotoPick>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">Trademark · {mark.country}</div>
              <SheetTitle className="mt-0.5 text-[22px] font-semibold leading-tight tracking-tight text-slate-950" data-testid="ip-drawer-title">{mark.mark}</SheetTitle>
              <SheetDescription className={`mt-1 ${META}`}>Reg. {mark.reg}{mark.app && ` · App. ${mark.app}`}</SheetDescription>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <StatusPick testId="ip-drawer-status" value={mark.status} onChange={(s) => api.setStatus(mark.id, s)} />
            <span className={META}>{mark.type} · Class {mark.classes} · {mark.route}</span>
          </div>
          <div className="-mb-px mt-4 flex gap-5" role="tablist">
            {tabs.map(([id, label, n, dot]) => <button key={id} role="tab" aria-selected={tab === id} data-testid={`ip-drawer-tab-${id}`} onClick={() => setTab(id)} className={`flex items-center gap-1.5 border-b-2 pb-2.5 text-sm transition-colors duration-200 ${tab === id ? "border-slate-900 font-medium text-slate-950" : "border-transparent text-slate-500 hover:text-slate-950"}`}>{label}{n > 0 && <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />}</button>)}
          </div>
        </div>
        <div key={tab} className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {tab === "details" && <Details key={mark.id} mark={mark} api={api} />}
          {tab === "office" && <Office key={mark.id} mark={mark} api={api} />}
          {tab === "history" && <section data-testid="ip-drawer-history"><Head title="History" /><Timeline rows={mark.history} /></section>}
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
