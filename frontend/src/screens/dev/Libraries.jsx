import { useState } from "react";
import { Search, Plus } from "lucide-react";
import { toast } from "sonner";
import { LIBRARY } from "../../data/dev";
import { Panel, TITLE, META, FIELD } from "../../components/dev/ui";

const TH = "whitespace-nowrap px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500";
const Dash = () => <span className="text-slate-300">—</span>;

export default function Libraries({ cws }) {
  const [active, setActive] = useState("colors");
  const [q, setQ] = useState("");
  const colors = [...new Map(cws.map((c) => [c.name, c])).values()].sort((a, b) => a.name.localeCompare(b.name));
  const cat = LIBRARY.find((l) => l.id === active);
  const all = active === "colors" ? colors.map((c) => ({ hex: c.hex, cells: [c.name, c.name.slice(0, 3).toUpperCase(), "", "", ""] })) : cat.rows.map((cells) => ({ cells }));
  const rows = all.filter((r) => r.cells[0].toLowerCase().includes(q.toLowerCase()));
  const count = (l) => (l.id === "colors" ? colors.length : l.rows.length);
  return (
    <div className="space-y-4" data-testid="libraries-page">
      <p className="max-w-4xl text-sm font-light text-slate-600">Reusable colors, materials and trims. Tech packs pick from these; issued tech packs keep their own copy, so later edits here never change them.</p>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav data-testid="library-nav" className="ip-noscroll -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
          {LIBRARY.map((l) => (
            <button key={l.id} data-testid={`library-nav-${l.id}`} onClick={() => { setActive(l.id); setQ(""); }} className={`flex shrink-0 items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-left text-sm transition-colors duration-200 ${active === l.id ? "border border-slate-200 bg-white font-medium text-slate-950 shadow-[0_1px_2px_rgba(0,0,0,0.05)]" : "border border-transparent text-slate-600 hover:text-slate-950"}`}>
              <span className="whitespace-nowrap">{l.label}</span><span className="text-[13px] font-normal text-slate-500">{count(l)}</span>
            </button>
          ))}
          <button data-testid="library-add-category" onClick={() => toast("Add category opened")} className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm text-slate-600 transition-colors hover:text-slate-950"><Plus size={15} />Add category</button>
        </nav>
        <Panel className="overflow-hidden" data-testid={`library-panel-${active}`}>
          <div className="flex flex-wrap items-center gap-3 px-5 py-3">
            <h2 className={`${TITLE} mr-auto`}>{cat.label}</h2>
            <div className="relative w-full sm:w-72">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input data-testid="library-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${cat.label.toLowerCase()}`} className={`${FIELD} pl-10`} />
            </div>
            <button data-testid="library-new-record" onClick={() => toast("New record form opened")} className="ip-btn-ink !h-10"><Plus size={15} />New record</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead><tr className="border-y border-slate-100 bg-slate-50"><th className="w-[76px]" />{cat.cols.map((c) => <th key={c} className={TH}>{c}</th>)}</tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.cells[0]} data-testid={`library-row-${r.cells[1]}`} className="border-t border-slate-100 transition-colors hover:bg-slate-50">
                    <td className="py-2.5 pl-5 pr-3"><span className="block h-11 w-11 rounded-lg bg-slate-100 ring-1 ring-inset ring-black/10" style={r.hex ? { background: r.hex } : undefined} /></td>
                    {r.cells.map((c, i) => <td key={i} className={`px-4 py-2.5 ${i === 0 ? "font-medium text-slate-950" : i === 1 ? "font-mono text-[13px] text-slate-500" : "font-light text-slate-700"}`}>{c || <Dash />}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && <div data-testid="library-empty" className={`border-t border-slate-100 px-5 py-12 text-center ${META}`}>{all.length ? "Nothing matches this search." : `No ${cat.label.toLowerCase()} yet. Add the first record.`}</div>}
        </Panel>
      </div>
    </div>
  );
}
