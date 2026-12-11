import { useEffect, useState } from "react";
import { Archive, Check, Copy, ExternalLink, ImagePlus, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { ipDate, ipRel } from "../../data/ip";
import { FIELD, LABEL, META } from "../../components/dev/ui";
import { CrPhoto, PhotoPick, IP_SHEET, SheetMenu, MenuItem, SectionTitle } from "../../components/ip/bits";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Sheet, SheetContent } from "../../components/ui/sheet";
import { PanelHead, PanelTabs, ConfirmBar, Steps, Stat, StatSub, StatusCell, DateChip, DuePill } from "../../components/ip/panel";

const TONE = { Granted: "border-emerald-200 bg-emerald-50 text-emerald-700", Pending: "border-amber-200 bg-amber-50 text-amber-800" };
const LINK = "flex items-center gap-1.5 text-[13px] font-medium text-slate-700 transition-colors hover:text-slate-950";
const Card = ({ className = "", ...p }) => <div className={`rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(24,24,27,0.04)] ${className}`} {...p} />;
const Fact = ({ label, children }) => <div className="min-w-0"><div className={LABEL}>{label}</div><div className="mt-0.5 truncate text-sm font-medium text-slate-950">{children || <span className="font-light text-slate-400">Not set</span>}</div></div>;

const EDIT = [["title", "Title", "col-span-2"], ["kind", "Type of work"], ["claimant", "Claimant"], ["patch", "Patch #"], ["reg", "Registration or case no."], ["regDate", "Date", "", "date"]];
const EditForm = ({ item, onSave, onCancel }) => {
  const [d, setD] = useState(Object.fromEntries(EDIT.map(([k]) => [k, item[k] || ""])));
  return (
    <form data-testid="ip-cr-edit-form" onSubmit={(e) => { e.preventDefault(); if (d.title.trim() && d.regDate) onSave(d); }} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="grid grid-cols-2 gap-3">{EDIT.map(([k, label, span, type]) => <label key={k} className={`block ${span || ""}`}><span className={LABEL}>{label}</span><input data-testid={`ip-cr-edit-${k}`} type={type || "text"} value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} className={`${FIELD} mt-1`} /></label>)}</div>
      <div className="flex gap-2"><button type="submit" data-testid="ip-cr-edit-save" className="ip-btn-ink">Save</button><button type="button" onClick={onCancel} className="ip-btn-ghost">Cancel</button></div>
    </form>
  );
};

const AddDeadline = ({ onAdd }) => {
  const [open, setOpen] = useState(false);
  const [what, setWhat] = useState("");
  const [due, setDue] = useState("2027-06-30");
  if (!open) return <button data-testid="ip-cr-add-deadline" onClick={() => setOpen(true)} className={LINK}><Plus size={14} />Add deadline</button>;
  return (
    <Card className="flex flex-wrap items-center gap-2 p-3" data-testid="ip-cr-add-deadline-form">
      <input data-testid="ip-cr-add-deadline-what" autoFocus value={what} onChange={(e) => setWhat(e.target.value)} placeholder="What is due, e.g. Reply to the office" className={`${FIELD} min-w-[180px] flex-1`} />
      <input data-testid="ip-cr-add-deadline-due" type="date" aria-label="Due date" value={due} onChange={(e) => setDue(e.target.value)} className={`${FIELD} !w-auto`} />
      <button data-testid="ip-cr-add-deadline-save" disabled={!what.trim() || !due} onClick={() => { onAdd(what.trim(), due); setOpen(false); setWhat(""); }} className="ip-btn-ink disabled:opacity-40">Add</button>
      <button onClick={() => setOpen(false)} className="ip-btn-ghost">Cancel</button>
    </Card>
  );
};

