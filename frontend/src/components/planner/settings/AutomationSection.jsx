import { useState } from "react";
import { motion } from "framer-motion";
import { Zap, Filter, Play, Plus, Bot } from "lucide-react";
import { toast } from "sonner";
import { RULES, ACTIVITY } from "../../../data/mock";
import { Panel, Pill, ease } from "../ui";
import { Switch } from "../../ui/switch";

const Step = ({ icon: Icon, label, text }) => (
  <div className="flex min-w-0 items-start gap-2.5">
    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600"><Icon size={13} /></span>
    <div className="min-w-0"><div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</div><div className="text-sm font-light text-slate-700">{text}</div></div>
  </div>
);

const RuleRow = ({ r, on, onToggle, i }) => (
  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease, delay: i * 0.04 }} data-testid={`rule-${r.id}`} className={`border-t border-slate-100 px-5 py-5 transition-opacity sm:px-6 ${on ? "" : "opacity-60"}`}>
    <div className="flex items-center gap-3">
      <span className="font-medium text-slate-950">{r.name}</span>
      {on ? <Pill tone="ok">Active</Pill> : <Pill tone="muted">Paused</Pill>}
      <span className="ml-auto hidden text-xs font-light text-slate-400 sm:inline">{r.runs} runs in 30 days</span>
      <Switch data-testid={`rule-toggle-${r.id}`} checked={on} onCheckedChange={onToggle} />
    </div>
    <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-3.5 sm:grid-cols-3">
      <Step icon={Play} label="When" text={r.when} />
      <Step icon={Filter} label="If" text={r.cond} />
      <Step icon={Zap} label="Then" text={r.then} />
    </div>
  </motion.div>
);

const Activity = () => (
  <Panel className="p-5 sm:p-6" data-testid="automation-activity">
    <div className="flex items-center gap-2"><Bot size={16} className="text-slate-500" /><h3 className="font-display text-base font-semibold">Recent automation</h3></div>
    <ol className="relative mt-5 grid gap-5 border-l border-slate-200 pl-5 sm:grid-cols-2 sm:border-l-0 sm:pl-0">
      {ACTIVITY.map((a, i) => (
        <li key={i} className="relative sm:border-l sm:border-slate-200 sm:pl-5">
          <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 ring-1 ring-emerald-200 sm:-left-[5px]" />
          <div className="text-sm text-slate-800">{a.text}</div>
          <div className="mt-0.5 text-xs font-light text-slate-500">{a.t} · {a.rule}</div>
        </li>
      ))}
    </ol>
  </Panel>
);

export const AutomationSection = () => {
  const [state, setState] = useState(Object.fromEntries(RULES.map((r) => [r.id, r.on])));
  const activeCount = Object.values(state).filter(Boolean).length;
  const toggle = (id, v) => { setState((p) => ({ ...p, [id]: v })); toast(v ? "Rule activated" : "Rule paused"); };
  return (
    <div className="space-y-6">
      <Panel className="overflow-hidden" data-testid="automation-rules">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
          <div>
            <h2 className="font-display text-lg font-semibold">Automation rules</h2>
            <p className="text-sm font-light text-slate-500" data-testid="rules-running-count">{activeCount} of {RULES.length} rules running. Each rule runs on its own; pause one without affecting the rest.</p>
          </div>
          <button data-testid="new-rule-btn" onClick={() => toast("Rule builder opened")} className="ip-btn-ink"><Plus size={15} />New rule</button>
        </div>
        {RULES.map((r, i) => <RuleRow key={r.id} r={r} i={i} on={state[r.id]} onToggle={(v) => toggle(r.id, v)} />)}
      </Panel>
      <Activity />
    </div>
  );
};
