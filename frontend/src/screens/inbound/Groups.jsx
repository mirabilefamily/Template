import { useState } from "react";
import { ChevronRight, FileUp, Mail, RefreshCw } from "lucide-react";
import { FORWARDERS, STAGE_OF, STAGES_IB, ibDate, load, nextOf } from "../../data/inbound";
import { Panel, META } from "../../components/dev/ui";
import { StatusTag, Seg, Empty } from "../../components/inbound/bits";

const REQ = { quoted: ["Quote in", "bg-emerald-50 text-emerald-700"], waiting: ["Waiting for reply", "bg-slate-100 text-slate-700"], failed: ["Not sent", "bg-rose-50 text-rose-700"] };
export const fwdName = (id) => FORWARDERS.find((f) => f.id === id).name;
export const ReqTag = ({ state }) => <span className={`whitespace-nowrap rounded-md px-2 py-0.5 text-[13px] font-medium ${REQ[state][1]}`}>{REQ[state][0]}</span>;

export default function Groups({ groups, stage, setStage, lclLimit, checked, onPacking, api }) {
  const [busy, setBusy] = useState(false);
  const rows = groups.filter((g) => stage === "all" || STAGE_OF[g.status] === stage);
  const check = () => { setBusy(true); setTimeout(() => { setBusy(false); api.checkInbox(); }, 700); };
  return (
    <div className="space-y-4" data-testid="ib-groups">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-light text-slate-600">Open a group to take its next step. Draft groups stay internal until the factory is asked.</p>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`flex items-center gap-1.5 ${META}`}><Mail size={14} />Replies to quotes@goorin.io · <span data-testid="groups-checked">checked {checked}</span></span>
          <button data-testid="groups-check-inbox" onClick={check} disabled={busy} className="ip-btn-ghost disabled:opacity-60"><RefreshCw size={15} className={busy ? "animate-spin" : ""} />Check inbox</button>
          <button data-testid="groups-packing-btn" onClick={onPacking} className="ip-btn-ghost"><FileUp size={15} />Start from packing list</button>
        </div>
      </div>
      <Panel className="overflow-hidden">
        <div className="px-4 py-3"><Seg testPrefix="groups-stage" value={stage} onChange={setStage} items={[["all", "All", groups.length], ...STAGES_IB.map((s) => [s.id, s.label, groups.filter((g) => STAGE_OF[g.status] === s.id).length])]} /></div>
        {rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead><tr className="border-y border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">{["Group", "Stage", "Next step", "Supplier and lane", "Cargo-ready", "Load", "Updated"].map((h) => <th key={h} className="px-4 py-2.5 font-semibold first:pl-5">{h}</th>)}<th /></tr></thead>
              <tbody>
                {rows.map((g) => { const next = nextOf(g); const l = load(g.cbm, lclLimit, g.mode); return (
                  <tr key={g.id} data-testid={`group-row-${g.id}`} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && api.openGroup(g.id)} onClick={() => api.openGroup(g.id)} className="group cursor-pointer border-b border-slate-100 align-top transition-colors duration-200 last:border-b-0 hover:bg-slate-50/70">
                    <td className="py-3.5 pl-5 pr-4"><div className="font-medium text-slate-950">{g.id}</div><div className={META}>{g.pos} POs · {g.units.toLocaleString("en-US")} units</div></td>
                    <td className="px-4 py-3.5"><StatusTag status={g.status} /></td>
                    <td className="px-4 py-3.5"><div className="font-medium text-slate-950">{next.label}</div><div className={next.warn ? "text-[13px] text-[#C2412D]" : META}>{next.sub}</div></td>
                    <td className="max-w-[260px] px-4 py-3.5"><div className="truncate font-medium text-slate-950">{g.supplier}</div><div className={`truncate ${META}`}>{g.origin} → {g.dest}</div></td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-950">{ibDate(g.ready)}</td>
                    <td className="whitespace-nowrap px-4 py-3.5"><div className="tabular-nums text-slate-950">{g.cbm} CBM</div><div className={META}>{l.type} · {l.pct}%</div></td>
                    <td className={`whitespace-nowrap px-4 py-3.5 ${META}`}>{g.updated}</td>
                    <td className="py-3.5 pr-4"><ChevronRight size={15} className="text-slate-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-slate-900" /></td>
                  </tr>
                ); })}
              </tbody>
            </table>
          </div>
        )}
        {!rows.length && <div className="border-t border-slate-100"><Empty testId="groups-empty" title={stage === "all" ? "No groups yet" : "No groups at this stage"} sub="Accept a recommendation to start a draft group."><button data-testid="groups-empty-recs" onClick={() => api.go("recs")} className="ip-btn-ghost">See recommendations</button></Empty></div>}
      </Panel>
    </div>
  );
}
