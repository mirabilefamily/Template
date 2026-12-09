import { Briefcase, Target, Boxes, ClipboardList, Truck, PackageCheck, Inbox, Lightbulb, Shirt, Settings, ChevronDown, Search, Sparkles, Bell } from "lucide-react";

const NAV = [
  { items: [["Business Plan", Briefcase], ["Forecast Goals", Target]] },
  { title: "Reporting", items: [["Inventory", Boxes], ["Open Sales Orders", ClipboardList], ["Open Purchase Orders", Truck]] },
  { title: "Operations", items: [["Inbound Planner", PackageCheck, true]] },
  { title: "Product Development", items: [["Needs me", Inbox], ["Concepts", Lightbulb], ["Development", Shirt]] },
];

export const Sidebar = () => (
  <aside data-testid="shell-sidebar" className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col bg-[#111111] text-white lg:flex">
    <div className="border-b border-white/10 px-8 py-8">
      <div className="text-[30px] font-bold italic leading-none tracking-tight">GOORIN<span className="ml-1 align-bottom text-base font-semibold text-[#F0624D]">OS</span></div>
    </div>
    <nav className="flex-1 space-y-5 overflow-y-auto px-4 py-5">
      {NAV.map((g, i) => (
        <div key={i}>
          {g.title && <div className="flex items-center justify-between px-3 pb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">{g.title}<ChevronDown size={13} /></div>}
          {g.items.map(([label, Icon, on]) => (
            <div key={label} data-testid={`nav-${label.toLowerCase().replace(/\s/g, "-")}`} className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] ${on ? "bg-white/[0.07] font-medium text-white" : "text-white/60"}`}>
              {on && <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-[#F0624D]" />}
              <Icon size={17} />{label}
            </div>
          ))}
        </div>
      ))}
    </nav>
    <div className="flex items-center gap-3 border-t border-white/10 px-7 py-5 text-[15px] text-white/60"><Settings size={17} />Settings</div>
  </aside>
);

export const TopBar = () => (
  <div data-testid="shell-topbar" className="sticky top-0 z-30 hidden h-16 items-center gap-6 border-b border-slate-200 bg-white px-7 lg:flex">
    <div className="flex items-center gap-2 text-sm font-medium text-slate-900"><PackageCheck size={15} className="text-slate-500" />Inbound Planner</div>
    <div className="mx-auto flex h-10 w-full max-w-[540px] items-center gap-2.5 rounded-lg border border-slate-200 px-3.5 text-sm text-slate-400">
      <Search size={15} />Search accounts, items, orders…<span className="ml-auto rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">⌘K</span>
    </div>
    <div className="ip-btn-coral flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium"><Sparkles size={15} className="text-[#F0624D]" />AI Assist</div>
    <Bell size={18} className="text-slate-500" />
    <div className="flex items-center gap-2.5 border-l border-slate-200 pl-5">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">RM</span>
      <div className="leading-tight"><div className="text-sm font-medium text-slate-900">Ryan Mirabile</div><div className="text-xs text-slate-500">Admin</div></div>
    </div>
  </div>
);
