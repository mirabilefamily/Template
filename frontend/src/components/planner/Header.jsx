import { useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw, Check, Download, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Mark, ease } from "./ui";

const SyncButton = () => {
  const [state, setState] = useState("stale");
  const run = () => {
    if (state === "syncing") return;
    setState("syncing");
    setTimeout(() => { setState("fresh"); toast.success("Synced 637 POs from Fulfil"); }, 1600);
  };
  return (
    <div className="flex items-center gap-3">
      <span data-testid="sync-status" className="hidden items-center gap-2 text-[13px] text-slate-600 md:inline-flex">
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
  <motion.header initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
    <div className="flex items-center gap-3">
      <Mark size={34} />
      <div className="leading-none">
        <div data-testid="brand-name" className="font-display text-[26px] font-semibold text-slate-950">Kayden</div>
        <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Inbound Planner</div>
      </div>
      <span data-testid="dry-run-badge" className="ml-2 rounded-full border border-dashed border-[#BFA15F] px-2.5 py-0.5 text-[11px] font-medium text-indigo-700">Fulfil dry run</span>
    </div>
    <div className="flex flex-wrap items-center gap-2.5">
      <SyncButton />
      <button data-testid="export-btn" onClick={() => toast("Manifest export queued")} className="ip-btn-ghost"><Download size={16} />Export</button>
      <button data-testid="run-optimizer-btn" onClick={() => toast.success("Optimizer found 2 new consolidation options")} className="ip-btn-ink"><Sparkles size={16} className="text-[#D9BF7E]" />Run optimizer</button>
    </div>
  </motion.header>
);
