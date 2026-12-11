import { useState } from "react";
import { Search, X, List, Grid3x3, LayoutGrid } from "lucide-react";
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
const nextOf = (m) => m.deadlines.filter((d) => d.progress !== "Done").sort((a, b) => a.due.localeCompare(b.due))[0];

const far = "9999";
const SORTS = { "Next deadline": (a, b) => (nextOf(a)?.due || far).localeCompare(nextOf(b)?.due || far), Mark: (a, b) => a.mark.localeCompare(b.mark) || a.country.localeCompare(b.country), Country: (a, b) => a.country.localeCompare(b.country) || a.mark.localeCompare(b.mark) };
const SHOW = { All: () => true, "Due in 12 months": (m) => { const d = nextOf(m); return d && ipDays(d.due) <= 365; }, "No deadline": (m) => !nextOf(m), "Office mismatch": (m) => officeOf(m).state === "issue" };

const SCOPE = { current: (m) => !isClosed(m), closed: isClosed, all: () => true };
const DOT = { "Not started": "bg-slate-300", "Sent to counsel": "bg-amber-400", Filed: "bg-indigo-500", Done: "bg-emerald-500" };
const COLS = [["Mark", "w-[22%]"], ["Country", "w-[10%]"], ["Classes", "w-[12%]"], ["Registration", "w-[12%]"], ["Attorney", "w-[14%]"], ["Status", "w-[9%]"], ["Next deadline", "w-[21%]"]];
const Two = ({ top, sub, title, className = "" }) => <span className={`block min-w-0 ${className}`} title={title}><span className="block truncate text-slate-950">{top}</span>{sub && <span className={`block truncate ${META}`}>{sub}</span>}</span>;

export function Trademarks({ marks, api, startCountry }) {
  const [q, setQ] = useState("");
  const [scope, setScope] = useState("current");
  const [status, setStatus] = useState("All");
  const [country, setCountry] = useState(startCountry || "All");
  const [attorney, setAttorney] = useState("All");
  const [show, setShow] = useState("All");
  const [sort, setSort] = useState("Next deadline");
  const [view, setView] = useState("list");
  const inScope = marks.filter(SCOPE[scope]);
  const rows = [...inScope].sort(SORTS[sort]).filter((m) => (status === "All" || m.status === status) && (country === "All" || m.country === country) && SHOW[show](m)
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
        <ViewToggle testPrefix="ip-tm-view" value={view} onChange={setView} items={[["list", List, "List"], ["coverage", Grid3x3, "Coverage"]]} />
      </div>
      <div className="flex flex-wrap items-center gap-2 p-3" data-testid="ip-tm-filters">
        <Pick testId="ip-tm-status" prefix="Status" value={status} onChange={setStatus} options={["All", ...TM_STATUS.filter((s) => inScope.some((m) => m.status === s))]} />
        <Pick testId="ip-tm-country" prefix="Country" value={country} onChange={setCountry} options={["All", ...uniq((m) => m.country)]} />
        <Pick testId="ip-tm-attorney" prefix="Attorney" value={attorney} onChange={setAttorney} options={["All", ...uniq((m) => m.attorney?.name), "None"]} />
        <Pick testId="ip-tm-show" prefix="Show" value={show} onChange={setShow} options={Object.keys(SHOW)} />
        {filtered && <Clear onClick={clear} />}
        {view === "list" && <span className="ml-auto"><Pick testId="ip-tm-sort" prefix="Sort" value={sort} onChange={setSort} options={Object.keys(SORTS)} /></span>}
      </div>
      {rows.length > 0 && view === "coverage" ? <Coverage marks={rows} api={api} /> : rows.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] table-fixed text-left text-sm">
            <thead><tr className={HEADROW}>{COLS.map(([h, w], i) => <th key={h} className={`${TH} ${w} ${i === 0 ? "sticky left-0 z-10 bg-slate-50" : ""} ${i === 6 ? "pr-5" : ""}`}>{h}</th>)}</tr></thead>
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
  const rows = copyrights.filter((c) => (status === "all" || c.status === status) && (!q || `${c.title} ${c.reg}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <Panel className="overflow-hidden" data-testid="ip-copyrights">
      <div className="flex flex-wrap items-center gap-2 p-3">
        <SearchBox testId="ip-cr-search" value={q} onChange={setQ} placeholder="Search title or number" />
        <Seg testPrefix="ip-cr-status" value={status} onChange={setStatus} items={[["all", "All", copyrights.length], ...["Granted", "Pending"].map((s) => [s, s, copyrights.filter((c) => c.status === s).length])]} />
        <span className={`ml-auto ${META}`} data-testid="ip-cr-count">{rows.length} copyright{rows.length === 1 ? "" : "s"}</span>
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
            <thead><tr className={HEADROW}>{["Work", "Type", "Registration", "Date", "Status"].map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead>
            <tbody>{rows.map((c) => (
              <tr key={c.id} data-testid={`ip-cr-row-${c.id}`} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && api.openCr(c.id)} onClick={() => api.openCr(c.id)} className="cursor-pointer border-b border-slate-100 transition-colors duration-200 last:border-b-0 hover:bg-slate-50/70">
                <td className="py-2.5 pl-5 pr-4 font-medium text-slate-950"><span className="flex items-center gap-3"><CrPhoto item={c} />{c.title}</span></td><td className="px-4 py-3 text-slate-700">{c.kind}</td>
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
  const rows = deadlines.filter((d) => (!filter.month || d.due.startsWith(filter.month)) && WIN[filter.win](ipDays(d.due)) && (filter.kind === "All" || d.kind === filter.kind) && (filter.progress === "All" ? d.progress !== "Done" : d.progress === filter.progress));
  const filtered = filter.month || filter.win !== "all" || filter.kind !== "All" || filter.progress !== "All";
  return (
    <Panel className="overflow-hidden" data-testid="ip-deadlines">
      <div className="flex flex-wrap items-center gap-2 p-3">
        <Seg testPrefix="ip-dl-win" value={filter.win} onChange={set("win")} items={[["all", "All", count("all")], ["overdue", "Overdue", count("overdue")], ["365", "Next 12 months", count("365")], ["later", "Later", count("later")]]} />
        <Pick testId="ip-dl-kind" prefix="Type" value={filter.kind} onChange={set("kind")} options={["All", ...KINDS]} />
        <Pick testId="ip-dl-progress" prefix="Progress" value={filter.progress} onChange={set("progress")} options={["All", ...PROGRESS]} />
        {filter.month && <button data-testid="ip-dl-month" onClick={() => set("month")(null)} className="flex h-10 items-center gap-1.5 rounded-lg border border-slate-900 bg-slate-900 px-3 text-sm font-medium text-white">{monthLabel(filter.month)}<X size={14} /></button>}
        {filtered && <Clear onClick={() => setFilter({ win: "all", kind: "All", progress: "All", month: null })} />}
        <span className={`ml-auto pr-2 ${META}`} data-testid="ip-dl-count">{rows.length} deadline{rows.length === 1 ? "" : "s"}</span>
      </div>
      <DeadlineGroups rows={rows} api={api} empty="No deadlines match these filters." />
    </Panel>
  );
}
