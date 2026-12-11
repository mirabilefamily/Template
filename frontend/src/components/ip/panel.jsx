import { Check, ImagePlus, Info, Trash2 } from "lucide-react";
import { META } from "../dev/ui";
import { PhotoPick } from "./bits";
import { SheetTitle, SheetDescription } from "../ui/sheet";

/* One record layout for trademarks and copyrights:
   a title bar, a left rail (artwork, status, progress, facts) and a main column (tabs + content). */

const CHIP = { late: "bg-rose-50 text-rose-700", soon: "bg-amber-50 text-amber-800", done: "bg-emerald-50 text-emerald-700", quiet: "bg-slate-100 text-slate-600" };
export const DuePill = ({ tone, children, ...p }) => <span className={`inline-block shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-medium ${CHIP[tone] || "bg-slate-100 text-slate-700"}`} {...p}>{children}</span>;

export const PanelTitle = ({ eyebrow, title, number, chip, titleTestId }) => (
  <div className="border-b border-slate-200 bg-white px-6 pb-5 pt-6">
    <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">{eyebrow}</div>
    <SheetTitle className="mt-1.5 pr-24 text-xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-[26px]" data-testid={titleTestId}>{title}</SheetTitle>
    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2">
      <SheetDescription className="text-sm text-slate-600">{number}</SheetDescription>
      {chip}
    </div>
  </div>
);

export const PanelBody = ({ rail, children }) => (
  <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
    {rail}
    <div className="flex min-w-0 flex-none flex-col md:min-h-0 md:flex-1">{children}</div>
  </div>
);

