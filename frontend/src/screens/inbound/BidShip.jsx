import { Award, RefreshCw } from "lucide-react";
import { addDays, ibDate, ibDays, money } from "../../data/inbound";
import { Panel, META, LABEL } from "../../components/dev/ui";
import { StatusTag, Empty } from "../../components/inbound/bits";
import { fwdName, ReqTag } from "./Groups";

const TH = "px-4 py-2.5 font-semibold first:pl-5";
const HEADROW = "border-y border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500";

/* Score out of 100: how close a quote is to the lowest price and the shortest transit, weighted by Settings > Quote scoring */
const scoreOf = (r, quoted, w) => Math.round((w * Math.min(...quoted.map((q) => q.price))) / r.price + ((100 - w) * Math.min(...quoted.map((q) => q.days))) / r.days);

const Good = ({ children, tone = "bg-emerald-50 text-emerald-700" }) => <span className={`rounded-md px-1.5 py-0.5 text-[12px] font-medium ${tone}`}>{children}</span>;
const Bar = ({ pct, tone }) => <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200/70"><div className={`h-full rounded-full transition-[width] duration-500 ${tone}`} style={{ width: `${pct}%` }} /></div>;

/* One row of the comparison per attribute; each returns what to show for a quote */
const ROWS = [
  ["Price", (r, c) => <><div className="flex flex-wrap items-baseline gap-x-2"><span className="text-2xl font-semibold tabular-nums text-slate-950" data-testid={`bid-price-${c.id}-${r.fwd}`}>{money(r.price)}</span>{c.many && (r.price === c.minP ? <Good>Lowest</Good> : <span className={META}>+{money(r.price - c.minP)}</span>)}</div><Bar pct={(r.price / c.maxP) * 100} tone={r.price === c.minP ? "bg-emerald-500" : "bg-slate-400"} /><div className={`mt-1 ${META}`}>{money(Math.round(r.price / c.cbm))} per CBM</div></>],
  ["Transit", (r, c) => <><div className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium text-slate-950">{r.days} days{c.many && (r.days === c.minD ? <Good tone="bg-indigo-50 text-indigo-700">Fastest</Good> : <span className={META}>+{r.days - c.minD} days</span>)}</div><Bar pct={(r.days / c.maxD) * 100} tone={r.days === c.minD ? "bg-indigo-500" : "bg-slate-400"} /></>],
  ["Arrives", (r, c) => { const eta = addDays(c.ready, r.days + 3); const buf = c.arriveBy ? ibDays(c.arriveBy) - ibDays(eta) : null; return <div className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium text-slate-950">{ibDate(eta)}{buf != null && <Good tone={buf < 0 ? "bg-rose-50 text-rose-700" : buf < 5 ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-700"}>{buf < 0 ? `${-buf} days late` : `${buf} days to spare`}</Good>}</div>; }],
  ["Free days at port", (r, c) => <div className="flex items-baseline gap-x-2 text-sm font-medium text-slate-950">{r.free} days{c.many && r.free === c.maxF && <Good>Most</Good>}</div>],
  ["Quote valid until", (r) => <div className="flex items-baseline gap-x-2 text-sm font-medium text-slate-950">{ibDate(r.valid)}<span className={META}>{ibDays(r.valid)} days left</span></div>],
  ["Score", (r, c) => <><div className="flex items-baseline gap-x-2 text-sm font-medium text-slate-950"><span data-testid={`bid-score-${c.id}-${r.fwd}`}>{c.score(r)}</span><span className={META}>of 100</span></div><Bar pct={c.score(r)} tone={c.best === r.fwd ? "bg-slate-900" : "bg-slate-400"} /></>],
];

