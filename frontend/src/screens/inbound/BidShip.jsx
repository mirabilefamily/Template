import { Award, RefreshCw } from "lucide-react";
import { addDays, ibDate, money } from "../../data/inbound";
import { Panel, META } from "../../components/dev/ui";
import { StatusTag, Empty } from "../../components/inbound/bits";
import { fwdName, ReqTag } from "./Groups";

const TH = "px-4 py-2.5 font-semibold first:pl-5";
const HEADROW = "border-y border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500";

const QuoteTable = ({ group, api }) => {
  const quoted = group.requests.filter((r) => r.state === "quoted");
  const cheapest = quoted.length > 1 && Math.min(...quoted.map((r) => r.price));
  const fastest = quoted.length > 1 && Math.min(...quoted.map((r) => r.days));
  const pending = group.requests.length - quoted.length;
  return (
    <Panel className="overflow-hidden" data-testid={`bid-group-${group.id}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
        <div><button data-testid={`bid-open-${group.id}`} onClick={() => api.openGroup(group.id)} className="text-base font-semibold text-slate-950 hover:underline">{group.id}</button><div className={META}>{group.supplier} · {group.cbm} CBM · cargo-ready {ibDate(group.ready)}</div></div>
        <span className={META} data-testid={`bid-summary-${group.id}`}>{quoted.length} of {group.requests.length} quotes in{pending > 0 && ". You can award now or wait for the rest."}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead><tr className={HEADROW}>{["Forwarder", "Status", "Price", "Transit", "Arrives"].map((h) => <th key={h} className={TH}>{h}</th>)}<th /></tr></thead>
          <tbody>
            {group.requests.map((r) => (
              <tr key={r.fwd} data-testid={`bid-row-${group.id}-${r.fwd}`} className="border-b border-slate-100 last:border-b-0">
                <td className="py-3.5 pl-5 pr-4 font-medium text-slate-950">{fwdName(r.fwd)}</td>
                <td className="px-4 py-3.5"><ReqTag state={r.state} /></td>
                {r.state === "quoted" ? (
                  <>
                    <td className="whitespace-nowrap px-4 py-3.5 font-semibold tabular-nums text-slate-950">{money(r.price)}{r.price === cheapest && <span className="ml-2 rounded-md bg-emerald-50 px-2 py-0.5 text-[13px] font-medium text-emerald-700">Lowest</span>}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">{r.days} days{r.days === fastest && <span className="ml-2 rounded-md bg-indigo-50 px-2 py-0.5 text-[13px] font-medium text-indigo-700">Fastest</span>}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">{ibDate(addDays(group.ready, r.days + 3))}</td>
                    <td className="py-3 pr-5 text-right"><button data-testid={`bid-award-${group.id}-${r.fwd}`} onClick={() => api.award(group.id, r.fwd)} className="ip-btn-ink !h-9"><Award size={15} />Award</button></td>
                  </>
                ) : (
                  <>
                    <td colSpan={3} className={`px-4 py-3.5 ${META}`}>{r.state === "failed" ? "The request did not go out." : "Request sent. No reply yet."}</td>
                    <td className="py-3 pr-5 text-right">{r.state === "failed" ? <button data-testid={`bid-resend-${group.id}-${r.fwd}`} onClick={() => api.act(group.id, "resend")} className="ip-btn-coral !h-9 inline-flex items-center gap-2 rounded-[10px] px-3.5 text-sm font-medium"><RefreshCw size={14} />Resend</button> : <button data-testid={`bid-check-${group.id}-${r.fwd}`} onClick={api.checkInbox} className="ip-btn-ghost !h-9">Check inbox</button>}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
};

export function BidAward({ groups, api }) {
  const rows = groups.filter((g) => g.status === "quoting");
  return (
    <div className="space-y-4" data-testid="ib-bid">
      <p className="text-sm font-light text-slate-600">Compare the freight quotes for each group and award one. Awarding books the shipment.</p>
      {rows.map((g) => <QuoteTable key={g.id} group={g} api={api} />)}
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
