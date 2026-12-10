import { useState } from "react";
import { ArrowLeft, ArrowLeftRight, ArrowRight, Award, RefreshCw } from "lucide-react";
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

/* Difference between the two compared quotes: the size of the gap and who it favours */
const Gap = ({ diff, text, a, win, phrase }) => (diff === 0
  ? <div className="text-sm font-light text-slate-500">Same</div>
  : <div className="flex items-center gap-2.5"><span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${win === a ? "bg-slate-900 text-white" : "bg-white text-slate-700 ring-1 ring-inset ring-slate-300"}`}>{win === a ? <ArrowLeft size={13} /> : <ArrowRight size={13} />}</span><span className="min-w-0"><span className="block text-sm font-semibold tabular-nums text-slate-950">{text}</span><span className={`block truncate ${META}`}>{fwdName(win.fwd)} {phrase}</span></span></div>);
/* Which of the two quotes wins each row (null when level) */
const winners = (x, y, c) => [x.price - y.price, x.days - y.days, x.days - y.days, y.free - x.free, ibDays(y.valid) - ibDays(x.valid), c.score(y) - c.score(x)].map((d) => (d === 0 ? null : d < 0 ? x : y));
const eta = (r, c) => addDays(c.ready, r.days + 3);
const name = (r) => fwdName(r.fwd);

/* One row per attribute: [label, what to show for a quote, the variance between quote a and quote b] */
const ROWS = [
  ["Price", (r, c) => <><div className="flex flex-wrap items-baseline gap-x-2"><span className="text-2xl font-semibold tabular-nums text-slate-950" data-testid={`bid-price-${c.id}-${r.fwd}`}>{money(r.price)}</span>{c.many && r.price === c.minP && <Good>Lower</Good>}</div><Bar pct={(r.price / c.maxP) * 100} tone={r.price === c.minP ? "bg-emerald-500" : "bg-slate-400"} /><div className={`mt-1 ${META}`}>{money(Math.round(r.price / c.cbm))} per CBM</div></>,
    (x, y) => <Gap diff={x.price - y.price} text={`${money(Math.abs(x.price - y.price))} · ${((Math.abs(x.price - y.price) / Math.min(x.price, y.price)) * 100).toFixed(1)}%`} a={x} win={(x.price < y.price ? x : y)} phrase="is lower" />],
  ["Transit", (r, c) => <><div className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium text-slate-950">{r.days} days{c.many && r.days === c.minD && <Good tone="bg-indigo-50 text-indigo-700">Faster</Good>}</div><Bar pct={(r.days / c.maxD) * 100} tone={r.days === c.minD ? "bg-indigo-500" : "bg-slate-400"} /></>,
    (x, y) => <Gap diff={x.days - y.days} text={`${Math.abs(x.days - y.days)} days`} a={x} win={(x.days < y.days ? x : y)} phrase="is faster" />],
  ["Arrives", (r, c) => { const buf = c.arriveBy ? ibDays(c.arriveBy) - ibDays(eta(r, c)) : null; return <div className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium text-slate-950">{ibDate(eta(r, c))}{buf != null && <Good tone={buf < 0 ? "bg-rose-50 text-rose-700" : buf < 5 ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-700"}>{buf < 0 ? `${-buf} days late` : `${buf} days to spare`}</Good>}</div>; },
    (x, y) => <Gap diff={x.days - y.days} text={`${Math.abs(x.days - y.days)} days`} a={x} win={(x.days < y.days ? x : y)} phrase="arrives earlier" />],
  ["Free days at port", (r, c) => <div className="flex items-baseline gap-x-2 text-sm font-medium text-slate-950">{r.free} days{c.many && r.free === c.maxF && r.free !== c.minF && <Good>More</Good>}</div>,
    (x, y) => <Gap diff={x.free - y.free} text={`${Math.abs(x.free - y.free)} days`} a={x} win={(x.free > y.free ? x : y)} phrase="gives more" />],
  ["Quote valid until", (r) => <div className="flex items-baseline gap-x-2 text-sm font-medium text-slate-950">{ibDate(r.valid)}<span className={META}>{ibDays(r.valid)} days left</span></div>,
    (x, y) => <Gap diff={ibDays(x.valid) - ibDays(y.valid)} text={`${Math.abs(ibDays(x.valid) - ibDays(y.valid))} days`} a={x} win={(ibDays(x.valid) > ibDays(y.valid) ? x : y)} phrase="holds longer" />],
  ["Score", (r, c) => <><div className="flex items-baseline gap-x-2 text-sm font-medium text-slate-950"><span data-testid={`bid-score-${c.id}-${r.fwd}`}>{c.many ? c.score(r) : "–"}</span><span className={META}>{c.many ? "of 100" : "needs two quotes"}</span></div>{c.many && <Bar pct={c.score(r)} tone={c.best === r.fwd ? "bg-slate-900" : "bg-slate-400"} />}</>,
    (x, y, c) => <Gap diff={c.score(x) - c.score(y)} text={`${Math.abs(c.score(x) - c.score(y))} point${Math.abs(c.score(x) - c.score(y)) === 1 ? "" : "s"}`} a={x} win={(c.score(x) > c.score(y) ? x : y)} phrase="scores higher" />],
];

const Compare = ({ group, priceWeight, api }) => {
  const [second, setSecond] = useState(null);
  const quoted = group.requests.filter((r) => r.state === "quoted");
  const score = (r) => scoreOf(r, quoted, priceWeight);
  const ranked = [...quoted].sort((x, y) => score(y) - score(x));
  const best = ranked.length > 1 ? ranked[0] : null;
  const qa = ranked[0];
  const qb = ranked.slice(1).find((r) => r.fwd === second) || ranked[1];
  const pair = [qa, qb].filter(Boolean);
  const rest = group.requests.filter((r) => !pair.includes(r));
  const of = (k, fn, list = pair) => (list.length ? fn(...list.map((q) => q[k])) : 0);
  const c = { id: group.id, cbm: group.cbm, ready: group.ready, arriveBy: group.arriveBy, many: pair.length > 1, best: best?.fwd, score, minP: of("price", Math.min), maxP: of("price", Math.max), minD: of("days", Math.min), maxD: of("days", Math.max), minF: of("free", Math.min), maxF: of("free", Math.max) };
  const won = qb ? winners(qa, qb, c) : [];
  const lead = (q) => won.filter((w) => w === q).length;
  const by = (k, v) => fwdName(quoted.find((q) => q[k] === v).fwd);
  const lowP = of("price", Math.min, quoted);
  const lowD = of("days", Math.min, quoted);
  const verdict = best && [best.price === lowP ? "the lowest price" : `${money(best.price - lowP)} more than ${by("price", lowP)}`, best.days === lowD ? "the fastest transit" : `${best.days - lowD} days slower than ${by("days", lowD)}`].join(" and ");
  const pending = group.requests.length - quoted.length;
  const last = ROWS.length + 2;
  const edge = (on) => (on ? "border-x-2 border-x-slate-900 bg-slate-50/80" : "border-x-2 border-x-transparent");
  const column = (r, col) => {
    const on = best?.fwd === r.fwd;
    return [
      <div key={`h-${r.fwd}`} style={{ gridColumn: col, gridRow: 1 }} className={`flex items-center justify-between gap-2 rounded-t-xl border-t-2 px-4 py-3 ${edge(on)} ${on ? "border-t-slate-900" : "border-t-transparent"}`}><span className="text-base font-semibold text-slate-950">{name(r)}</span>{on ? <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[12px] font-medium text-white" data-testid={`bid-best-${group.id}`}>Best overall</span> : <ReqTag state={r.state} />}</div>,
      ...ROWS.map(([label, render], i) => <div key={`${r.fwd}-${label}`} data-testid={i === 0 ? `bid-row-${group.id}-${r.fwd}` : undefined} style={{ gridColumn: col, gridRow: i + 2 }} className={`flex flex-col justify-center border-t border-slate-100 px-4 py-3 ${edge(on)}`}>{render(r, c)}</div>),
      <div key={`f-${r.fwd}`} style={{ gridColumn: col, gridRow: last }} className={`rounded-b-xl border-b-2 border-t border-t-slate-100 px-4 py-3.5 ${edge(on)} ${on ? "border-b-slate-900" : "border-b-transparent"}`}><button data-testid={`bid-award-${group.id}-${r.fwd}`} onClick={() => api.award(group.id, r.fwd)} className={`${on ? "ip-btn-ink" : "ip-btn-ghost"} w-full justify-center`}><Award size={15} />Award {name(r)}</button></div>,
    ];
  };
  return (
    <Panel className="overflow-hidden" data-testid={`bid-group-${group.id}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div><button data-testid={`bid-open-${group.id}`} onClick={() => api.openGroup(group.id)} className="text-base font-semibold text-slate-950 hover:underline">{group.id}</button><div className={META}>{group.supplier} · {group.cbm} CBM · cargo-ready {ibDate(group.ready)}{group.arriveBy && ` · must arrive by ${ibDate(group.arriveBy)}`}</div></div>
        <span className={META} data-testid={`bid-summary-${group.id}`}>{quoted.length} of {group.requests.length} quotes in</span>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5" data-testid={`bid-verdict-${group.id}`}>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white"><Award size={16} /></span>
        <p className="min-w-[220px] flex-1 text-sm text-slate-700">{best ? <><span className="font-semibold text-slate-950">{name(best)} is the best overall.</span> It is {verdict}.{pending > 0 && ` ${pending} forwarder${pending > 1 ? "s have" : " has"} not replied yet.`}</> : quoted.length ? <><span className="font-semibold text-slate-950">Only one quote so far.</span> Award it now, or wait for a second one to compare.</> : <><span className="font-semibold text-slate-950">No quotes yet.</span> Resend or check the inbox below.</>}</p>
        {best && <button data-testid={`bid-award-best-${group.id}`} onClick={() => api.award(group.id, best.fwd)} className="ip-btn-ink"><Award size={15} />Award {name(best)}</button>}
      </div>
      {qa && (
        <div className="ip-noscroll overflow-x-auto border-t border-slate-100 px-5 py-5">
          <div className="grid min-w-[820px]" style={{ gridTemplateColumns: "140px minmax(0,1fr) minmax(0,1fr) 250px", columnGap: 12 }} data-testid={`bid-grid-${group.id}`}>
            {ROWS.map(([label], i) => <div key={label} style={{ gridColumn: 1, gridRow: i + 2 }} className={`sticky left-0 z-10 flex items-center border-t border-slate-100 bg-white pr-2 ${LABEL}`}>{label}</div>)}
            {column(qa, 2)}
            {qb ? column(qb, 3) : <div style={{ gridColumn: 3, gridRow: `1 / ${last + 1}` }} className="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-8 text-center" data-testid={`bid-second-empty-${group.id}`}><div className="text-sm font-medium text-slate-950">Waiting for a second quote</div><p className={META}>It appears here as soon as another forwarder replies.</p></div>}
            <div style={{ gridColumn: 4, gridRow: 1 }} className="flex items-center justify-between rounded-t-xl bg-[#FFF8F6] px-4 py-3"><span className="text-base font-semibold text-slate-950">Variance</span></div>
            {ROWS.map(([label, , gap], i) => <div key={`v-${label}`} data-testid={`bid-var-${group.id}-${i}`} style={{ gridColumn: 4, gridRow: i + 2 }} className="flex flex-col justify-center border-t border-[#FBE3DD] bg-[#FFF8F6] px-4 py-3">{qb ? gap(qa, qb, c) : <span className="text-sm font-light text-slate-400">–</span>}</div>)}
            <div style={{ gridColumn: 4, gridRow: last }} className={`rounded-b-xl border-t border-[#FBE3DD] bg-[#FFF8F6] px-4 py-3.5 ${META}`}>{qb ? <span data-testid={`bid-tally-${group.id}`}><span className="font-medium text-slate-950">{name(qa)} leads on {lead(qa)}</span>, {name(qb)} on {lead(qb)}</span> : "Needs two quotes"}</div>
          </div>
        </div>
      )}
      {rest.length > 0 && (
        <div className="border-t border-slate-100" data-testid={`bid-rest-${group.id}`}>
          <div className={`px-5 pt-3 ${LABEL}`}>{qb ? "Not in this comparison" : "Other forwarders"}</div>
          {rest.map((r) => (
            <div key={r.fwd} data-testid={r.state === "quoted" ? `bid-other-${group.id}-${r.fwd}` : `bid-row-${group.id}-${r.fwd}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 text-sm">
              <span className="w-28 font-medium text-slate-950">{name(r)}</span>
              {r.state === "quoted" ? <span className="flex-1 text-slate-700">{money(r.price)} · {r.days} days · score {score(r)}</span> : <span className="flex flex-1 flex-wrap items-center gap-2"><ReqTag state={r.state} /><span className={META}>{r.state === "failed" ? "The request did not go out." : "Request sent. No reply yet."}</span></span>}
              {r.state === "quoted" && <button data-testid={`bid-swap-${group.id}-${r.fwd}`} onClick={() => setSecond(r.fwd)} className="ip-btn-ghost !h-9"><ArrowLeftRight size={14} />Compare with {name(qa)}</button>}
              {r.state === "failed" && <button data-testid={`bid-resend-${group.id}-${r.fwd}`} onClick={() => api.act(group.id, "resend")} className="ip-btn-ghost !h-9"><RefreshCw size={14} />Resend</button>}
              {r.state === "waiting" && <button data-testid={`bid-check-${group.id}-${r.fwd}`} onClick={api.checkInbox} className="ip-btn-ghost !h-9">Check inbox</button>}
            </div>
          ))}
        </div>
      )}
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