const Compare = ({ group, priceWeight, api }) => {
  const quoted = group.requests.filter((r) => r.state === "quoted");
  const pending = group.requests.length - quoted.length;
  const score = (r) => scoreOf(r, quoted, priceWeight);
  const best = quoted.length > 1 ? quoted.reduce((a, b) => (score(b) > score(a) ? b : a)) : null;
  const order = [...group.requests].sort((a, b) => (a.state === "quoted" ? (b.state === "quoted" ? score(b) - score(a) : -1) : b.state === "quoted" ? 1 : 0));
  const pick = (k, fn) => (quoted.length ? fn(...quoted.map((q) => q[k])) : 0);
  const c = { id: group.id, cbm: group.cbm, ready: group.ready, arriveBy: group.arriveBy, many: quoted.length > 1, best: best?.fwd, score, minP: pick("price", Math.min), maxP: pick("price", Math.max), minD: pick("days", Math.min), maxD: pick("days", Math.max), maxF: pick("free", Math.max) };
  const by = (k, v) => fwdName(quoted.find((q) => q[k] === v).fwd);
  const verdict = best && [best.price === c.minP ? "the lowest price" : `${money(best.price - c.minP)} more than ${by("price", c.minP)}`, best.days === c.minD ? "the fastest transit" : `${best.days - c.minD} days slower than ${by("days", c.minD)}`].join(" and ");
  const last = ROWS.length + 2;
  const edge = (on) => (on ? "border-x-2 border-x-slate-900 bg-slate-50/80" : "border-x-2 border-x-transparent");
  return (
    <Panel className="overflow-hidden" data-testid={`bid-group-${group.id}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div><button data-testid={`bid-open-${group.id}`} onClick={() => api.openGroup(group.id)} className="text-base font-semibold text-slate-950 hover:underline">{group.id}</button><div className={META}>{group.supplier} · {group.cbm} CBM · cargo-ready {ibDate(group.ready)}{group.arriveBy && ` · must arrive by ${ibDate(group.arriveBy)}`}</div></div>
        <span className={META} data-testid={`bid-summary-${group.id}`}>{quoted.length} of {group.requests.length} quotes in</span>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5" data-testid={`bid-verdict-${group.id}`}>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white"><Award size={16} /></span>
        <p className="min-w-[220px] flex-1 text-sm text-slate-700">{best ? <><span className="font-semibold text-slate-950">{fwdName(best.fwd)} is the best overall.</span> It is {verdict}.{pending > 0 && ` ${pending} forwarder${pending > 1 ? "s have" : " has"} not replied yet.`}</> : quoted.length ? <><span className="font-semibold text-slate-950">Only one quote so far.</span> Award it now, or wait for the others to compare.</> : <><span className="font-semibold text-slate-950">No quotes yet.</span> Resend or check the inbox below.</>}</p>
        {best && <button data-testid={`bid-award-best-${group.id}`} onClick={() => api.award(group.id, best.fwd)} className="ip-btn-ink"><Award size={15} />Award {fwdName(best.fwd)}</button>}
      </div>
      <div className="ip-noscroll overflow-x-auto border-t border-slate-100 px-5 py-5">
        <div className="grid min-w-[760px]" style={{ gridTemplateColumns: `150px repeat(${group.requests.length}, minmax(0, 1fr))`, columnGap: 12 }}>
          {ROWS.map(([label], i) => <div key={label} style={{ gridColumn: 1, gridRow: i + 2 }} className={`sticky left-0 z-10 flex items-center border-t border-slate-100 bg-white pr-2 ${LABEL}`}>{label}</div>)}
          {order.map((r, ci) => {
            const on = best?.fwd === r.fwd;
            const col = ci + 2;
            const head = <div key={`h-${r.fwd}`} style={{ gridColumn: col, gridRow: 1 }} className={`flex items-center justify-between gap-2 rounded-t-xl border-t-2 px-4 py-3 ${edge(on)} ${on ? "border-t-slate-900" : "border-t-transparent"}`}><span className="text-base font-semibold text-slate-950">{fwdName(r.fwd)}</span>{on ? <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[12px] font-medium text-white" data-testid={`bid-best-${group.id}`}>Best overall</span> : <ReqTag state={r.state} />}</div>;
            if (r.state !== "quoted") return [head,
              <div key={`w-${r.fwd}`} data-testid={`bid-row-${group.id}-${r.fwd}`} style={{ gridColumn: col, gridRow: `2 / ${last + 1}` }} className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-8 text-center">
                <p className={META}>{r.state === "failed" ? "The request did not go out, so there is nothing to compare yet." : "Request sent. No reply yet."}</p>
                {r.state === "failed" ? <button data-testid={`bid-resend-${group.id}-${r.fwd}`} onClick={() => api.act(group.id, "resend")} className="ip-btn-ghost !h-9"><RefreshCw size={14} />Resend</button> : <button data-testid={`bid-check-${group.id}-${r.fwd}`} onClick={api.checkInbox} className="ip-btn-ghost !h-9">Check inbox</button>}
              </div>];
            return [head,
              ...ROWS.map(([label, render], i) => <div key={`${r.fwd}-${label}`} data-testid={i === 0 ? `bid-row-${group.id}-${r.fwd}` : undefined} style={{ gridColumn: col, gridRow: i + 2 }} className={`border-t border-slate-100 px-4 py-3 ${edge(on)}`}>{render(r, c)}</div>),
              <div key={`f-${r.fwd}`} style={{ gridColumn: col, gridRow: last }} className={`rounded-b-xl border-b-2 border-t border-t-slate-100 px-4 py-3.5 ${edge(on)} ${on ? "border-b-slate-900" : "border-b-transparent"}`}><button data-testid={`bid-award-${group.id}-${r.fwd}`} onClick={() => api.award(group.id, r.fwd)} className={`${on ? "ip-btn-ink" : "ip-btn-ghost"} w-full justify-center`}><Award size={15} />Award</button></div>];
          })}
        </div>
      </div>
      <div className={`border-t border-slate-100 bg-slate-50/70 px-5 py-2.5 ${META}`}>Score weighs price at {priceWeight}% and transit time at {100 - priceWeight}%. <button data-testid={`bid-scoring-${group.id}`} onClick={() => api.go("settings", "scoring")} className="font-medium text-slate-700 underline-offset-2 hover:underline">Change scoring</button></div>
    </Panel>
  );
};

const Awarded = ({ groups, api }) => (
  <Panel className="overflow-hidden" data-testid="bid-awarded">
    <div className="flex items-center justify-between px-5 py-3.5"><h2 className="text-base font-semibold text-slate-950">Recently awarded <span className="ml-1 font-normal text-slate-400">{groups.length}</span></h2><button data-testid="bid-awarded-ships" onClick={() => api.go("ships")} className="text-[13px] font-medium text-slate-600 hover:text-slate-950">Shipments</button></div>
    {groups.map((g) => {
      const others = g.requests.filter((r) => r.state === "quoted" && r.fwd !== g.awarded);
      const low = others.length ? Math.min(...others.map((r) => r.price)) : null;
      return (
        <button key={g.id} data-testid={`bid-awarded-${g.id}`} onClick={() => api.openGroup(g.id)} className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 px-5 py-3 text-left transition-colors duration-200 hover:bg-slate-50/70">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700"><Award size={15} /></span>
          <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-950">{g.id} <span className="font-light text-slate-500">· {g.supplier}</span></span><span className={`block ${META}`}>Awarded to {g.forwarder} · arrives {ibDate(g.eta)}</span></span>
          <span className="text-right"><span className="block text-sm font-semibold tabular-nums text-slate-950">{money(g.cost)}</span>{low != null && <span className={`block ${META}`}>{g.cost <= low ? `${money(low - g.cost)} under the next quote` : `${money(g.cost - low)} over the lowest`}</span>}</span>
        </button>
      );
    })}
  </Panel>
);

export function BidAward({ groups, priceWeight, api }) {
  const rows = groups.filter((g) => g.status === "quoting");
  const done = groups.filter((g) => g.awarded);
  return (
    <div className="space-y-4" data-testid="ib-bid">
      <p className="text-sm font-light text-slate-600">Compare the freight quotes for each group side by side and award one. Awarding books the shipment.</p>
      {rows.map((g) => <Compare key={g.id} group={g} priceWeight={priceWeight} api={api} />)}
      {!rows.length && <Panel><Empty testId="bid-empty" title="No groups are out for quotes" sub="A group comes here once its packing list is confirmed."><button data-testid="bid-empty-groups" onClick={() => api.go("groups")} className="ip-btn-ghost">See groups</button></Empty></Panel>}
      {done.length > 0 && <Awarded groups={done} api={api} />}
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
