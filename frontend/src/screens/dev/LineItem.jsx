import { ArrowLeft, ChevronLeft, ChevronRight, Download, Lock, Check } from "lucide-react";
import { toast } from "sonner";
import { STYLES, SEASON, CHANNELS, SPEC, lineTodo } from "../../data/dev";
import { Panel, Hat, LABEL, META, NUM } from "../../components/dev/ui";

const money = (v) => (v > 0 ? `$${Number(v).toFixed(2)}` : null);
const Add = () => <span className="font-light italic text-slate-400">Add</span>;
const INPUT = "-mx-2 h-9 w-[calc(100%+1rem)] rounded-lg border border-transparent bg-transparent px-2 text-sm font-medium text-slate-950 outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:font-light placeholder:italic placeholder:text-slate-400 hover:border-slate-200 focus:border-slate-400 focus:bg-white focus:ring-4 focus:ring-slate-100";

const Stat = ({ label, value, id, i }) => (
  <div data-testid={`lineitem-stat-${id}`} className={`border-slate-100 px-5 py-4 ${i % 2 === 1 ? "border-l" : ""} ${i > 1 ? "max-lg:border-t" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
    <div className={LABEL}>{label}</div>
    <div className={`mt-2 ${value ? `${NUM} text-slate-950` : "text-lg"}`}>{value || <Add />}</div>
  </div>
);

const Group = ({ id, title, color, i, done, of, children }) => (
  <div data-testid={`lineitem-${id}`} className={`border-slate-100 px-5 py-5 ${i ? "max-lg:border-t lg:border-l" : ""}`}>
    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-800"><span className="h-2 w-2 rounded-full" style={{ background: color }} />{title}
      <span data-testid={`lineitem-${id}-progress`} className={`ml-auto flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium normal-case tracking-normal ${done === of ? "bg-emerald-50 text-emerald-700" : "bg-[#FFF1EE] text-[#C2412D]"}`}>{done === of && <Check size={11} strokeWidth={3} />}{done} of {of}</span>
    </div>
    <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2">{children}</div>
  </div>
);

const Edit = ({ id, label, value, onChange, prefix, wide, ...rest }) => (
  <label className={`block min-w-0 ${wide ? "col-span-2" : ""}`}>
    <span className={LABEL}>{label}</span>
    <span className="relative block">
      {prefix && value !== "" && value != null && <span className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-950">{prefix}</span>}
      <input data-testid={`lineitem-edit-${id}`} value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="Add" className={`${INPUT} ${value === "" || value == null ? "!border-dashed !border-[#F3B5A9] bg-[#FFF8F6]" : ""} ${prefix && value !== "" && value != null ? "pl-[18px]" : ""}`} {...rest} />
    </span>
  </label>
);

const Read = ({ label, value }) => (
  <div className="min-w-0"><div className={LABEL}>{label}</div><div className="mt-1 truncate text-sm font-medium text-slate-950">{value}</div></div>
);

export default function LineItem({ cwId, ids, cws, line, lines, onEdit, onBack, onPick }) {
  const approved = cws.filter((c) => c.stage === "approved");
  const items = ids ? ids.map((id) => approved.find((c) => c.id === id)).filter(Boolean) : approved;
  const idx = items.findIndex((c) => c.id === cwId);
  const cw = approved.find((c) => c.id === cwId);
  const style = STYLES.find((s) => s.id === cw.styleId);
  const siblings = approved.filter((c) => c.styleId === cw.styleId);
  const margin = line.retail > 0 && line.wholesale > 0 ? `${Math.round((1 - line.wholesale / line.retail) * 100)}%` : null;
  const todo = lineTodo(line);
  const missing = todo.filter(([, ok]) => !ok).map(([l]) => l);
  const doneN = todo.length - missing.length;
  const price = (k) => (v) => onEdit({ [k]: v === "" ? undefined : Number(v) });
  const channels = line.channels || [];
  const more = approved.filter((c) => c.id !== cw.id && (line.collection ? (lines[c.id] || {}).collection === line.collection : true));
  const pager = "flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-slate-700 transition-colors hover:bg-slate-50 disabled:text-slate-300 disabled:hover:bg-transparent";
  return (
    <div className="mx-auto max-w-[1180px] space-y-4" data-testid="lineitem-page">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button data-testid="lineitem-back" onClick={onBack} className="ip-btn-ghost"><ArrowLeft size={15} />Line Sheet</button>
        {idx >= 0 && (
          <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 text-sm" data-testid="lineitem-pager">
            <button data-testid="lineitem-prev" disabled={idx === 0} onClick={() => onPick(items[idx - 1].id)} className={pager}><ChevronLeft size={15} />Prev</button>
            <span className="border-x border-slate-200 px-3 font-medium text-slate-950" data-testid="lineitem-position">{idx + 1} <span className="font-light text-slate-400">/ {items.length}</span></span>
            <button data-testid="lineitem-next" disabled={idx === items.length - 1} onClick={() => onPick(items[idx + 1].id)} className={pager}>Next<ChevronRight size={15} /></button>
          </div>
        )}
      </div>

      <Panel className="overflow-hidden" data-testid="lineitem-header">
        <div className="grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)]">
          <div className="flex items-center justify-center bg-[#EDEBE6]" data-testid="lineitem-photo"><Hat color={cw.hex} shape={style.shape} className="h-44 w-44 md:h-auto md:w-full" /></div>
          <div className="flex min-w-0 flex-col border-slate-100 md:border-l">
            <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className={META}>Line sheet item · {SEASON}{line.collection ? ` · ${line.collection}` : ""}</div>
                  <h1 className="mt-1 text-2xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-[30px]" data-testid="lineitem-name">{style.name}</h1>
                </div>
                <button data-testid="lineitem-export" onClick={() => toast.success(`${style.name} · ${cw.name} exported`)} className="ip-btn-ghost"><Download size={15} />Export item</button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {siblings.map((c) => (
                  <button key={c.id} data-testid={`lineitem-cw-${c.id}`} onClick={() => onPick(c.id)} className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors duration-200 ${c.id === cw.id ? "border-[#FBD5CD] bg-[#FFF1EE] font-medium text-slate-950" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"}`}>
                    <span className="h-3.5 w-3.5 rounded-[4px] ring-1 ring-inset ring-black/10" style={{ background: c.hex }} />{c.name}
                  </button>
                ))}
                <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[13px] text-slate-700" data-testid="lineitem-sku">{cw.sku || "SKU not assigned"}</span>
                <span className="rounded-md bg-emerald-50 px-2 py-1 text-[13px] font-medium text-emerald-700">Approved</span>
              </div>
            </div>
            <div className="grid grid-cols-2 border-t border-slate-100 lg:grid-cols-4">
              <Stat i={0} id="retail" label="Retail price" value={money(line.retail)} />
              <Stat i={1} id="wholesale" label="Wholesale price" value={money(line.wholesale)} />
              <Stat i={2} id="margin" label="Margin" value={margin} />
              <div data-testid="lineitem-ready" className="border-l border-slate-100 px-5 py-4 max-lg:border-t">
                <div className={LABEL}>Ready to sell</div>
                <div className={`mt-2 ${NUM} ${missing.length ? "text-slate-950" : "text-emerald-700"}`} data-testid="lineitem-ready-count">{doneN}<span className="text-lg font-normal text-slate-400"> / {todo.length}</span></div>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="ip-bar h-full rounded-full transition-[width] duration-500" style={{ width: `${(doneN / todo.length) * 100}%` }} /></div>
              </div>
            </div>
          </div>
        </div>
        {missing.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-[#FFF8F6] px-5 py-3 text-[13px] text-slate-700" data-testid="lineitem-missing">
            Still needed before it can sell:
            {missing.map((m) => <span key={m} className="rounded-md border border-[#FBD5CD] bg-white px-2 py-0.5 font-medium text-[#C2412D]">{m}</span>)}
          </div>
        ) : (
          <div className="flex items-center gap-2 border-t border-slate-100 bg-emerald-50/70 px-5 py-3 text-[13px] font-medium text-emerald-700" data-testid="lineitem-complete"><Check size={14} />Everything is filled in. This item is ready to sell.</div>
        )}
      </Panel>

      <Panel className="overflow-hidden" data-testid="lineitem-details">
        <div className={`flex items-center justify-between border-b border-slate-100 px-5 py-3 ${META}`}><span className="text-base font-semibold text-slate-950">Department details</span>Click a value to edit</div>
        <div className="grid grid-cols-1 lg:grid-cols-3">
          <Group i={0} id="merch" title="Merchandising" color="#2563EB" of={4} done={[line.retail > 0, line.wholesale > 0, line.collection, line.window].filter(Boolean).length}>
            <Edit id="retail" label="Retail price" value={line.retail} onChange={price("retail")} prefix="$" type="number" min="0" step="0.5" />
            <Edit id="wholesale" label="Wholesale price" value={line.wholesale} onChange={price("wholesale")} prefix="$" type="number" min="0" step="0.5" />
            <Edit id="collection" label="Collection" value={line.collection} onChange={(v) => onEdit({ collection: v })} />
            <Edit id="window" label="Delivery window" value={line.window} onChange={(v) => onEdit({ window: v })} />
          </Group>
          <Group i={1} id="sales" title="Sales" color="#7C3AED" of={1} done={channels.length ? 1 : 0}>
            <div className="col-span-2">
              <div className={LABEL}>Channel availability</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {CHANNELS.map((c) => {
                  const on = channels.includes(c);
                  return <button key={c} data-testid={`lineitem-channel-${c.toLowerCase()}`} onClick={() => onEdit({ channels: on ? channels.filter((x) => x !== c) : [...channels, c] })} className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[13px] transition-colors duration-200 ${on ? "border-slate-900 bg-slate-900 font-medium text-white" : "border-dashed border-slate-300 text-slate-500 hover:border-slate-500 hover:text-slate-950"}`}>{on && <Check size={12} strokeWidth={3} />}{c}</button>;
                })}
              </div>
              <div className={`mt-2 ${META}`}>{channels.length ? `Sold in ${channels.length} of ${CHANNELS.length} channels` : "Pick at least one channel"}</div>
            </div>
          </Group>
          <Group i={2} id="ops" title="Operations" color="#3FA878" of={3} done={[line.hts, line.origin, line.upc].filter(Boolean).length}>
            <Edit id="hts" label="HTS code" value={line.hts} onChange={(v) => onEdit({ hts: v })} />
            <Edit id="origin" label="Country of origin" value={line.origin} onChange={(v) => onEdit({ origin: v })} />
            <Edit id="upc" label="UPC" value={line.upc} onChange={(v) => onEdit({ upc: v })} wide inputMode="numeric" />
          </Group>
        </div>
        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-5" data-testid="lineitem-dev">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-800">
            <span className="h-2 w-2 rounded-full bg-slate-500" />Product details
            <span className={`ml-auto flex items-center gap-1.5 normal-case tracking-normal ${META}`}><Lock size={12} />From Development · read-only</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-5">
            {[["Season", SEASON], ["Shape", style.shape], ["Factory", style.factory], ["Designer", style.designer], ["Project", style.project], ...SPEC[style.shape]].map(([k, v]) => <Read key={k} label={k} value={v} />)}
          </div>
        </div>
      </Panel>

      {more.length > 0 && (
        <div data-testid="lineitem-more">
          <div className="mb-3 flex items-baseline justify-between"><h2 className="text-base font-semibold text-slate-950">{line.collection ? `More from ${line.collection}` : "More on the sheet"}</h2><span className={META}>{more.length} {more.length === 1 ? "item" : "items"}</span></div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {more.slice(0, 4).map((c) => {
              const st = STYLES.find((x) => x.id === c.styleId);
              const l = lines[c.id] || {};
              return (
                <button key={c.id} data-testid={`lineitem-more-${c.id}`} onClick={() => { onPick(c.id); window.scrollTo({ top: 0 }); }} className="overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_24px_-16px_rgba(24,24,27,0.3)]">
                  <div className="flex justify-center bg-[#EDEBE6]"><Hat color={c.hex} shape={st.shape} className="h-28 w-28" /></div>
                  <div className="p-3">
                    <div className="truncate text-sm font-medium text-slate-950">{st.name}</div>
                    <div className={`flex items-center justify-between gap-2 ${META}`}><span className="truncate">{c.name}</span><span className="shrink-0 font-normal text-slate-800">{money(l.retail) || "No price"}</span></div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
