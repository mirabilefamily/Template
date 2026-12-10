import { useState } from "react";
import { AlertTriangle, ArrowRight, Check, FileUp, Search, Ship, SlidersHorizontal, X } from "lucide-react";
import { ibDate, ibIn } from "../../data/inbound";
import { Panel, META, LABEL, FIELD } from "../../components/dev/ui";
import { ShipFill } from "../../components/inbound/ShipFill";
import { RiskTag, Seg, Pick, Empty } from "../../components/inbound/bits";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../../components/ui/dialog";

const SORTS = { "Target date": (a, b) => a.ready.localeCompare(b.ready), "Most POs": (a, b) => b.pos - a.pos, "Largest volume": (a, b) => b.cbm - a.cbm };

const Card = ({ rec, lclLimit, api }) => (
  <Panel className="grid grid-cols-1 gap-x-10 gap-y-5 p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:p-6" data-testid={`rec-card-${rec.id}`}>
    <div className="flex min-w-0 flex-col">
      <div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-semibold text-slate-950">{rec.supplier}</h3>{rec.risk && <RiskTag />}</div>
      <div className={`mt-0.5 flex flex-wrap items-center gap-x-2 ${META}`}><span>{rec.origin} → {rec.dest}</span><span className="inline-flex items-center gap-1"><Ship size={13} />Ocean (assumed)</span></div>
      <div className="mt-4 grid grid-cols-4 overflow-hidden rounded-xl border border-slate-200">
        {[["POs", rec.pos], ["Units", rec.units.toLocaleString("en-US")], ["SKUs", rec.skus], ["CBM", rec.cbm]].map(([k, v], i) => (
          <div key={k} className={`px-3.5 py-2.5 ${i ? "border-l border-slate-200" : ""}`}><div className={LABEL}>{k}</div><div className="mt-0.5 text-base font-semibold tabular-nums text-slate-950">{v}</div></div>
        ))}
      </div>
      {rec.note && <div className="mt-3 flex gap-2 rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700"><AlertTriangle size={15} className="mt-0.5 shrink-0" /><span>{rec.note}</span></div>}
      {rec.flags.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{rec.flags.map((f) => <span key={f} className="rounded-md bg-amber-50 px-2 py-0.5 text-[13px] font-medium text-amber-800">{f}</span>)}</div>}
      <div className="mt-3 truncate font-mono text-[12px] text-slate-500" data-testid={`rec-pos-${rec.id}`}>{rec.poList.map((p) => p.id).join(", ")}{rec.pos > rec.poList.length && ` +${rec.pos - rec.poList.length} more`}</div>
    </div>
    <div className="flex min-w-0 flex-col">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div className={LABEL}>Cargo-ready</div>
        <div className="text-right"><span className={`text-base font-semibold ${rec.risk ? "text-rose-700" : "text-slate-950"}`} data-testid={`rec-ready-${rec.id}`}>{ibDate(rec.ready)} <span className="text-[13px] font-normal">· {ibIn(rec.ready)}</span></span>{rec.arriveBy && <span className={`ml-3 ${META}`}>Arrive by {ibDate(rec.arriveBy)}</span>}</div>
      </div>
      <div className="mt-3"><ShipFill cbm={rec.cbm} lclLimit={lclLimit} testId={`rec-fill-${rec.id}`} /></div>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        <button data-testid={`rec-review-${rec.id}`} onClick={() => api.openRec(rec.id)} className="ip-btn-ghost">Review POs<ArrowRight size={14} /></button>
        <button data-testid={`rec-reject-${rec.id}`} onClick={() => api.rejectRec(rec.id)} className="ml-auto flex h-[38px] items-center gap-1.5 rounded-lg px-3 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"><X size={15} />Reject</button>
        <button data-testid={`rec-accept-${rec.id}`} onClick={() => api.acceptRec(rec.id)} className="ip-btn-ink"><Check size={15} />Accept</button>
      </div>
    </div>
  </Panel>
);

