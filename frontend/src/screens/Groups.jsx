import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, FileUp, Mail, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { GROUPS, GROUP_STAGES } from "../data/mock";
import { Panel, fmt, ease } from "../components/planner/ui";

const NEXT = {
  draft: "Ask the factory for a packing list",
  packing: "Confirm the packing list",
  quoting: "Compare bids and award",
  booked: "Confirm departure with forwarder",
  transit: "Receive at warehouse",
  delivered: "Nothing left to do",
};

const STAGE_CLS = {
  draft: "bg-amber-50 text-amber-800",
  packing: "bg-indigo-50 text-indigo-700",
  quoting: "bg-orange-50 text-orange-700",
  booked: "bg-pink-50 text-pink-700",
  transit: "bg-blue-50 text-blue-700",
  delivered: "bg-emerald-50 text-emerald-700",
};

const HEAD = [["Group", ""], ["Stage", ""], ["Next step", ""], ["Supplier and lane", ""], ["Cargo-ready", "text-right"], ["CBM", "text-right"], ["Updated", "text-right"]];

const StageFilter = ({ groups, active, onChange }) => (
  <div className="ip-noscroll overflow-x-auto px-4 py-4 sm:px-6" data-testid="groups-stage-filter">
    <div className="inline-flex min-w-max gap-1 rounded-xl bg-slate-100 p-1">
      {[{ key: "all", label: "All" }, ...GROUP_STAGES].map((s) => {
        const on = active === s.key;
        const n = s.key === "all" ? groups.length : groups.filter((g) => g.stage === s.key).length;
        return (
          <button key={s.key} data-testid={`groups-filter-${s.key}`} onClick={() => onChange(s.key)} className={`relative rounded-lg px-3 py-1.5 text-sm transition-colors ${on ? "font-medium text-slate-950" : "text-slate-600 hover:text-slate-900"}`}>
            {on && <motion.span layoutId="groups-filter-pill" className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative">{s.label}<span className="ml-1.5 font-mono text-xs text-slate-400">{n}</span></span>
          </button>
        );
      })}
    </div>
  </div>
);

const GroupRow = ({ g, onAdvance }) => {
  const st = GROUP_STAGES.find((s) => s.key === g.stage);
  const done = g.stage === "delivered";
  return (
    <motion.tr layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease }} data-testid={`group-row-${g.id}`} onClick={() => !done && onAdvance(g.id)} className={`group border-t border-slate-100 align-top transition-colors hover:bg-slate-50 ${done ? "" : "cursor-pointer"}`}>
      <td className="py-4 pl-4 pr-4 sm:pl-6">
        <div className="whitespace-nowrap font-medium text-slate-950">{g.id}</div>
        <div className="mt-0.5 whitespace-nowrap text-[13px] font-light text-slate-500">{g.pos} POs · {fmt(g.units)} units</div>
      </td>
      <td className="px-4 py-4"><span data-testid={`group-stage-${g.id}`} className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-[13px] font-medium ${STAGE_CLS[g.stage]}`}>{st.label}</span></td>
      <td className="min-w-[230px] px-4 py-4">
        <div className={`font-medium ${done ? "text-slate-400" : "text-slate-950"}`}>{NEXT[g.stage]}</div>
        <div className="mt-0.5 text-[13px] font-light text-slate-500">{g.flag && <span className="mr-1.5 font-medium text-rose-600">{g.flag}</span>}{g.date}</div>
      </td>
      <td className="max-w-[280px] px-4 py-4">
        <div className="truncate text-slate-950">{g.supplier}</div>
        <div className="mt-0.5 truncate text-[13px] font-light text-slate-500">{g.lane}</div>
      </td>
      <td className="whitespace-nowrap px-4 py-4 text-right font-medium text-slate-950">{g.ready}</td>
      <td className="whitespace-nowrap px-4 py-4 text-right">
        <div className="text-slate-950">{g.cbm}</div>
        <div className="mt-0.5 text-[13px] font-light text-slate-500">{g.box} · {g.fill}%</div>
      </td>
      <td className="whitespace-nowrap py-4 pl-4 pr-4 text-right sm:pr-6">
        <span className="inline-flex items-center gap-2 text-slate-700">{g.updated}
          <ChevronRight size={15} className={`text-slate-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-slate-900 ${done ? "invisible" : ""}`} />
        </span>
      </td>
    </motion.tr>
  );
};

export default function Groups() {
  const [groups, setGroups] = useState(GROUPS);
  const [filter, setFilter] = useState("all");
  const advance = (id) => {
    const g = groups.find((x) => x.id === id);
    const next = GROUP_STAGES[GROUP_STAGES.findIndex((s) => s.key === g.stage) + 1];
    setGroups((p) => p.map((x) => (x.id === id ? { ...x, stage: next.key, flag: undefined, updated: "just now" } : x)));
    toast.success(`${id} moved to ${next.label}`);
  };
  const list = groups.filter((g) => filter === "all" || g.stage === filter);
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <p className="max-w-xl text-sm font-light text-slate-600">Consolidation groups. Open a group to take its next step; draft groups stay internal until the factory is asked.</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span data-testid="groups-inbox-status" className="inline-flex items-center gap-2 text-sm font-light text-slate-500"><Mail size={15} />Replies to <span className="font-medium text-slate-900">quotes-dev@goorin.io</span>· checked 3m ago</span>
          <button data-testid="check-inbox-btn" onClick={() => toast("Inbox checked · no new replies")} className="inline-flex items-center gap-2 text-sm text-slate-600 transition-colors hover:text-slate-950"><RefreshCw size={14} />Check inbox</button>
          <button data-testid="start-packing-list-btn" onClick={() => toast("Upload a packing list to start a group")} className="ip-btn-ghost"><FileUp size={15} />Start from packing list</button>
        </div>
      </div>
      <Panel className="overflow-hidden" data-testid="groups-table">
        <StageFilter groups={groups} active={filter} onChange={setFilter} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] text-sm">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50 text-[11px] uppercase tracking-[0.1em] text-slate-500">
                {HEAD.map(([h, cls], i) => <th key={h} className={`whitespace-nowrap px-4 py-3 font-semibold ${cls || "text-left"} ${i === 0 ? "sm:pl-6" : ""} ${i === HEAD.length - 1 ? "sm:pr-6" : ""}`}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {list.map((g) => <GroupRow key={g.id} g={g} onAdvance={advance} />)}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        {list.length === 0 && <div data-testid="groups-empty" className="border-t border-slate-100 px-6 py-12 text-center text-sm font-light text-slate-500">No groups at this stage.</div>}
      </Panel>
    </div>
  );
}
