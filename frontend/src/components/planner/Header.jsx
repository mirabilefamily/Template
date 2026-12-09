import { useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw, Check, Download, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Mark, ease } from "./ui";

const Line = ({ children, delay }) => (
  <span className="block overflow-hidden pb-1">
    <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.9, ease, delay }}>
      {children}
    </motion.span>
  </span>
);

const SyncButton = () => {
  const [state, setState] = useState("stale");
  const run = () => {
    if (state === "syncing") return;
    setState("syncing");
    setTimeout(() => { setState("fresh"); toast.success("Synced 637 POs from Fulfil"); }, 1600);
  };
  return (
    <div className="flex items-center gap-3">
      <span data-testid="sync-status" className="hidden items-center gap-2 text-sm text-slate-600 sm:inline-flex">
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
  <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
    <div className="max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="mb-5 flex items-center gap-2.5">
        <Mark size={26} />
        <span className="text-sm font-semibold text-slate-900">Inbound Planner</span>
        <span className="text-slate-300">/</span>
        <span data-testid="dry-run-badge" className="rounded-full border border-dashed border-slate-300 px-2 py-0.5 text-[11px] font-medium text-slate-500">Fulfil dry run</span>
      </motion.div>
      <h1 className="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.035em] text-slate-950 sm:text-5xl">
        <Line delay={0.1}>Consolidate, bid and award</Line>
        <Line delay={0.22}><span className="text-slate-400">every inbound shipment.</span></Line>
      </h1>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.5 }} className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 md:text-base">
        Groups open POs that can ship together, then takes each group from packing list to freight quotes to a Fulfil supplier shipment.
      </motion.p>
    </div>
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4, ease }} className="flex flex-wrap items-center gap-2.5 lg:flex-nowrap">
      <SyncButton />
      <button data-testid="export-btn" onClick={() => toast("Manifest export queued")} className="ip-btn-ghost"><Download size={16} />Export</button>
      <button data-testid="run-optimizer-btn" onClick={() => toast.success("Optimizer found 2 new consolidation options")} className="ip-btn-ink"><Sparkles size={16} />Run optimizer</button>
    </motion.div>
  </header>
);
