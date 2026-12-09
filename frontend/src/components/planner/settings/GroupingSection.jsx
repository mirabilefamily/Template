import { useState } from "react";
import { EQUIPMENT } from "../../../data/mock";
import { Panel } from "../ui";
import { Switch } from "../../ui/switch";
import { Slider } from "../../ui/slider";

const Setting = ({ label, hint, value, children }) => (
  <div className="grid gap-3 border-t border-slate-100 px-5 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:items-center sm:gap-8 sm:px-6">
    <div><div className="font-medium text-slate-950">{label}</div><div className="mt-0.5 text-[13px] font-light text-slate-500">{hint}</div></div>
    <div className="flex items-center gap-4">{children}<span className="w-24 shrink-0 text-right font-medium text-slate-950">{value}</span></div>
  </div>
);

export const GroupingSection = () => {
  const [win, setWin] = useState([7]);
  const [fill, setFill] = useState([75]);
  const [equip, setEquip] = useState(Object.fromEntries(EQUIPMENT.map((e) => [e.box, e.on])));
  return (
    <div className="space-y-6">
      <Panel className="overflow-hidden" data-testid="grouping-rules">
        <div className="px-5 py-5 sm:px-6">
          <h2 className="font-display text-lg font-semibold">Grouping rules</h2>
          <p className="text-sm font-light text-slate-500">How open POs are combined into recommendations.</p>
        </div>
        <Setting label="Cargo-ready window" hint="POs ready within this many days of each other can ship together." value={`± ${win[0]} days`}>
          <Slider data-testid="window-slider" value={win} onValueChange={setWin} min={1} max={21} step={1} />
        </Setting>
        <Setting label="Minimum container fill" hint="Below this, a full container is not recommended." value={`${fill[0]}%`}>
          <Slider data-testid="fill-slider" value={fill} onValueChange={setFill} min={30} max={100} step={5} />
        </Setting>
        <Setting label="Default CBM per unit" hint="Used for SKUs with no carton data in Fulfil." value="CBM">
          <input data-testid="default-cbm-field" defaultValue="0.001435" className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-right font-mono text-sm text-slate-950 outline-none transition-shadow focus:border-slate-400 focus:ring-4 focus:ring-slate-100" />
        </Setting>
      </Panel>
      <Panel className="overflow-hidden" data-testid="equipment-table">
        <div className="px-5 py-5 sm:px-6">
          <h2 className="font-display text-lg font-semibold">Equipment and targets</h2>
          <p className="text-sm font-light text-slate-500">Container types the planner may recommend, and the volume it aims to fill.</p>
        </div>
        <table className="w-full text-sm">
          <thead><tr className="border-y border-slate-100 bg-slate-50 text-[11px] uppercase tracking-[0.1em] text-slate-500">
            <th className="px-5 py-3 text-left font-semibold sm:px-6">Equipment</th><th className="px-4 py-3 text-right font-semibold">Target CBM</th><th className="px-5 py-3 text-right font-semibold sm:px-6">Allowed</th>
          </tr></thead>
          <tbody>
            {EQUIPMENT.map((e) => (
              <tr key={e.box} className={`border-t border-slate-100 transition-opacity ${equip[e.box] ? "" : "opacity-50"}`}>
                <td className="px-5 py-3.5 sm:px-6"><span className="rounded-md bg-slate-900 px-2 py-1 font-mono text-[11px] font-semibold text-white">{e.box}</span></td>
                <td className="px-4 py-3.5 text-right font-medium text-slate-950">{e.target}</td>
                <td className="px-5 py-3.5 text-right sm:px-6"><Switch data-testid={`equip-${e.box.replace(/[' ]/g, "")}`} checked={equip[e.box]} onCheckedChange={(v) => setEquip((p) => ({ ...p, [e.box]: v }))} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
};
