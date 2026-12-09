import { useState } from "react";
import { Plus, Mail, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { FORWARDER_PANEL, SUPPLIER_CONTACTS } from "../../../data/mock";
import { Panel } from "../ui";
import { Switch } from "../../ui/switch";

const Th = ({ children, right, edge }) => <th className={`whitespace-nowrap px-4 py-3 font-semibold ${right ? "text-right" : "text-left"} ${edge ? "sm:px-6" : ""}`}>{children}</th>;
const HeadRow = ({ children }) => <thead><tr className="border-y border-slate-100 bg-slate-50 text-[11px] uppercase tracking-[0.1em] text-slate-500">{children}</tr></thead>;

const SectionHead = ({ title, sub, action }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
    <div><h2 className="font-display text-lg font-semibold">{title}</h2><p className="text-sm font-light text-slate-500">{sub}</p></div>
    {action}
  </div>
);

export const ForwardersSection = () => {
  const [on, setOn] = useState(Object.fromEntries(FORWARDER_PANEL.map((f) => [f.name, f.on])));
  return (
    <Panel className="overflow-hidden" data-testid="forwarders-table">
      <SectionHead title="Forwarder panel" sub="Who receives quote requests. Replies are asked for within 3 days."
        action={<button data-testid="add-forwarder-btn" onClick={() => toast("Add forwarder opened")} className="ip-btn-ghost"><Plus size={15} />Add forwarder</button>} />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <HeadRow><Th edge>Forwarder</Th><Th>Lanes</Th><Th>Modes</Th><Th right>On time</Th><Th right edge>Gets requests</Th></HeadRow>
          <tbody>
            {FORWARDER_PANEL.map((f) => (
              <tr key={f.name} className={`border-t border-slate-100 transition-opacity ${on[f.name] ? "" : "opacity-50"}`}>
                <td className="px-4 py-3.5 sm:px-6"><div className="font-medium text-slate-950">{f.name}</div><div className="text-[13px] font-light text-slate-500">{f.email}</div></td>
                <td className="px-4 py-3.5 font-light text-slate-700">{f.lanes}</td>
                <td className="px-4 py-3.5 font-light text-slate-700">{f.modes}</td>
                <td className={`px-4 py-3.5 text-right font-medium ${f.ontime < 85 ? "text-amber-600" : "text-slate-950"}`}>{f.ontime}%</td>
                <td className="px-4 py-3.5 text-right sm:px-6"><Switch data-testid={`forwarder-toggle-${f.name.toLowerCase().replace(/\s/g, "-")}`} checked={on[f.name]} onCheckedChange={(v) => setOn((p) => ({ ...p, [f.name]: v }))} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
};

export const SuppliersSection = () => (
  <Panel className="overflow-hidden" data-testid="suppliers-table">
    <SectionHead title="Supplier contacts" sub="Where packing list requests are sent, and the transit time used for dates." />
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-sm">
        <HeadRow><Th edge>Supplier</Th><Th>Packing list contact</Th><Th>Origin port</Th><Th right edge>Ocean transit</Th></HeadRow>
        <tbody>
          {SUPPLIER_CONTACTS.map((s) => (
            <tr key={s.name} className="border-t border-slate-100">
              <td className="px-4 py-3.5 font-medium text-slate-950 sm:px-6">{s.name}</td>
              <td className="px-4 py-3.5">
                {s.email ? <span className="font-light text-slate-700">{s.email}</span> : (
                  <button data-testid="add-supplier-email-btn" onClick={() => toast("Add contact email opened")} className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2 py-1 text-[13px] font-medium text-amber-800 transition-colors hover:bg-amber-100"><Plus size={13} />Add email · none saved</button>
                )}
              </td>
              <td className="px-4 py-3.5 font-light text-slate-700">{s.port}</td>
              <td className="px-4 py-3.5 text-right text-slate-950 sm:px-6">{s.lead} days</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Panel>
);

const Toggle = ({ label, hint, id, def }) => {
  const [v, setV] = useState(def);
  return (
    <div className="flex items-center justify-between gap-6 border-t border-slate-100 px-5 py-4 sm:px-6">
      <div><div className="font-medium text-slate-950">{label}</div><div className="text-[13px] font-light text-slate-500">{hint}</div></div>
      <Switch data-testid={id} checked={v} onCheckedChange={setV} />
    </div>
  );
};

export const InboxSection = () => (
  <Panel className="overflow-hidden" data-testid="inbox-settings">
    <SectionHead title="Inbox and Fulfil" sub="Where replies arrive and what is written back to Fulfil."
      action={<button data-testid="settings-check-inbox-btn" onClick={() => toast("Inbox checked · no new replies")} className="ip-btn-ghost"><RefreshCw size={15} />Check inbox</button>} />
    <div className="flex items-center gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-6">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-600 ring-1 ring-slate-200"><Mail size={16} /></span>
      <div><div className="font-medium text-slate-950">quotes-dev@goorin.io</div><div className="text-[13px] font-light text-slate-500">Reply address · checked 3m ago · every 5 minutes</div></div>
    </div>
    <Toggle id="toggle-email-confirm" label="Hold emailed packing lists for confirmation" hint="Lists that arrive by email wait for you before the group moves on." def />
    <Toggle id="toggle-auto-rfq" label="Send quote requests automatically" hint="Goes to the forwarder panel once the packing list is confirmed." def />
    <Toggle id="toggle-dry-run" label="Fulfil dry run" hint="Nothing is written to Fulfil while this is on." def />
  </Panel>
);
