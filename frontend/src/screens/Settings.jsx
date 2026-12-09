import { useState } from "react";
import { motion } from "framer-motion";
import { Workflow, SlidersHorizontal, Ship, Factory, Mail, MapPin } from "lucide-react";
import { ease } from "../components/planner/ui";
import { AutomationSection } from "../components/planner/settings/AutomationSection";
import { LocationsSection } from "../components/planner/settings/LocationsSection";
import { GroupingSection } from "../components/planner/settings/GroupingSection";
import { ForwardersSection, SuppliersSection, InboxSection } from "../components/planner/settings/DirectorySections";

const SECTIONS = [
  { group: "Planning" },
  { id: "locations", label: "Locations", note: "7 selected · 2 destinations", icon: MapPin, C: LocationsSection },
  { id: "grouping", label: "Grouping rules", note: "± 7 days · 75% fill", icon: SlidersHorizontal, C: GroupingSection },
  { id: "suppliers", label: "Suppliers", note: "1 missing an email", icon: Factory, C: SuppliersSection, warn: true },
  { group: "Inbound workflow" },
  { id: "forwarders", label: "Forwarders", note: "4 receiving requests", icon: Ship, C: ForwardersSection },
  { id: "inbox", label: "Quote inbox", note: "Dry run is on", icon: Mail, C: InboxSection },
  { id: "automation", label: "Automation", note: "4 of 5 rules running", icon: Workflow, C: AutomationSection },
];

export default function Settings() {
  const [active, setActive] = useState("locations");
  const Section = SECTIONS.find((s) => s.id === active).C;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
      <nav data-testid="settings-nav" className="ip-noscroll -mx-4 flex gap-1 overflow-x-auto px-4 lg:sticky lg:top-24 lg:mx-0 lg:flex-col lg:px-0">
        {SECTIONS.map(({ group, id, label, note, icon: Icon, warn }) => {
          if (group) return <div key={group} className="hidden px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 first:pt-0 lg:block">{group}</div>;
          const on = active === id;
          return (
            <button key={id} data-testid={`settings-nav-${id}`} onClick={() => setActive(id)} className={`relative flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-200 ${on ? "text-slate-950" : "text-slate-600 hover:text-slate-950"}`}>
              {on && <motion.span layoutId="settings-nav-pill" className="absolute inset-0 rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <Icon size={16} className="relative shrink-0" />
              <span className="relative min-w-0">
                <span className="block whitespace-nowrap text-sm font-medium">{label}</span>
                <span className={`hidden whitespace-nowrap text-xs font-light lg:block ${warn ? "text-amber-700" : "text-slate-500"}`}>{note}</span>
              </span>
            </button>
          );
        })}
      </nav>
      <motion.div key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease }} data-testid={`settings-section-${active}`} className="min-w-0">
        <Section />
      </motion.div>
    </div>
  );
}
