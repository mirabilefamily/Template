import { ChevronLeft, ChevronRight } from "lucide-react";
import { STYLES } from "../../data/dev";
import { Panel, Hat, META } from "./ui";
import { Stepper } from "./shared";

/* Top of the Product page and Tech pack: where you are, which style, which colorway */
export const StyleHeader = ({ step, style, cw, siblings, total, onBack, onProduct, onTechPack, onPick, onStyle, chipNote, sub, actions }) => {
  const idx = STYLES.findIndex((s) => s.id === style.id);
  const go = (d) => onStyle(STYLES[idx + d].id);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Stepper testId="style-crumbs" steps={[
          { label: "Dev List", sub: `${idx + 1} of ${total} styles`, onClick: onBack, testId: "crumb-devlist" },
          { label: "Product page", sub: style.id, on: step === "product", onClick: onProduct, testId: "crumb-product" },
          { label: "Tech pack", sub: step === "techpack" ? cw.name : `${siblings.length} ${siblings.length > 1 ? "colorways" : "colorway"}`, on: step === "techpack", onClick: onTechPack, testId: "crumb-techpack" },
        ]} />
        <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 text-sm" data-testid="style-pager">
          <button data-testid="style-prev" disabled={idx === 0} onClick={() => go(-1)} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-slate-700 transition-colors hover:bg-slate-50 disabled:text-slate-300 disabled:hover:bg-transparent"><ChevronLeft size={15} />Prev</button>
          <span className="border-x border-slate-200 px-3 font-medium text-slate-950">{idx + 1} <span className="font-light text-slate-400">/ {total}</span></span>
          <button data-testid="style-next" disabled={idx === total - 1} onClick={() => go(1)} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-slate-700 transition-colors hover:bg-slate-50 disabled:text-slate-300 disabled:hover:bg-transparent">Next<ChevronRight size={15} /></button>
        </div>
      </div>
      <Panel className="overflow-hidden" data-testid="style-header">
        <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <Hat color={cw.hex} shape={style.shape} className="h-16 w-16 shrink-0 rounded-xl" />
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold leading-tight sm:truncate sm:text-[28px] tracking-tight text-slate-950" data-testid="style-header-name">{style.name}</h1>
              <div className={`mt-0.5 ${META}`}><span className="font-mono font-medium text-slate-700">{style.id}</span> · {sub}</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-5 py-3">
          <span className="mr-1 text-[13px] text-slate-500">Colorways</span>
          {siblings.map((c) => (
            <button key={c.id} data-testid={`header-cw-${c.id}`} onClick={() => onPick(c.id)} className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors duration-200 ${c.id === cw.id ? "border-[#FBD5CD] bg-[#FFF1EE] font-medium text-slate-950" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"}`}>
              <span className="h-3.5 w-3.5 rounded-[4px] ring-1 ring-inset ring-black/10" style={{ background: c.hex }} />{c.name}
              <span className={`text-[13px] ${c.id === cw.id ? "text-[#C2412D]" : "font-light text-slate-500"}`}>{chipNote(c)}</span>
            </button>
          ))}
        </div>
      </Panel>
    </div>
  );
};

export const SideNav = ({ items, active, onChange, testPrefix, header }) => (
  <nav data-testid={`${testPrefix}-nav`} className="ip-noscroll -mx-4 flex gap-1 overflow-x-auto px-4 lg:sticky lg:top-6 lg:mx-0 lg:flex-col lg:px-0">
    {header}
    {items.map(({ id, label, icon: Icon, right }) => (
      <button key={id} data-testid={`${testPrefix}-nav-${id}`} onClick={() => onChange(id)} className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors duration-200 ${active === id ? "border border-slate-200 bg-white font-medium text-slate-950 shadow-[0_1px_2px_rgba(0,0,0,0.05)]" : "border border-transparent text-slate-600 hover:text-slate-950"}`}>
        <Icon size={16} className="shrink-0" /><span className="whitespace-nowrap lg:flex-1">{label}</span>{right}
      </button>
    ))}
  </nav>
);
