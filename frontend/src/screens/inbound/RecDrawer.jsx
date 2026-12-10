import { useEffect, useState } from "react";
import { AlertTriangle, Check, ChevronDown, X } from "lucide-react";
import { ibDate, ibDays, load } from "../../data/inbound";
import { LABEL, META } from "../../components/dev/ui";
import { RiskTag } from "../../components/inbound/bits";
import { ShipFill } from "../../components/inbound/ShipFill";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "../../components/ui/sheet";
import { Checkbox } from "../../components/ui/checkbox";

const PoRow = ({ po, on, onTick }) => {
  const [open, setOpen] = useState(false);
  const lateBy = ibDays(po.readyBy) < 0 ? -ibDays(po.readyBy) : 0;
  return (
    <div data-testid={`rec-po-${po.id}`} className={`border-t border-slate-100 ${on ? "" : "opacity-55"}`}>
      <div className="flex items-center gap-3 px-4 py-3">
        <Checkbox data-testid={`rec-po-check-${po.id}`} checked={on} onCheckedChange={onTick} aria-label={`Include ${po.id}`} />
        <button data-testid={`rec-po-toggle-${po.id}`} aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1 text-left">
          <span className="w-16 text-sm font-semibold text-slate-950">{po.id}</span>
          <span className={`rounded-md px-2 py-0.5 text-[13px] font-medium ${po.status === "late" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>{po.status === "late" ? `Late by ${lateBy}d` : "On time"}</span>
          <span className={`${META} sm:ml-auto`}>{po.units.toLocaleString("en-US")} units · {po.cbm} CBM</span>
          <ChevronDown size={15} className={`text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
      {open && (
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 bg-slate-50/70 px-4 pb-4 pl-11 pt-1 text-[13px]" data-testid={`rec-po-detail-${po.id}`}>
          <div><div className={LABEL}>Ready</div><div className="font-medium text-slate-950">{ibDate(po.ready)}</div></div>
          <div><div className={LABEL}>Needed by</div><div className={`font-medium ${po.status === "late" ? "text-rose-700" : "text-slate-950"}`}>{ibDate(po.readyBy)}</div></div>
          <p className="col-span-2 font-light leading-relaxed text-slate-600">{po.why}</p>
        </div>
      )}
    </div>
  );
};

export default function RecDrawer({ rec, lclLimit, onClose, api }) {
  const [off, setOff] = useState([]);
  useEffect(() => setOff([]), [rec?.id]);
  if (!rec) return <Sheet open={false} />;
  const out = rec.poList.filter((p) => off.includes(p.id));
  const pos = rec.pos - out.length;
  const units = rec.units - out.reduce((n, p) => n + p.units, 0);
  const cbm = +(rec.cbm - out.reduce((n, p) => n + p.cbm, 0)).toFixed(2);
  const l = load(cbm, lclLimit);
  const hidden = rec.pos - rec.poList.length;
  const tick = (id) => setOff((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  return (
    <Sheet open onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" data-testid="rec-drawer" data-lenis-prevent className="ip-root flex w-full flex-col gap-0 overflow-hidden border-slate-200 bg-[#FAFAFA] p-0 sm:max-w-[620px]">
        <div className="border-b border-slate-200 bg-white px-6 py-5">
          <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">Recommendation</div>
          <SheetTitle className="mt-1 flex flex-wrap items-center gap-2 text-2xl font-semibold tracking-tight text-slate-950" data-testid="rec-drawer-title">{rec.supplier}{rec.risk && <RiskTag />}</SheetTitle>
          <SheetDescription className={`mt-1 ${META}`}>{rec.origin} → {rec.dest} · Ocean (assumed)</SheetDescription>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_1fr_1.4fr]">
            {[["POs", pos, "rec-drawer-pos"], ["Units", units.toLocaleString("en-US"), "rec-drawer-units"], ["CBM", cbm, "rec-drawer-cbm"]].map(([k, v, t]) => (
              <div key={k} className="rounded-xl border border-slate-200 bg-white px-4 py-3"><div className={LABEL}>{k}</div><div className="mt-1 text-xl font-semibold tabular-nums text-slate-950" data-testid={t}>{v}</div></div>
            ))}
            <div className={`rounded-xl border px-4 py-3 ${rec.risk ? "border-rose-200 bg-rose-50" : "border-slate-200 bg-white"}`}>
              <div className={rec.risk ? "text-[13px] text-rose-700" : LABEL}>Cargo-ready</div>
              <div className={`mt-1 text-xl font-semibold ${rec.risk ? "text-rose-700" : "text-slate-950"}`}>{ibDate(rec.ready)}</div>
              <div className={rec.risk ? "text-[13px] font-light text-rose-700" : META}>{rec.arriveBy ? `Arrive by ${ibDate(rec.arriveBy)}` : "No arrive-by date"}</div>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className={`mb-2.5 ${LABEL}`}>Container load</div>
            <ShipFill cbm={cbm} lclLimit={lclLimit} testId="rec-drawer-fill" />
            <p className={`mt-2.5 ${META}`}>{l.type === "LCL" ? `Ship LCL: ${cbm} CBM is within the ${l.cap} CBM LCL limit.` : `Ship in a ${l.type} container: ${cbm} of ${l.cap} CBM used.`} Volume comes from Fulfil carton sizes.</p>
          </div>
          {rec.note && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
              <div className="flex gap-2 text-sm text-rose-700"><AlertTriangle size={16} className="mt-0.5 shrink-0" /><span><span className="font-medium">What sets the date. </span>{rec.note}</span></div>
              {rec.flags.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5 pl-6">{rec.flags.map((f) => <span key={f} className="rounded-md bg-white px-2 py-0.5 text-[13px] font-medium text-amber-800 ring-1 ring-inset ring-amber-200">{f}</span>)}</div>}
            </div>
          )}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3"><h3 className="text-base font-semibold text-slate-950">Purchase orders</h3><span className={META}>Untick a PO to leave it out. Open one for its dates.</span></div>
            {rec.poList.map((p) => <PoRow key={p.id} po={p} on={!off.includes(p.id)} onTick={() => tick(p.id)} />)}
            {hidden > 0 && <div className={`border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 ${META}`} data-testid="rec-po-hidden">Showing {rec.poList.length} of {rec.pos} POs in this sample. The other {hidden} are included.</div>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 bg-white px-6 py-4">
          <button data-testid="rec-drawer-reject" onClick={() => { api.rejectRec(rec.id); onClose(); }} className="flex h-[38px] items-center gap-1.5 rounded-lg px-3 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"><X size={15} />Reject</button>
          <span className={`ml-auto ${META}`} data-testid="rec-drawer-hint">{out.length ? `${out.length} left out, stays in recommendations` : "As recommended"}</span>
          <button data-testid="rec-drawer-accept" disabled={!pos} onClick={() => { api.acceptRec(rec.id, off); onClose(); }} className="ip-btn-ink disabled:cursor-not-allowed disabled:opacity-50"><Check size={15} />Accept {pos} PO{pos === 1 ? "" : "s"}</button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
