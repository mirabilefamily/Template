import { useState } from "react";
import { Search, Check } from "lucide-react";
import { LOCATIONS } from "../../../data/mock";
import { Panel, fmt } from "../ui";

export const LocationsSection = () => {
  const [sel, setSel] = useState(Object.fromEntries(LOCATIONS.map((l) => [l.code, l.on])));
  const [q, setQ] = useState("");
  const chosen = LOCATIONS.filter((l) => sel[l.code]);
  const dests = new Set(chosen.map((l) => l.shipTo)).size;
  const list = LOCATIONS.filter((l) => `${l.name} ${l.code} ${l.city}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4">
      <p className="max-w-3xl text-sm font-light text-slate-600">Destination warehouses to plan for. Only POs shipping to these locations are grouped. Warehouses with the same ship-to count as one destination, so their POs can share a consolidation.</p>
      <Panel className="overflow-hidden" data-testid="locations-table">
        <div className="flex flex-wrap items-center gap-3 px-5 py-5 sm:px-6">
          <h2 className="font-display text-lg font-semibold">Locations</h2>
          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[13px] font-medium text-emerald-700">Used for recommendations</span>
          <span data-testid="locations-count" className="ml-auto rounded-full bg-slate-100 px-3 py-1 text-[13px] font-medium text-slate-700">{chosen.length} locations selected · {dests} destinations</span>
        </div>
        <div className="border-t border-slate-100 px-5 py-4 sm:px-6">
          <div className="relative max-w-sm">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input data-testid="locations-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search warehouses" className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none transition-shadow focus:border-slate-400 focus:ring-4 focus:ring-slate-100" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead><tr className="border-y border-slate-100 bg-slate-50 text-[11px] uppercase tracking-[0.1em] text-slate-500">
              <th className="w-14" /><th className="px-4 py-3 text-left font-semibold">Warehouse</th><th className="px-4 py-3 text-left font-semibold">Location</th><th className="px-4 py-3 text-left font-semibold">Ships to</th><th className="whitespace-nowrap px-4 py-3 text-right font-semibold">Open POs</th><th className="px-4 py-3 text-right font-semibold sm:pr-6">Units</th>
            </tr></thead>
            <tbody>
              {list.map((l) => {
                const on = sel[l.code];
                return (
                  <tr key={l.code} data-testid={`location-row-${l.code}`} onClick={() => setSel((p) => ({ ...p, [l.code]: !on }))} className={`cursor-pointer border-t border-slate-100 transition-colors hover:bg-slate-50 ${on ? "" : "text-slate-500"}`}>
                    <td className={`border-l-[3px] py-3.5 pl-4 transition-colors ${on ? "border-[#F0624D]" : "border-transparent"}`}>
                      <span className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${on ? "border-[#F0624D] bg-[#F0624D] text-white" : "border-slate-300 bg-white"}`}>{on && <Check size={13} strokeWidth={3} />}</span>
                    </td>
                    <td className="px-4 py-3.5"><div className={`font-medium ${on ? "text-slate-950" : ""}`}>{l.name}</div><div className="font-mono text-xs text-slate-400">{l.code}</div></td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-light">{l.city}</td>
                    <td className="max-w-[300px] px-4 py-3.5"><div className={`truncate font-light ${on ? "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-800" : ""}`}>{l.shipTo}</div></td>
                    <td className={`px-4 py-3.5 text-right ${on ? "text-slate-950" : ""}`}>{fmt(l.pos)}</td>
                    <td className={`px-4 py-3.5 text-right sm:pr-6 ${on ? "text-slate-950" : ""}`}>{fmt(l.units)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {list.length === 0 && <div className="border-t border-slate-100 px-6 py-10 text-center text-sm font-light text-slate-500">No warehouses match.</div>}
      </Panel>
    </div>
  );
};
