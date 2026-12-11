import { useEffect, useState } from "react";
import { Bell, Check, Copyright, Mail, RefreshCw, Stamp } from "lucide-react";
import { toast } from "sonner";
import { officeOf } from "../../data/ip";
import { META } from "../../components/dev/ui";
import { Switch } from "../../components/ui/switch";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "../../components/ui/sheet";

const FREQ = ["Every day", "Every week", "Every month", "Off"];
const LEADS = ["12 months", "6 months", "3 months", "1 month", "1 week", "When overdue"];
export const IP_SETTINGS = { tm: "Every day", cr: "Every day", leads: LEADS, bell: true, email: true };

const H = ({ children, aside }) => <div className="mb-2.5 flex items-center justify-between gap-3"><h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">{children}</h3>{aside}</div>;
const Card = ({ className = "", ...p }) => <div className={`rounded-xl border border-slate-200 bg-white ${className}`} {...p} />;
const chip = (on) => `inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors duration-200 ${on ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"}`;

const FreqRow = ({ icon: Icon, title, sub, value, onChange, id }) => (
  <div className="p-4">
    <div className="flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-900"><Icon size={17} /></span><div className="min-w-0"><div className="text-sm font-medium text-slate-950">{title}</div><div className={META}>{sub}</div></div></div>
    <div className="mt-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label={`${title} check frequency`}>{FREQ.map((f) => <button key={f} type="button" role="radio" aria-checked={value === f} data-testid={`ip-set-${id}-${f.replace(/ /g, "-").toLowerCase()}`} onClick={() => onChange(f)} className={chip(value === f)}>{f}</button>)}</div>
  </div>
);

export default function IpSettings({ open, onClose, saved, onSave, marks, copyrights }) {
  const [d, setD] = useState(saved);
  const [run, setRun] = useState(null); /* null = idle, 0..100 = checking */
  const [last, setLast] = useState("Dec 10, 6:45 PM");
  useEffect(() => { if (open) setD(saved); }, [open, saved]);
  useEffect(() => {
    if (run === null) return undefined;
    if (run >= 100) { setRun(null); setLast("Just now"); toast.success("All records checked"); return undefined; }
    const t = setTimeout(() => setRun((r) => r + 20), 350);
    return () => clearTimeout(t);
  }, [run]);
  const set = (k) => (v) => setD((p) => ({ ...p, [k]: v }));
  const toggleLead = (l) => setD((p) => ({ ...p, leads: LEADS.filter((x) => (x === l ? !p.leads.includes(l) : p.leads.includes(x))) }));
  const dirty = JSON.stringify(d) !== JSON.stringify(saved);
  const states = marks.map((m) => officeOf(m).state);
  const total = marks.length + copyrights.length;
  const byHand = states.filter((s) => s === "manual").length;
  const locked = states.filter((s) => s === "locked").length;
  const stats = [["Checked", run === null ? total - byHand - locked : Math.round(((total - byHand - locked) * run) / 100), "text-slate-950"], ["Kept by hand", byHand, "text-slate-950"], ["Needs USPTO key", locked, locked ? "text-amber-700" : "text-slate-950"]];
  const channels = [d.bell && "bell", d.email && "email"].filter(Boolean).join(" and ");
  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" data-testid="ip-settings" data-lenis-prevent className="ip-root flex w-full flex-col gap-0 overflow-hidden border-slate-200 bg-[#FAFAFA] p-0 sm:max-w-[520px]">
        <div className="border-b border-slate-200 bg-white px-6 py-5">
          <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">IP Tracking</div>
          <SheetTitle className="mt-0.5 text-[22px] font-semibold tracking-tight text-slate-950">Settings</SheetTitle>
          <SheetDescription className={`mt-1 ${META}`}>How often records are checked with the filing offices, and when reminders go out.</SheetDescription>
        </div>
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <section>
            <H>Filing office checks</H>
            <Card className="divide-y divide-slate-100">
              <FreqRow id="tm" icon={Stamp} title="Trademarks" sub="USPTO for US marks, WIPO for international designations." value={d.tm} onChange={set("tm")} />
              <FreqRow id="cr" icon={Copyright} title="Copyrights" sub="US Copyright Office public records." value={d.cr} onChange={set("cr")} />
            </Card>
            <p className={`mt-2.5 ${META}`}>Each record is checked again once this much time has passed since its last check. Offices with no public lookup are kept up to date by hand.</p>
          </section>
          <section data-testid="ip-set-checks">
            <H aside={<span className={META}>Last check · <span data-testid="ip-set-last">{run === null ? last : "Checking now"}</span></span>}>Checks right now</H>
            <Card className="p-4">
              <div className="grid grid-cols-3 gap-2">{stats.map(([label, n, tone]) => <div key={label} className="rounded-lg bg-slate-50 px-3 py-2.5"><div className={`font-display text-xl font-semibold tabular-nums leading-none ${tone}`}>{n}</div><div className="mt-1.5 text-[12px] leading-tight text-slate-600">{label}</div></div>)}</div>
              {run !== null && <div className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-slate-900 transition-[width] duration-300" style={{ width: `${run}%` }} /></div>}
              <div className="mt-3.5 flex flex-wrap items-center gap-3">
                <button data-testid="ip-set-check-all" disabled={run !== null} onClick={() => setRun(0)} className="ip-btn-ghost disabled:opacity-60"><RefreshCw size={15} className={run !== null ? "animate-spin" : ""} />{run !== null ? "Checking" : "Check all now"}</button>
                <span className={`min-w-0 flex-1 ${META}`}>Checks all {total} records again, not only the ones that are due.</span>
              </div>
            </Card>
          </section>
          <section data-testid="ip-set-reminders">
            <H>Reminders</H>
            <Card className="divide-y divide-slate-100">
              <div className="p-4">
                <div className="text-sm font-medium text-slate-950">Before each deadline</div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">{LEADS.map((l) => { const on = d.leads.includes(l); return <button key={l} type="button" aria-pressed={on} data-testid={`ip-set-lead-${l.replace(/ /g, "-").toLowerCase()}`} onClick={() => toggleLead(l)} className={chip(on)}>{on && <Check size={13} />}{l}</button>; })}</div>
              </div>
              {[["bell", Bell, "Bell notification", "Shows in the bell at the top of the app."], ["email", Mail, "Email", "Sent to everyone who can open IP Tracking."]].map(([k, Icon, title, sub]) => (
                <label key={k} className="flex cursor-pointer items-center gap-3 p-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-900"><Icon size={16} /></span><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-950">{title}</span><span className={`block ${META}`}>{sub}</span></span><Switch data-testid={`ip-set-${k}`} checked={d[k]} onCheckedChange={set(k)} /></label>
              ))}
            </Card>
            <p className={`mt-2.5 ${META}`} data-testid="ip-set-summary">{channels && d.leads.length ? `Everyone gets ${channels} reminders: ${d.leads.map((l) => (l === "When overdue" ? "once when it's overdue" : `${l} before`)).join(", ")}.` : "No reminders will be sent."}</p>
          </section>
        </div>
        <div className="flex items-center gap-2 border-t border-slate-200 bg-white px-6 py-4">
          <span className={`mr-auto ${META}`}>{dirty ? "Unsaved changes" : "All changes saved"}</span>
          <button data-testid="ip-set-cancel" onClick={onClose} className="ip-btn-ghost">{dirty ? "Cancel" : "Close"}</button>
          <button data-testid="ip-set-save" disabled={!dirty} onClick={() => { onSave(d); toast.success("Settings saved"); }} className="ip-btn-ink disabled:cursor-not-allowed disabled:opacity-40">Save</button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
