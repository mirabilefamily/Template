import { useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { TRADEMARKS, COPYRIGHTS, TM_TYPES, IP_TODAY, isLate } from "../../data/ip";
import { ease, FIELD, LABEL } from "../../components/dev/ui";
import { Segmented } from "../../components/dev/shared";
import { Pick } from "../../components/inbound/bits";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../../components/ui/dialog";
import IpOverview from "./IpOverview";
import { Trademarks, Copyrights, Deadlines } from "./IpTables";
import MarkDrawer from "./MarkDrawer";

const NO_FILTER = { win: "all", kind: "All", progress: "All" };

const AddMark = ({ open, onClose, onCreate }) => {
  const blank = { mark: "", country: "", classes: "25", type: TM_TYPES[0] };
  const [d, setD] = useState(blank);
  const set = (k) => (e) => setD((p) => ({ ...p, [k]: e.target ? e.target.value : e }));
  const ok = d.mark.trim() && d.country.trim() && d.classes.trim();
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent data-testid="ip-add-dialog" className="sm:max-w-md">
        <form onSubmit={(e) => { e.preventDefault(); if (!ok) return; onCreate(d); setD(blank); }} className="space-y-4">
          <DialogHeader><DialogTitle>Add trademark</DialogTitle><DialogDescription>It starts as Pending. Add its numbers and deadlines once it is filed.</DialogDescription></DialogHeader>
          <label className="block"><span className={LABEL}>Mark</span><input data-testid="ip-add-mark" autoFocus value={d.mark} onChange={set("mark")} placeholder="For example: GOORIN BROS." className={`${FIELD} mt-1.5`} /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block"><span className={LABEL}>Country or office</span><input data-testid="ip-add-country" value={d.country} onChange={set("country")} placeholder="Japan" className={`${FIELD} mt-1.5`} /></label>
            <label className="block"><span className={LABEL}>Classes</span><input data-testid="ip-add-classes" value={d.classes} onChange={set("classes")} placeholder="25" className={`${FIELD} mt-1.5`} /></label>
          </div>
          <div><div className={`mb-1.5 ${LABEL}`}>Type</div><Pick testId="ip-add-type" value={d.type} onChange={set("type")} options={TM_TYPES} /></div>
          <DialogFooter className="gap-2"><button type="button" data-testid="ip-add-cancel" onClick={onClose} className="ip-btn-ghost">Cancel</button><button type="submit" data-testid="ip-add-create" disabled={!ok} className="ip-btn-ink disabled:cursor-not-allowed disabled:opacity-50">Add trademark</button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default function IpTracking() {
  const [marks, setMarks] = useState(TRADEMARKS);
  const [tab, setTab] = useState("overview");
  const [open, setOpen] = useState(null);
  const [dialog, setDialog] = useState(false);
  const [filter, setFilter] = useState(NO_FILTER);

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
    setMarks((ms) => [{ id, mark: d.mark.trim(), type: d.type, logo: "word", country: d.country.trim(), route: "Local", classes: d.classes.trim(), reg: "Not filed yet", regDate: IP_TODAY, status: "Pending", owner: "Goorin Bros Inc.", goods: "", deadlines: [], history: [{ text: "Added by hand", when: "Just now" }] }, ...ms]);
    setDialog(false); setTab("trademarks"); setOpen(id);
    toast.success(`${d.mark.trim()} added`);
  };

  const deadlines = marks.flatMap((m) => m.deadlines.map((d) => ({ ...d, mark: m })));
  const late = deadlines.filter(isLate).length;
  const tabs = [{ id: "overview", label: "Overview" }, { id: "trademarks", label: "Trademarks", count: marks.length }, { id: "copyrights", label: "Copyrights", count: COPYRIGHTS.length }, { id: "deadlines", label: "Deadlines", count: late || undefined }];

  return (
    <div data-testid="ip-tracking">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 data-testid="page-title" className="text-[28px] font-semibold leading-tight tracking-tight text-slate-950 sm:text-[32px]">IP Tracking</h1>
          <p className="mt-1 text-sm font-light text-slate-600">Trademarks and copyrights: registrations, renewal deadlines and where each renewal stands.</p>
        </div>
        <button data-testid="ip-add-btn" onClick={() => setDialog(true)} className="ip-btn-ink shrink-0 self-start"><Plus size={15} />Add trademark</button>
      </header>
      <div className="py-4" data-testid="ip-tabs"><Segmented items={tabs} active={tab} onChange={(t) => api.go(t)} layoutId="ip-tab-pill" testPrefix="ip-tab" /></div>
      <motion.main key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }} data-testid={`ip-screen-${tab}`}>
        {tab === "overview" && <IpOverview marks={marks} copyrights={COPYRIGHTS} deadlines={deadlines} api={api} />}
        {tab === "trademarks" && <Trademarks marks={marks} api={api} />}
        {tab === "copyrights" && <Copyrights copyrights={COPYRIGHTS} />}
        {tab === "deadlines" && <Deadlines deadlines={deadlines} filter={filter} setFilter={setFilter} api={api} />}
      </motion.main>
      <MarkDrawer mark={marks.find((m) => m.id === open)} onClose={() => setOpen(null)} api={api} />
      <AddMark open={dialog} onClose={() => setDialog(false)} onCreate={create} />
    </div>
  );
}
