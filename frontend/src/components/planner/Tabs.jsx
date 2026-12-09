import { motion } from "framer-motion";
import { LayoutDashboard, Layers, Columns3, Gavel, Settings } from "lucide-react";

export const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "recommendations", label: "Recommendations", icon: Layers, count: 14 },
  { id: "groups", label: "Groups", icon: Columns3, count: 9 },
  { id: "bids", label: "Bid & award", icon: Gavel, count: 3 },
  { id: "automation", label: "Settings", icon: Settings },
];

export const Tabs = ({ active, onChange }) => (
  <nav className="ip-noscroll -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0" data-testid="planner-tabs">
    <div className="inline-flex min-w-max items-center gap-1 rounded-xl bg-[#ECECEF] p-1">
      {TABS.map(({ id, label, icon: Icon, count }) => {
        const on = active === id;
        return (
          <button
            key={id}
            data-testid={`tab-${id}`}
            onClick={() => onChange(id)}
            className={`relative flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm transition-colors duration-200 ${on ? "font-medium text-slate-950" : "text-slate-600 hover:text-slate-950"}`}
          >
            {on && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.04)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <Icon size={15} className="relative" />
            <span className="relative">{label}</span>
            {count != null && (
              <span className={`relative min-w-[22px] rounded-full px-1.5 py-0.5 text-center text-[11px] font-medium leading-none ${on ? "bg-slate-900 text-white" : "bg-white text-slate-600"}`}>{count}</span>
            )}
          </button>
        );
      })}
    </div>
  </nav>
);
