import { useState } from "react";
import { Search, Plus, ArrowUpRight, Table2, LayoutGrid, Eye, EyeOff, FileDown } from "lucide-react";
import { toast } from "sonner";
import { STAGES, STYLES, SEASON, CHECKS, stageOf, nextStage } from "../../data/dev";
import { Panel, StagePill, Hat, META, FIELD } from "../../components/dev/ui";
import { motion } from "framer-motion";

const Chip = ({ children }) => <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[13px] text-slate-700">{children}</span>;

const nextStep = (cw) => {
  if (cw.pending) return { text: "Awaiting your approval", warn: true };
  if (cw.held) return { text: cw.held, warn: true };
  if (cw.stage === "approved") return { text: "On the line sheet", done: true };
  const open = CHECKS[cw.stage].find(([, ok]) => !ok);
  return { text: open ? `Waiting on: ${open[0].toLowerCase()}` : `Ready to move to ${nextStage(cw.stage).label}` };
};

const StageDots = ({ stage }) => {
  const idx = STAGES.findIndex((s) => s.key === stage);
  return <span className="flex gap-0.5" aria-hidden="true">{STAGES.map((s, i) => <span key={s.key} className={`h-1.5 w-3 rounded-full ${i <= idx ? (stage === "approved" ? "bg-emerald-500" : "bg-[#EC6B5A]") : "bg-slate-200"}`} />)}</span>;
};

const Swatch = ({ hex }) => <span className="h-3.5 w-3.5 shrink-0 rounded-[4px] ring-1 ring-inset ring-black/10" style={{ background: hex }} />;

const CwRow = ({ cw, style, onOpen }) => (
  <tr data-testid={`cw-row-${cw.id}`} onClick={() => onOpen(cw)} className="group cursor-pointer border-t border-slate-100 transition-colors hover:bg-slate-50">
    <td className="py-2.5 pl-5 pr-3"><Hat color={cw.hex} shape={style.shape} className="h-11 w-11 rounded-lg" /></td>
    <td className="px-3 py-2.5"><span className="flex items-center gap-2 whitespace-nowrap font-medium text-slate-950"><Swatch hex={cw.hex} />{cw.name}</span></td>
    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[13px] text-slate-500">{cw.id}</td>
    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[13px]">{cw.sku || <span className="font-sans font-light italic text-slate-400">Assign later</span>}</td>
    <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">{style.factory}</td>
    <td className="px-3 py-2.5" data-testid={`cw-next-${cw.id}`}>{(() => { const n = nextStep(cw); return <span className={`whitespace-nowrap text-[13px] ${n.warn ? "rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-800" : n.done ? "font-light text-slate-500" : "text-slate-800"}`}>{n.text}</span>; })()}</td>
    <td className="py-2.5 pl-3 pr-5 text-right">
      <span className="inline-flex items-center gap-3">
        <StageDots stage={cw.stage} />
        <StagePill stage={cw.stage} label={stageOf(cw.stage).label} data-testid={`cw-stage-${cw.id}`} />
      </span>
    </td>
  </tr>
);

const TableView = ({ groups, onOpen, onProduct }) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[920px] text-sm">
      <thead>
        <tr className="border-y border-slate-100 bg-slate-50 text-[11px] uppercase tracking-[0.1em] text-slate-500">
          {["Image", "Colorway", "ID", "SKU", "Factory", "Next step"].map((h, i) => <th key={h} className={`whitespace-nowrap px-3 py-3 text-left font-semibold ${i === 0 ? "pl-5" : ""}`}>{h}</th>)}
          <th className="py-3 pl-3 pr-5 text-right font-semibold">Stage</th>
        </tr>
      </thead>
      {groups.map(({ style, cws }) => (
        <tbody key={style.id} data-testid={`style-group-${style.id}`}>
          <tr className="border-t border-slate-200 bg-slate-50/60">
            <td colSpan={7} className="px-5 py-2.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <span className="font-semibold text-slate-950">{style.name}</span>
                <span className="font-mono text-[13px] text-slate-500">{style.id}</span>
                <Chip>{SEASON}</Chip><Chip>{style.shape}</Chip>
                <span className={META}>{style.project} · {cws.length} {cws.length > 1 ? "colorways" : "colorway"}</span>
                <button data-testid={`style-open-${style.id}`} onClick={() => onProduct(style.id, cws[0].id)} className="ml-auto flex items-center gap-1 text-[13px] font-medium text-slate-700 transition-colors hover:text-slate-950">Open style<ArrowUpRight size={14} /></button>
              </div>
            </td>
          </tr>
          {cws.map((cw) => <CwRow key={cw.id} cw={cw} style={style} onOpen={onOpen} />)}
        </tbody>
      ))}
    </table>
  </div>
);

