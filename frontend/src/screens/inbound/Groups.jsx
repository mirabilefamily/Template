import { useState } from "react";
import { Check, ChevronRight, FileUp, Mail, RefreshCw } from "lucide-react";
import { FORWARDERS, STAGE_OF, STAGES_IB, ibDate, load, money, nextOf } from "../../data/inbound";
import { Panel, LABEL, META } from "../../components/dev/ui";
import { StatusTag, FillBar, Seg, Empty } from "../../components/inbound/bits";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "../../components/ui/sheet";

const REQ = { quoted: ["Quote in", "bg-emerald-50 text-emerald-700"], waiting: ["Waiting for reply", "bg-slate-100 text-slate-700"], failed: ["Not sent", "bg-rose-50 text-rose-700"] };
export const fwdName = (id) => FORWARDERS.find((f) => f.id === id).name;
export const ReqTag = ({ state }) => <span className={`whitespace-nowrap rounded-md px-2 py-0.5 text-[13px] font-medium ${REQ[state][1]}`}>{REQ[state][0]}</span>;

const Track = ({ status }) => {
  const idx = STAGES_IB.findIndex((s) => s.id === STAGE_OF[status]);
  return (
    <ol className="grid grid-cols-4 gap-1.5" data-testid="group-track">
      {STAGES_IB.map((s, i) => {
        const done = i < idx || status === "delivered";
        return (
          <li key={s.id} aria-current={i === idx ? "step" : undefined}>
            <span className={`block h-1.5 rounded-full ${done ? "bg-emerald-500" : i === idx ? "bg-[#EC6B5A]" : "bg-slate-200"}`} />
            <span className={`mt-1.5 flex items-center gap-1 text-[12px] ${i === idx ? "font-medium text-slate-950" : "font-light text-slate-500"}`}>{done && <Check size={12} className="text-emerald-600" />}{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
};

export function GroupDrawer({ group, lclLimit, onClose, api }) {
  if (!group) return <Sheet open={false} />;
  const next = nextOf(group);
  return (
    <Sheet open onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" data-testid="group-drawer" data-lenis-prevent className="ip-root flex w-full flex-col gap-0 overflow-hidden border-slate-200 bg-[#FAFAFA] p-0 sm:max-w-[560px]">
        <div className="border-b border-slate-200 bg-white px-6 py-5">
          <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">Consolidation group</div>
          <SheetTitle className="mt-1 flex flex-wrap items-center gap-2.5 text-2xl font-semibold tracking-tight text-slate-950" data-testid="group-drawer-title">{group.id}<StatusTag status={group.status} data-testid="group-drawer-status" /></SheetTitle>
          <SheetDescription className={`mt-1 ${META}`}>{group.supplier} · {group.origin} → {group.dest}</SheetDescription>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4"><Track status={group.status} /></div>
          <div className={`rounded-xl border p-4 ${next.warn ? "border-[#FBD5CD] bg-[#FFF1EE]" : "border-slate-200 bg-white"}`} data-testid="group-next">
            <div className={LABEL}>Next step</div>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
              <div><div className="text-base font-semibold text-slate-950" data-testid="group-next-label">{next.label}</div><div className={next.warn ? "text-[13px] text-[#C2412D]" : META}>{next.sub}</div></div>
              {next.act && <button data-testid="group-next-btn" onClick={() => { if (next.act === "bid") onClose(); api.act(group.id, next.act); }} className="ip-btn-ink">{{ ask: "Ask factory", confirm: "Confirm list", resend: "Resend", bid: "Compare quotes", inbox: "Check inbox", ship: "Mark shipped", deliver: "Mark delivered" }[next.act]}</button>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[["POs", group.pos], ["Units", group.units.toLocaleString("en-US")], ["CBM", group.cbm], ["Cargo-ready", ibDate(group.ready)]].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-slate-200 bg-white px-4 py-3"><div className={LABEL}>{k}</div><div className="mt-1 text-base font-semibold tabular-nums text-slate-950">{v}</div></div>
            ))}
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4"><div className={`mb-2.5 ${LABEL}`}>Load</div><FillBar cbm={group.cbm} lclLimit={lclLimit} mode={group.mode} /></div>
          {group.requests && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white" data-testid="group-requests">
              <div className="px-4 py-3 text-base font-semibold text-slate-950">Quote requests</div>
              {group.requests.map((r) => (
                <div key={r.fwd} data-testid={`group-req-${r.fwd}`} className="flex items-center gap-3 border-t border-slate-100 px-4 py-3 text-sm">
                  <span className="min-w-0 flex-1 font-medium text-slate-950">{fwdName(r.fwd)}{group.awarded === r.fwd && <span className="ml-2 rounded-md bg-emerald-50 px-2 py-0.5 text-[13px] text-emerald-700">Awarded</span>}</span>
                  {r.state === "quoted" && <span className={META}>{money(r.price)} · {r.days} days</span>}
                  <ReqTag state={r.state} />
                </div>
              ))}
            </div>
          )}
          {group.forwarder && <p className={META} data-testid="group-booking">Booked with {group.forwarder} for {money(group.cost)}. Sailing {ibDate(group.etd)}, arriving {ibDate(group.eta)}.</p>}
        </div>
      </SheetContent>
    </Sheet>
  );
}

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
