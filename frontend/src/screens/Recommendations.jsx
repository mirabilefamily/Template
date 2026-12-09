import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, FileUp, SlidersHorizontal, Clock, Ship, Plane, Package, Check, X, ArrowRight, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { RECOMMENDATIONS, SUPPLIERS, DESTINATIONS } from "../data/mock";
import { Panel, Pill, fmt, ease } from "../components/planner/ui";
import { ContainerMeter } from "../components/planner/ContainerMeter";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";

const ModeIcon = ({ mode }) => (mode === "Air" ? <Plane size={14} /> : mode === "LCL" ? <Package size={14} /> : <Ship size={14} />);

const Stat = ({ label, value }) => (
  <div className="px-3 py-3 sm:px-4">
    <div className="text-[11px] text-slate-500">{label}</div>
    <div className="mt-0.5 font-mono text-[17px] font-semibold text-slate-900 sm:text-[17px] max-[400px]:text-[15px]">{value}</div>
  </div>
);

const RecCard = ({ r, status, onSet }) => (
  <Panel className={`relative flex h-full flex-col p-5 transition-shadow duration-300 hover:shadow-[0_18px_40px_-18px_rgba(26,46,38,0.18)] sm:p-6 ${status ? "opacity-95" : ""}`} data-testid={`rec-card-${r.id}`}>
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-2xl font-semibold leading-tight tracking-tight text-slate-950">{r.supplier}</h3>
          {r.risk && <Pill tone="risk">At risk</Pill>}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
          <span>{r.lane} ({r.whs} {r.whs > 1 ? "warehouses" : "warehouse"})</span>
          <span className="inline-flex items-center gap-1"><ModeIcon mode={r.mode} />{r.mode}</span>
        </div>
      </div>
      <div className="shrink-0 text-right">
        <div className="text-[11px] text-slate-500">Cargo-ready</div>
        <div className={`font-mono text-base font-semibold ${r.risk ? "text-rose-600" : "text-slate-950"}`}>{r.ready}</div>
        <div className="text-[11px] text-slate-500">Arrive by {r.arrive}</div>
      </div>
    </div>
    <div className="mt-5 grid grid-cols-4 divide-x divide-slate-200/70 rounded-xl bg-slate-50 ring-1 ring-inset ring-slate-200/60">
      <Stat label="POs" value={r.pos} /><Stat label="Units" value={fmt(r.units)} /><Stat label="SKUs" value={r.skus} /><Stat label="CBM" value={r.cbm} />
    </div>
    <div className="mt-5"><ContainerMeter box={r.box} fill={r.fill} cap={r.cap} cbm={r.cbm} testId={`rec-meter-${r.id}`} /></div>
    <div className="mt-4 flex items-start gap-2 text-sm text-slate-600"><Clock size={15} className="mt-0.5 shrink-0 text-slate-400" />Driven by {r.driver}</div>
    <div className="mt-2 font-mono text-xs text-slate-500">{r.poList.join(", ")}{r.pos > r.poList.length && <span className="text-slate-400"> +{r.pos - r.poList.length} more</span>}</div>
    <div className="mt-3 flex flex-wrap gap-2">
      {r.passed > 0 && <Pill tone="warn">{r.passed} ship dates passed</Pill>}
      {r.saving > 0 && <Pill tone="ok">Saves ~${fmt(r.saving)} vs LCL</Pill>}
    </div>
    <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
      <button data-testid={`rec-review-${r.id}`} onClick={() => toast(`Opening ${r.pos} POs for ${r.supplier}`)} className="ip-btn-ghost">Review POs <ArrowRight size={14} /></button>
      <div className="ml-auto flex items-center gap-2">
        {status ? (
          <>
            <Pill tone={status === "accepted" ? "ok" : "muted"} className="!py-1.5">{status === "accepted" ? <><Check size={13} />Draft group created</> : <><X size={13} />Rejected</>}</Pill>
            <button data-testid={`rec-undo-${r.id}`} onClick={() => onSet(r.id, null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-900" aria-label="Undo"><RotateCcw size={15} /></button>
          </>
        ) : (
          <>
            <button data-testid={`rec-reject-${r.id}`} onClick={() => onSet(r.id, "rejected")} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-900"><X size={14} />Reject</button>
            <motion.button whileTap={{ scale: 0.96 }} data-testid={`rec-accept-${r.id}`} onClick={() => onSet(r.id, "accepted")} className="ip-btn-ink"><Check size={15} />Accept</motion.button>
          </>
        )}
      </div>
    </div>
  </Panel>
);

const FilterSelect = ({ label, value, onChange, items, testId }) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger data-testid={testId} className="h-10 w-full rounded-xl border-slate-200 bg-white text-sm sm:w-auto sm:min-w-[170px]">
      <span className="mr-1 text-slate-500">{label}</span><SelectValue />
    </SelectTrigger>
    <SelectContent>{items.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
  </Select>
);

export default function Recommendations() {
  const [q, setQ] = useState("");
  const [supplier, setSupplier] = useState("All");
  const [dest, setDest] = useState("All");
  const [riskOnly, setRiskOnly] = useState(false);
  const [sort, setSort] = useState("Target date");
  const [status, setStatus] = useState({});

  const list = useMemo(() => {
    const out = RECOMMENDATIONS.filter((r) =>
      (supplier === "All" || r.group === supplier) && (dest === "All" || r.dest === dest) && (!riskOnly || r.risk) &&
      (!q || `${r.supplier} ${r.poList.join(" ")} ${r.driver}`.toLowerCase().includes(q.toLowerCase())));
    return sort === "Container fill" ? [...out].sort((a, b) => b.fill - a.fill) : out;
  }, [q, supplier, dest, riskOnly, sort]);

  const setOne = (id, s) => {
    setStatus((p) => ({ ...p, [id]: s }));
    if (s === "accepted") toast.success("Accepted · draft group GRP-1043 created");
    if (s === "rejected") toast("Recommendation rejected");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-slate-600"><span className="font-semibold text-slate-900">14 recommendations</span> covering 626 POs. Accept one to start a draft group, or start from the factory's packing list.</p>
        <div className="flex gap-2">
          <button data-testid="start-packing-list-btn" onClick={() => toast("Upload a packing list to start a group")} className="ip-btn-ghost"><FileUp size={15} />Start from packing list</button>
          <button data-testid="grouping-rules-btn" className="ip-btn-ghost"><SlidersHorizontal size={15} />Grouping rules</button>
        </div>
      </div>
      <Panel className="flex flex-col gap-3 p-3 sm:flex-row sm:flex-wrap sm:items-center" data-testid="rec-filter-bar">
        <div className="relative flex-1 sm:min-w-[260px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input data-testid="rec-search-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search PO, supplier, SO or customer" className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none transition-shadow focus:border-slate-400 focus:ring-4 focus:ring-slate-100" />
        </div>
        <FilterSelect label="Supplier" value={supplier} onChange={setSupplier} items={SUPPLIERS} testId="rec-supplier-filter" />
        <FilterSelect label="Destination" value={dest} onChange={setDest} items={DESTINATIONS} testId="rec-dest-filter" />
        <div className="flex rounded-xl bg-slate-100 p-1">
          {["All", "At risk"].map((k) => (
            <button key={k} data-testid={`rec-risk-toggle-${k === "All" ? "all" : "risk"}`} onClick={() => setRiskOnly(k !== "All")} className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${riskOnly === (k !== "All") ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>{k}</button>
          ))}
        </div>
        <FilterSelect label="Sort" value={sort} onChange={setSort} items={["Target date", "Container fill"]} testId="rec-sort" />
      </Panel>
      <motion.div layout className="grid gap-5 lg:grid-cols-2">
        <AnimatePresence>
          {list.map((r, i) => (
            <motion.div key={r.id} layout className="min-w-0" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.5, ease, delay: i * 0.04 }}>
              <RecCard r={r} status={status[r.id]} onSet={setOne} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {list.length === 0 && <Panel className="p-10 text-center text-sm text-slate-500" data-testid="rec-empty">No recommendations match these filters.</Panel>}
    </div>
  );
}
