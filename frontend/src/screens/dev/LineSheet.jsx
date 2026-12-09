import { useState } from "react";
import { Search, Download, Lock, Hash, Type, List } from "lucide-react";
import { toast } from "sonner";
import { STYLES, LINE, SEASON } from "../../data/dev";
import { Panel, Hat, META, FIELD } from "../../components/dev/ui";
import { StatStrip } from "../../components/dev/shared";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";

const money = (v) => (v == null ? null : `$${v.toFixed(2)}`);
const Empty = () => <span className="font-light italic text-slate-400">Add</span>;

const GROUPS = [
  { id: "dev", label: "Development details", locked: true, color: "#52525B", tint: "#F7F7F8", cols: [
    { key: "sku", label: "SKU", icon: Lock, render: (r) => <span className="font-mono text-[13px] text-slate-600">{r.cw.sku || "Not assigned"}</span> },
  ] },
  { id: "item", label: "Item", locked: true, color: "#A1A1AA", tint: "#F7F7F8", cols: [
    { key: "style", label: "Style", icon: Lock, render: (r) => r.style.name },
    { key: "colorway", label: "Colorway", icon: Lock, render: (r) => <span className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-[4px] ring-1 ring-inset ring-black/10" style={{ background: r.cw.hex }} />{r.cw.name}</span> },
  ] },
  { id: "merch", label: "Merchandising", color: "#2563EB", tint: "#EFF5FF", cols: [
    { key: "retail", label: "Retail price", icon: Hash, right: true, render: (r) => money(r.line.retail) },
    { key: "wholesale", label: "Wholesale price", icon: Hash, right: true, render: (r) => money(r.line.wholesale) },
    { key: "collection", label: "Collection", icon: Type, render: (r) => r.line.collection },
    { key: "window", label: "Delivery window", icon: Type, render: (r) => r.line.window },
  ] },
  { id: "sales", label: "Sales", color: "#7C3AED", tint: "#F5F1FE", cols: [
    { key: "channels", label: "Channel availability", icon: List, render: (r) => r.line.channels && (
      <span className="flex items-center gap-1.5">
        {r.line.channels.slice(0, 2).map((c) => <span key={c} className="rounded-md bg-slate-100 px-2 py-0.5 text-[13px] font-medium text-slate-700">{c}</span>)}
        {r.line.channels.length > 2 && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[13px] text-slate-600">+{r.line.channels.length - 2}</span>}
      </span>
    ) },
  ] },
  { id: "ops", label: "Operations", color: "#3FA878", tint: "#EEF8F2", cols: [
    { key: "hts", label: "HTS code", icon: Type, render: (r) => r.line.hts },
    { key: "origin", label: "Country of origin", icon: Type, render: (r) => r.line.origin },
    { key: "upc", label: "UPC", icon: Type, render: (r) => r.line.upc },
  ] },
];

const VIEWS = { master: ["dev", "item", "merch", "sales", "ops"], sales: ["dev", "item", "merch", "sales"], ops: ["dev", "item", "ops"] };
const VIEW_LABEL = { master: "Master Line", sales: "Sales", ops: "Operations" };

export default function LineSheet({ cws, onOpen }) {
  const [q, setQ] = useState("");
  const [view, setView] = useState("master");
  const all = cws.filter((c) => c.stage === "approved").map((cw) => ({ cw, style: STYLES.find((s) => s.id === cw.styleId), line: LINE[cw.id] || {} }));
  const rows = all.filter((r) => !q || `${r.style.name} ${r.cw.name} ${r.cw.sku}`.toLowerCase().includes(q.toLowerCase()));
  const groups = GROUPS.filter((g) => VIEWS[view].includes(g.id));
  const missing = all.filter((r) => !r.line.retail).length;
  const stats = [
    { id: "on-sheet", label: "On the sheet", value: all.length },
    { id: "shown", label: "Shown", value: rows.length },
    { id: "missing", label: "Missing details", value: missing, tone: missing ? "warn" : undefined },
    { id: "back", label: "Back in development", value: 0 },
  ];
  return (
    <div className="space-y-4" data-testid="linesheet-page">
      <StatStrip stats={stats} />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input data-testid="linesheet-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search items, SKUs, styles…" className={`${FIELD} pl-10`} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={view} onValueChange={setView}>
            <SelectTrigger data-testid="linesheet-view" className="h-10 w-auto min-w-[170px] rounded-lg border-slate-200 bg-white text-sm"><span className="mr-1.5 text-slate-500">View</span><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(VIEW_LABEL).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
          </Select>
          <button data-testid="linesheet-save-view" onClick={() => toast.success(`View "${VIEW_LABEL[view]}" saved`)} className="ip-btn-ghost !h-10">Save view</button>
          <button data-testid="linesheet-export" onClick={() => toast.success(`${rows.length} items exported to CSV`)} className="ip-btn-ink !h-10"><Download size={15} />Export CSV</button>
        </div>
      </div>
      <Panel className="overflow-hidden" data-testid="linesheet-panel">
        <div className="flex items-center justify-between px-5 py-3"><span className={META} data-testid="linesheet-count">{rows.length} items · {SEASON}</span><span className={META}>{VIEW_LABEL[view]}</span></div>
        <div className="overflow-x-auto" data-lenis-prevent>
          <table className="w-full min-w-max text-sm" data-testid="linesheet-table">
            <thead>
              <tr>
                <th className="w-[76px] border-t-[3px] border-slate-300 bg-slate-50" />
                {groups.map((g) => (
                  <th key={g.id} colSpan={g.cols.length} data-testid={`linesheet-group-${g.id}`} className="whitespace-nowrap border-t-[3px] px-4 py-2.5 text-left" style={{ borderTopColor: g.color, background: g.tint }}>
                    <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-800">
                      <span className="h-2 w-2 rounded-full" style={{ background: g.color }} />{g.label}
                      {g.locked && <span className="font-light normal-case tracking-normal text-slate-500">from Development · read-only</span>}
                    </span>
                  </th>
                ))}
              </tr>
              <tr className="border-y border-slate-100 bg-slate-50 text-[11px] uppercase tracking-[0.1em] text-slate-500">
                <th />
                {groups.flatMap((g) => g.cols.map(({ key, label, icon: Icon, right }) => (
                  <th key={key} className={`whitespace-nowrap px-4 py-3 font-semibold ${right ? "text-right" : "text-left"}`}><span className={`inline-flex items-center gap-1.5 ${right ? "flex-row-reverse" : ""}`}><Icon size={12} className="text-slate-400" />{label}</span></th>
                )))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.cw.id} data-testid={`linesheet-row-${r.cw.id}`} onClick={() => onOpen(r.cw)} className="cursor-pointer border-t border-slate-100 transition-colors hover:bg-slate-50">
                  <td className="py-2.5 pl-5 pr-3"><Hat color={r.cw.hex} shape={r.style.shape} className="h-11 w-11 rounded-lg" /></td>
                  {groups.flatMap((g) => g.cols.map((c) => (
                    <td key={c.key} className={`whitespace-nowrap px-4 py-2.5 text-slate-950 ${c.right ? "text-right" : ""}`}>{c.render(r) || <Empty />}</td>
                  )))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <div data-testid="linesheet-empty" className={`border-t border-slate-100 px-5 py-12 text-center ${META}`}>No items match this search.</div>}
      </Panel>
      <p className="text-xs font-light text-slate-500">Colorways appear here as soon as they are approved in Development. Open a row to see its style.</p>
    </div>
  );
}