export const PackingDialog = ({ open, onClose, recs, onCreate }) => {
  const [pick, setPick] = useState(null);
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent data-testid="packing-dialog" className="sm:max-w-md">
        <DialogHeader><DialogTitle>Start from a packing list</DialogTitle><DialogDescription>Already have the factory's packing list? Pick the load it belongs to and the group starts with the list in hand.</DialogDescription></DialogHeader>
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-[13px] text-slate-600"><FileUp size={18} className="shrink-0 text-slate-500" />Sample file attached: packing-list.xlsx</div>
        <div className="max-h-64 space-y-1.5 overflow-y-auto" data-lenis-prevent>
          {recs.map((r) => (
            <button key={r.id} data-testid={`packing-pick-${r.id}`} aria-pressed={pick === r.id} onClick={() => setPick(r.id)} className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${pick === r.id ? "border-slate-900 bg-slate-50" : "border-slate-200 hover:border-slate-400"}`}>
              <span className="min-w-0"><span className="block truncate font-medium text-slate-950">{r.supplier}</span><span className={`block ${META}`}>{r.pos} POs · {r.cbm} CBM</span></span><span className={META}>{ibDate(r.ready)}</span>
            </button>
          ))}
        </div>
        <DialogFooter className="gap-2"><button data-testid="packing-cancel" onClick={onClose} className="ip-btn-ghost">Cancel</button><button data-testid="packing-create" disabled={!pick} onClick={() => { onCreate(pick); setPick(null); onClose(); }} className="ip-btn-ink disabled:cursor-not-allowed disabled:opacity-50">Start group</button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default function Recommendations({ recs, risk, setRisk, lclLimit, onPacking, api }) {
  const [q, setQ] = useState("");
  const [supplier, setSupplier] = useState("All");
  const [dest, setDest] = useState("All");
  const [sort, setSort] = useState("Target date");
  const uniq = (k) => ["All", ...new Set(recs.map((r) => r[k]))];
  const rows = recs.filter((r) => (risk === "all" || r.risk) && (supplier === "All" || r.supplier === supplier) && (dest === "All" || r.dest === dest)
    && (!q || `${r.supplier} ${r.origin} ${r.dest} ${r.poList.map((p) => p.id).join(" ")}`.toLowerCase().includes(q.toLowerCase()))).sort(SORTS[sort]);
  const filtered = q || supplier !== "All" || dest !== "All" || risk !== "all";
  const clear = () => { setQ(""); setSupplier("All"); setDest("All"); setRisk("all"); };
  return (
    <div className="space-y-4" data-testid="ib-recs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-light text-slate-600"><span className="font-semibold text-slate-950" data-testid="recs-count">{recs.length} recommendations</span> covering {recs.reduce((n, r) => n + r.pos, 0)} POs. Accept one to start a draft group.</p>
        <div className="flex flex-wrap gap-2">
          <button data-testid="recs-packing-btn" onClick={onPacking} className="ip-btn-ghost"><FileUp size={15} />Start from packing list</button>
          <button data-testid="recs-rules-btn" onClick={() => api.go("settings")} className="ip-btn-ghost"><SlidersHorizontal size={15} />Grouping rules</button>
        </div>
      </div>
      <Panel className="flex flex-wrap items-center gap-2 p-3">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs"><Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input data-testid="recs-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search PO or supplier" className={`${FIELD} pl-10`} /></div>
        <Pick testId="recs-supplier" prefix="Supplier" value={supplier} onChange={setSupplier} options={uniq("supplier")} />
        <Pick testId="recs-dest" prefix="Destination" value={dest} onChange={setDest} options={uniq("dest")} />
        <Seg testPrefix="recs-risk" value={risk} onChange={setRisk} items={[["all", "All", recs.length], ["risk", "At risk", recs.filter((r) => r.risk).length]]} />
        {filtered && <button data-testid="recs-clear" onClick={clear} className="flex items-center gap-1 px-2 text-[13px] font-medium text-slate-600 hover:text-slate-950"><X size={14} />Clear</button>}
        <div className="sm:ml-auto"><Pick testId="recs-sort" prefix="Sort" value={sort} onChange={setSort} options={Object.keys(SORTS)} /></div>
      </Panel>
      <div className="space-y-4">{rows.map((r) => <Card key={r.id} rec={r} lclLimit={lclLimit} api={api} />)}</div>
      {!rows.length && <Panel><Empty testId="recs-empty" title={recs.length ? "No recommendations match these filters" : "Every recommendation is handled"} sub={recs.length ? "Try a different supplier or clear the filters." : "New ones appear after the next refresh from Fulfil."}>{filtered && recs.length > 0 && <button onClick={clear} className="ip-btn-ghost">Clear filters</button>}</Empty></Panel>}
    </div>
  );
}
