import { Plus } from "lucide-react";
import { IP_TODAY, isLate } from "../../data/ip";
import { TITLE, META, HEAD } from "../../components/dev/ui";
import { MarkTile } from "../../components/ip/bits";

const monthName = (ym, opts) => new Date(`${ym}-01T00:00:00`).toLocaleDateString("en-US", opts);
export const monthLabel = (ym) => monthName(ym, { month: "long", year: "numeric" });

/* The next 12 months as columns: how many deadlines fall in each, renewals against use filings */
export function MonthTimeline({ deadlines, api }) {
  const open = deadlines.filter((d) => d.progress !== "Done");
  const [y, m] = IP_TODAY.split("-").map(Number);
  const months = Array.from({ length: 12 }, (_, i) => { const d = new Date(y, m - 1 + i, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; });
  const cols = months.map((ym) => { const rows = open.filter((d) => d.due.startsWith(ym) && !isLate(d)); return { ym, n: rows.length, renewals: rows.filter((d) => d.kind === "Renewal").length }; });
  const max = Math.max(1, ...cols.map((c) => c.n));
  return (
    <div className="flex min-w-0 flex-1 flex-col" data-testid="ip-timeline">
      <div className={HEAD}><h2 className={TITLE}>Deadlines by month</h2><div className={`flex shrink-0 items-center gap-3 whitespace-nowrap ${META}`}><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-slate-900" />Renewal</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-slate-300" />Use / other</span></div></div>
      <div className="ip-noscroll flex flex-1 items-end overflow-x-auto px-5 pb-4">
        <div className="grid w-full min-w-[560px] grid-cols-12 gap-1">
          {cols.map((c) => (
            <button key={c.ym} data-testid={`ip-month-${c.ym}`} disabled={!c.n} onClick={() => api.go("deadlines", { month: c.ym })} title={c.n ? `${c.n} due in ${monthLabel(c.ym)}` : `Nothing due in ${monthLabel(c.ym)}`} className="group flex flex-col items-center rounded-lg px-1 pb-1.5 pt-1 transition-colors duration-200 enabled:hover:bg-slate-100 disabled:cursor-default">
              <span className={`text-[13px] font-semibold tabular-nums ${c.n ? "text-slate-950" : "text-transparent"}`}>{c.n}</span>
              <span className={`mt-1 flex h-16 w-full max-w-[52px] flex-col justify-end overflow-hidden rounded-md ${c.n ? "bg-slate-100" : "border-b-2 border-slate-100"}`}>
                <span className="bg-slate-300 transition-[height] duration-500" style={{ height: `${((c.n - c.renewals) / max) * 100}%` }} />
                <span className="bg-slate-900 transition-[height] duration-500" style={{ height: `${(c.renewals / max) * 100}%` }} />
              </span>
              <span className={`mt-2 text-[12px] ${c.n ? "text-slate-700" : "text-slate-400"}`}>{monthName(c.ym, { month: "short" })}</span>
              <span className="text-[11px] font-light text-slate-400">{c.ym.endsWith("-01") || c.ym === months[0] ? c.ym.slice(0, 4) : "\u00a0"}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const DOT = { Registered: "bg-emerald-500", Allowed: "bg-sky-500", Published: "bg-indigo-500", Pending: "bg-amber-400", Refused: "bg-rose-500", Inactive: "bg-slate-300" };

/* Marks down the side, countries across the top: where each mark is protected and where it is not */
export function Coverage({ marks, api }) {
  const countries = [...new Set(marks.map((m) => m.country))].sort();
  const names = [...new Set(marks.map((m) => m.mark))].sort((a, b) => marks.filter((m) => m.mark === b).length - marks.filter((m) => m.mark === a).length || a.localeCompare(b));
  return (
    <div data-testid="ip-coverage">
      <div className="overflow-x-auto border-t border-slate-100">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
            <th className="sticky left-0 z-10 min-w-[220px] bg-slate-50 py-2.5 pl-5 pr-4 font-semibold">Mark</th>
            {countries.map((c) => <th key={c} className="whitespace-nowrap px-2 py-2.5 text-center font-semibold">{c}</th>)}
            <th className="px-4 py-2.5 pr-5 text-right font-semibold">Countries</th>
          </tr></thead>
          <tbody>{names.map((name) => { const mine = marks.filter((m) => m.mark === name); return (
            <tr key={name} className="border-b border-slate-100 last:border-b-0">
              <td className="sticky left-0 z-10 bg-white py-2.5 pl-5 pr-4"><span className="flex items-center gap-3"><MarkTile mark={mine[0]} size="h-9 w-9" icon={16} /><span className="min-w-0"><span className="block max-w-[200px] truncate font-medium text-slate-950">{name}</span><span className={`block ${META}`}>{mine[0].type}</span></span></span></td>
              {countries.map((c) => { const hits = mine.filter((m) => m.country === c); return (
                <td key={c} className="px-2 py-2.5 text-center">{hits.length ? <span className="inline-flex gap-1">{hits.map((m) => (
                  <button key={m.id} data-testid={`ip-cov-${m.id}`} onClick={() => api.open(m.id)} title={`${m.status} · Class ${m.classes}${m.deadlines.some(isLate) ? " · overdue deadline" : ""}`} className={`relative inline-flex h-8 min-w-[44px] items-center justify-center gap-1.5 rounded-lg border px-2 text-[12px] font-medium tabular-nums text-slate-700 transition-colors duration-200 hover:border-slate-900 ${m.deadlines.some(isLate) ? "border-rose-300 bg-rose-50" : "border-slate-200 bg-white"}`}><span className={`h-2 w-2 rounded-full ${DOT[m.status]}`} />{m.classes.split(", ").length > 1 ? `${m.classes.split(", ").length} cl.` : m.classes}</button>
                ))}</span> : <button data-testid={`ip-cov-add-${mine[0].id}-${c.replace(/ /g, "-")}`} onClick={() => api.addHere(mine[0], c)} title={`Add ${name} in ${c}`} aria-label={`Add ${name} in ${c}`} className="group/gap inline-flex h-8 w-11 items-center justify-center rounded-lg border border-transparent text-slate-300 transition-colors duration-200 hover:border-dashed hover:border-slate-400 hover:text-slate-900 focus-visible:border-slate-400"><span className="group-hover/gap:hidden">·</span><Plus size={14} className="hidden group-hover/gap:block" /></button>}</td>
              ); })}
              <td className="px-4 py-2.5 pr-5 text-right tabular-nums text-slate-700">{new Set(mine.map((m) => m.country)).size}</td>
            </tr>
          ); })}</tbody>
        </table>
      </div>
      <div className={`flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-slate-100 bg-slate-50/70 px-5 py-2.5 ${META}`}>
        {Object.entries(DOT).map(([s, c]) => <span key={s} className="flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${c}`} />{s}</span>)}
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-rose-300 bg-rose-50" />Overdue deadline</span>
        <span>The number is the class. A dot means not filed there; click it to add.</span>
      </div>
    </div>
  );
}
