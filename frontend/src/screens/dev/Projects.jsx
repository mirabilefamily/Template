import { useState } from "react";
import { Plus, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { PROJECTS } from "../../data/dev";
import { Panel, META } from "../../components/dev/ui";

const TH = "whitespace-nowrap px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500";
const HEADS = ["Project", "Type", "Customer", "Season", "Owner", "Factories", "Target", "Health", "Items", "Status"];

export default function Projects({ cws, onOpen }) {
  const [archived, setArchived] = useState(false);
  const rows = PROJECTS.filter((p) => archived || p.status !== "Archived");
  const archivedN = PROJECTS.filter((p) => p.status === "Archived").length;
  return (
    <div className="space-y-4" data-testid="projects-page">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="max-w-3xl text-sm font-light text-slate-600">A project groups items (for example a collab or a capsule). Its factories become the default for every item in it; an item can still pick its own.</p>
        <div className="flex shrink-0 items-center gap-4">
          <button data-testid="projects-show-archived" onClick={() => setArchived((v) => !v)} className="text-sm text-slate-600 transition-colors hover:text-slate-950">{archived ? "Hide" : "Show"} archived ({archivedN})</button>
          <button data-testid="new-project-btn" onClick={() => toast("New project form opened")} className="ip-btn-ink"><Plus size={15} />New project</button>
        </div>
      </div>
      <Panel className="overflow-hidden" data-testid="projects-table">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead><tr className="border-b border-slate-100 bg-slate-50">{HEADS.map((h, i) => <th key={h} className={`${TH} ${i === 0 ? "pl-5" : ""}`}>{h}</th>)}<th className="w-10" /></tr></thead>
            <tbody>
              {rows.map((p) => {
                const live = p.live;
                return (
                  <tr key={p.id} data-testid={`project-row-${p.id}`} onClick={() => (live ? onOpen() : toast("Archived projects are read-only"))} className={`group cursor-pointer border-t border-slate-100 transition-colors first:border-t-0 hover:bg-slate-50 ${live ? "" : "opacity-60"}`}>
                    <td className="py-3.5 pl-5 pr-4"><div className="font-medium text-slate-950">{p.name}</div><div className={META}>{p.note}</div></td>
                    <td className="px-4 py-3.5 text-slate-700">{p.type}</td>
                    <td className="px-4 py-3.5 text-slate-700">{p.customer}</td>
                    <td className="px-4 py-3.5 text-slate-700">{p.season}</td>
                    <td className="px-4 py-3.5 text-slate-700">{p.owner || <span className="text-slate-300">—</span>}</td>
                    <td className="px-4 py-3.5 text-slate-700">{p.factories}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">{p.target}</td>
                    <td className="px-4 py-3.5"><span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium ${live ? "text-emerald-700" : "text-slate-500"}`}><span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-emerald-500" : "bg-slate-400"}`} />{p.health}</span></td>
                    <td className="px-4 py-3.5 font-medium text-slate-950" data-testid={`project-items-${p.id}`}>{live ? cws.length : p.items}</td>
                    <td className="px-4 py-3.5"><span className={`rounded-md px-2 py-0.5 text-[13px] font-medium ${live ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{p.status}</span></td>
                    <td className="pr-4"><ChevronRight size={15} className="text-slate-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-slate-900" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
