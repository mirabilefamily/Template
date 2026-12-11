import { useState } from "react";
import { Search, X, List, Grid3x3, LayoutGrid, Download, ArrowUp, ArrowDown, ChevronsUpDown } from "lucide-react";
import { toast } from "sonner";
import { Coverage, monthLabel } from "./IpExtras";
import { KINDS, PROGRESS, TM_STATUS, ipDate, ipDays, ipRel, isLate, isClosed, officeOf } from "../../data/ip";
import { Panel, META, FIELD } from "../../components/dev/ui";
import { Seg, Pick, Empty } from "../../components/inbound/bits";
import { MarkTile, IpStatus, DeadlineGroups, CrPhoto } from "../../components/ip/bits";

const HEADROW = "border-y border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500";
const TH = "px-4 py-2.5 font-semibold first:pl-5";
const SearchBox = ({ value, onChange, placeholder, testId }) => (
  <div className="relative min-w-[200px] flex-1 sm:max-w-xs"><Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input data-testid={testId} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${FIELD} pl-10`} /></div>
);
const Clear = ({ onClick }) => <button data-testid="ip-clear" onClick={onClick} className="flex items-center gap-1 px-2 text-[13px] font-medium text-slate-600 hover:text-slate-950"><X size={14} />Clear</button>;
const ViewToggle = ({ items, value, onChange, testPrefix }) => <div className="inline-flex rounded-lg bg-[#EFEFEF] p-0.5" data-testid={testPrefix}>{items.map(([id, Icon, label]) => <button key={id} data-testid={`${testPrefix}-${id}`} aria-pressed={value === id} onClick={() => onChange(id)} className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors ${value === id ? "bg-white font-semibold text-slate-950 shadow-[0_1px_2px_rgba(0,0,0,0.12)]" : "text-slate-600 hover:text-slate-950"}`}><Icon size={14} />{label}</button>)}</div>;
/* Download the rows on screen as a spreadsheet file */
const exportCsv = (name, head, rows) => {
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const url = URL.createObjectURL(new Blob([[head, ...rows].map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
  Object.assign(document.createElement("a"), { href: url, download: `${name}.csv` }).click();
  URL.revokeObjectURL(url);
  toast.success(`${rows.length} row${rows.length === 1 ? "" : "s"} exported`);
};
const Export = ({ testId, onClick, disabled }) => <button data-testid={testId} onClick={onClick} disabled={disabled} title="Download this list as a spreadsheet" className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors duration-200 hover:border-slate-400 hover:text-slate-950 disabled:opacity-40"><Download size={14} /><span className="hidden sm:inline">Export</span></button>;
/* Column heading that sorts when clicked */
const SortTh = ({ id, label, sort, setSort, className = "", testPrefix }) => {
  const on = sort.key === id;
  const Icon = !on ? ChevronsUpDown : sort.dir === 1 ? ArrowUp : ArrowDown;
  return <th className={`${TH} ${className}`} aria-sort={on ? (sort.dir === 1 ? "ascending" : "descending") : "none"}><button data-testid={`${testPrefix}-${id}`} onClick={() => setSort({ key: id, dir: on ? -sort.dir : 1 })} className={`group/th -mx-1 flex items-center gap-1 rounded px-1 uppercase tracking-[0.1em] transition-colors hover:text-slate-950 ${on ? "text-slate-950" : ""}`}>{label}<Icon size={12} className={on ? "" : "opacity-0 transition-opacity group-hover/th:opacity-60"} /></button></th>;
};
const nextOf = (m) => m.deadlines.filter((d) => d.progress !== "Done").sort((a, b) => a.due.localeCompare(b.due))[0];

const far = "9999";
const STATUS_ORDER = (m) => TM_STATUS.indexOf(m.status);
const KEYS = { mark: (m) => m.mark.toLowerCase(), country: (m) => m.country, classes: (m) => m.classes.padStart(12, "0"), reg: (m) => m.regDate, attorney: (m) => m.attorney?.name || "~", status: (m) => String(STATUS_ORDER(m)), deadline: (m) => nextOf(m)?.due || far };
const sortBy = (sort) => (a, b) => sort.dir * KEYS[sort.key](a).localeCompare(KEYS[sort.key](b)) || a.mark.localeCompare(b.mark) || a.country.localeCompare(b.country);
const SHOW = { All: () => true, "Due in 12 months": (m) => { const d = nextOf(m); return d && ipDays(d.due) <= 365; }, "No deadline": (m) => !nextOf(m), "Office mismatch": (m) => officeOf(m).state === "issue" };

const SCOPE = { current: (m) => !isClosed(m), closed: isClosed, all: () => true };
const DOT = { "Not started": "bg-slate-300", "Sent to counsel": "bg-amber-400", Filed: "bg-indigo-500", Done: "bg-emerald-500" };
const COLS = [["mark", "Mark", "w-[22%]"], ["country", "Country", "w-[10%]"], ["classes", "Classes", "w-[12%]"], ["reg", "Registration", "w-[12%]"], ["attorney", "Attorney", "w-[14%]"], ["status", "Status", "w-[9%]"], ["deadline", "Next deadline", "w-[21%]"]];
const Two = ({ top, sub, title, className = "" }) => <span className={`block min-w-0 ${className}`} title={title}><span className="block truncate text-slate-950">{top}</span>{sub && <span className={`block truncate ${META}`}>{sub}</span>}</span>;

export function Trademarks({ marks, api, startCountry }) {
  const [q, setQ] = useState("");
  const [scope, setScope] = useState("current");
  const [status, setStatus] = useState("All");
  const [country, setCountry] = useState(startCountry || "All");
  const [attorney, setAttorney] = useState("All");
  const [show, setShow] = useState("All");
  const [sort, setSort] = useState({ key: "deadline", dir: 1 });
  const [view, setView] = useState("list");
  const inScope = marks.filter(SCOPE[scope]);
  const rows = [...inScope].sort(sortBy(sort)).filter((m) => (status === "All" || m.status === status) && (country === "All" || m.country === country) && SHOW[show](m)
    && (attorney === "All" || (attorney === "None" ? !m.attorney : m.attorney?.name === attorney))
    && (!q || `${m.mark} ${m.country} ${m.reg} ${m.classes} ${m.type} ${m.attorney?.name || ""} ${m.attorney?.firm || ""}`.toLowerCase().includes(q.toLowerCase())));
  const filtered = q || status !== "All" || country !== "All" || show !== "All" || attorney !== "All";
  const clear = () => { setQ(""); setStatus("All"); setCountry("All"); setShow("All"); setAttorney("All"); };
  const uniq = (f) => [...new Set(inScope.map(f).filter(Boolean))].sort();
  return (
    <Panel className="overflow-hidden" data-testid="ip-trademarks">
      <div className="flex flex-wrap items-center gap-2 px-3 pt-3">
        <SearchBox testId="ip-tm-search" value={q} onChange={setQ} placeholder="Search mark, country, number, attorney" />
        <Seg testPrefix="ip-tm-scope" value={scope} onChange={(v) => { setScope(v); setStatus("All"); }} items={[["current", "Current", marks.filter(SCOPE.current).length], ["closed", "Refused / inactive", marks.filter(isClosed).length], ["all", "All", marks.length]]} />
        <span className={`ml-auto ${META}`} data-testid="ip-tm-count">{rows.length}{rows.length !== inScope.length && ` of ${inScope.length}`} trademark{inScope.length === 1 ? "" : "s"}</span>
        <Export testId="ip-tm-export" disabled={!rows.length} onClick={() => exportCsv("trademarks", ["Mark", "Type", "Country", "Route", "Classes", "Registration", "Registered", "Attorney", "Firm", "Status", "Next deadline", "Deadline type", "Progress"], rows.map((m) => { const d = nextOf(m); return [m.mark, m.type, m.country, m.route, m.classes, m.reg, m.regDate, m.attorney?.name, m.attorney?.firm, m.status, d?.due, d?.kind, d?.progress]; }))} />
        <ViewToggle testPrefix="ip-tm-view" value={view} onChange={setView} items={[["list", List, "List"], ["coverage", Grid3x3, "Coverage"]]} />
      </div>
      <div className="flex flex-wrap items-center gap-2 p-3" data-testid="ip-tm-filters">
        <Pick testId="ip-tm-status" prefix="Status" value={status} onChange={setStatus} options={["All", ...TM_STATUS.filter((s) => inScope.some((m) => m.status === s))]} />
        <Pick testId="ip-tm-country" prefix="Country" value={country} onChange={setCountry} options={["All", ...uniq((m) => m.country)]} />
        <Pick testId="ip-tm-attorney" prefix="Attorney" value={attorney} onChange={setAttorney} options={["All", ...uniq((m) => m.attorney?.name), "None"]} />
        <Pick testId="ip-tm-show" prefix="Show" value={show} onChange={setShow} options={Object.keys(SHOW)} />
        {filtered && <Clear onClick={clear} />}
      </div>
      {rows.length > 0 && view === "list" && (
        <div className="divide-y divide-slate-100 border-t border-slate-100 md:hidden" data-testid="ip-tm-cards">
          {rows.map((m) => { const d = nextOf(m); const late = d && isLate(d); return (
            <button key={m.id} data-testid={`ip-tm-card-${m.id}`} onClick={() => api.open(m.id)} className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors active:bg-slate-50 ${late ? "shadow-[inset_3px_0_0_#e11d48]" : ""}`}>
              <MarkTile mark={m} />
              <span className="min-w-0 flex-1">
                <span className="flex items-start justify-between gap-2"><span className="truncate text-sm font-medium text-slate-950">{m.mark}</span><IpStatus status={m.status} /></span>
                <span className={`block truncate ${META}`}>{m.country} · Class {m.classes} · {m.reg}</span>
                {d && <span className={`mt-1 block truncate text-[13px] ${late ? "font-medium text-rose-700" : "text-slate-700"}`}>{d.kind} · {ipDate(d.due)} · {ipRel(d.due)}</span>}
              </span>
            </button>
          ); })}
        </div>
      )}
      {rows.length > 0 && view === "coverage" ? <Coverage marks={rows} api={api} /> : rows.length > 0 ? (
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[1040px] table-fixed text-left text-sm">
            <thead><tr className={HEADROW}>{COLS.map(([id, h, w], i) => <SortTh key={id} id={id} label={h} sort={sort} setSort={setSort} testPrefix="ip-tm-sort" className={`${w} ${i === 0 ? "sticky left-0 z-10 bg-slate-50" : ""} ${i === 6 ? "pr-5" : ""}`} />)}</tr></thead>
            <tbody>
              {rows.map((m) => { const d = nextOf(m); const late = d && isLate(d); return (
                <tr key={m.id} data-testid={`ip-tm-row-${m.id}`} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && api.open(m.id)} onClick={() => api.open(m.id)} className="group cursor-pointer border-b border-slate-100 transition-colors duration-200 last:border-b-0 hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none">
                  <td className={`sticky left-0 z-10 bg-white py-3 pl-5 pr-4 transition-colors duration-200 group-hover:bg-slate-50 ${late ? "shadow-[inset_3px_0_0_#e11d48]" : ""}`}><span className={`flex items-center gap-3.5 ${isClosed(m) ? "opacity-60" : ""}`}><MarkTile mark={m} /><Two top={<span className="font-medium">{m.mark}</span>} sub={m.type} title={m.mark} /></span></td>
                  <td className="px-4 py-3"><Two top={m.country} sub={m.route !== "Local" && m.route} /></td>
                  <td className="px-4 py-3 tabular-nums"><Two top={m.classes} sub={m.classNote} title={m.classNote} /></td>
                  <td className="px-4 py-3"><Two top={m.reg} sub={ipDate(m.regDate)} title={m.reg} /></td>
                  <td className="px-4 py-3">{m.attorney ? <Two top={m.attorney.name} sub={m.attorney.firm} title={`${m.attorney.name}, ${m.attorney.firm}`} /> : <span className="text-slate-300">—</span>}</td>
                  <td className="px-4 py-3"><IpStatus status={m.status} /></td>
                  <td className="px-4 py-3 pr-5">{d ? <span className="block min-w-0"><span className="block truncate"><span className={`font-medium ${late ? "text-rose-700" : "text-slate-950"}`}>{ipDate(d.due)}</span><span className={`ml-2 text-[13px] ${late ? "font-medium text-rose-700" : "font-light text-slate-500"}`}>{ipRel(d.due)}</span></span><span className={`flex items-center gap-1.5 ${META}`} title={`${d.kind} · ${d.progress}`}><span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT[d.progress]}`} /><span className="truncate">{d.kind} · {d.progress}</span></span></span> : <span className={META}>{isClosed(m) ? "Closed" : "None tracked"}</span>}</td>
                </tr>
              ); })}
            </tbody>
          </table>
        </div>
      ) : <div className="border-t border-slate-100"><Empty testId="ip-tm-empty" title="No trademarks match these filters" sub="Try a different country or clear the filters."><button onClick={clear} className="ip-btn-ghost">Clear filters</button></Empty></div>}
    </Panel>
  );
}

export function Copyrights({ copyrights, api }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [crView, setCrView] = useState("list");
  const [sort, setSort] = useState({ key: "date", dir: -1 });
  const CK = { title: (c) => c.title.toLowerCase(), kind: (c) => c.kind, patch: (c) => c.patch || "~", reg: (c) => c.reg, date: (c) => c.regDate, status: (c) => c.status };
  const rows = [...copyrights].sort((a, b) => sort.dir * CK[sort.key](a).localeCompare(CK[sort.key](b)) || a.title.localeCompare(b.title)).filter((c) => (status === "all" || c.status === status) && (!q || `${c.title} ${c.reg} ${c.patch || ""}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <Panel className="overflow-hidden" data-testid="ip-copyrights">
      <div className="flex flex-wrap items-center gap-2 p-3">
        <SearchBox testId="ip-cr-search" value={q} onChange={setQ} placeholder="Search title, number or patch" />
        <Seg testPrefix="ip-cr-status" value={status} onChange={setStatus} items={[["all", "All", copyrights.length], ...["Granted", "Pending"].map((s) => [s, s, copyrights.filter((c) => c.status === s).length])]} />
        <span className={`ml-auto ${META}`} data-testid="ip-cr-count">{rows.length} copyright{rows.length === 1 ? "" : "s"}</span>
        <Export testId="ip-cr-export" disabled={!rows.length} onClick={() => exportCsv("copyrights", ["Title", "Type", "Patch #", "Number", "Date", "Status"], rows.map((c) => [c.title, c.kind, c.patch, c.reg, c.regDate, c.status]))} />
        <ViewToggle testPrefix="ip-cr-view" value={crView} onChange={setCrView} items={[["list", List, "List"], ["gallery", LayoutGrid, "Gallery"]]} />
      </div>
      {rows.length > 0 && crView === "gallery" ? (
        <div className="grid grid-cols-2 gap-3 border-t border-slate-100 p-3 sm:grid-cols-3 lg:grid-cols-5" data-testid="ip-cr-gallery">
          {rows.map((c) => (
            <button key={c.id} data-testid={`ip-cr-card-${c.id}`} onClick={() => api.openCr(c.id)} className="group overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-slate-400 hover:shadow-[0_12px_30px_-14px_rgba(24,24,27,0.3)]">
              <span className="relative block"><CrPhoto item={c} className="aspect-square w-full !border-0" /><span className="absolute left-2.5 top-2.5"><IpStatus status={c.status} /></span></span>
              <span className="block border-t border-slate-100 px-3.5 py-3"><span className="block truncate text-sm font-medium text-slate-950">{c.title}</span><span className={`block truncate ${META}`}>{c.reg} · {ipDate(c.regDate)}</span></span>
            </button>
          ))}
        </div>
      ) : rows.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead><tr className={HEADROW}>{[["title", "Work"], ["kind", "Type"], ["patch", "Patch #"], ["reg", "Registration"], ["date", "Date"], ["status", "Status"]].map(([id, h]) => <SortTh key={id} id={id} label={h} sort={sort} setSort={setSort} testPrefix="ip-cr-sort" />)}</tr></thead>
            <tbody>{rows.map((c) => (
              <tr key={c.id} data-testid={`ip-cr-row-${c.id}`} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && api.openCr(c.id)} onClick={() => api.openCr(c.id)} className="cursor-pointer border-b border-slate-100 transition-colors duration-200 last:border-b-0 hover:bg-slate-50/70">
                <td className="py-2.5 pl-5 pr-4 font-medium text-slate-950"><span className="flex items-center gap-3"><CrPhoto item={c} />{c.title}</span></td><td className="px-4 py-3 text-slate-700">{c.kind}</td><td className="px-4 py-3 tabular-nums text-slate-700">{c.patch || <span className="text-slate-300">—</span>}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-700">{c.reg}</td><td className="whitespace-nowrap px-4 py-3 text-slate-700">{ipDate(c.regDate)}</td><td className="px-4 py-3"><IpStatus status={c.status} /></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <div className="border-t border-slate-100"><Empty testId="ip-cr-empty" title="No copyrights match" sub="Try a different search." /></div>}
    </Panel>
  );
}

const WIN = { all: () => true, overdue: (n) => n < 0, 365: (n) => n >= 0 && n <= 365, later: (n) => n > 365 };

export function Deadlines({ deadlines, filter, setFilter, api }) {
  const set = (k) => (v) => setFilter((f) => ({ ...f, [k]: v }));
  const count = (w) => deadlines.filter((d) => d.progress !== "Done" && WIN[w](ipDays(d.due))).length;
  const [q, setQ] = useState("");
  const rows = deadlines.filter((d) => (!q || `${d.mark.mark} ${d.mark.country} ${d.mark.reg} ${d.kind}`.toLowerCase().includes(q.toLowerCase())) && (!filter.month || d.due.startsWith(filter.month)) && WIN[filter.win](ipDays(d.due)) && (filter.kind === "All" || d.kind === filter.kind) && (filter.progress === "All" ? d.progress !== "Done" : d.progress === filter.progress));
  const filtered = q || filter.month || filter.win !== "all" || filter.kind !== "All" || filter.progress !== "All";
  return (
    <Panel className="overflow-hidden" data-testid="ip-deadlines">
      <div className="flex flex-wrap items-center gap-2 p-3">
        <SearchBox testId="ip-dl-search" value={q} onChange={setQ} placeholder="Search mark, country, number" />
        <Seg testPrefix="ip-dl-win" value={filter.win} onChange={set("win")} items={[["all", "All", count("all")], ["overdue", "Overdue", count("overdue")], ["365", "Next 12 months", count("365")], ["later", "Later", count("later")]]} />
        <Pick testId="ip-dl-kind" prefix="Type" value={filter.kind} onChange={set("kind")} options={["All", ...KINDS]} />
        <Pick testId="ip-dl-progress" prefix="Progress" value={filter.progress} onChange={set("progress")} options={["All", ...PROGRESS]} />
        {filter.month && <button data-testid="ip-dl-month" onClick={() => set("month")(null)} className="flex h-10 items-center gap-1.5 rounded-lg border border-slate-900 bg-slate-900 px-3 text-sm font-medium text-white">{monthLabel(filter.month)}<X size={14} /></button>}
        {filtered && <Clear onClick={() => { setQ(""); setFilter({ win: "all", kind: "All", progress: "All", month: null }); }} />}
        <span className={`ml-auto ${META}`} data-testid="ip-dl-count">{rows.length} deadline{rows.length === 1 ? "" : "s"}</span>
        <Export testId="ip-dl-export" disabled={!rows.length} onClick={() => exportCsv("deadlines", ["Mark", "Country", "Registration", "Deadline", "Due", "Progress", "Approval"], [...rows].sort((a, b) => a.due.localeCompare(b.due)).map((d) => [d.mark.mark, d.mark.country, d.mark.reg, d.kind, d.due, d.progress, d.approval]))} />
      </div>
      <DeadlineGroups rows={rows} api={api} empty="No deadlines match these filters." />
    </Panel>
  );
}
