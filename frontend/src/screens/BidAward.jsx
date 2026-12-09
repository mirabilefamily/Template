import { useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Send, Clock, CalendarCheck, AlertTriangle, Award, Check } from "lucide-react";
import { toast } from "sonner";
import { RFQS, QUOTES } from "../data/mock";
import { Panel, Pill, Eyebrow, fmt, ease } from "../components/planner/ui";

const RfqList = ({ active, onPick, awarded }) => (
  <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1" data-testid="rfq-list">
    {RFQS.map((r) => {
      const on = active === r.id;
      return (
        <button key={r.id} data-testid={`rfq-${r.id}`} onClick={() => onPick(r.id)} className={`w-full rounded-2xl border p-4 text-left transition-all duration-200 ${on ? "border-slate-900 bg-white shadow-[0_14px_30px_-18px_rgba(24,24,27,0.35)]" : "border-slate-200 bg-white/60 hover:border-slate-300"}`}>
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold">{r.id}</span>
            {awarded[r.id] ? <Pill tone="ok"><Check size={12} />Awarded</Pill> : <Pill tone="warn">Due {r.due}</Pill>}
          </div>
          <div className="mt-2 text-sm font-medium text-slate-900">{r.supplier}</div>
          <div className="mt-0.5 text-xs text-slate-500">{r.lane}</div>
          <div className="mt-2 font-mono text-[11px] text-slate-500">{r.box} · {r.cbm} CBM · {r.bids} bids</div>
        </button>
      );
    })}
  </div>
);

const ROWS = [
  ["Freight", (q) => `$${fmt(q.ocean)}`],
  ["Origin charges", (q) => `$${fmt(q.origin)}`],
  ["Destination charges", (q) => `$${fmt(q.dest)}`],
  ["Transit", (q) => `${q.transit} days`, (qs) => Math.min(...qs.map((q) => q.transit)), (q) => q.transit],
  ["Free time", (q) => `${q.free} days`, (qs) => Math.max(...qs.map((q) => q.free)), (q) => q.free],
  ["Valid until", (q) => q.valid],
];

const colCls = (q, winner, locked) => (winner === q.id ? "bg-emerald-50/70" : locked ? "opacity-50" : q.tag === "Best value" ? "bg-slate-50" : "");