const GalleryView = ({ groups, onOpen }) => (
  <div className="grid grid-cols-2 gap-4 border-t border-slate-100 p-5 md:grid-cols-3 xl:grid-cols-5" data-testid="devlist-gallery">
    {groups.flatMap(({ style, cws }) => cws.map((cw) => (
      <button key={cw.id} data-testid={`cw-card-${cw.id}`} onClick={() => onOpen(cw)} className="group overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_24px_-16px_rgba(24,24,27,0.3)]">
        <Hat color={cw.hex} shape={style.shape} className="aspect-square w-full" />
        <div className="p-3">
          <div className="truncate text-sm font-medium text-slate-950">{style.name}</div>
          <div className={`truncate ${META}`}>{cw.name} · {cw.id}</div>
          <div className="mt-2"><StagePill stage={cw.stage} label={stageOf(cw.stage).label} /></div>
        </div>
      </button>
    )))}
  </div>
);

export default function DevList({ cws, stage, setStage, onOpen, onProduct }) {
  const [q, setQ] = useState("");
  const [showApproved, setShowApproved] = useState(true);
  const [view, setView] = useState("table");
  const approvedN = cws.filter((c) => c.stage === "approved").length;
  const match = (c, s) => (stage === "all" || c.stage === stage) && (showApproved || stage === "approved" || c.stage !== "approved") && (!q || `${s.name} ${s.id} ${c.name} ${c.id} ${c.sku}`.toLowerCase().includes(q.toLowerCase()));
  const groups = STYLES.map((style) => ({ style, cws: cws.filter((c) => c.styleId === style.id && match(c, style)) })).filter((g) => g.cws.length);
  const shown = groups.reduce((a, g) => a + g.cws.length, 0);
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input data-testid="devlist-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search styles, colorways, SKUs…" className={`${FIELD} pl-10`} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button data-testid="devlist-show-approved" onClick={() => setShowApproved((v) => !v)} className="ip-btn-ghost !h-10">
            {showApproved ? <Eye size={15} /> : <EyeOff size={15} />}{showApproved ? "Showing approved" : "Approved hidden"}<span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-900 px-1.5 text-[11px] text-white">{approvedN}</span>
          </button>
          <button data-testid="new-style-btn" onClick={() => toast("New style form opened")} className="ip-btn-ink !h-10"><Plus size={15} />New style</button>
        </div>
      </div>
      <Panel className="overflow-hidden" data-testid="devlist-panel">
        <div className="ip-noscroll overflow-x-auto border-b border-slate-100 px-5 py-3" data-testid="devlist-stage-filter">
          <div className="inline-flex min-w-max gap-1 rounded-xl bg-[#EFEFEF] p-1">
            {[{ key: "all", label: "All" }, ...STAGES].map((s) => {
              const on = stage === s.key;
              const n = s.key === "all" ? cws.length : cws.filter((c) => c.stage === s.key).length;
              return (
                <button key={s.key} data-testid={`devlist-stage-${s.key}`} onClick={() => setStage(s.key)} className={`relative flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors ${on ? "font-semibold text-slate-950" : "text-slate-600 hover:text-slate-950"}`}>
                  {on && <motion.span layoutId="devlist-stage-pill" className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.04)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  {s.color && <span className="relative h-2 w-2 rounded-full" style={{ background: s.color }} />}
                  <span className="relative">{s.label}</span><span className="relative text-[13px] font-normal text-slate-400">{n}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
          <span className={META} data-testid="devlist-count">Showing {groups.length} of {STYLES.length} styles · {shown} of {cws.length} colorways</span>
          <div className="flex items-center gap-2">
            <button data-testid="linesheet-pdf-btn" onClick={() => toast("Line sheet PDF queued")} className="ip-btn-ghost !h-9"><FileDown size={15} />Line sheet PDF</button>
            <div className="flex rounded-lg bg-[#EFEFEF] p-1">
              {[["table", Table2], ["gallery", LayoutGrid]].map(([k, I]) => (
                <button key={k} data-testid={`devlist-view-${k}`} onClick={() => setView(k)} className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[13px] capitalize transition-colors ${view === k ? "bg-white font-medium text-slate-950 shadow-sm" : "text-slate-600"}`}><I size={14} />{k}</button>
              ))}
            </div>
          </div>
        </div>
        {view === "table" ? <TableView groups={groups} onOpen={onOpen} onProduct={onProduct} /> : <GalleryView groups={groups} onOpen={onOpen} />}
        {groups.length === 0 && <div data-testid="devlist-empty" className={`border-t border-slate-100 px-5 py-12 text-center ${META}`}>No styles match these filters.</div>}
      </Panel>
    </div>
  );
}
