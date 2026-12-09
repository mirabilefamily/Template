import { useState } from "react";
import { RefreshCw, Check, Download, Sparkles } from "lucide-react";
import { toast } from "sonner";

const SyncButton = () => {
  const [state, setState] = useState("stale");
  const run = () => {
    if (state === "syncing") return;
    setState("syncing");
    setTimeout(() => { setState("fresh"); toast.success("Synced 637 POs from Fulfil"); }, 1600);
  };
  return (
    <div className="flex items-center gap-3">
      <span data-testid="sync-status" className="hidden items-center gap-2 text-[13px] text-slate-500 sm:inline-flex lg:hidden xl:inline-flex">
        <span className="relative flex h-2 w-2">
          {state === "stale" && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-60" />}
          <span className={`relative inline-flex h-2 w-2 rounded-full ${state === "fresh" ? "bg-emerald-500" : "bg-amber-500"}`} />
        </span>
        {state === "fresh" ? "Synced just now" : state === "syncing" ? "Syncing…" : "Stale · updated 31d ago"}
      </span>
      <button data-testid="refresh-fulfil-btn" onClick={run} className="ip-btn-ghost">
        {state === "fresh" ? <Check size={16} className="text-emerald-600" /> : <RefreshCw size={16} className={state === "syncing" ? "animate-spin" : ""} />}
        Refresh from Fulfil
      </button>
    </div>
  );
};

export const Header = () => (
  <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
    <div>
      <div className="flex items-center gap-3">
        <h1 data-testid="page-title" className="text-[28px] font-semibold leading-tight tracking-tight text-slate-950 sm:text-[32px]">Inbound Planner</h1>
        <span data-testid="dry-run-badge" className="rounded-full border border-dashed border-slate-300 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">Fulfil dry run</span>
      </div>
      <p className="mt-1 text-sm font-light text-slate-600">Open POs grouped to ship together, from packing list to freight quotes to award.</p>
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
      <SyncButton />
      <button data-testid="export-btn" onClick={() => toast("Manifest export queued")} className="ip-btn-ghost"><Download size={16} />Export</button>
      <button data-testid="run-optimizer-btn" onClick={() => toast.success("Optimizer found 2 new consolidation options")} className="ip-btn-ink"><Sparkles size={16} className="text-[#F0624D]" />Run optimizer</button>
    </div>
  </header>
);
