import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Plus, LayoutGrid, List } from "lucide-react";
import { toast } from "sonner";
import { GROUPS, GROUP_STAGES } from "../data/mock";
import { Panel, Pill, ease } from "../components/planner/ui";

const GroupCard = ({ g, onAdvance, last }) => (
  <motion.div layout layoutId={g.id} transition={{ duration: 0.5, ease }} whileHover={{ y: -2 }} data-testid={`group-card-${g.id}`} className="group rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(26,46,38,0.04)] transition-shadow hover:shadow-[0_12px_28px_-14px_rgba(26,46,38,0.22)]">
    <div className="flex items-center justify-between">
      <span className="font-mono text-xs font-semibold text-slate-900">{g.id}</span>
      <span className="rounded-md bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-white">{g.box}</span>
    </div>
    <div className="mt-2 text-sm font-medium leading-snug text-slate-900">{g.supplier}</div>
    <div className="mt-0.5 text-xs text-slate-500">{g.lane}</div>
    <div className="mt-3 flex items-center gap-3 font-mono text-[11px] text-slate-500"><span>{g.pos} POs</span><span>{g.cbm} CBM</span></div>
    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
      <span className="flex items-center gap-2 text-xs text-slate-600">{g.flag && <Pill tone="risk" className="!px-1.5 !text-[10px]">{g.flag}</Pill>}{g.date}</span>
      {!last && (
        <button data-testid={`group-advance-${g.id}`} onClick={() => onAdvance(g.id)} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-900 hover:text-white" aria-label="Move to next stage"><ChevronRight size={15} /></button>
      )}
    </div>
  </motion.div>
);

const Board = ({ groups, onAdvance }) => (
  <div className="ip-noscroll -mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
    <div className="grid min-w-[1180px] grid-cols-6 gap-4">
      {GROUP_STAGES.map((s, si) => {
        const items = groups.filter((g) => g.stage === s.key);
        return (
          <div key={s.key} className="rounded-2xl bg-slate-100/60 p-2.5" data-testid={`group-column-${s.key}`}>
            <div className="flex items-center gap-2 px-1.5 pb-3 pt-1">
              <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
              <span className="text-sm font-semibold text-slate-800">{s.label}</span>
              <span className="ml-auto font-mono text-xs text-slate-400">{items.length}</span>
            </div>
            <div className="space-y-2.5">
              {items.map((g) => <GroupCard key={g.id} g={g} onAdvance={onAdvance} last={si === GROUP_STAGES.length - 1} />)}
              {items.length === 0 && <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-400">Nothing here</div>}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

const Table = ({ groups }) => (
  <Panel className="overflow-x-auto" data-testid="groups-table">
    <table className="w-full min-w-[720px] text-sm">
      <thead><tr className="text-left text-[11px] uppercase tracking-[0.12em] text-slate-500">{["Group", "Supplier", "Lane", "Stage", "POs", "CBM", "Next"].map((h) => <th key={h} className="px-5 py-3 font-semibold">{h}</th>)}</tr></thead>
      <tbody>
        {groups.map((g) => {
          const st = GROUP_STAGES.find((s) => s.key === g.stage);
          return (
            <tr key={g.id} className="border-t border-slate-100 hover:bg-slate-50/70">
              <td className="px-5 py-3.5 font-mono text-xs font-semibold">{g.id}</td>
              <td className="px-5 py-3.5 text-slate-900">{g.supplier}</td>
              <td className="px-5 py-3.5 text-slate-500">{g.lane}</td>
              <td className="px-5 py-3.5"><span className="inline-flex items-center gap-2 text-slate-700"><span className="h-2 w-2 rounded-full" style={{ background: st.color }} />{st.label}</span></td>
              <td className="px-5 py-3.5 font-mono">{g.pos}</td>
              <td className="px-5 py-3.5 font-mono">{g.cbm}</td>
              <td className="px-5 py-3.5 text-slate-500">{g.date}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </Panel>
);

export default function Groups() {
  const [groups, setGroups] = useState(GROUPS);
  const [view, setView] = useState("board");
  const advance = (id) => {
    setGroups((p) => p.map((g) => {
      if (g.id !== id) return g;
      const next = GROUP_STAGES[GROUP_STAGES.findIndex((s) => s.key === g.stage) + 1];
      toast.success(`${id} moved to ${next.label}`);
      return { ...g, stage: next.key, flag: undefined };
    }));
  };
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600"><span className="font-semibold text-slate-900">9 groups</span> moving from draft to delivered. Use the arrow on a card to move it forward.</p>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl bg-slate-100 p-1">
            {[["board", LayoutGrid], ["table", List]].map(([k, I]) => (
              <button key={k} data-testid={`groups-view-${k}`} onClick={() => setView(k)} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition-colors ${view === k ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}><I size={14} />{k}</button>
            ))}
          </div>
          <button data-testid="new-group-btn" onClick={() => toast("New draft group started")} className="ip-btn-ink"><Plus size={15} />New group</button>
        </div>
      </div>
      {view === "board" ? <Board groups={groups} onAdvance={advance} /> : <Table groups={groups} />}
    </div>
  );
}
