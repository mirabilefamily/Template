import { FORWARDERS } from "../../data/inbound";
import { Panel, TITLE, META, HEAD, FIELD } from "../../components/dev/ui";
import { Switch } from "../../components/ui/switch";

const Row = ({ title, sub, children }) => (
  <div className="flex items-center justify-between gap-4 border-t border-slate-100 px-5 py-3.5">
    <div className="min-w-0"><div className="text-sm font-medium text-slate-950">{title}</div><div className={META}>{sub}</div></div>
    <div className="shrink-0">{children}</div>
  </div>
);

const Num = ({ value, onChange, unit, testId, label }) => (
  <label className="flex items-center gap-2"><input data-testid={testId} aria-label={label} type="number" min={1} value={value} onChange={(e) => onChange(Math.max(1, Number(e.target.value) || 1))} className={`${FIELD} !w-20 text-right tabular-nums`} /><span className={`w-10 ${META}`}>{unit}</span></label>
);

export default function InboundSettings({ settings, set }) {
  const toggle = (k, label, sub) => <Row key={k} title={label} sub={sub}><Switch data-testid={`ib-set-${k}`} aria-label={label} checked={settings[k]} onCheckedChange={(v) => set(k, v)} /></Row>;
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2" data-testid="ib-settings">
      <div className="space-y-4">
        <Panel className="overflow-hidden" data-testid="ib-set-rules">
          <div className={HEAD}><h2 className={TITLE}>Grouping rules</h2><span className={META}>Used to build recommendations</span></div>
          <Row title="LCL limit" sub="Ocean loads at or under this ship as LCL. Larger loads get their own container (FCL)."><Num testId="ib-set-lclLimit" label="LCL limit" value={settings.lclLimit} onChange={(v) => set("lclLimit", v)} unit="CBM" /></Row>
          <Row title="Target fill" sub="Recommendations aim to fill a container to at least this much."><Num testId="ib-set-targetFill" label="Target fill" value={settings.targetFill} onChange={(v) => set("targetFill", v)} unit="%" /></Row>
          <Row title="Wait window" sub="How long a ready PO may wait for others before it ships alone."><Num testId="ib-set-wait" label="Wait window" value={settings.wait} onChange={(v) => set("wait", v)} unit="days" /></Row>
        </Panel>
        <Panel className="overflow-hidden" data-testid="ib-set-fulfil">
          <div className={HEAD}><h2 className={TITLE}>Fulfil connection</h2></div>
          {toggle("dryRun", "Dry run", "Read from Fulfil but send nothing back to it.")}
        </Panel>
      </div>
      <div className="space-y-4">
        <Panel className="overflow-hidden" data-testid="ib-set-automation">
          <div className={HEAD}><h2 className={TITLE}>Automation</h2><span className={META}>Shown under "Done for you"</span></div>
          {toggle("autoConfirm", "Confirm matching packing lists", "When every line matches the purchase orders.")}
          {toggle("autoQuote", "Send quote requests", "As soon as a packing list is confirmed.")}
          {toggle("autoAward", "Award the lowest quote", "Only when all forwarders have replied.")}
        </Panel>
        <Panel className="overflow-hidden" data-testid="ib-set-forwarders">
          <div className={HEAD}><h2 className={TITLE}>Forwarders <span className="ml-1 font-normal text-slate-400">{FORWARDERS.length}</span></h2><span className={META}>Asked for every quote</span></div>
          {FORWARDERS.map((f) => <Row key={f.id} title={f.name} sub={f.email}><span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[13px] font-medium text-emerald-700">Active</span></Row>)}
        </Panel>
      </div>
    </div>
  );
}
