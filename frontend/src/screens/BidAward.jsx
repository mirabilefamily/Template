import { useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Send, Clock, CalendarCheck, AlertTriangle, Award, Check } from "lucide-react";
import { toast } from "sonner";
import { RFQS, QUOTES } from "../data/mock";
import { Panel, Pill, Eyebrow, fmt, ease } from "../components/planner/ui";

const RfqList = ({ active, onPick, awarded }) => (
  <div className="space-y-2" data-testid="rfq-list">
    {RFQS.map((r) => {
      const on = active === r.id;
      return (
        <button key={r.id} data-testid={`rfq-${r.id}`} onClick={() => onPick(r.id)} className={`w-full rounded-2xl border p-4 text-left transition-all duration-200 ${on ? "border-slate-900 bg-white shadow-[0_14px_30px_-18px_rgba(26,46,38,0.35)]" : "border-slate-200 bg-white/60 hover:border-slate-300"}`}>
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

const Row = ({ label, value, strong }) => (
  <div className="flex items-center justify-between py-1.5 text-sm">
    <span className="text-slate-500">{label}</span>
    <span className={`font-mono ${strong ? "font-semibold text-slate-900" : "text-slate-700"}`}>{value}</span>
  </div>
);

const QuoteCard = ({ q, min, winner, locked, onAward, i }) => {
  const isWin = winner === q.id;
  const delta = q.total - min;
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease, delay: i * 0.06 }} data-testid={`quote-${q.id}`}
      className={`relative flex flex-col rounded-2xl border bg-white p-5 transition-all duration-300 ${isWin ? "border-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.12)]" : locked ? "border-slate-200 opacity-60" : "border-slate-200 hover:border-slate-300"}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="text-sm font-semibold text-slate-900">{q.forwarder}</div>
        {q.tag && <Pill tone={q.tag === "Best value" ? "ink" : "muted"} className="!text-[10px]">{q.tag}</Pill>}
      </div>
      <div className="mt-4 font-display text-3xl font-semibold tracking-tight text-slate-950">${fmt(q.total)}</div>
      <div className="text-xs text-slate-500">{delta === 0 ? "Lowest bid" : `+$${fmt(delta)} vs lowest`}</div>
      <div className="mt-4 border-t border-slate-100 pt-3">
        <Row label="Freight" value={`$${fmt(q.ocean)}`} />
        <Row label="Origin charges" value={`$${fmt(q.origin)}`} />
        <Row label="Destination charges" value={`$${fmt(q.dest)}`} />
        <Row label="Transit" value={`${q.transit} days`} strong />
        <Row label="Free time" value={`${q.free} days`} />
      </div>
      <div className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${q.late ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
        {q.late ? <AlertTriangle size={13} /> : <CalendarCheck size={13} />}ETA {q.eta} {q.late ? "· misses arrive-by" : "· on time"}
      </div>
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs"><span className="text-slate-500">Planner score</span><span className="font-mono font-semibold">{q.score}</span></div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"><motion.div className="h-full rounded-full bg-slate-900" initial={{ width: 0 }} animate={{ width: `${q.score}%` }} transition={{ duration: 0.9, ease, delay: 0.2 + i * 0.06 }} /></div>
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400"><Clock size={12} />Valid until {q.valid}</div>
      <button data-testid={`award-${q.id}`} disabled={locked && !isWin} onClick={() => onAward(q)} className={`mt-5 ${isWin ? "ip-btn-emerald" : "ip-btn-ink"} justify-center disabled:cursor-not-allowed`}>
        {isWin ? <><Trophy size={15} />Awarded</> : <><Award size={15} />Award</>}
      </button>
    </motion.div>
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
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <div>
        <Eyebrow className="mb-3">Open requests for quote</Eyebrow>
        <RfqList active={active} onPick={setActive} awarded={awarded} />
      </div>
      <div className="min-w-0 space-y-5">
        <Panel className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6" data-testid="rfq-summary">
          <div>
            <div className="flex items-center gap-2"><span className="font-mono text-xs font-semibold text-slate-500">{rfq.id}</span><Pill tone="muted">{rfq.box}</Pill></div>
            <h2 className="mt-1 font-display text-[28px] font-semibold leading-tight tracking-tight">{rfq.supplier}</h2>
            <p className="text-sm text-slate-500">{rfq.lane} · arrive by <span className="font-mono text-slate-700">{rfq.arrive}</span></p>
          </div>
          <button data-testid="request-more-quotes-btn" onClick={() => toast("RFQ re-sent to forwarder panel")} className="ip-btn-ghost self-start sm:self-auto"><Send size={15} />Request more quotes</button>
        </Panel>
        <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4" key={active}>
          {quotes.map((q, i) => <QuoteCard key={q.id} q={q} i={i} min={min} winner={awarded[active]} locked={!!awarded[active]} onAward={award} />)}
        </div>
        <p className="text-xs text-slate-500">Score weighs price 50%, arrive-by fit 30%, free time 10%, forwarder on-time history 10%.</p>
      </div>
    </div>
  );
}
