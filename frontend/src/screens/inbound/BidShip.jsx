import { Award, RefreshCw } from "lucide-react";
import { addDays, ibDate, ibDays, money } from "../../data/inbound";
import { Panel, META, LABEL } from "../../components/dev/ui";
import { StatusTag, Empty } from "../../components/inbound/bits";
import { fwdName, ReqTag } from "./Groups";

const TH = "px-4 py-2.5 font-semibold first:pl-5";
const HEADROW = "border-y border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500";

/* Score out of 100: how close a quote is to the lowest price and the shortest transit, weighted by Settings > Quote scoring */
const scoreOf = (r, quoted, w) => Math.round((w * Math.min(...quoted.map((q) => q.price))) / r.price + ((100 - w) * Math.min(...quoted.map((q) => q.days))) / r.days);

const Line = ({ label, children, sub, bar, tone = "bg-slate-300" }) => (
  <div className="border-t border-slate-100 px-4 py-3">
    <div className={LABEL}>{label}</div>
    <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-sm font-medium text-slate-950">{children}</div>
    {bar != null && <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full transition-[width] duration-500 ${tone}`} style={{ width: `${bar}%` }} /></div>}
    {sub && <div className={`mt-0.5 ${META}`}>{sub}</div>}
  </div>
);
const Good = ({ children }) => <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[12px] font-medium text-emerald-700">{children}</span>;

const QuoteColumn = ({ group, r, quoted, best, w, api }) => {
  const head = (
    <div className="flex items-center justify-between gap-2 px-4 py-3"><span className="text-base font-semibold text-slate-950">{fwdName(r.fwd)}</span>{best ? <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[12px] font-medium text-white" data-testid={`bid-best-${group.id}`}>Best overall</span> : <ReqTag state={r.state} />}</div>
  );
  if (r.state !== "quoted") {
    return (
      <div data-testid={`bid-row-${group.id}-${r.fwd}`} className="flex flex-col rounded-xl border border-dashed border-slate-300 bg-slate-50/60">
        {head}
        <div className="flex flex-1 flex-col items-center justify-center gap-3 border-t border-slate-200 px-4 py-10 text-center">
          <p className={META}>{r.state === "failed" ? "The request did not go out, so there is nothing to compare yet." : "Request sent. No reply yet."}</p>
          {r.state === "failed" ? <button data-testid={`bid-resend-${group.id}-${r.fwd}`} onClick={() => api.act(group.id, "resend")} className="ip-btn-ghost !h-9"><RefreshCw size={14} />Resend</button> : <button data-testid={`bid-check-${group.id}-${r.fwd}`} onClick={api.checkInbox} className="ip-btn-ghost !h-9">Check inbox</button>}
        </div>
      </div>
    );
  }
  const min = Math.min(...quoted.map((q) => q.price));
  const maxP = Math.max(...quoted.map((q) => q.price));
  const maxD = Math.max(...quoted.map((q) => q.days));
  const minD = Math.min(...quoted.map((q) => q.days));
  const eta = addDays(group.ready, r.days + 3);
  const buffer = group.arriveBy ? ibDays(group.arriveBy) - ibDays(eta) : null;
  const many = quoted.length > 1;
  return (
    <div data-testid={`bid-row-${group.id}-${r.fwd}`} className={`flex flex-col overflow-hidden rounded-xl border bg-white ${best ? "border-slate-900 shadow-[0_0_0_1px_#18181B]" : "border-slate-200"}`}>
      {head}
      <Line label="Price" bar={(r.price / maxP) * 100} tone={r.price === min ? "bg-emerald-500" : "bg-slate-300"} sub={`${money(Math.round(r.price / group.cbm))} per CBM`}>
        <span className="text-2xl font-semibold tabular-nums" data-testid={`bid-price-${group.id}-${r.fwd}`}>{money(r.price)}</span>{many && (r.price === min ? <Good>Lowest</Good> : <span className={META}>+{money(r.price - min)}</span>)}
      </Line>
      <Line label="Transit" bar={(r.days / maxD) * 100} tone={r.days === minD ? "bg-indigo-500" : "bg-slate-300"}>{r.days} days{many && (r.days === minD ? <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[12px] font-medium text-indigo-700">Fastest</span> : <span className={META}>+{r.days - minD} days</span>)}</Line>
      <Line label="Arrives">{ibDate(eta)}{buffer != null && <span className={`rounded-md px-1.5 py-0.5 text-[12px] font-medium ${buffer < 0 ? "bg-rose-50 text-rose-700" : buffer < 5 ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-700"}`}>{buffer < 0 ? `${-buffer} days late` : `${buffer} days to spare`}</span>}</Line>
      <Line label="Free days at port">{r.free} days</Line>
      <Line label="Quote valid until">{ibDate(r.valid)}</Line>
      <Line label="Score" bar={scoreOf(r, quoted, w)} tone={best ? "bg-slate-900" : "bg-slate-300"}><span data-testid={`bid-score-${group.id}-${r.fwd}`}>{scoreOf(r, quoted, w)}</span><span className={META}>of 100</span></Line>
      <div className="mt-auto border-t border-slate-100 p-4"><button data-testid={`bid-award-${group.id}-${r.fwd}`} onClick={() => api.award(group.id, r.fwd)} className={`${best ? "ip-btn-ink" : "ip-btn-ghost"} w-full justify-center`}><Award size={15} />Award {fwdName(r.fwd)}</button></div>
    </div>
  );
};

const Compare = ({ group, priceWeight, api }) => {
  const quoted = group.requests.filter((r) => r.state === "quoted");
  const pending = group.requests.length - quoted.length;
  const best = quoted.length > 1 ? quoted.reduce((a, b) => (scoreOf(b, quoted, priceWeight) > scoreOf(a, quoted, priceWeight) ? b : a)) : null;
  const order = [...group.requests].sort((a, b) => (a.state === "quoted" ? (b.state === "quoted" ? scoreOf(b, quoted, priceWeight) - scoreOf(a, quoted, priceWeight) : -1) : b.state === "quoted" ? 1 : 0));
  return (
    <Panel className="overflow-hidden" data-testid={`bid-group-${group.id}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div><button data-testid={`bid-open-${group.id}`} onClick={() => api.openGroup(group.id)} className="text-base font-semibold text-slate-950 hover:underline">{group.id}</button><div className={META}>{group.supplier} · {group.cbm} CBM · cargo-ready {ibDate(group.ready)}{group.arriveBy && ` · must arrive by ${ibDate(group.arriveBy)}`}</div></div>
        <span className={META} data-testid={`bid-summary-${group.id}`}>{quoted.length} of {group.requests.length} quotes in{pending > 0 && ". You can award now or wait for the rest."}</span>
      </div>
      <div className="ip-noscroll overflow-x-auto border-t border-slate-100 p-5">
        <div className="grid min-w-[720px] gap-4" style={{ gridTemplateColumns: `repeat(${group.requests.length}, minmax(0, 1fr))` }}>
          {order.map((r) => <QuoteColumn key={r.fwd} group={group} r={r} quoted={quoted} best={best?.fwd === r.fwd} w={priceWeight} api={api} />)}
        </div>
      </div>
      <div className={`border-t border-slate-100 bg-slate-50/70 px-5 py-2.5 ${META}`}>Score weighs price at {priceWeight}% and transit time at {100 - priceWeight}%. <button data-testid={`bid-scoring-${group.id}`} onClick={() => api.go("settings", "scoring")} className="font-medium text-slate-700 underline-offset-2 hover:underline">Change scoring</button></div>
    </Panel>
  );
};

export function BidAward({ groups, priceWeight, api }) {
  const rows = groups.filter((g) => g.status === "quoting");
  return (
    <div className="space-y-4" data-testid="ib-bid">
      <p className="text-sm font-light text-slate-600">Compare the freight quotes for each group side by side and award one. Awarding books the shipment.</p>
      {rows.map((g) => <Compare key={g.id} group={g} priceWeight={priceWeight} api={api} />)}
      {!rows.length && <Panel><Empty testId="bid-empty" title="No groups are out for quotes" sub="A group comes here once its packing list is confirmed."><button data-testid="bid-empty-groups" onClick={() => api.go("groups")} className="ip-btn-ghost">See groups</button></Empty></Panel>}
    </div>
  );
}

export function Shipments({ groups, api }) {
  const rows = groups.filter((g) => ["booked", "transit", "delivered"].includes(g.status));
  return (
    <div className="space-y-4" data-testid="ib-shipments">
      <p className="text-sm font-light text-slate-600">Awarded groups, from booking to delivery at the warehouse.</p>
      <Panel className="overflow-hidden">
        {rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead><tr className={`${HEADROW} !border-t-0`}>{["Shipment", "Status", "Forwarder", "Sails", "Arrives", "Freight cost"].map((h) => <th key={h} className={TH}>{h}</th>)}<th /></tr></thead>
              <tbody>
                {rows.map((g) => (
                  <tr key={g.id} data-testid={`ship-row-${g.id}`} className="border-b border-slate-100 last:border-b-0">
                    <td className="py-3.5 pl-5 pr-4"><button data-testid={`ship-open-${g.id}`} onClick={() => api.openGroup(g.id)} className="font-medium text-slate-950 hover:underline">{g.id}</button><div className={META}>{g.supplier} · {g.origin} → {g.dest}</div></td>
                    <td className="px-4 py-3.5"><StatusTag status={g.status} data-testid={`ship-status-${g.id}`} /></td>
                    <td className="px-4 py-3.5 text-slate-700">{g.forwarder}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">{ibDate(g.etd)}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">{ibDate(g.eta)}</td>
                    <td className="px-4 py-3.5 font-medium tabular-nums text-slate-950">{money(g.cost)}</td>
                    <td className="py-3 pr-5 text-right">{g.status !== "delivered" && <button data-testid={`ship-next-${g.id}`} onClick={() => api.act(g.id, g.status === "booked" ? "ship" : "deliver")} className="ip-btn-ghost !h-9">{g.status === "booked" ? "Mark shipped" : "Mark delivered"}</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!rows.length && <Empty testId="ship-empty" title="No shipments yet" sub="A shipment is booked when you award a freight quote."><button data-testid="ship-empty-bid" onClick={() => api.go("bid")} className="ip-btn-ghost">Go to Bid &amp; award</button></Empty>}
      </Panel>
    </div>
  );
}
