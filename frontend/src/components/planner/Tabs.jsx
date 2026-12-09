import { motion } from "framer-motion";
import { LayoutDashboard, Layers, Columns3, Gavel, Workflow } from "lucide-react";

export const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "recommendations", label: "Recommendations", icon: Layers, count: 14 },
  { id: "groups", label: "Groups", icon: Columns3, count: 9 },
  { id: "bids", label: "Bid & award", icon: Gavel, count: 3 },
  { id: "automation", label: "Automation", icon: Workflow },
];

export const Tabs = ({ active, onChange }) => (
  <nav className="ip-noscroll -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0" data-testid="planner-tabs">
    <div className="inline-flex min-w-max items-center gap-1 rounded-full border border-slate-200 bg-[#FFFEFB]/80 p-1 shadow-[0_1px_2px_rgba(24,24,27,0.04)] backdrop-blur">
      {TABS.map(({ id, label, icon: Icon, count }) => {
        const on = active === id;
        return (
          <button
            key={id}
            data-testid={`tab-${id}`}
            onClick={() => onChange(id)}
            className={`relative flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 ${on ? "text-slate-950" : "text-slate-600 hover:text-slate-900"}`}
          >
            {on && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <Icon size={15} className="relative" />
            <span className="relative">{label}</span>
            {count != null && (
              <span className={`relative rounded-md px-1.5 font-mono text-[11px] ${on ? "bg-slate-100 text-slate-700" : "bg-white text-slate-500"}`}>{count}</span>
            )}
          </button>
        );
      })}
    </div>
  </nav>
);
