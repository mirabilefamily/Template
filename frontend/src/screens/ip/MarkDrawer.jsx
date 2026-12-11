import { useEffect, useState } from "react";
import { Archive, Copy, Check, ChevronDown, ChevronRight, ExternalLink, FileSignature, FileText, ImagePlus, Info, Lock, Mail, Pencil, Phone, Plus, RefreshCw, Send, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { KINDS, TM_TYPES, catOf, ipDate, ipDays, ipRel, isLate, officeOf, officeInfo } from "../../data/ip";
import { LABEL, META, FIELD } from "../../components/dev/ui";
import { Pick } from "../../components/inbound/bits";
import { MarkTile, Wordmark, ProgressPick, StatusPick, PhotoPick, IP_SHEET, SheetMenu, MenuItem, SectionTitle } from "../../components/ip/bits";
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
const Card = ({ className = "", ...p }) => <div className={`rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(24,24,27,0.04)] ${className}`} {...p} />;
const Head = SectionTitle;
const LINK = "flex items-center gap-1.5 text-[13px] font-medium text-slate-700 transition-colors hover:text-slate-950";

/* A vertical timeline: newest first, a dot per entry */
const Timeline = ({ rows }) => (
  <ol className="relative ml-1.5 space-y-4 border-l border-slate-200 pl-5">
    {rows.map((r, i) => (
      <li key={i} className="relative">
        <span className={`absolute -left-[25.5px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-[#F6F6F7] ${i === 0 ? "bg-slate-900" : "bg-slate-300"}`} />
        <div className="text-sm text-slate-900">{r.text}</div>
        <div className={META}>{[r.when, r.by].filter(Boolean).join(" · ")}</div>
      </li>
    ))}
  </ol>
);

const APPROVAL = { needs: ["Needs approval", "bg-amber-50 text-amber-800"], requested: ["Approval requested", "bg-indigo-50 text-indigo-700"], approved: ["Approved", "bg-emerald-50 text-emerald-700"] };

const DeadlineCard = ({ mark, d, api }) => {
  const [editing, setEditing] = useState(false);
  const [due, setDue] = useState(d.due);
  const ap = APPROVAL[d.approval];
  return (
    <Card data-testid={`ip-drawer-dl-${d.id}`} className={`p-4 ${isLate(d) ? "!border-rose-200" : ""} ${d.progress === "Done" ? "opacity-70" : ""}`}>
      <div className="flex items-center gap-3.5">
        <span className={`flex h-[52px] w-[52px] shrink-0 flex-col items-center justify-center rounded-xl ${isLate(d) ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-950"}`}><span className="text-[10px] font-semibold uppercase leading-none tracking-[0.1em] opacity-70">{ipDate(d.due).split(" ")[0]}</span><span className="mt-1 font-display text-lg font-semibold leading-none">{+d.due.slice(8)}</span></span>
        <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold text-slate-950">{d.kind}</div><div className={META}>{ipDate(d.due)}{catOf(d.kind) !== d.kind && ` · ${catOf(d.kind)}`}</div></div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-medium ${d.progress === "Done" ? "bg-emerald-50 text-emerald-700" : isLate(d) ? "bg-rose-50 text-rose-700" : ipDays(d.due) <= 30 ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-700"}`}>{d.progress === "Done" ? "Done" : ipRel(d.due)}</span>
      </div>
      {ap && d.progress !== "Done" && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 px-3 py-2" data-testid={`ip-drawer-dl-approval-${d.id}`}>
          <span className={`rounded-md px-2 py-0.5 text-[13px] font-medium ${ap[1]}`}>{ap[0]}</span>
          <span className={`min-w-0 flex-1 ${META}`}>{d.approval === "approved" ? "Counsel can be instructed." : "Sign-off is needed before counsel files."}</span>
          {d.approval !== "approved" && <button data-testid={`ip-drawer-dl-approve-${d.id}`} onClick={() => api.setApproval(mark.id, d.id, "approved")} className="ip-btn-ink !h-8 !px-3 !text-[13px]"><Check size={13} />Approve</button>}
          {d.approval === "needs" && <button data-testid={`ip-drawer-dl-request-${d.id}`} onClick={() => api.setApproval(mark.id, d.id, "requested")} className="ip-btn-ghost !h-8 !px-3 !text-[13px]">Request approval</button>}
        </div>
      )}
      {editing ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input data-testid={`ip-drawer-dl-due-${d.id}`} type="date" aria-label="Due date" value={due} onChange={(e) => setDue(e.target.value)} className={`${FIELD} !w-auto`} />
          <button data-testid={`ip-drawer-dl-save-${d.id}`} disabled={!due} onClick={() => { api.setDue(mark.id, d.id, due); setEditing(false); }} className="ip-btn-ink">Save</button>
          <button onClick={() => { setDue(d.due); setEditing(false); }} className="ip-btn-ghost">Cancel</button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-2">
          <ProgressPick testId={`ip-drawer-progress-${d.id}`} value={d.progress} onChange={(p) => api.setProgress(mark.id, d.id, p)} />
          {d.progress === "Not started" && (!ap || d.approval === "approved") && <button data-testid={`ip-drawer-dl-send-${d.id}`} onClick={() => api.draft([{ ...d, mark }])} className={`ml-2 whitespace-nowrap ${LINK}`}><Send size={13} />Send to counsel</button>}
          <button data-testid={`ip-drawer-dl-edit-${d.id}`} aria-label="Change due date" title="Change due date" onClick={() => setEditing(true)} className={`ml-auto ${ICON_BTN}`}><Pencil size={14} /></button>
          <button data-testid={`ip-drawer-dl-remove-${d.id}`} aria-label="Remove deadline" title="Remove deadline" onClick={() => api.removeDeadline(mark.id, d.id)} className={`${ICON_BTN} hover:!text-rose-600`}><X size={15} /></button>
        </div>
      )}
    </Card>
  );
};

/* Long office text, cut to a few lines until asked for */
const Clamp = ({ text, testId }) => {
  const [open, setOpen] = useState(false);
  return <><p className={`text-[13px] font-light leading-relaxed text-slate-700 ${open ? "" : "line-clamp-4"}`}>{text}</p>{text.length > 260 && <button data-testid={testId} onClick={() => setOpen(!open)} className={`mt-2 ${LINK}`}>{open ? "Show less" : "Show all"}<ChevronDown size={13} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} /></button>}</>;
};
const More = ({ shown, total, open, onToggle, testId }) => total > shown && <button data-testid={testId} onClick={onToggle} className={`mt-3 ${LINK}`}>{open ? "Show fewer" : `Show all ${total}`}<ChevronDown size={13} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} /></button>;
const From = ({ src }) => <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[12px] text-slate-600">From {src}</span>;

const Details = ({ mark, api }) => {
  const [editing, setEditing] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const info = officeInfo(mark);
  const all = [...mark.deadlines].sort((a, b) => a.due.localeCompare(b.due));
  const done = all.filter((d) => d.progress === "Done");
  const deadlines = showDone ? all : all.filter((d) => d.progress !== "Done");
  return (
    <>
      {info?.details && <button data-testid="ip-drawer-office-status" onClick={() => api.tab("office")} className="flex w-full items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-left transition-colors duration-200 hover:border-emerald-400"><Check size={16} className="mt-0.5 shrink-0 text-emerald-700" /><span className="min-w-0 flex-1"><span className="block text-[12px] text-emerald-800/80">{info.src} status · checked {info.checked}</span><span className="block text-sm font-medium text-emerald-900">{info.status}</span></span><ChevronRight size={16} className="mt-0.5 shrink-0 text-emerald-700" /></button>}
      <section data-testid="ip-drawer-deadlines">
        <Head title={`Deadlines${deadlines.length ? ` · ${deadlines.length}` : ""}`}>{done.length > 0 && <button data-testid="ip-drawer-show-done" onClick={() => setShowDone(!showDone)} className={LINK}>{showDone ? "Hide done" : `Show done (${done.length})`}</button>}</Head>
        <div className="space-y-2.5">
          {deadlines.map((d) => <DeadlineCard key={d.id} mark={mark} d={d} api={api} />)}
          {!deadlines.length && <p className={`rounded-xl border border-dashed border-slate-300 px-4 py-5 text-center ${META}`} data-testid="ip-drawer-dl-empty">{done.length ? "Every deadline for this mark is done." : "No deadlines tracked for this mark yet."}</p>}
          <AddDeadline onAdd={(kind, due) => api.addDeadline(mark.id, kind, due)} />
        </div>
      </section>
      <section>
        <Head title="Details">{!editing && <button data-testid="ip-edit-btn" onClick={() => setEditing(true)} className={LINK}><Pencil size={13} />Edit</button>}</Head>
        {editing ? <EditForm mark={mark} onCancel={() => setEditing(false)} onSave={(d) => { api.update(mark.id, d); setEditing(false); }} /> : (
          <Card className="grid grid-cols-2 gap-x-6 gap-y-4 p-4 sm:grid-cols-3">
            <Fact label="Applied">{mark.applied && ipDate(mark.applied)}</Fact><Fact label="Registered">{mark.status === "Registered" && ipDate(mark.regDate)}</Fact><Fact label="Owner">{mark.owner}</Fact>
            <Fact label="Registration no.">{!mark.reg.startsWith("App.") && mark.reg}</Fact><Fact label="Application no.">{mark.app || (mark.reg.startsWith("App.") && mark.reg.slice(5))}</Fact><Fact label="Attorney">{mark.attorney?.name}</Fact>
            {mark.goods && <div className="col-span-full border-t border-slate-100 pt-3.5"><Clamp text={mark.goods} /></div>}
          </Card>
        )}
      </section>
      <section data-testid="ip-drawer-docs">
        <Head title="For signature"><button data-testid="ip-drawer-send-sign" onClick={() => api.sendDoc(mark.id)} className={LINK}><Send size={13} />Send for signature</button></Head>
        {mark.docs?.length ? <Card className="divide-y divide-slate-100">{mark.docs.map((doc, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700"><FileSignature size={16} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-950">{doc.name}</span><span className={`block ${META}`}>{doc.when}</span></span><span className="rounded-md bg-amber-50 px-2 py-0.5 text-[13px] font-medium text-amber-800">{doc.state}</span></div>
        ))}</Card> : <p className={`rounded-xl border border-dashed border-slate-300 px-4 py-5 text-center ${META}`} data-testid="ip-drawer-docs-empty">Nothing sent for signature from here yet.</p>}
      </section>
    </>
  );
};

/* What the office holds about the mark itself: drawing, claims and the goods it covers */
const MarkTab = ({ mark }) => {
  const info = officeInfo(mark);
  const short = info.details.filter((r) => !r[2]);
  const long = info.details.filter((r) => r[2]);
  return (
    <>
      <section data-testid="ip-drawer-mark-details">
        <Head title="Mark details"><From src={info.src} /></Head>
        <Card className="overflow-hidden">
          <div className="flex items-center justify-center border-b border-slate-100 bg-[#FAFAFA] px-6 py-8">{mark.photo ? <img src={mark.photo} alt={mark.mark} className="max-h-24 object-contain" /> : mark.logo === "goorin" ? <Wordmark size={46} /> : <MarkTile mark={mark} size="h-20 w-20 !rounded-xl" icon={32} />}</div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 p-4">{short.map(([k, v]) => <Fact key={k} label={k}>{v}</Fact>)}</div>
          <div className="space-y-3.5 border-t border-slate-100 p-4">{long.map(([k, v]) => <div key={k}><div className={LABEL}>{k}</div><div className="mt-0.5 text-sm text-slate-900">{v}</div></div>)}</div>
        </Card>
      </section>
      <section data-testid="ip-drawer-goods">
        <Head title="Goods and services"><From src={info.src} /></Head>
        <div className="space-y-2.5">{info.goods.map((g) => (
          <Card key={g.cls} className="p-4">
            <div className="mb-2 flex items-center gap-2"><span className="text-sm font-semibold text-slate-950">Class {g.cls}</span><span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[12px] font-medium text-emerald-700">{g.state}</span><span className={`ml-auto ${META}`}>{g.text.split(";").length} items · US classes {g.us}</span></div>
            <Clamp text={g.text} testId={`ip-drawer-goods-more-${g.cls}`} />
          </Card>
        ))}</div>
      </section>
    </>
  );
};

const Office = ({ mark, api }) => {
  const o = officeOf(mark);
  const info = officeInfo(mark);
  const [checked, setChecked] = useState(info?.checked);
  const [allDocs, setAllDocs] = useState(false);
  const [allEvents, setAllEvents] = useState(false);
  const at = info?.attorney;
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
          {info && <div className="mt-3 flex flex-wrap gap-x-8 gap-y-2.5 border-t border-current/10 pt-3 text-[13px]">
            {info.expiry && <><div><div className="opacity-70">{info.src} status</div><div className="font-medium">{info.status}</div></div><div><div className="opacity-70">Office expiry</div><div className="font-medium">{ipDate(info.expiry)}</div></div></>}
            <div><div className="opacity-70">Last checked</div><div className="font-medium" data-testid="ip-drawer-checked">{checked}</div></div>
            <button onClick={() => toast("Opens the office record in a new tab")} className="ml-auto flex items-center gap-1.5 self-end font-medium underline-offset-2 hover:underline">Open at the office<ExternalLink size={13} /></button>
          </div>}
        </div>
      </section>
      {info && <>
        <section data-testid="ip-drawer-attorney">
          <Head title="Attorney"><From src={info.src} /></Head>
          <Card>
            <div className="flex items-center gap-3.5 p-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[13px] font-semibold text-white">{at.name.split(" ").slice(0, 2).map((w) => w[0]).join("")}</span><span className="min-w-0"><span className="block text-sm font-medium text-slate-950">{at.name}</span><span className={`block ${META}`}>{at.firm} · {at.address}</span></span></div>
            {(at.email || at.phone) && <div className="flex flex-wrap gap-2 border-t border-slate-100 px-4 py-3">
              {at.email && <a href={`mailto:${at.email}`} data-testid="ip-drawer-attorney-email" className="ip-btn-ghost !h-8 !px-3 !text-[13px]"><Mail size={13} />{at.email}</a>}
              {at.phone && <a href={`tel:${at.phone}`} className="ip-btn-ghost !h-8 !px-3 !text-[13px]"><Phone size={13} />{at.phone}</a>}
              {at.docket && <span className={`ml-auto self-center ${META}`}>Docket {at.docket}</span>}
            </div>}
          </Card>
          {at.examiner && <p className={`mt-2.5 ${META}`}>{info.src} examining attorney: {at.examiner}</p>}
        </section>
        {info.docs && <section data-testid="ip-drawer-office-docs">
          <Head title={`Office documents · ${info.docTotal}`}><From src={info.src} /></Head>
          <Card className="divide-y divide-slate-100">{(allDocs ? info.docs : info.docs.slice(0, 4)).map((doc, i) => (
            <button key={i} onClick={() => toast("Opens the document at the office")} className="group flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors duration-200 hover:bg-slate-50"><FileText size={15} className="shrink-0 text-slate-400" /><span className="min-w-0 flex-1 truncate text-sm text-slate-900">{doc.name}</span><span className="hidden rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 sm:inline">{doc.kind}</span><span className={`shrink-0 whitespace-nowrap text-right sm:w-24 ${META}`}>{doc.when}</span><ExternalLink size={13} className="shrink-0 text-slate-300 transition-colors group-hover:text-slate-900" /></button>
          ))}</Card>
          <More testId="ip-drawer-docs-more" shown={4} total={info.docs.length} open={allDocs} onToggle={() => setAllDocs(!allDocs)} />
          {allDocs && info.docTotal > info.docs.length && <p className={`mt-2 ${META}`}>{info.docTotal - info.docs.length} older documents are at the office.</p>}
        </section>}
        <section data-testid="ip-drawer-office-history">
          <Head title={info.src === "USPTO" ? "Prosecution history" : "Office history"}><From src={info.src} /></Head>
          <Timeline rows={allEvents ? info.events : info.events.slice(0, 4)} />
          <More testId="ip-drawer-events-more" shown={4} total={info.events.length} open={allEvents} onToggle={() => setAllEvents(!allEvents)} />
        </section>
      </>}
    </>
  );
};

/* Where the mark is on its way to registration */
const AT = { Pending: 0, Published: 1, Allowed: 2, Registered: 3 };
const Lifecycle = ({ mark }) => {
  if (!(mark.status in AT)) return <div className="flex items-center gap-2.5 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700" data-testid="ip-drawer-lifecycle"><Info size={15} className="shrink-0" />{mark.status === "Refused" ? "The office refused this application. It is kept for reference." : "This mark is no longer in force. It is kept for reference."}</div>;
  const us = mark.country === "United States";
  const steps = [["Filed", 0, mark.applied && ipDate(mark.applied)], ["Published", 1], us && ["Allowed", 2], ["Registered", 3, mark.status === "Registered" && ipDate(mark.regDate)]].filter(Boolean);
  const at = AT[mark.status];
  return (
    <ol className="flex items-start" data-testid="ip-drawer-lifecycle">
      {steps.map(([label, n, when], i) => { const done = n < at || at === 3; const now = n === at && at !== 3; return (
        <li key={label} className="relative flex flex-1 flex-col items-center text-center">
          {i > 0 && <span className={`absolute right-1/2 top-[9px] h-0.5 w-full -translate-y-1/2 ${n <= at ? "bg-slate-900" : "bg-slate-200"}`} />}
          <span className={`relative z-10 flex h-[18px] w-[18px] items-center justify-center rounded-full ${done ? "bg-slate-900 text-white" : now ? "bg-white ring-[5px] ring-inset ring-slate-900" : "bg-white ring-2 ring-inset ring-slate-200"}`}>{done && <Check size={11} strokeWidth={3} />}</span>
          <span className={`mt-1.5 text-[12px] ${now || done ? "font-medium text-slate-950" : "text-slate-400"}`}>{label}</span>
          <span className="text-[11px] font-light text-slate-500">{when || (now ? "Now" : "\u00a0")}</span>
        </li>
      ); })}
    </ol>
  );
};

const Stat = ({ label, children, tone = "text-slate-950" }) => <div className="min-w-0 py-3 pr-3 sm:px-4 sm:first:pl-0"><div className="text-[12px] text-slate-500">{label}</div><div className={`mt-0.5 truncate text-sm font-medium ${tone}`}>{children}</div></div>;

export default function MarkDrawer({ mark, onClose, api: base }) {
  const [tab, setTab] = useState("details");
  const [confirm, setConfirm] = useState(false);
  useEffect(() => { setTab("details"); setConfirm(false); }, [mark?.id]);
  if (!mark) return <Sheet open={false} />;
  const api = { ...base, tab: setTab };
  const o = officeOf(mark);
  const info = officeInfo(mark);
  const late = mark.deadlines.filter(isLate).length;
  const needs = mark.deadlines.some((d) => d.approval === "needs" && d.progress !== "Done");
  const next = mark.deadlines.filter((d) => d.progress !== "Done").sort((a, b) => a.due.localeCompare(b.due))[0];
  const number = mark.reg.startsWith("App.") ? mark.reg : `Reg. ${mark.reg}`;
  const tabs = [["details", "Overview", late ? "bg-rose-600" : needs ? "bg-amber-500" : null], info?.details && ["mark", "Mark and goods"], ["office", "Filing office", o.state === "issue" ? "bg-amber-500" : null], ["history", "History"]].filter(Boolean);
  return (
    <Sheet open onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" data-testid="ip-drawer" data-lenis-prevent className={`${IP_SHEET} sm:max-w-[640px]`}>
        <SheetMenu testId="ip-drawer-menu">
          <MenuItem icon={Copy} data-testid="ip-drawer-copy" onSelect={() => { navigator.clipboard?.writeText(mark.reg.replace(/^App\. /, "")); toast.success("Number copied"); }}>Copy number</MenuItem>
          <MenuItem icon={Archive} data-testid="ip-drawer-archive" onSelect={() => api.remove(mark.id, "archived")}>Archive</MenuItem>
          <MenuItem icon={Trash2} danger data-testid="ip-drawer-delete" onSelect={() => setConfirm(true)}>Delete</MenuItem>
        </SheetMenu>
        <div className="border-b border-slate-200 bg-white px-6 pt-6">
          <div className="flex items-center gap-4 pr-20">
            <PhotoPick testId="ip-drawer-picture" onPick={(photo) => api.setPhoto(mark.id, photo)} className="group relative block shrink-0">
              <MarkTile mark={mark} size="h-[76px] w-[76px] !rounded-2xl !bg-[#F6F6F7] !border-slate-200/70" icon={28} />
              <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-slate-900/70 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100" title={mark.photo ? "Replace picture" : "Add picture"}><ImagePlus size={18} /></span>
            </PhotoPick>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">{mark.type} · {mark.country}</div>
              <SheetTitle className="mt-1 text-xl font-semibold leading-tight sm:text-2xl tracking-tight text-slate-950" data-testid="ip-drawer-title">{mark.mark}</SheetTitle>
              <SheetDescription className={`mt-1 ${META}`}>{number}{mark.app && ` · App. ${mark.app}`}{mark.photo && <button data-testid="ip-drawer-picture-remove" onClick={() => api.setPhoto(mark.id, null)} className="ml-2 text-slate-500 underline-offset-2 hover:text-rose-600 hover:underline">Remove picture</button>}</SheetDescription>
            </div>
          </div>
          <div className="mt-5"><Lifecycle mark={mark} /></div>
          <div className="mt-4 grid grid-cols-2 divide-slate-100 border-t border-slate-100 sm:grid-cols-4 sm:divide-x" data-testid="ip-drawer-facts">
            <div className="py-3 pr-3 sm:px-4 sm:first:pl-0"><div className="mb-1 text-[12px] text-slate-500">Status</div><StatusPick testId="ip-drawer-status" value={mark.status} onChange={(s) => api.setStatus(mark.id, s)} /></div>
            <Stat label="Next deadline" tone={next && isLate(next) ? "text-rose-700" : "text-slate-950"}>{next ? <>{ipDate(next.due)}<span className="block truncate text-[12px] font-light text-slate-500">{next.kind}</span></> : <span className="font-light text-slate-400">None tracked</span>}</Stat>
            <Stat label={mark.classes.includes(",") ? "Classes" : "Class"}>{mark.classes}{mark.classNote && <span className="block truncate text-[12px] font-light text-slate-500">{mark.classNote}</span>}</Stat>
            <Stat label="Filing route">{mark.route}<span className="block truncate text-[12px] font-light text-slate-500">{mark.owner}</span></Stat>
          </div>
        </div>
        <div className="border-b border-slate-200 bg-white px-6 py-2.5">
          <div className="ip-noscroll flex gap-1 overflow-x-auto" role="tablist">
            {tabs.map(([id, label, dot]) => <button key={id} role="tab" aria-selected={tab === id} data-testid={`ip-drawer-tab-${id}`} onClick={() => setTab(id)} className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] transition-colors duration-200 ${tab === id ? "bg-slate-900 font-medium text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"}`}>{label}{dot && <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />}</button>)}
          </div>
        </div>
        <div key={tab} className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
          {tab === "details" && <Details key={mark.id} mark={mark} api={api} />}
          {tab === "mark" && <MarkTab key={mark.id} mark={mark} />}
          {tab === "office" && <Office key={mark.id} mark={mark} api={api} />}
          {tab === "history" && <section data-testid="ip-drawer-history"><Head title="History" /><Timeline rows={mark.history} /></section>}
        </div>
        {confirm && (
          <div className="flex flex-wrap items-center gap-2 border-t border-rose-200 bg-rose-50 px-6 py-4" data-testid="ip-drawer-confirm">
            <span className="min-w-[200px] flex-1 text-sm text-rose-900">Delete <span className="font-medium">{mark.mark}</span> ({mark.country}) and its {mark.deadlines.length} deadline{mark.deadlines.length === 1 ? "" : "s"}?</span>
            <button data-testid="ip-drawer-confirm-cancel" onClick={() => setConfirm(false)} className="ip-btn-ghost">Keep it</button>
            <button data-testid="ip-drawer-confirm-delete" onClick={() => api.remove(mark.id, "deleted")} className="inline-flex h-[38px] items-center gap-2 rounded-[10px] bg-rose-600 px-3.5 text-sm font-medium text-white transition-colors hover:bg-rose-700"><Trash2 size={15} />Delete</button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
