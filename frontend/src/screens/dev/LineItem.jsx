import { ArrowLeft, ChevronLeft, ChevronRight, Download, Lock } from "lucide-react";
import { toast } from "sonner";
import { STYLES, LINE, SEASON } from "../../data/dev";
import { Panel, Hat, LABEL, META, NUM } from "../../components/dev/ui";

const money = (v) => (v == null ? null : `$${v.toFixed(2)}`);
const Add = ({ children = "Add" }) => <span className="font-light italic text-slate-400">{children}</span>;

const Stat = ({ label, value, id, i }) => (
  <div data-testid={`lineitem-stat-${id}`} className={`border-slate-100 px-5 py-4 ${i % 2 === 1 ? "border-l" : ""} ${i > 1 ? "max-lg:border-t" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
    <div className={LABEL}>{label}</div>
    <div className={`mt-2 ${value ? `${NUM} text-slate-950` : "text-lg"}`}>{value || <Add />}</div>
  </div>
);

const Group = ({ id, title, color, i, children }) => (
  <div data-testid={`lineitem-${id}`} className={`border-slate-100 px-5 py-5 ${i ? "max-lg:border-t lg:border-l" : ""}`}>
    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-800"><span className="h-2 w-2 rounded-full" style={{ background: color }} />{title}</div>
    <div className="mt-4 space-y-4">{children}</div>
  </div>
);

const Field = ({ label, value, children }) => (
  <div className="min-w-0"><div className={LABEL}>{label}</div><div className="mt-1 truncate text-sm font-medium text-slate-950">{children || value || <Add />}</div></div>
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
  const missing = todo.filter(([, v]) => !v).map(([l]) => l);
  const doneN = todo.length - missing.length;
  const pager = "flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-slate-700 transition-colors hover:bg-slate-50 disabled:text-slate-300 disabled:hover:bg-transparent";
  return (
    <div className="mx-auto max-w-[1180px] space-y-4" data-testid="lineitem-page">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button data-testid="lineitem-back" onClick={onBack} className="ip-btn-ghost"><ArrowLeft size={15} />Line Sheet</button>
        <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 text-sm" data-testid="lineitem-pager">
          <button data-testid="lineitem-prev" disabled={idx === 0} onClick={() => onPick(items[idx - 1].id)} className={pager}><ChevronLeft size={15} />Prev</button>
          <span className="border-x border-slate-200 px-3 font-medium text-slate-950">{idx + 1} <span className="font-light text-slate-400">/ {items.length}</span></span>
          <button data-testid="lineitem-next" disabled={idx === items.length - 1} onClick={() => onPick(items[idx + 1].id)} className={pager}>Next<ChevronRight size={15} /></button>
        </div>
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
        {missing.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-[#FFF8F6] px-5 py-3 text-[13px] text-slate-700" data-testid="lineitem-missing">
            Still needed before it can sell:
            {missing.map((m) => <span key={m} className="rounded-md border border-[#FBD5CD] bg-white px-2 py-0.5 font-medium text-[#C2412D]">{m}</span>)}
          </div>
        )}
      </Panel>

      <Panel className="overflow-hidden" data-testid="lineitem-details">
        <div className="grid grid-cols-1 lg:grid-cols-3">
          <Group i={0} id="merch" title="Merchandising" color="#2563EB">
            <Field label="Collection" value={line.collection} />
            <Field label="Delivery window" value={line.window} />
          </Group>
          <Group i={1} id="sales" title="Sales" color="#7C3AED">
            <Field label="Channel availability">
              {line.channels ? <span className="flex flex-wrap gap-1.5 whitespace-normal">{line.channels.map((c) => <span key={c} className="rounded-md bg-slate-100 px-2 py-0.5 text-[13px] font-medium text-slate-700">{c}</span>)}</span> : null}
            </Field>
          </Group>
          <Group i={2} id="ops" title="Operations" color="#3FA878">
            <div className="grid grid-cols-2 gap-4"><Field label="HTS code" value={line.hts} /><Field label="Country of origin" value={line.origin} /></div>
            <Field label="UPC" value={line.upc} />
          </Group>
        </div>
        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-5" data-testid="lineitem-dev">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-800">
            <span className="h-2 w-2 rounded-full bg-slate-500" />Development details
            <span className={`ml-auto flex items-center gap-1.5 normal-case tracking-normal ${META}`}><Lock size={12} />Read-only</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-5">
            <Field label="Season" value={SEASON} /><Field label="Shape" value={style.shape} /><Field label="Factory" value={style.factory} /><Field label="Designer" value={style.designer} /><Field label="Project" value={style.project} />
          </div>
        </div>
      </Panel>
    </div>
  );
}
