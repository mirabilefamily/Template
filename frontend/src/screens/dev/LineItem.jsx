import { ArrowLeft, ChevronLeft, ChevronRight, Download, Lock, Check } from "lucide-react";
import { toast } from "sonner";
import { STYLES, LINE, SEASON } from "../../data/dev";
import { Panel, Hat, TITLE, META } from "../../components/dev/ui";

const money = (v) => (v == null ? null : `$${v.toFixed(2)}`);

const Card = ({ id, title, color, locked, children }) => (
  <Panel className="overflow-hidden" data-testid={`lineitem-${id}`}>
    <div className="flex items-center gap-2 border-t-[3px] px-5 py-3" style={{ borderTopColor: color }}>
      <span className="h-2 w-2 rounded-full" style={{ background: color }} /><h2 className={TITLE}>{title}</h2>
      {locked && <span className={`ml-auto flex items-center gap-1.5 ${META}`}><Lock size={12} />From Development · read-only</span>}
    </div>
    {children}
  </Panel>
);

const Row = ({ label, value }) => (
  <div className="flex items-center justify-between gap-4 border-t border-slate-100 px-5 py-2.5 text-sm">
    <span className="text-slate-500">{label}</span>
    <span className={`text-right ${value ? "font-medium text-slate-950" : "font-light italic text-slate-400"}`}>{value || "Add"}</span>
  </div>
);

export default function LineItem({ cwId, cws, onBack, onPick }) {
  const items = cws.filter((c) => c.stage === "approved");
  const idx = items.findIndex((c) => c.id === cwId);
  const cw = items[idx];
  const style = STYLES.find((s) => s.id === cw.styleId);
  const line = LINE[cw.id] || {};
  const siblings = items.filter((c) => c.styleId === cw.styleId);
  const margin = line.retail ? `${Math.round((1 - line.wholesale / line.retail) * 100)}%` : null;
  const todo = [["Prices", line.retail], ["Collection", line.collection], ["Delivery window", line.window], ["Channels", line.channels], ["HTS code", line.hts], ["UPC", line.upc]];
  const doneN = todo.filter(([, v]) => v).length;
  const pager = "flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-slate-700 transition-colors hover:bg-slate-50 disabled:text-slate-300 disabled:hover:bg-transparent";
  return (
    <div className="space-y-4" data-testid="lineitem-page">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button data-testid="lineitem-back" onClick={onBack} className="ip-btn-ghost"><ArrowLeft size={15} />Line Sheet</button>
        <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 text-sm" data-testid="lineitem-pager">
          <button data-testid="lineitem-prev" disabled={idx === 0} onClick={() => onPick(items[idx - 1].id)} className={pager}><ChevronLeft size={15} />Prev</button>
          <span className="border-x border-slate-200 px-3 font-medium text-slate-950">{idx + 1} <span className="font-light text-slate-400">/ {items.length}</span></span>
          <button data-testid="lineitem-next" disabled={idx === items.length - 1} onClick={() => onPick(items[idx + 1].id)} className={pager}>Next<ChevronRight size={15} /></button>
        </div>
      </div>
      <Panel className="overflow-hidden" data-testid="lineitem-header">
        <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <div className={META}>Line sheet item · {SEASON}</div>
            <h1 className="mt-0.5 text-2xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-[28px]" data-testid="lineitem-name">{style.name}</h1>
            <div className={`mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 ${META}`}>
              <span className="flex items-center gap-1.5 font-normal text-slate-800"><span className="h-3.5 w-3.5 rounded-[4px] ring-1 ring-inset ring-black/10" style={{ background: cw.hex }} />{cw.name}</span>
              · <span className="font-mono text-slate-700" data-testid="lineitem-sku">{cw.sku || "SKU not assigned"}</span>
              · <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">Approved</span>
            </div>
          </div>
          <button data-testid="lineitem-export" onClick={() => toast.success(`${style.name} · ${cw.name} exported`)} className="ip-btn-ink self-start lg:self-center"><Download size={15} />Export item</button>
        </div>
        {siblings.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-5 py-3">
            <span className="mr-1 text-[13px] text-slate-500">On the sheet in</span>
            {siblings.map((c) => (
              <button key={c.id} data-testid={`lineitem-cw-${c.id}`} onClick={() => onPick(c.id)} className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors duration-200 ${c.id === cw.id ? "border-[#FBD5CD] bg-[#FFF1EE] font-medium text-slate-950" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"}`}>
                <span className="h-3.5 w-3.5 rounded-[4px] ring-1 ring-inset ring-black/10" style={{ background: c.hex }} />{c.name}
              </button>
            ))}
          </div>
        )}
      </Panel>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-4">
          <Panel className="overflow-hidden" data-testid="lineitem-photo"><Hat color={cw.hex} shape={style.shape} className="aspect-square w-full" /></Panel>
          <Panel className="p-5" data-testid="lineitem-ready">
            <div className="flex items-center justify-between"><h2 className={TITLE}>Ready to sell</h2><span className={`text-sm font-medium ${doneN === todo.length ? "text-emerald-700" : "text-slate-950"}`} data-testid="lineitem-ready-count">{doneN} of {todo.length}</span></div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="ip-bar h-full rounded-full transition-[width] duration-500" style={{ width: `${(doneN / todo.length) * 100}%` }} /></div>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
              {todo.map(([label, v]) => (
                <span key={label} className={`flex items-center gap-2 text-[13px] ${v ? "text-slate-500" : "font-medium text-slate-950"}`}>
                  <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${v ? "bg-emerald-100 text-emerald-700" : "border border-slate-300"}`}>{v && <Check size={11} strokeWidth={3} />}</span>{label}
                </span>
              ))}
            </div>
          </Panel>
        </div>
        <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-2">
          <Card id="merch" title="Merchandising" color="#2563EB">
            <Row label="Retail price" value={money(line.retail)} />
            <Row label="Wholesale price" value={money(line.wholesale)} />
            <Row label="Margin" value={margin} />
            <Row label="Collection" value={line.collection} />
            <Row label="Delivery window" value={line.window} />
          </Card>
          <div className="space-y-4">
            <Card id="sales" title="Sales" color="#7C3AED">
              <div className="flex flex-wrap gap-1.5 border-t border-slate-100 px-5 py-3.5">
                {(line.channels || []).map((c) => <span key={c} className="rounded-md bg-slate-100 px-2 py-0.5 text-[13px] font-medium text-slate-700">{c}</span>)}
                {!line.channels && <span className="text-sm font-light italic text-slate-400">Add channels</span>}
              </div>
            </Card>
            <Card id="ops" title="Operations" color="#3FA878">
              <Row label="HTS code" value={line.hts} />
              <Row label="Country of origin" value={line.origin} />
              <Row label="UPC" value={line.upc} />
            </Card>
          </div>
          <div className="xl:col-span-2">
            <Card id="dev" title="Development details" color="#52525B" locked>
              <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-slate-100 p-5 lg:grid-cols-5">
                {[["Season", SEASON], ["Shape", style.shape], ["Factory", style.factory], ["Designer", style.designer], ["Project", style.project]].map(([k, v]) => (
                  <div key={k} className="min-w-0"><div className="text-[13px] text-slate-500">{k}</div><div className="mt-1 truncate text-sm font-medium text-slate-950">{v}</div></div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
