import { useState } from "react";
import { Factory, Inbox, MapPin, Scale, Search, Ship, SlidersHorizontal, Truck, Workflow } from "lucide-react";
import { FORWARDERS, LOCATIONS, SUPPLIERS } from "../../data/inbound";
import { Panel, TITLE, META, HEAD, FIELD } from "../../components/dev/ui";
import { Switch } from "../../components/ui/switch";
import { Checkbox } from "../../components/ui/checkbox";

const Row = ({ title, sub, children }) => (
  <div className="flex items-center justify-between gap-4 border-t border-slate-100 px-5 py-3.5">
    <div className="min-w-0"><div className="text-sm font-medium text-slate-950">{title}</div><div className={META}>{sub}</div></div>
    <div className="shrink-0">{children}</div>
  </div>
);
const Num = ({ value, onChange, unit, testId, label, max }) => (
  <label className="flex items-center gap-2"><input data-testid={testId} aria-label={label} type="number" min={1} max={max} value={value} onChange={(e) => onChange(Math.min(max || 9999, Math.max(1, Number(e.target.value) || 1)))} className={`${FIELD} !w-20 text-right tabular-nums`} /><span className={`w-10 ${META}`}>{unit}</span></label>
);
const Tag = ({ ok, children }) => <span className={`rounded-md px-2 py-0.5 text-[13px] font-medium ${ok ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>{children}</span>;

const Locations = ({ settings, set }) => {
  const [q, setQ] = useState("");
  const on = settings.locations;
  const rows = LOCATIONS.filter((l) => `${l.name} ${l.id} ${l.city}`.toLowerCase().includes(q.toLowerCase()));
  const dests = new Set(LOCATIONS.filter((l) => on.includes(l.id)).map((l) => l.shipTo)).size;
  const tick = (id) => set("locations", on.includes(id) ? on.filter((x) => x !== id) : [...on, id]);
  return (
    <Panel className="overflow-hidden" data-testid="ib-set-locations">
      <div className={`${HEAD} flex-wrap py-3`}><h2 className={TITLE}>Locations</h2><span className={META} data-testid="ib-set-loc-count">{on.length} selected · {dests} destination{dests === 1 ? "" : "s"}</span></div>
      <p className={`px-5 pb-3 ${META}`}>Only POs shipping to ticked warehouses are grouped. Warehouses with the same ship-to count as one destination, so their POs can share a load.</p>
      <div className="px-5 pb-3"><div className="relative max-w-xs"><Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input data-testid="ib-set-loc-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search warehouses" className={`${FIELD} pl-10`} /></div></div>
      {rows.map((l) => {
        const sel = on.includes(l.id);
        return (
          <label key={l.id} data-testid={`ib-set-loc-${l.id}`} className={`flex cursor-pointer items-center gap-3.5 border-t border-slate-100 py-3 pl-4 pr-5 transition-colors duration-200 hover:bg-slate-50/70 ${sel ? "border-l-[3px] border-l-[#EC6B5A]" : "border-l-[3px] border-l-transparent"}`}>
            <Checkbox data-testid={`ib-set-loc-check-${l.id}`} checked={sel} onCheckedChange={() => tick(l.id)} aria-label={l.name} />
            <span className="min-w-0 flex-1"><span className={`block text-sm font-medium ${sel ? "text-slate-950" : "text-slate-600"}`}>{l.name} <span className="font-light text-slate-500">· {l.city}</span></span><span className={`block truncate ${META}`}>Ships to {l.shipTo}</span></span>
            <span className="shrink-0 text-right"><span className="block text-sm font-medium tabular-nums text-slate-950">{l.pos} POs</span><span className={`block ${META}`}>{l.units.toLocaleString("en-US")} units</span></span>
          </label>
        );
      })}
      {!rows.length && <div className={`border-t border-slate-100 px-5 py-6 ${META}`}>No warehouses match “{q}”.</div>}
    </Panel>
  );
};

export default function InboundSettings({ settings, set, sec, setSec }) {
  const toggle = (k, label, sub) => <Row key={k} title={label} sub={sub}><Switch data-testid={`ib-set-${k}`} aria-label={label} checked={settings[k]} onCheckedChange={(v) => set(k, v)} /></Row>;
  const missing = SUPPLIERS.filter((s) => !s.email).length;
  const autoOn = ["autoConfirm", "autoQuote", "autoAward"].filter((k) => settings[k]).length;
  const nav = [
    ["Planning", [["locations", MapPin, "Locations", `${settings.locations.length} warehouses selected`], ["rules", SlidersHorizontal, "Grouping rules", `${settings.wait} day wait window`], ["suppliers", Factory, "Suppliers", missing ? `${missing} missing an email` : "All have an email", missing > 0]]],
    ["Inbound workflow", [["forwarders", Ship, "Forwarders", `${FORWARDERS.length} receiving requests`], ["inbox", Inbox, "Quote inbox", "quotes@goorin.io"], ["automation", Workflow, "Automation", `${autoOn} of 3 rules running`], ["scoring", Scale, "Quote scoring", `${settings.priceWeight}% price`], ["fulfil", Truck, "Fulfil shipment", settings.dryRun ? "Dry run is on" : "Live"]]],
  ];
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[260px_1fr]" data-testid="ib-settings">
      <nav className="ip-noscroll flex gap-1 overflow-x-auto lg:block lg:space-y-1" data-testid="ib-set-nav">
        {nav.map(([group, items]) => (
          <div key={group} className="flex gap-1 lg:mb-4 lg:block lg:space-y-1">
            <div className="hidden px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 lg:block">{group}</div>
            {items.map(([id, Icon, label, sub, warn]) => (
              <button key={id} data-testid={`ib-set-nav-${id}`} aria-current={sec === id ? "page" : undefined} onClick={() => setSec(id)} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors duration-200 lg:w-full ${sec === id ? "bg-white shadow-[0_1px_3px_rgba(0,0,0,0.1),0_0_0_1px_rgba(0,0,0,0.04)]" : "hover:bg-slate-200/50"}`}>
                <Icon size={17} className={sec === id ? "text-slate-950" : "text-slate-500"} />
                <span className="min-w-0"><span className={`block whitespace-nowrap text-sm ${sec === id ? "font-semibold text-slate-950" : "text-slate-700"}`}>{label}</span><span className={`hidden whitespace-nowrap text-[13px] font-light lg:block ${warn ? "text-[#C2412D]" : "text-slate-500"}`}>{sub}</span></span>
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="min-w-0" data-testid={`ib-set-section-${sec}`}>
        {sec === "locations" && <Locations settings={settings} set={set} />}
        {sec === "rules" && (
          <Panel className="overflow-hidden" data-testid="ib-set-rules">
            <div className={HEAD}><h2 className={TITLE}>Grouping rules</h2><span className={META}>Used to build recommendations</span></div>
            <Row title="LCL limit" sub="Ocean loads at or under this ship as LCL. Larger loads get their own container (FCL)."><Num testId="ib-set-lclLimit" label="LCL limit" value={settings.lclLimit} onChange={(v) => set("lclLimit", v)} unit="CBM" /></Row>
            <Row title="Target fill" sub="Recommendations aim to fill a container to at least this much."><Num testId="ib-set-targetFill" label="Target fill" value={settings.targetFill} onChange={(v) => set("targetFill", v)} unit="%" max={100} /></Row>
            <Row title="Wait window" sub="How long a ready PO may wait for others before it ships alone."><Num testId="ib-set-wait" label="Wait window" value={settings.wait} onChange={(v) => set("wait", v)} unit="days" /></Row>
          </Panel>
        )}
        {sec === "suppliers" && (
          <Panel className="overflow-hidden" data-testid="ib-set-suppliers">
            <div className={HEAD}><h2 className={TITLE}>Suppliers <span className="ml-1 font-normal text-slate-400">{SUPPLIERS.length}</span></h2><span className={META}>Where packing list requests are sent</span></div>
            {SUPPLIERS.map((s) => <Row key={s.name} title={s.name} sub={s.email || "No email on file. Packing list requests can't be sent."}><Tag ok={!!s.email}>{s.email ? "Ready" : "Missing email"}</Tag></Row>)}
          </Panel>
        )}
        {sec === "forwarders" && (
          <Panel className="overflow-hidden" data-testid="ib-set-forwarders">
            <div className={HEAD}><h2 className={TITLE}>Forwarders <span className="ml-1 font-normal text-slate-400">{FORWARDERS.length}</span></h2><span className={META}>Asked for every quote</span></div>
            {FORWARDERS.map((f) => <Row key={f.id} title={f.name} sub={f.email}><Tag ok>Active</Tag></Row>)}
          </Panel>
        )}
        {sec === "inbox" && (
          <Panel className="overflow-hidden" data-testid="ib-set-inbox">
            <div className={HEAD}><h2 className={TITLE}>Quote inbox</h2><Tag ok>Connected</Tag></div>
            <Row title="quotes@goorin.io" sub="Forwarder replies sent here are read and filed on the right group."><span className={META}>Checked every 15 min</span></Row>
            <Row title="Matching" sub="A reply is matched by the reference in its subject, for example CONS-2026-0007-FWD1."><Tag ok>On</Tag></Row>
          </Panel>
        )}
        {sec === "automation" && (
          <Panel className="overflow-hidden" data-testid="ib-set-automation">
            <div className={HEAD}><h2 className={TITLE}>Automation</h2><span className={META}>Latest action shows on Overview</span></div>
            {toggle("autoConfirm", "Confirm matching packing lists", "When every line matches the purchase orders.")}
            {toggle("autoQuote", "Send quote requests", "As soon as a packing list is confirmed.")}
            {toggle("autoAward", "Award the lowest quote", "Default for new groups, once every forwarder has replied. Each group can switch it.")}
          </Panel>
        )}
        {sec === "scoring" && (
          <Panel className="overflow-hidden" data-testid="ib-set-scoring">
            <div className={HEAD}><h2 className={TITLE}>Quote scoring</h2><span className={META}>How quotes are ranked</span></div>
            <Row title="Price weight" sub={`The rest (${100 - settings.priceWeight}%) goes to transit time.`}><Num testId="ib-set-priceWeight" label="Price weight" value={settings.priceWeight} onChange={(v) => set("priceWeight", v)} unit="%" max={100} /></Row>
            <div className="border-t border-slate-100 px-5 py-4"><div className="flex h-2.5 overflow-hidden rounded-full bg-indigo-200"><span className="bg-slate-900 transition-[width] duration-300" style={{ width: `${settings.priceWeight}%` }} /></div><div className={`mt-2 flex justify-between ${META}`}><span>Price {settings.priceWeight}%</span><span>Transit time {100 - settings.priceWeight}%</span></div></div>
          </Panel>
        )}
        {sec === "fulfil" && (
          <Panel className="overflow-hidden" data-testid="ib-set-fulfil">
            <div className={HEAD}><h2 className={TITLE}>Fulfil shipment</h2></div>
            {toggle("dryRun", "Dry run", "Read from Fulfil but send nothing back to it.")}
          </Panel>
        )}
      </div>
    </div>
  );
}