const QuoteMatrix = ({ quotes, min, winner, locked, onAward }) => {
  const cols = { gridTemplateColumns: `minmax(150px,1fr) repeat(${quotes.length}, minmax(168px,1.15fr))` };
  const cell = "px-4 py-3 sm:px-5";
  return (
    <Panel className="ip-noscroll overflow-x-auto" data-testid="quote-matrix">
      <div className="min-w-max sm:min-w-0">
        <div className="grid" style={cols}>
          <div className={`${cell} flex items-end pb-4 pt-5`}><Eyebrow>{quotes.length} bids compared</Eyebrow></div>
          {quotes.map((q, i) => (
            <motion.div key={q.id} data-testid={`quote-${q.id}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease, delay: i * 0.06 }} className={`${cell} border-l border-slate-100 pb-4 pt-5 transition-colors duration-300 ${colCls(q, winner, locked)}`}>
              <div className="flex h-5 items-center">{q.tag ? <Pill tone={q.tag === "Best value" ? "ink" : "muted"} className="!text-[10px]">{q.tag}</Pill> : null}</div>
              <div className="mt-2 text-sm font-medium text-slate-900">{q.forwarder}</div>
              <div className="mt-2 font-display text-[28px] font-semibold leading-none tracking-tight text-slate-950">${fmt(q.total)}</div>
              <div className="mt-1.5 text-xs font-light text-slate-500">{q.total === min ? "Lowest bid" : `+$${fmt(q.total - min)} vs lowest`}</div>
            </motion.div>
          ))}
        </div>
        {ROWS.map(([label, val, best, raw]) => {
          const b = best ? best(quotes) : null;
          return (
            <div key={label} className="grid border-t border-slate-100" style={cols}>
              <div className={`${cell} text-sm font-light text-slate-500`}>{label}</div>
              {quotes.map((q) => (
                <div key={q.id} className={`${cell} border-l border-slate-100 font-mono text-sm transition-colors duration-300 ${colCls(q, winner, locked)} ${raw && raw(q) === b ? "font-semibold text-emerald-700" : "text-slate-800"}`}>{val(q)}</div>
              ))}
            </div>
          );
        })}
        <div className="grid border-t border-slate-100" style={cols}>
          <div className={`${cell} text-sm font-light text-slate-500`}>Arrival</div>
          {quotes.map((q) => (
            <div key={q.id} className={`${cell} border-l border-slate-100 transition-colors duration-300 ${colCls(q, winner, locked)}`}>
              <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-xs ${q.late ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
                {q.late ? <AlertTriangle size={12} /> : <CalendarCheck size={12} />}{q.eta.slice(5)} · {q.late ? "late" : "on time"}
              </span>
            </div>
          ))}
        </div>
        <div className="grid border-t border-slate-100" style={cols}>
          <div className={`${cell} text-sm font-light text-slate-500`}>Planner score</div>
          {quotes.map((q, i) => (
            <div key={q.id} className={`${cell} flex items-center gap-3 border-l border-slate-100 transition-colors duration-300 ${colCls(q, winner, locked)}`}>
              <span className="w-6 font-mono text-sm font-semibold text-slate-900">{q.score}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><motion.div className="ip-bar h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${q.score}%` }} transition={{ duration: 0.9, ease, delay: 0.2 + i * 0.06 }} /></div>
            </div>
          ))}
        </div>
        <div className="grid border-t border-slate-100" style={cols}>
          <div className={`${cell} flex items-center gap-1.5 text-xs font-light text-slate-400`}><Clock size={12} />Award drafts a Fulfil shipment</div>
          {quotes.map((q) => {
            const isWin = winner === q.id;
            return (
              <div key={q.id} className={`${cell} border-l border-slate-100 py-4 transition-colors duration-300 ${colCls(q, winner, locked)}`}>
                <button data-testid={`award-${q.id}`} disabled={locked && !isWin} onClick={() => onAward(q)} className={`${isWin ? "ip-btn-emerald" : q.tag === "Best value" ? "ip-btn-ink" : "ip-btn-ghost"} w-full justify-center disabled:cursor-not-allowed`}>
                  {isWin ? <><Trophy size={15} />Awarded</> : <><Award size={15} />Award</>}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
};

export default function BidAward() {
  const [active, setActive] = useState(RFQS[0].id);
  const [awarded, setAwarded] = useState({});
  const rfq = RFQS.find((r) => r.id === active);
  const quotes = QUOTES[active];
  const min = Math.min(...quotes.map((q) => q.total));
  const award = (q) => {
    if (awarded[active] === q.id) { setAwarded((p) => ({ ...p, [active]: undefined })); return; }
    setAwarded((p) => ({ ...p, [active]: q.id }));
    toast.success(`${active} awarded to ${q.forwarder}`, { description: "Supplier shipment drafted in Fulfil (dry run)" });
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <div>
        <Eyebrow className="mb-3">Open requests for quote</Eyebrow>
        <RfqList active={active} onPick={setActive} awarded={awarded} />
      </div>
      <div className="min-w-0 space-y-5">
        <Panel className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6" data-testid="rfq-summary">
          <div>
            <div className="flex items-center gap-2"><span className="font-mono text-xs font-semibold text-slate-500">{rfq.id}</span><Pill tone="muted">{rfq.box}</Pill></div>
            <h2 className="mt-1 font-display text-lg font-semibold tracking-tight">{rfq.supplier}</h2>
            <p className="text-sm text-slate-500">{rfq.lane} · arrive by <span className="font-mono text-slate-700">{rfq.arrive}</span></p>
          </div>
          <button data-testid="request-more-quotes-btn" onClick={() => toast("RFQ re-sent to forwarder panel")} className="ip-btn-ghost self-start sm:self-auto"><Send size={15} />Request more quotes</button>
        </Panel>
        <QuoteMatrix key={active} quotes={quotes} min={min} winner={awarded[active]} locked={!!awarded[active]} onAward={award} />
        <p className="text-xs text-slate-500">Score weighs price 50%, arrive-by fit 30%, free time 10%, forwarder on-time history 10%.</p>
      </div>
    </div>
  );
}
