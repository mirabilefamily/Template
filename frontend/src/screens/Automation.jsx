import { useState } from "react";
import { motion } from "framer-motion";
import { Zap, Filter, Play, Plus, Bot } from "lucide-react";
import { toast } from "sonner";
import { RULES, ACTIVITY, FORWARDERS } from "../data/mock";
import { Panel, Eyebrow, Pill, Reveal, ease } from "../components/planner/ui";
import { Switch } from "../components/ui/switch";
import { Slider } from "../components/ui/slider";

const Step = ({ icon: Icon, label, text }) => (
  <div className="flex min-w-0 items-start gap-2.5">
    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600"><Icon size={13} /></span>
    <div className="min-w-0"><div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</div><div className="text-sm text-slate-700">{text}</div></div>
  </div>
);

const RuleRow = ({ r, on, onToggle, i }) => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease, delay: i * 0.05 }} data-testid={`rule-${r.id}`} className={`border-t border-slate-100 px-5 py-5 transition-opacity sm:px-6 ${on ? "" : "opacity-60"}`}>
    <div className="flex items-center gap-3">
      <span className="font-medium text-slate-900">{r.name}</span>
      {on ? <Pill tone="ok">Active</Pill> : <Pill tone="muted">Paused</Pill>}
      <span className="ml-auto hidden font-mono text-xs text-slate-400 sm:inline">{r.runs} runs / 30d</span>
      <Switch data-testid={`rule-toggle-${r.id}`} checked={on} onCheckedChange={onToggle} />
    </div>
    <div className="mt-4 grid gap-3 sm:grid-cols-3">
      <Step icon={Play} label="When" text={r.when} />
      <Step icon={Filter} label="If" text={r.cond} />
      <Step icon={Zap} label="Then" text={r.then} />
    </div>
  </motion.div>
);

const Setting = ({ label, value, children }) => (
  <div className="py-4">
    <div className="mb-3 flex items-center justify-between text-sm"><span className="text-slate-700">{label}</span><span className="font-mono font-semibold text-slate-900">{value}</span></div>
    {children}
  </div>
);

const GroupingRules = () => {
  const [win, setWin] = useState([7]);
  const [fill, setFill] = useState([75]);
  const [boxes, setBoxes] = useState({ "20'": true, "40'": true, "40' HC": true, LCL: true, Air: false });
  return (
    <Panel className="p-5 sm:p-6" data-testid="grouping-rules">
      <h2 className="font-display text-base font-semibold tracking-tight">Grouping rules</h2>
      <p className="text-sm text-slate-500">How POs are combined into recommendations.</p>
      <div className="mt-2 divide-y divide-slate-100">
        <Setting label="Cargo-ready window" value={`± ${win[0]} days`}><Slider data-testid="window-slider" value={win} onValueChange={setWin} min={1} max={21} step={1} /></Setting>
        <Setting label="Minimum container fill" value={`${fill[0]}%`}><Slider data-testid="fill-slider" value={fill} onValueChange={setFill} min={30} max={100} step={5} /></Setting>
        <div className="py-4">
          <div className="mb-3 text-sm text-slate-700">Allowed equipment</div>
          <div className="flex flex-wrap gap-2">
            {Object.keys(boxes).map((b) => (
              <button key={b} data-testid={`equip-${b.replace(/[' ]/g, "")}`} onClick={() => setBoxes((p) => ({ ...p, [b]: !p[b] }))} className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${boxes[b] ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 text-slate-500 hover:border-slate-400"}`}>{b}</button>
            ))}
          </div>
        </div>
        <div className="pt-4">
          <div className="mb-3 text-sm text-slate-700">Forwarder panel</div>
          <div className="flex flex-wrap gap-2">{FORWARDERS.map((f) => <Pill key={f}>{f}</Pill>)}</div>
        </div>
      </div>
    </Panel>
  );
};

const Activity = () => (
  <Panel className="p-5 sm:p-6" data-testid="automation-activity">
    <div className="flex items-center gap-2"><Bot size={16} className="text-slate-500" /><h2 className="font-display text-base font-semibold tracking-tight">Recent automation</h2></div>
    <ol className="relative mt-5 space-y-5 border-l border-slate-200 pl-5">
      {ACTIVITY.map((a, i) => (
        <li key={i} className="relative">
          <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 ring-1 ring-emerald-200" />
          <div className="text-sm text-slate-800">{a.text}</div>
          <div className="mt-0.5 text-xs text-slate-500"><span className="font-mono">{a.t}</span> · {a.rule}</div>
        </li>
      ))}
    </ol>
  </Panel>
);

export default function Automation() {
  const [state, setState] = useState(Object.fromEntries(RULES.map((r) => [r.id, r.on])));
  const activeCount = Object.values(state).filter(Boolean).length;
  const toggle = (id, v) => { setState((p) => ({ ...p, [id]: v })); toast(v ? "Rule activated" : "Rule paused"); };
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <Reveal>
        <Panel className="overflow-hidden" data-testid="automation-rules">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
            <div>
              <Eyebrow>Automation</Eyebrow>
              <h2 className="mt-1 font-display text-lg font-semibold tracking-tight">{activeCount} of {RULES.length} rules running</h2>
            </div>
            <button data-testid="new-rule-btn" onClick={() => toast("Rule builder opened")} className="ip-btn-ink"><Plus size={15} />New rule</button>
          </div>
          {RULES.map((r, i) => <RuleRow key={r.id} r={r} i={i} on={state[r.id]} onToggle={(v) => toggle(r.id, v)} />)}
        </Panel>
      </Reveal>
      <div className="grid content-start gap-6 md:grid-cols-2 xl:grid-cols-1">
        <Reveal delay={0.06}><GroupingRules /></Reveal>
        <Reveal delay={0.12}><Activity /></Reveal>
      </div>
    </div>
  );
}
