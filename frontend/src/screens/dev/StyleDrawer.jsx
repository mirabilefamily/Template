import { ArrowUpRight, FileText, PanelsTopLeft } from "lucide-react";
import { STYLES, stageOf } from "../../data/dev";
import { Hat, LABEL, META } from "../../components/dev/ui";
import { StageCard } from "../../components/dev/shared";
import { Messages } from "../../components/dev/Messages";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "../../components/ui/sheet";

export default function StyleDrawer({ open, cws, onClose, onPick, onMove, onProduct, onTechPack, onMessages }) {
  const cw = open && cws.find((c) => c.id === open);
  const style = cw && STYLES.find((s) => s.id === cw.styleId);
  const siblings = cw ? cws.filter((c) => c.styleId === cw.styleId) : [];
  return (
    <Sheet open={!!cw} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" data-testid="style-drawer" data-lenis-prevent className="ip-root flex w-full flex-col gap-0 overflow-hidden border-slate-200 bg-[#FAFAFA] p-0 sm:max-w-[560px]">
        {cw && (
          <>
            <div className="border-b border-slate-200 bg-white px-6 py-5">
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">Style · {style.id}</div>
              <SheetTitle className="mt-1 text-2xl font-semibold tracking-tight text-slate-950" data-testid="drawer-style-name">{style.name}</SheetTitle>
              <SheetDescription className={`mt-1 ${META}`}>FW27 · {style.shape} · {siblings.length} {siblings.length > 1 ? "colorways" : "colorway"} · From concept {style.concept}</SheetDescription>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              <div>
                <div className={`mb-2 ${LABEL}`}>Colorways · {siblings.length}</div>
                <div className="flex flex-wrap gap-2">
                  {siblings.map((c) => (
                    <button key={c.id} data-testid={`drawer-cw-${c.id}`} onClick={() => onPick(c.id)} className={`flex items-center gap-3 rounded-xl border bg-white p-2 pr-4 text-left transition-colors duration-200 ${c.id === cw.id ? "border-[#EC6B5A] ring-2 ring-[#FBD5CD]" : "border-slate-200 hover:border-slate-300"}`}>
                      <Hat color={c.hex} shape={style.shape} className="h-10 w-10 rounded-lg" />
                      <span><span className="block text-sm font-medium text-slate-950">{c.name}</span><span className={`block ${META}`}>{stageOf(c.stage).label}</span></span>
                    </button>
                  ))}
                </div>
              </div>
              <StageCard cw={cw} style={style} onMove={onMove} compact />
              <Messages style={style} idPrefix="drawer-msg" onOpenAll={onMessages} />
            </div>
            <div className="grid grid-cols-2 gap-3 border-t border-slate-200 bg-white p-4">
              <button data-testid="drawer-product-btn" onClick={() => onProduct(style.id, cw.id)} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition-colors hover:border-slate-400">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700"><PanelsTopLeft size={16} /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-950">Product page</span><span className={`block truncate ${META}`}>Details, images, samples</span></span>
                <ArrowUpRight size={15} className="text-slate-400" />
              </button>
              <button data-testid="drawer-techpack-btn" onClick={() => onTechPack(style.id, cw.id)} className="flex items-center gap-3 rounded-xl bg-slate-900 p-3 text-left text-white transition-colors hover:bg-slate-800">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10"><FileText size={16} /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-medium">Tech pack</span><span className="block truncate text-[13px] font-light text-white/60">{cw.name}</span></span>
                <ArrowUpRight size={15} className="text-white/50" />
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