/* Artwork frame: the mark or the photo, with change / remove on hover */
export const ArtFrame = ({ children, has, onPick, onRemove, pickTestId, removeTestId }) => (
  <div className="group relative aspect-square w-28 shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F6F6F7] md:w-full" data-testid="ip-panel-art">
    {children}
    <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1.5 transition-opacity duration-200 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
      {has && <button data-testid={removeTestId} onClick={onRemove} aria-label="Remove picture" title="Remove picture" className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white/95 text-slate-700 shadow-sm backdrop-blur transition-colors hover:text-rose-600"><Trash2 size={14} /></button>}
      <PhotoPick testId={pickTestId} onPick={onPick} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white/95 px-2.5 text-[13px] font-medium text-slate-900 shadow-sm backdrop-blur transition-colors hover:border-slate-400"><ImagePlus size={14} /><span className="hidden md:inline">{has ? "Change" : "Add picture"}</span></PhotoPick>
    </div>
  </div>
);

/* steps: [label, date?]; at = index of the current step; done = all finished; closed = a note instead */
export const Steps = ({ steps, at, done, closed }) => {
  if (closed) return <div className="flex items-start gap-2.5 rounded-xl bg-slate-100 px-3.5 py-3 text-[13px] text-slate-700" data-testid="ip-panel-steps"><Info size={15} className="mt-0.5 shrink-0" />{closed}</div>;
  return (
    <ol data-testid="ip-panel-steps">
      {steps.map(([label, when], i) => { const past = done || i < at; const now = !done && i === at; const last = i === steps.length - 1; return (
        <li key={label} className="relative flex items-start gap-3 pb-4 last:pb-0">
          {!last && <span className={`absolute left-[8.5px] top-[18px] h-full w-px ${done || i < at ? "bg-slate-900" : "bg-slate-200"}`} />}
          <span className={`relative z-10 mt-px flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full ${past ? "bg-slate-900 text-white" : now ? "bg-white ring-[5px] ring-inset ring-slate-900" : "bg-white ring-2 ring-inset ring-slate-200"}`}>{past && <Check size={11} strokeWidth={3} />}</span>
          <span className={`flex-1 text-[13px] leading-[20px] ${now || past ? "font-medium text-slate-950" : "text-slate-400"}`}>{label}</span>
          <span className="text-[12px] font-light leading-[20px] text-slate-500">{when || (now ? "Now" : "")}</span>
        </li>
      ); })}
    </ol>
  );
};

const RailLabel = ({ children }) => <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400">{children}</div>;

/* facts: [label, value, note?] */
export const Rail = ({ art, status, steps, facts, foot }) => (
  <aside className="shrink-0 border-b border-slate-200 bg-white p-5 md:w-[272px] md:overflow-y-auto md:border-b-0 md:border-r" data-testid="ip-panel-rail">
    <div className="flex items-start gap-4 md:block">
      {art}
      <div className="min-w-0 flex-1 md:mt-5"><RailLabel>Status</RailLabel>{status}</div>
    </div>
    <div className="mt-6"><RailLabel>Progress</RailLabel>{steps}</div>
    <div className="mt-6" data-testid="ip-panel-facts">
      <RailLabel>Key facts</RailLabel>
      <dl className="grid grid-cols-2 gap-x-5 md:block">{facts.filter(Boolean).map(([label, value, note]) => (
        <div key={label} className="border-t border-slate-100 py-2 text-[13px] md:flex md:items-baseline md:justify-between md:gap-3">
          <dt className="shrink-0 text-slate-500">{label}</dt>
          <dd className="min-w-0 font-medium text-slate-950 md:text-right"><span className="block truncate" title={typeof value === "string" ? value : undefined}>{value || <span className="font-light text-slate-400">Not set</span>}</span>{note && <span className="block truncate text-[12px] font-light text-slate-500">{note}</span>}</dd>
        </div>
      ))}</dl>
    </div>
    {foot && <p className="mt-5 border-t border-slate-100 pt-3 text-[12px] font-light text-slate-500" data-testid="ip-panel-foot">{foot}</p>}
  </aside>
);

export const PanelTabs = ({ tabs, value, onChange, testPrefix }) => (
  <div className="border-b border-slate-200 bg-white px-6">
    <div className="ip-noscroll -mb-px flex gap-6 overflow-x-auto" role="tablist">
      {tabs.map(([id, label, dot]) => <button key={id} role="tab" aria-selected={value === id} data-testid={`${testPrefix}-${id}`} onClick={() => onChange(id)} className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 py-3 text-sm transition-colors duration-200 ${value === id ? "border-slate-900 font-medium text-slate-950" : "border-transparent text-slate-500 hover:text-slate-950"}`}>{label}{dot && <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />}</button>)}
    </div>
  </div>
);
export const PanelContent = ({ children, tab }) => <div key={tab} className="space-y-7 px-6 py-6 md:flex-1 md:overflow-y-auto">{children}</div>;

export const ConfirmBar = ({ testId, onKeep, onDelete, children }) => (
  <div className="flex items-center gap-2 border-t border-rose-200 bg-rose-50 px-6 py-4" data-testid={testId}>
    <span className="min-w-0 flex-1 text-sm text-rose-900">{children}</span>
    <button data-testid={`${testId}-cancel`} onClick={onKeep} className="ip-btn-ghost shrink-0">Keep it</button>
    <button data-testid={`${testId}-delete`} onClick={onDelete} className="inline-flex h-[38px] shrink-0 items-center gap-2 rounded-[10px] bg-rose-600 px-3.5 text-sm font-medium text-white transition-colors hover:bg-rose-700"><Trash2 size={15} />Delete</button>
  </div>
);

export const DateChip = ({ due, late }) => { const m = new Date(`${due}T00:00:00`).toLocaleDateString("en-US", { month: "short" }); return <span className={`flex h-[52px] w-[52px] shrink-0 flex-col items-center justify-center rounded-xl ${late ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-950"}`}><span className="text-[10px] font-semibold uppercase leading-none tracking-[0.1em] opacity-70">{m}</span><span className="mt-1 font-display text-lg font-semibold leading-none">{+due.slice(8)}</span></span>; };
export { META };

/* What the filing office says, as the first thing on the Overview tab of every record */
const OFFICE_TONE = { ok: ["border-emerald-200 bg-emerald-50 hover:border-emerald-400", "text-emerald-900", "text-emerald-800/80"], issue: ["border-amber-200 bg-amber-50 hover:border-amber-400", "text-amber-900", "text-amber-800/80"], quiet: ["border-slate-200 bg-white hover:border-slate-400", "text-slate-900", "text-slate-500"] };
export const OfficeBanner = ({ tone = "quiet", label, text, onClick, testId }) => { const [box, main, soft] = OFFICE_TONE[tone] || OFFICE_TONE.quiet; return (
  <button data-testid={testId} onClick={onClick} className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors duration-200 ${box}`}>
    {tone === "ok" ? <Check size={16} className={`mt-0.5 shrink-0 ${main}`} /> : <Info size={16} className={`mt-0.5 shrink-0 ${main}`} />}
    <span className="min-w-0 flex-1"><span className={`block text-[12px] ${soft}`}>{label}</span><span className={`block text-sm font-medium ${main}`}>{text}</span></span>
    <span className={`mt-0.5 shrink-0 text-[13px] font-medium ${main}`}>Details</span>
  </button>
); };

/* A vertical timeline: newest first, a dot per entry */
export const Timeline = ({ rows }) => (
  <ol className="relative ml-1.5 space-y-4 border-l border-slate-200 pl-5">
    {rows.map((r, i) => (
      <li key={i} className="relative">
        <span className={`absolute -left-[25.5px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-[#F6F6F7] ${i === 0 ? "bg-slate-900" : "bg-slate-300"}`} />
        <div className="text-sm text-slate-900">{r.text}</div>
        <div className={META}>{[r.when, r.by].filter(Boolean).join(" · ")}</div>
      </li>
    ))}
  </ol>
);
