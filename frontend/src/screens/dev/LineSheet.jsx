import { useState } from "react";
import { Search, Download, Lock, Hash, Type, List, Filter, Columns3, X, ArrowUp, ArrowDown, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { STYLES, SEASON, lineTodo } from "../../data/dev";
import { Panel, Hat, META, FIELD } from "../../components/dev/ui";
import { StatStrip } from "../../components/dev/shared";
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/popover";
import { Checkbox } from "../../components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";

const money = (v) => (v == null ? null : `$${v.toFixed(2)}`);
const Empty = () => <span className="font-light italic text-slate-400">Add</span>;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const winKey = (w) => (w ? Number(w.slice(4)) * 12 + MONTHS.indexOf(w.slice(0, 3)) : null);

const GROUPS = [
  { id: "dev", label: "Development details", locked: true, color: "#52525B", tint: "#F7F7F8", cols: [
    { key: "sku", label: "SKU", icon: Lock, sort: (r) => r.cw.sku, render: (r) => <span className="font-mono text-[13px] text-slate-600">{r.cw.sku || "Not assigned"}</span> },
  ] },
  { id: "merch", label: "Merchandising", color: "#2563EB", tint: "#EFF5FF", cols: [
    { key: "retail", label: "Retail price", icon: Hash, right: true, sort: (r) => r.line.retail, render: (r) => money(r.line.retail) },
    { key: "wholesale", label: "Wholesale price", icon: Hash, right: true, sort: (r) => r.line.wholesale, render: (r) => money(r.line.wholesale) },
    { key: "collection", label: "Collection", icon: Type, sort: (r) => r.line.collection, render: (r) => r.line.collection },
    { key: "window", label: "Delivery window", icon: Type, sort: (r) => winKey(r.line.window), render: (r) => r.line.window },
  ] },
  { id: "sales", label: "Sales", color: "#7C3AED", tint: "#F5F1FE", cols: [
    { key: "channels", label: "Channel availability", icon: List, sort: (r) => r.line.channels?.length, render: (r) => r.line.channels?.length > 0 && (
      <span className="flex items-center gap-1.5">
        {r.line.channels.slice(0, 2).map((c) => <span key={c} className="rounded-md bg-slate-100 px-2 py-0.5 text-[13px] font-medium text-slate-700">{c}</span>)}
        {r.line.channels.length > 2 && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[13px] text-slate-600">+{r.line.channels.length - 2}</span>}
      </span>
    ) },
  ] },
  { id: "ops", label: "Operations", color: "#3FA878", tint: "#EEF8F2", cols: [
    { key: "hts", label: "HTS code", icon: Type, sort: (r) => r.line.hts, render: (r) => r.line.hts },
    { key: "origin", label: "Country of origin", icon: Type, sort: (r) => r.line.origin, render: (r) => r.line.origin },
    { key: "upc", label: "UPC", icon: Type, sort: (r) => r.line.upc, render: (r) => r.line.upc },
  ] },
];

const VIEWS = { master: ["dev", "merch", "sales", "ops"], sales: ["dev", "merch", "sales"], ops: ["dev", "ops"] };
const GROUP_BY = { none: "None", collection: "Collection", window: "Delivery window", origin: "Country of origin" };
const VIEW_LABEL = { master: "Master Line", sales: "Sales", ops: "Operations" };

const FILTERS = [
  { key: "collection", label: "Collection", get: (r) => [r.line.collection] },
  { key: "window", label: "Delivery window", get: (r) => [r.line.window] },
  { key: "channels", label: "Channel", get: (r) => r.line.channels || [] },
  { key: "origin", label: "Country of origin", get: (r) => [r.line.origin] },
  { key: "shape", label: "Shape", get: (r) => [r.style.shape] },
];
const slug = (v) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const CHIP = "rounded-lg border px-2.5 py-1 text-[13px] transition-colors duration-200";
const Count = ({ n }) => (n ? <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EC6B5A] px-1.5 text-[11px] font-medium leading-none text-white">{n}</span> : null);

const doneOf = (r) => lineTodo(r.line).filter(([, ok]) => ok).length;

export default function LineSheet({ cws, line, onOpen }) {
  const [q, setQ] = useState("");
  const [view, setView] = useState("master");
  const [picked, setPicked] = useState({});
  const [missingOnly, setMissingOnly] = useState(false);
  const [hidden, setHidden] = useState({});
  const all = cws.filter((c) => c.stage === "approved").map((cw) => ({ cw, style: STYLES.find((s) => s.id === cw.styleId), line: line[cw.id] || {} }));
  const [sort, setSort] = useState(null);
  const [groupBy, setGroupBy] = useState("none");
  const sortBy = (key) => setSort((p) => (p?.key !== key ? { key, dir: 1 } : p.dir === 1 ? { key, dir: -1 } : null));
  const active = FILTERS.flatMap((f) => (picked[f.key] || []).map((v) => ({ key: f.key, label: f.label, v })));
  const toggle = (key, v) => setPicked((p) => { const cur = p[key] || []; return { ...p, [key]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] }; });
  const clear = () => { setPicked({}); setMissingOnly(false); };
  const rows = all.filter((r) => (!q || `${r.style.name} ${r.cw.name} ${r.cw.sku}`.toLowerCase().includes(q.toLowerCase()))
    && (!missingOnly || doneOf(r) < 6)
    && FILTERS.every((f) => !(picked[f.key] || []).length || f.get(r).some((v) => picked[f.key].includes(v))));
  if (sort) {
    const get = sort.key === "ready" ? doneOf : sort.key === "item" ? (r) => r.style.name + r.cw.name : GROUPS.flatMap((g) => g.cols).find((c) => c.key === sort.key).sort;
    rows.sort((a, b) => { const [x, y] = [get(a), get(b)]; if (x == null || x === "") return 1; if (y == null || y === "") return -1; return (x > y ? 1 : x < y ? -1 : 0) * sort.dir; });
  }
  const sections = groupBy === "none" ? [{ label: null, rows }] : [...new Set(rows.map((r) => r.line[groupBy] || ""))].sort((a, b) => (a === "" ? 1 : b === "" ? -1 : groupBy === "window" ? winKey(a) - winKey(b) : a.localeCompare(b))).map((label) => ({ label: label || `No ${GROUP_BY[groupBy].toLowerCase()} yet`, rows: rows.filter((r) => (r.line[groupBy] || "") === label) }));
  const ordered = sections.flatMap((x) => x.rows);
  const groups = GROUPS.filter((g) => VIEWS[view].includes(g.id)).map((g) => ({ ...g, cols: g.cols.filter((c) => !hidden[c.key]) })).filter((g) => g.cols.length);
  const hiddenN = Object.values(hidden).filter(Boolean).length;
  const filterN = active.length + (missingOnly ? 1 : 0);
  const missing = all.filter((r) => doneOf(r) < 6).length;
  const stats = [
    { id: "on-sheet", label: "On the sheet", value: all.length },
    { id: "shown", label: "Shown", value: rows.length },
    { id: "missing", label: "Missing details", value: missing, tone: missing ? "warn" : undefined },
    { id: "back", label: "Back in development", value: 0 },
  ];
  return (
    <div className="space-y-4" data-testid="linesheet-page">
      <StatStrip stats={stats} />
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input data-testid="linesheet-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search items, SKUs, styles…" className={`${FIELD} pl-10`} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Popover>
            <PopoverTrigger asChild><button data-testid="linesheet-filters-btn" className="ip-btn-ghost !h-10"><Filter size={15} />Filters<Count n={filterN} /></button></PopoverTrigger>
            <PopoverContent align="start" data-lenis-prevent data-testid="linesheet-filters-panel" className="ip-root max-h-[70vh] w-[340px] space-y-4 overflow-y-auto rounded-xl border-slate-200 bg-white p-4">
              {FILTERS.map((f) => {
                const opts = [...new Set(all.flatMap(f.get).filter(Boolean))].sort();
                return (
                  <div key={f.key}>
                    <div className="mb-2 text-[13px] text-slate-500">{f.label}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {opts.map((v) => {
                        const on = (picked[f.key] || []).includes(v);
                        return <button key={v} data-testid={`linesheet-filter-${f.key}-${slug(v)}`} onClick={() => toggle(f.key, v)} className={`${CHIP} ${on ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"}`}>{v}</button>;
                      })}
                    </div>
                  </div>
                );
              })}
              <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-slate-100 pt-3 text-sm text-slate-800">
                Missing details only<Checkbox data-testid="linesheet-filter-missing" checked={missingOnly} onCheckedChange={(v) => setMissingOnly(!!v)} />
              </label>
              <button data-testid="linesheet-clear-filters" disabled={!filterN} onClick={clear} className="text-[13px] font-medium text-slate-600 hover:text-slate-950 disabled:text-slate-300">Clear all filters</button>
            </PopoverContent>
          </Popover>
          <Select value={groupBy} onValueChange={setGroupBy}>
            <SelectTrigger data-testid="linesheet-groupby" className="h-10 w-auto min-w-[150px] rounded-lg border-slate-200 bg-white text-sm"><span className="mr-1.5 text-slate-500">Group</span><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(GROUP_BY).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={view} onValueChange={setView}>
            <SelectTrigger data-testid="linesheet-view" className="h-10 w-auto min-w-[170px] rounded-lg border-slate-200 bg-white text-sm"><span className="mr-1.5 text-slate-500">View</span><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(VIEW_LABEL).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
          </Select>
          <Popover>
            <PopoverTrigger asChild><button data-testid="linesheet-columns-btn" className="ip-btn-ghost !h-10"><Columns3 size={15} />Columns{hiddenN > 0 && <span className="text-[13px] font-light text-slate-500">{hiddenN} hidden</span>}</button></PopoverTrigger>
            <PopoverContent align="end" data-lenis-prevent data-testid="linesheet-columns-panel" className="ip-root max-h-[70vh] w-[280px] overflow-y-auto rounded-xl border-slate-200 bg-white p-4">
              {GROUPS.map((g) => (
                <div key={g.id} className={`mb-3 ${VIEWS[view].includes(g.id) ? "" : "opacity-40"}`}>
                  <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500"><span className="h-2 w-2 rounded-full" style={{ background: g.color }} />{g.label}</div>
                  {g.cols.map((c) => (
                    <label key={c.key} className="flex cursor-pointer items-center gap-2.5 rounded-md px-1 py-1.5 text-sm text-slate-800 hover:bg-slate-50">
                      <Checkbox data-testid={`linesheet-col-${c.key}`} checked={!hidden[c.key]} onCheckedChange={(v) => setHidden((p) => ({ ...p, [c.key]: !v }))} />{c.label}
                    </label>
                  ))}
                </div>
              ))}
              <button data-testid="linesheet-columns-reset" disabled={!hiddenN} onClick={() => setHidden({})} className="border-t border-slate-100 pt-3 text-[13px] font-medium text-slate-600 hover:text-slate-950 disabled:text-slate-300">Show all columns</button>
            </PopoverContent>
          </Popover>
          <button data-testid="linesheet-save-view" onClick={() => toast.success(`View "${VIEW_LABEL[view]}" saved`)} className="ip-btn-ghost !h-10">Save view</button>
          <button data-testid="linesheet-export" onClick={() => toast.success(`${rows.length} items exported to CSV`)} className="ip-btn-ink !h-10"><Download size={15} />Export CSV</button>
        </div>
      </div>
      {filterN > 0 && (
        <div className="flex flex-wrap items-center gap-2" data-testid="linesheet-active-filters">
          {active.map((f) => <button key={f.key + f.v} data-testid={`linesheet-chip-${f.key}-${slug(f.v)}`} onClick={() => toggle(f.key, f.v)} className={`${CHIP} flex items-center gap-1.5 border-slate-200 bg-white text-slate-800 hover:border-slate-400`}><span className="font-light text-slate-500">{f.label}:</span>{f.v}<X size={13} className="text-slate-400" /></button>)}
          {missingOnly && <button data-testid="linesheet-chip-missing" onClick={() => setMissingOnly(false)} className={`${CHIP} flex items-center gap-1.5 border-slate-200 bg-white text-slate-800 hover:border-slate-400`}>Missing details only<X size={13} className="text-slate-400" /></button>}
          <button onClick={clear} className="px-1 text-[13px] font-medium text-slate-600 hover:text-slate-950">Clear all</button>
        </div>
      )}
      <Panel className="overflow-hidden" data-testid="linesheet-panel">
        <div className="flex items-center justify-between px-5 py-3"><span className={META} data-testid="linesheet-count">{rows.length} {rows.length === 1 ? "item" : "items"} · {SEASON}</span><span className={META}>{VIEW_LABEL[view]}{hiddenN > 0 && ` · ${hiddenN} columns hidden`}</span></div>
        <div className="overflow-x-auto" data-lenis-prevent>
          <table className="w-full min-w-max text-sm" data-testid="linesheet-table">
            <thead>
              <tr>
                <th className="border-t-[3px] border-slate-300 bg-slate-50 md:sticky md:left-0 md:z-10 md:shadow-[1px_0_0_#ECECEF]" />
                <th className="border-t-[3px] border-slate-300 bg-slate-50" />
                {groups.map((g) => (
                  <th key={g.id} colSpan={g.cols.length} data-testid={`linesheet-group-${g.id}`} className="whitespace-nowrap border-t-[3px] px-4 py-2.5 text-left" style={{ borderTopColor: g.color, background: g.tint }}>
                    <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-800">
                      <span className="h-2 w-2 rounded-full" style={{ background: g.color }} />{g.label}
                      {g.locked && <span className="font-light normal-case tracking-normal text-slate-500">read-only</span>}
                    </span>
                  </th>
                ))}
                <th className="border-t-[3px] border-slate-300 bg-slate-50" />
              </tr>
              <tr className="border-y border-slate-100 bg-slate-50 text-[11px] uppercase tracking-[0.1em] text-slate-500">
                <th className="bg-slate-50 py-3 pl-5 pr-4 text-left font-semibold md:sticky md:left-0 md:z-10 md:shadow-[1px_0_0_#ECECEF]"><button data-testid="linesheet-sort-item" onClick={() => sortBy("item")} className={`inline-flex items-center gap-1.5 uppercase tracking-[0.1em] hover:text-slate-950 ${sort?.key === "item" ? "text-slate-950" : ""}`}>Item{sort?.key === "item" && (sort.dir === 1 ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}</button></th>
                <th className="px-3 py-3 text-left font-semibold"><button data-testid="linesheet-sort-ready" onClick={() => sortBy("ready")} className={`inline-flex items-center gap-1 uppercase tracking-[0.1em] hover:text-slate-950 ${sort?.key === "ready" ? "text-slate-950" : ""}`}>Ready{sort?.key === "ready" && (sort.dir === 1 ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}</button></th>
                {groups.flatMap((g) => g.cols.map(({ key, label, icon: Icon, right }) => (
                  <th key={key} className={`whitespace-nowrap px-4 py-3 font-semibold ${right ? "text-right" : "text-left"}`}>
                    <button data-testid={`linesheet-sort-${key}`} onClick={() => sortBy(key)} className={`inline-flex items-center gap-1.5 uppercase tracking-[0.1em] transition-colors hover:text-slate-950 ${right ? "flex-row-reverse" : ""} ${sort?.key === key ? "text-slate-950" : ""}`}>
                      <Icon size={12} className="text-slate-400" />{label}{sort?.key === key && (sort.dir === 1 ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                    </button>
                  </th>
                )))}
                <th className="w-10" />
              </tr>
            </thead>
            {sections.map((sec) => (
              <tbody key={sec.label || "all"}>
                {sec.label && (
                  <tr className="border-t border-slate-200 bg-slate-50/80" data-testid={`linesheet-section-${slug(sec.label)}`}>
                    <td className="whitespace-nowrap bg-slate-50 py-2 pl-5 pr-4 text-sm md:sticky md:left-0 md:z-10 md:shadow-[1px_0_0_#ECECEF]"><span className="font-semibold text-slate-950">{sec.label}</span><span className="ml-2 font-light text-slate-500">{sec.rows.length} {sec.rows.length === 1 ? "item" : "items"}</span></td>
                    <td colSpan={groups.reduce((a, g) => a + g.cols.length, 0) + 2} />
                  </tr>
                )}
                {sec.rows.map((r) => (
                  <tr key={r.cw.id} data-testid={`linesheet-row-${r.cw.id}`} onClick={() => onOpen(r.cw, ordered.map((x) => x.cw.id))} className="group cursor-pointer border-t border-slate-100 transition-colors hover:bg-slate-50">
                    <td className="bg-white py-2.5 pl-5 pr-4 transition-colors group-hover:bg-slate-50 md:sticky md:left-0 md:z-10 md:shadow-[1px_0_0_#ECECEF]">
                      <span className="flex items-center gap-3">
                        <Hat color={r.cw.hex} shape={r.style.shape} className="h-11 w-11 shrink-0 rounded-lg" />
                        <span className="min-w-0"><span className="block whitespace-nowrap font-medium text-slate-950">{r.style.name}</span><span className="flex items-center gap-1.5 whitespace-nowrap text-[13px] font-light text-slate-500"><span className="h-2.5 w-2.5 rounded-[3px] ring-1 ring-inset ring-black/10" style={{ background: r.cw.hex }} />{r.cw.name}</span></span>
                      </span>
                    </td>
                    <td className="px-3 py-2.5"><span data-testid={`linesheet-ready-${r.cw.id}`} className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-[13px] font-medium ${doneOf(r) === 6 ? "bg-emerald-50 text-emerald-700" : "bg-[#FFF1EE] text-[#C2412D]"}`}>{doneOf(r)}/6</span></td>
                    {groups.flatMap((g) => g.cols.map((c) => (
                      <td key={c.key} className={`whitespace-nowrap px-4 py-2.5 text-slate-950 ${c.right ? "text-right" : ""}`}>{c.render(r) || <Empty />}</td>
                    )))}
                    <td className="pr-4"><ChevronRight size={15} className="text-slate-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-slate-900" /></td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
        {rows.length === 0 && <div data-testid="linesheet-empty" className={`border-t border-slate-100 px-5 py-12 text-center ${META}`}>No items match. Try clearing a filter.</div>}
      </Panel>
      <p className="text-xs font-light text-slate-500">Colorways appear here as soon as they are approved in Development. Open a row for its summary.</p>
    </div>
  );
}