const Details = ({ item, set }) => {
  const [editing, setEditing] = useState(false);
  const deadlines = item.deadlines || [];
  return (
    <>
      <section>
      <SectionTitle title="Artwork" />
      <div className="relative flex items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)]" data-testid="ip-cr-drawer-photo">
        <CrPhoto item={item} className="aspect-square w-full max-w-[300px] rounded-xl !border-0 shadow-[0_18px_40px_-20px_rgba(24,24,27,0.45)]" />
        <div className="absolute bottom-3 right-3 flex gap-2">
          {item.photo && <button data-testid="ip-cr-photo-remove" onClick={() => set({ photo: null }, "Photo removed")} className="inline-flex h-9 items-center rounded-[10px] border border-slate-200 bg-white/95 px-3 text-sm font-medium text-slate-900 shadow-sm backdrop-blur transition-colors hover:border-slate-400">Remove</button>}
          <PhotoPick testId="ip-cr-photo-input" onPick={(photo) => set({ photo }, "Photo changed")} className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-slate-200 bg-white/95 px-3 text-sm font-medium text-slate-900 shadow-sm backdrop-blur transition-colors hover:border-slate-400"><ImagePlus size={15} />{item.photo ? "Change photo" : "Add photo"}</PhotoPick>
        </div>
      </div>
      </section>
      <section data-testid="ip-cr-drawer-deadlines">
        <SectionTitle title={`Deadlines${deadlines.length ? ` · ${deadlines.length}` : ""}`} />
        <div className="space-y-2.5">
          {deadlines.map((d) => (
            <Card key={d.id} className="flex items-center gap-3.5 p-3.5" data-testid={`ip-cr-dl-${d.id}`}>
              <DateChip due={d.due} />
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-950">{d.what}</span><span className={`block ${META}`}>{ipDate(d.due)}</span></span>
              <DuePill>{ipRel(d.due)}</DuePill>
              <button aria-label="Remove deadline" onClick={() => set({ deadlines: deadlines.filter((x) => x.id !== d.id) }, "Deadline removed")} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-rose-600"><X size={15} /></button>
            </Card>
          ))}
          {!deadlines.length && <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900" data-testid="ip-cr-dl-empty"><Check size={16} className="mt-0.5 shrink-0 text-emerald-700" />Nothing to renew. Copyright registrations don't expire on a cycle; add a deadline only if something is due.</div>}
          <AddDeadline onAdd={(what, due) => set({ deadlines: [...deadlines, { id: `d${Date.now()}`, what, due }] }, `Deadline added: ${what}`)} />
        </div>
      </section>
      <section>
        <SectionTitle title="Details">{!editing && <button data-testid="ip-cr-edit-btn" onClick={() => setEditing(true)} className={LINK}><Pencil size={13} />Edit</button>}</SectionTitle>
        {editing ? <EditForm item={item} onCancel={() => setEditing(false)} onSave={(d) => { set(d, "Details edited"); setEditing(false); }} /> : (
          <Card className="grid grid-cols-2 gap-x-6 gap-y-4 p-4 sm:grid-cols-3">
            <Fact label="Type of work">{item.kind}</Fact><Fact label="Claimant">{item.claimant}</Fact><Fact label="Patch #">{item.patch}</Fact>
            <Fact label={item.status === "Granted" ? "Registration no." : "Case no."}>{item.reg}</Fact><Fact label={item.status === "Granted" ? "Registered" : "Filed"}>{ipDate(item.regDate)}</Fact><Fact label="Country">United States</Fact>
          </Card>
        )}
      </section>
    </>
  );
};

const Office = ({ item }) => {
  const [checked, setChecked] = useState("Dec 10, 2026, 7:38 PM");
  const granted = item.status === "Granted";
  return (
    <section data-testid="ip-cr-drawer-office">
      <SectionTitle title="Copyright Office record"><button data-testid="ip-cr-check" onClick={() => { setChecked("Just now"); toast.success("Checked with the Copyright Office"); }} className={LINK}><RefreshCw size={13} />Check now</button></SectionTitle>
      <div className={`rounded-xl border p-4 ${granted ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
        <div className="flex items-start gap-3"><Check size={16} className="mt-0.5 shrink-0" /><span className="text-sm font-medium" data-testid="ip-cr-office-status">{granted ? "Registered (published)" : "Claim received, under examination"}</span></div>
        <div className="mt-3 flex flex-wrap gap-x-8 gap-y-2.5 border-t border-current/10 pt-3 text-[13px]">
          <div><div className="opacity-70">{granted ? "Registration" : "Case"}</div><div className="font-medium">{item.reg}</div></div>
          <div><div className="opacity-70">Last checked</div><div className="font-medium" data-testid="ip-cr-checked">{checked}</div></div>
          <button onClick={() => toast("Opens the public record in a new tab")} className="ml-auto flex items-center gap-1.5 self-end font-medium underline-offset-2 hover:underline">Open record<ExternalLink size={13} /></button>
        </div>
      </div>
      <p className={`mt-2.5 ${META}`}>{granted ? "The status here matches the Copyright Office." : "The status here will switch to Granted when the office registers the claim."}</p>
    </section>
  );
};

export default function CopyrightDrawer({ item, onClose, api }) {
  const [tab, setTab] = useState("details");
  const [confirm, setConfirm] = useState(false);
  useEffect(() => { setTab("details"); setConfirm(false); }, [item?.id]);
  if (!item) return <Sheet open={false} />;
  const granted = item.status === "Granted";
  const set = (data, text) => api.patchCr(item.id, data, text);
  const nextDl = [...(item.deadlines || [])].sort((a, b) => a.due.localeCompare(b.due))[0];
  return (
    <Sheet open onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" data-testid="ip-cr-drawer" data-lenis-prevent className={`${IP_SHEET} sm:max-w-[640px]`}>
        <SheetMenu testId="ip-cr-drawer-menu">
          <MenuItem icon={Copy} onSelect={() => { navigator.clipboard?.writeText(item.reg); toast.success("Number copied"); }}>Copy number</MenuItem>
          <MenuItem icon={Archive} data-testid="ip-cr-drawer-archive" onSelect={() => api.removeCr(item.id, "archived")}>Archive</MenuItem>
          <MenuItem icon={Trash2} danger data-testid="ip-cr-drawer-delete" onSelect={() => setConfirm(true)}>Delete</MenuItem>
        </SheetMenu>
        <PanelHead titleTestId="ip-cr-drawer-title" eyebrow="Copyright · United States" title={item.title} sub={granted ? `Reg. ${item.reg}` : item.reg}
          steps={<Steps steps={[["Filed", !granted && ipDate(item.regDate)], ["Registered", granted && ipDate(item.regDate)]]} at={0} done={granted} />}
          art={<CrPhoto item={item} className="h-[76px] w-[76px] rounded-2xl" />}>
          <StatusCell>
            <Select value={item.status} onValueChange={(st) => set({ status: st }, `Status changed to ${st}`)}>
              <SelectTrigger data-testid="ip-cr-drawer-status" aria-label="Status" className={`h-8 w-auto gap-1.5 rounded-lg px-2.5 text-[13px] font-medium ${TONE[item.status]}`}><SelectValue /></SelectTrigger>
              <SelectContent>{["Granted", "Pending"].map((st) => <SelectItem key={st} value={st}>{st}</SelectItem>)}</SelectContent>
            </Select>
          </StatusCell>
          <Stat label="Next deadline">{nextDl ? <>{ipDate(nextDl.due)}<StatSub>{nextDl.what}</StatSub></> : <span className="font-light text-slate-400">None needed</span>}</Stat>
          <Stat label="Type">{item.kind}<StatSub>Patch {item.patch || "not set"}</StatSub></Stat>
          <Stat label="Claimant">{item.claimant}<StatSub>United States</StatSub></Stat>
        </PanelHead>
        <PanelTabs tabs={[["details", "Overview"], ["office", "Filing office"], ["history", "History"]]} value={tab} onChange={setTab} testPrefix="ip-cr-drawer-tab" />
        <div key={tab} className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
          {tab === "details" && <Details key={item.id} item={item} set={set} />}
          {tab === "office" && <Office key={item.id} item={item} />}
          {tab === "history" && (
            <section data-testid="ip-cr-drawer-history">
              <SectionTitle title="History" />
              <ol className="relative ml-1.5 space-y-4 border-l border-slate-200 pl-5">
                {item.history.map((h, i) => <li key={i} className="relative"><span className={`absolute -left-[25.5px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-[#F6F6F7] ${i === 0 ? "bg-slate-900" : "bg-slate-300"}`} /><div className="text-sm text-slate-900">{h.text}</div><div className={META}>{h.when}</div></li>)}
              </ol>
            </section>
          )}
        </div>
        {confirm && <ConfirmBar testId="ip-cr-drawer-confirm" onKeep={() => setConfirm(false)} onDelete={() => api.removeCr(item.id, "deleted")}>Delete <span className="font-medium">{item.title}</span>? You can undo right after.</ConfirmBar>}
      </SheetContent>
    </Sheet>
  );
}
