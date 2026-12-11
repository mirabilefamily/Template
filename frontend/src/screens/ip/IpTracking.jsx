import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown, Copyright, Plus, SlidersHorizontal, Stamp } from "lucide-react";
import { toast } from "sonner";
import { TRADEMARKS, COPYRIGHTS, IP_TODAY, ipDate, isLate, isClosed } from "../../data/ip";
import { ease } from "../../components/dev/ui";
import { Segmented } from "../../components/dev/shared";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../components/ui/dropdown-menu";
import IpOverview from "./IpOverview";
import { Trademarks, Copyrights, Deadlines } from "./IpTables";
import MarkDrawer from "./MarkDrawer";
import { AddMark, AddCopyright } from "./AddDialogs";
import CopyrightDrawer from "./CopyrightDrawer";
import CounselDraft from "./CounselDraft";
import IpSettings, { IP_SETTINGS } from "./IpSettings";

const NO_FILTER = { win: "all", kind: "All", progress: "All", month: null, country: null };

export default function IpTracking() {
  const [copyrights, setCopyrights] = useState(COPYRIGHTS);
  const [marks, setMarks] = useState(TRADEMARKS);
  const [tab, setTab] = useState("overview");
  const [open, setOpen] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [filter, setFilter] = useState(NO_FILTER);
  const [crOpen, setCrOpen] = useState(null);
  const [draft, setDraft] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState(IP_SETTINGS);
  const [preset, setPreset] = useState(null);

  /* Change one mark and record what happened in its history */
  const patch = (id, fn, text) => setMarks((ms) => ms.map((m) => (m.id === id ? { ...m, ...fn(m), history: [{ text, when: "Just now" }, ...m.history] } : m)));
  const api = {
    open: setOpen,
    go: (t, f) => { setTab(t); setFilter({ ...NO_FILTER, ...f }); window.scrollTo({ top: 0 }); },
    setProgress: (id, dlId, progress) => {
      const d = marks.find((m) => m.id === id).deadlines.find((x) => x.id === dlId);
      patch(id, (m) => ({ deadlines: m.deadlines.map((x) => (x.id === dlId ? { ...x, progress } : x)) }), `${d.kind} marked “${progress}”`);
      toast.success(`${d.kind} marked “${progress}”`);
    },
    addDeadline: (id, kind, due) => { patch(id, (m) => ({ deadlines: [...m.deadlines, { id: `${id}-d${Date.now()}`, kind, due, progress: "Not started" }] }), `${kind} deadline added`); toast.success(`${kind} deadline added`); },
    removeDeadline: (id, dlId) => patch(id, (m) => ({ deadlines: m.deadlines.filter((x) => x.id !== dlId) }), "Deadline removed"),
    setDue: (id, dlId, due) => { patch(id, (m) => ({ deadlines: m.deadlines.map((d) => (d.id === dlId ? { ...d, due } : d)) }), `Due date changed to ${ipDate(due)}`); toast.success("Due date changed"); },
    setPhoto: (id, photo) => { patch(id, () => ({ photo }), photo ? "Picture changed" : "Picture removed"); toast.success(photo ? "Picture updated" : "Picture removed"); },
    setApproval: (id, dlId, approval) => { const text = approval === "approved" ? "Deadline approved" : "Approval requested"; patch(id, (m) => ({ deadlines: m.deadlines.map((d) => (d.id === dlId ? { ...d, approval } : d)) }), text); toast.success(text); },
    sendDoc: (id) => { patch(id, (m) => ({ docs: [{ name: "Power of attorney", when: "Sent just now", state: "Awaiting signature" }, ...(m.docs || [])] }), "Power of attorney sent for signature"); toast.success("Sent for signature"); },
    update: (id, data) => { patch(id, () => data, "Details edited"); toast.success("Details saved"); },
    /* Move several deadlines at once, e.g. everything not started in a group goes to counsel */
    bulk: (rows, progress) => {
      const ids = new Set(rows.map((d) => d.id));
      setMarks((ms) => ms.map((m) => (m.deadlines.some((d) => ids.has(d.id)) ? { ...m, deadlines: m.deadlines.map((d) => (ids.has(d.id) ? { ...d, progress } : d)), history: [{ text: `Deadline marked “${progress}”`, when: "Just now" }, ...m.history] } : m)));
      toast.success(`${rows.length} deadline${rows.length > 1 ? "s" : ""} marked “${progress}”`, { action: { label: "Undo", onClick: () => setMarks((ms) => ms.map((m) => ({ ...m, deadlines: m.deadlines.map((d) => (ids.has(d.id) ? { ...d, progress: "Not started" } : d)) }))) } });
    },
    openCr: setCrOpen,
    draft: setDraft,
    addHere: (mark, country) => { setPreset({ mark: mark.mark, country, type: mark.type }); setDialog("tm"); },
    setCrPhoto: (id, photo) => { setCopyrights((cs) => cs.map((c) => (c.id === id ? { ...c, photo } : c))); toast.success("Photo updated"); },
    setCrStatus: (id, status) => setCopyrights((cs) => cs.map((c) => (c.id === id ? { ...c, status } : c))),
    patchCr: (id, data, text) => { setCopyrights((cs) => cs.map((c) => (c.id === id ? { ...c, ...data, history: [{ text, when: "Just now" }, ...c.history] } : c))); toast.success(text); },
    removeCr: (id, word = "deleted") => {
      const i = copyrights.findIndex((c) => c.id === id);
      const item = copyrights[i];
      setCopyrights((cs) => cs.filter((c) => c.id !== id)); setCrOpen(null);
      toast(`${item.title} ${word}`, { action: { label: "Undo", onClick: () => setCopyrights((cs) => [...cs.slice(0, i), item, ...cs.slice(i)]) } });
    },
    setStatus: (id, status) => patch(id, () => ({ status }), `Status changed to ${status}`),
    remove: (id, word) => {
      const i = marks.findIndex((m) => m.id === id);
      const mark = marks[i];
      setMarks((ms) => ms.filter((m) => m.id !== id)); setOpen(null);
      toast(`${mark.mark} (${mark.country}) ${word}`, { action: { label: "Undo", onClick: () => setMarks((ms) => [...ms.slice(0, i), mark, ...ms.slice(i)]) } });
    },
  };
  const create = (d) => {
    const id = `tm-${Date.now()}`;
    setMarks((ms) => [{ id, mark: d.mark.trim(), type: d.type, logo: d.logo, country: d.country.trim(), route: d.route, classes: d.classes, app: d.app.trim() || undefined, reg: "Not filed yet", regDate: IP_TODAY, status: "Pending", owner: "Goorin Bros Inc.", goods: "", deadlines: [], history: [{ text: "Added by hand", when: "Just now" }] }, ...ms]);
    setDialog(null); setTab("trademarks"); setOpen(id);
    toast.success(`${d.mark.trim()} added`);
  };

  const createCopyright = (d) => {
    setCopyrights((cs) => [{ claimant: "Goorin Bros.", deadlines: [], history: [{ text: "Added by hand", when: "Just now" }], ...d, id: `c-${Date.now()}`, reg: d.reg || "Not filed yet" }, ...cs]);
    setDialog(null); setTab("copyrights");
    toast.success(`${d.title} added`);
  };
  const ADD_OPTIONS = [{ id: "tm", icon: Stamp, label: "Trademark", sub: "A mark in a country or office", count: marks.length }, { id: "cr", icon: Copyright, label: "Copyright", sub: "A work with its photo", count: copyrights.length }];
  const deadlines = marks.flatMap((m) => m.deadlines.map((d) => ({ ...d, mark: m })));
  const late = deadlines.filter(isLate).length;
  const tabs = [{ id: "overview", label: "Overview" }, { id: "trademarks", label: "Trademarks", count: marks.filter((m) => !isClosed(m)).length, quiet: true }, { id: "copyrights", label: "Copyrights", count: copyrights.length, quiet: true }, { id: "deadlines", label: "Deadlines", count: late || undefined }];

  return (
    <div data-testid="ip-tracking">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 data-testid="page-title" className="text-[28px] font-semibold leading-tight tracking-tight text-slate-950 sm:text-[32px]">IP Tracking</h1>
          <p className="mt-1 text-sm font-light text-slate-600">Trademarks and copyrights: registrations, renewal deadlines and where each renewal stands.</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 text-[13px] font-light text-slate-500" data-testid="ip-freshness"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Filing offices checked Dec 11, 1:09 AM<span className="text-slate-300">·</span>Trademarks {settings.tm.toLowerCase()}, copyrights {settings.cr.toLowerCase()}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2 self-start">
        <button data-testid="ip-settings-btn" onClick={() => setSettingsOpen(true)} className="ip-btn-ghost"><SlidersHorizontal size={15} />Settings</button>
        {["trademarks", "copyrights"].includes(tab) ? (
          <button data-testid="ip-add-btn" onClick={() => setDialog(tab === "copyrights" ? "cr" : "tm")} className="ip-btn-ink shrink-0 self-start"><Plus size={15} />{tab === "copyrights" ? "Add copyright" : "Add trademark"}</button>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild><button data-testid="ip-add-btn" className="ip-btn-ink group shrink-0 self-start"><Plus size={15} />Add<span className="-mr-1 ml-0.5 flex h-5 items-center border-l border-white/20 pl-2"><ChevronDown size={14} className="transition-transform duration-200 group-data-[state=open]:rotate-180" /></span></button></DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} data-testid="ip-add-menu" className="ip-root w-[290px] rounded-2xl border-slate-200 bg-white p-1.5 shadow-[0_18px_50px_-12px_rgba(24,24,27,0.25)]">
              <div className="px-2.5 pb-1.5 pt-2 text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">Add to IP Tracking</div>
              {ADD_OPTIONS.map(({ id, icon: Icon, label, sub, count }) => (
                <DropdownMenuItem key={id} data-testid={`ip-add-option-${id}`} onSelect={() => setDialog(id)} className="group/opt cursor-pointer gap-3 rounded-xl p-2.5 focus:bg-slate-100">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-slate-200 bg-white text-slate-900 transition-colors duration-200 group-focus/opt:border-slate-900 group-focus/opt:bg-slate-900 group-focus/opt:text-white"><Icon size={18} /></span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-950">{label}</span><span className="block text-[13px] font-light text-slate-500">{sub}</span></span>
                  <span className="text-[13px] tabular-nums text-slate-400 transition-opacity duration-200 group-focus/opt:opacity-0">{count}</span>
                  <ArrowRight size={15} className="absolute right-3.5 -translate-x-1 text-slate-900 opacity-0 transition-[opacity,transform] duration-200 group-focus/opt:translate-x-0 group-focus/opt:opacity-100" />
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        </div>
      </header>
      <div className="py-4" data-testid="ip-tabs"><Segmented items={tabs} active={tab} onChange={(t) => api.go(t)} layoutId="ip-tab-pill" testPrefix="ip-tab" /></div>
      <motion.main key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }} data-testid={`ip-screen-${tab}`}>
        {tab === "overview" && <IpOverview marks={marks} copyrights={copyrights} deadlines={deadlines} api={api} />}
        {tab === "trademarks" && <Trademarks marks={marks} api={api} startCountry={filter.country} />}
        {tab === "copyrights" && <Copyrights copyrights={copyrights} api={api} />}
        {tab === "deadlines" && <Deadlines deadlines={deadlines} filter={filter} setFilter={setFilter} api={api} />}
      </motion.main>
      <MarkDrawer mark={marks.find((m) => m.id === open)} onClose={() => setOpen(null)} api={api} />
      <CopyrightDrawer item={copyrights.find((c) => c.id === crOpen)} onClose={() => setCrOpen(null)} api={api} />
      <AddMark open={dialog === "tm"} preset={preset} onClose={() => { setDialog(null); setPreset(null); }} onCreate={(d) => { create(d); setPreset(null); }} />
      <IpSettings open={settingsOpen} onClose={() => setSettingsOpen(false)} saved={settings} onSave={setSettings} marks={marks} copyrights={copyrights} />
      <CounselDraft rows={draft} onClose={() => setDraft(null)} onConfirm={(rows) => { api.bulk(rows, "Sent to counsel"); setDraft(null); }} />
      <AddCopyright open={dialog === "cr"} onClose={() => setDialog(null)} onCreate={createCopyright} />
    </div>
  );
}
