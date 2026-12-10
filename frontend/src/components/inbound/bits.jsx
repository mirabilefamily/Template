import { AlertTriangle, Package, Ship, Truck } from "lucide-react";
import { ibMonth, ibDay, load, STATUS_LABEL } from "../../data/inbound";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

export const RiskTag = () => <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-rose-50 px-2 py-0.5 text-[13px] font-medium text-rose-700"><AlertTriangle size={12} />At risk</span>;

const MODES = { ocean: ["Ocean", Ship], truck: ["Truck", Truck], parcel: ["Parcel", Package] };
export const ModeTag = ({ mode, testId }) => { const [label, Icon] = MODES[mode]; return <span className="inline-flex items-center gap-1" data-testid={testId}><Icon size={13} />{label} (assumed)</span>; };

export const StatusTag = ({ status, ...rest }) => { const [label, cls] = STATUS_LABEL[status]; return <span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-[13px] font-medium ${cls}`} {...rest}>{label}</span>; };

export const DateTile = ({ iso, risk }) => (
  <span className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg ${risk ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-900"}`}>
    <span className="text-[9px] font-medium uppercase leading-none tracking-[0.1em] opacity-70">{ibMonth(iso)}</span>
    <span className="mt-0.5 text-sm font-semibold leading-none">{ibDay(iso)}</span>
  </span>
);

/* Container load: type chip, a bar, and the percentage with what it is measured against */
export const FillBar = ({ cbm, lclLimit, mode, compact, testId }) => {
  const l = load(cbm, lclLimit, mode);
  const tone = l.pct >= 75 ? "bg-emerald-500" : l.pct >= 40 ? "bg-slate-500" : "bg-[#EC6B5A]";
  return (
    <div className="flex items-center gap-3" data-testid={testId}>
      <span className="w-16 shrink-0 rounded-md bg-slate-100 py-1 text-center font-mono text-[11px] font-medium text-slate-700">{l.type}</span>
      <span className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-100"><span className={`block h-full rounded-full transition-[width] duration-500 ${tone}`} style={{ width: `${l.pct}%` }} /></span>
      <span className="shrink-0 text-right leading-tight"><span className="block text-sm font-semibold tabular-nums text-slate-950">{l.pct}%</span>{!compact && <span className="block text-[12px] font-light text-slate-500">of {l.unit}</span>}</span>
    </div>
  );
};

export const Seg = ({ items, value, onChange, testPrefix }) => (
  <div className="ip-noscroll max-w-full overflow-x-auto"><div className="inline-flex min-w-max rounded-lg bg-[#EFEFEF] p-0.5">
    {items.map(([id, label, n]) => (
      <button key={id} data-testid={`${testPrefix}-${id}`} aria-pressed={value === id} onClick={() => onChange(id)} className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] transition-colors ${value === id ? "bg-white font-semibold text-slate-950 shadow-[0_1px_2px_rgba(0,0,0,0.12)]" : "text-slate-600 hover:text-slate-950"}`}>{label}{n != null && <span className="font-normal text-slate-400">{n}</span>}</button>
    ))}
  </div></div>
);

export const Pick = ({ value, onChange, options, testId, prefix }) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger data-testid={testId} className="h-10 w-auto gap-2 rounded-lg border-slate-200 bg-white text-sm">{prefix && <span className="text-slate-500">{prefix}</span>}<SelectValue /></SelectTrigger>
    <SelectContent>{options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
  </Select>
);

export const Empty = ({ title, sub, children, testId }) => (
  <div data-testid={testId} className="flex flex-col items-center gap-1 px-5 py-12 text-center">
    <div className="text-sm font-medium text-slate-950">{title}</div>
    <div className="max-w-sm text-[13px] font-light text-slate-500">{sub}</div>
    {children && <div className="mt-3">{children}</div>}
  </div>
);
