import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Pencil, Trash2, Check, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { SETTINGS, STAGES, CHECKS } from "../../data/dev";
import { Panel, TITLE, META, FIELD, ease } from "../../components/dev/ui";
import { Switch } from "../../components/ui/switch";

const CORAL = "data-[state=checked]:bg-[#EC6B5A]";
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const ListSection = ({ sec }) => {
  const [rows, setRows] = useState(sec.rows.map(([name, sub, on = true]) => ({ name, sub, on })));
  const [name, setName] = useState("");
  const add = () => {
    if (!name.trim()) return;
    setRows((r) => [...r, { name: name.trim(), sub: "Not used yet", on: true }]);
    setName("");
  };
  return (
    <div className="space-y-4">
      <p className="max-w-4xl text-sm font-light text-slate-600">{sec.note}</p>
      <Panel className="overflow-hidden" data-testid={`settings-list-${sec.id}`}>
        <div className="flex flex-wrap items-center gap-3 px-5 py-3">
          <div className="mr-auto"><h2 className={TITLE}>{sec.label}</h2><p className={META} data-testid="settings-count">{rows.length} {sec.unit} · {rows.filter((r) => r.on).length} on</p></div>
          <input data-testid="settings-add-input" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder={sec.add} className={`${FIELD} w-full sm:w-64`} />
          <button data-testid="settings-add-btn" disabled={!name.trim()} onClick={add} className="ip-btn-ink disabled:opacity-40"><Plus size={15} />Add</button>
        </div>
        {rows.map((r) => (
          <div key={r.name} data-testid={`settings-row-${slug(r.name)}`} className="flex items-center gap-3 border-t border-slate-100 px-5 py-3">
            <div className={`min-w-0 flex-1 transition-opacity ${r.on ? "" : "opacity-50"}`}><div className="truncate text-sm font-medium text-slate-950">{r.name}</div><div className={`truncate ${META}`}>{r.on ? r.sub : "Switched off · hidden from pickers"}</div></div>
            <button data-testid={`settings-rename-${slug(r.name)}`} onClick={() => toast(`Rename ${r.name} opened`)} className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950" aria-label="Rename"><Pencil size={15} /></button>
            <button data-testid={`settings-delete-${slug(r.name)}`} onClick={() => { setRows((p) => p.filter((x) => x.name !== r.name)); toast(`${r.name} deleted`); }} className="rounded-md p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 size={15} /></button>
            <span className="h-5 w-px bg-slate-200" />
            <Switch data-testid={`settings-toggle-${slug(r.name)}`} className={CORAL} checked={r.on} onCheckedChange={(v) => setRows((p) => p.map((x) => (x.name === r.name ? { ...x, on: v } : x)))} />
          </div>
        ))}
      </Panel>
    </div>
  );
};

const GatesSection = () => {
  const [off, setOff] = useState({});
  return (
    <div className="space-y-4">
      <p className="max-w-4xl text-sm font-light text-slate-600">The checks a colorway must pass before it can move to the next stage. Switching a check off stops it blocking the Move button.</p>
      <Panel className="overflow-hidden" data-testid="settings-gates">
        {STAGES.slice(0, -1).map((s, i) => (
          <div key={s.key} className={`px-5 py-4 ${i ? "border-t border-slate-100" : ""}`}>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-950"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}<ChevronRight size={14} className="text-slate-300" /><span className="font-light text-slate-500">{STAGES[i + 1].label}</span></div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {CHECKS[s.key].map(([label]) => {
                const on = !off[label];
                return (
                  <div key={label} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2">
                    <span className={`flex items-center gap-2 text-sm ${on ? "text-slate-800" : "text-slate-400"}`}><Check size={14} className={on ? "text-emerald-600" : "text-slate-300"} />{label}</span>
                    <Switch data-testid={`gate-toggle-${slug(label)}`} className={CORAL} checked={on} onCheckedChange={(v) => setOff((p) => ({ ...p, [label]: !v }))} />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </Panel>
    </div>
  );
};

export default function Settings() {
  const [active, setActive] = useState("seasons");
  const sec = SETTINGS.find((s) => s.id === active);
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[240px_minmax(0,1fr)]" data-testid="settings-page">
      <nav data-testid="settings-nav" className="ip-noscroll -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
        {SETTINGS.map((s) => s.group ? (
          <div key={s.group} className="hidden px-3 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 first:pt-0 lg:block">{s.group}</div>
        ) : (
          <button key={s.id} data-testid={`settings-nav-${s.id}`} onClick={() => setActive(s.id)} className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2.5 text-left text-sm transition-colors duration-200 ${active === s.id ? "border border-slate-200 bg-white font-medium text-slate-950 shadow-[0_1px_2px_rgba(0,0,0,0.05)]" : "border border-transparent text-slate-600 hover:text-slate-950"}`}>{s.label}</button>
        ))}
      </nav>
      <motion.div key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease }} className="min-w-0" data-testid={`settings-section-${active}`}>
        {active === "gates" ? <GatesSection /> : <ListSection sec={sec} />}
      </motion.div>
    </div>
  );
}
