import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Plus } from "lucide-react";
import { toast } from "sonner";
import { TRADEMARKS, COPYRIGHTS, IP_TODAY, isLate } from "../../data/ip";
import { ease } from "../../components/dev/ui";
import { Segmented } from "../../components/dev/shared";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../components/ui/dropdown-menu";
import IpOverview from "./IpOverview";
import { Trademarks, Copyrights, Deadlines } from "./IpTables";
import MarkDrawer from "./MarkDrawer";
import { AddMark, AddCopyright } from "./AddDialogs";
import CopyrightDrawer from "./CopyrightDrawer";

const NO_FILTER = { win: "all", kind: "All", progress: "All" };

export default function IpTracking() {
  const [copyrights, setCopyrights] = useState(COPYRIGHTS);
  const [marks, setMarks] = useState(TRADEMARKS);
  const [tab, setTab] = useState("overview");
  const [open, setOpen] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [filter, setFilter] = useState(NO_FILTER);
  const [crOpen, setCrOpen] = useState(null);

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
    update: (id, data) => { patch(id, () => data, "Details edited"); toast.success("Details saved"); },
    /* Move several deadlines at once, e.g. everything not started in a group goes to counsel */
    bulk: (rows, progress) => {
      const ids = new Set(rows.map((d) => d.id));
      setMarks((ms) => ms.map((m) => (m.deadlines.some((d) => ids.has(d.id)) ? { ...m, deadlines: m.deadlines.map((d) => (ids.has(d.id) ? { ...d, progress } : d)), history: [{ text: `Deadline marked “${progress}”`, when: "Just now" }, ...m.history] } : m)));
      toast.success(`${rows.length} deadline${rows.length > 1 ? "s" : ""} marked “${progress}”`, { action: { label: "Undo", onClick: () => setMarks((ms) => ms.map((m) => ({ ...m, deadlines: m.deadlines.map((d) => (ids.has(d.id) ? { ...d, progress: "Not started" } : d)) }))) } });
    },
    openCr: setCrOpen,
    setCrPhoto: (id, photo) => { setCopyrights((cs) => cs.map((c) => (c.id === id ? { ...c, photo } : c))); toast.success("Photo updated"); },
    setCrStatus: (id, status) => setCopyrights((cs) => cs.map((c) => (c.id === id ? { ...c, status } : c))),
    removeCr: (id) => {
      const i = copyrights.findIndex((c) => c.id === id);
      const item = copyrights[i];
      setCopyrights((cs) => cs.filter((c) => c.id !== id)); setCrOpen(null);
      toast(`${item.title} deleted`, { action: { label: "Undo", onClick: () => setCopyrights((cs) => [...cs.slice(0, i), item, ...cs.slice(i)]) } });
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
    setCopyrights((cs) => [{ ...d, id: `c-${Date.now()}`, reg: d.reg || "Not filed yet" }, ...cs]);
    setDialog(null); setTab("copyrights");
    toast.success(`${d.title} added`);
  };
  const deadlines = marks.flatMap((m) => m.deadlines.map((d) => ({ ...d, mark: m })));
  const late = deadlines.filter(isLate).length;
  const tabs = [{ id: "overview", label: "Overview" }, { id: "trademarks", label: "Trademarks", count: marks.length }, { id: "copyrights", label: "Copyrights", count: copyrights.length }, { id: "deadlines", label: "Deadlines", count: late || undefined }];

  return (
    <div data-testid="ip-tracking">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 data-testid="page-title" className="text-[28px] font-semibold leading-tight tracking-tight text-slate-950 sm:text-[32px]">IP Tracking</h1>
          <p className="mt-1 text-sm font-light text-slate-600">Trademarks and copyrights: registrations, renewal deadlines and where each renewal stands.</p>
        </div>
        {["trademarks", "copyrights"].includes(tab) ? (
          <button data-testid="ip-add-btn" onClick={() => setDialog(tab === "copyrights" ? "cr" : "tm")} className="ip-btn-ink shrink-0 self-start"><Plus size={15} />{tab === "copyrights" ? "Add copyright" : "Add trademark"}</button>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild><button data-testid="ip-add-btn" className="ip-btn-ink shrink-0 self-start"><Plus size={15} />Add<ChevronDown size={14} className="opacity-70" /></button></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="ip-root min-w-[170px]">
              <DropdownMenuItem data-testid="ip-add-option-tm" onSelect={() => setDialog("tm")}>Trademark</DropdownMenuItem>
              <DropdownMenuItem data-testid="ip-add-option-cr" onSelect={() => setDialog("cr")}>Copyright</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </header>
      <div className="py-4" data-testid="ip-tabs"><Segmented items={tabs} active={tab} onChange={(t) => api.go(t)} layoutId="ip-tab-pill" testPrefix="ip-tab" /></div>
      <motion.main key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }} data-testid={`ip-screen-${tab}`}>
        {tab === "overview" && <IpOverview marks={marks} copyrights={copyrights} deadlines={deadlines} api={api} />}
        {tab === "trademarks" && <Trademarks marks={marks} api={api} />}
        {tab === "copyrights" && <Copyrights copyrights={copyrights} api={api} />}
        {tab === "deadlines" && <Deadlines deadlines={deadlines} filter={filter} setFilter={setFilter} api={api} />}
      </motion.main>
      <MarkDrawer mark={marks.find((m) => m.id === open)} onClose={() => setOpen(null)} api={api} />
      <CopyrightDrawer item={copyrights.find((c) => c.id === crOpen)} onClose={() => setCrOpen(null)} api={api} />
      <AddMark open={dialog === "tm"} onClose={() => setDialog(null)} onCreate={create} />
      <AddCopyright open={dialog === "cr"} onClose={() => setDialog(null)} onCreate={createCopyright} />
    </div>
  );
}
