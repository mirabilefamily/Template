import { useState } from "react";
import { Check, ChevronDown, Crown, Feather, Hexagon, ImagePlus, MoreHorizontal, Send } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { IP_BUCKETS, PROGRESS, TM_STATUS, ipDate, ipDays, ipRel, isLate } from "../../data/ip";
import { META } from "../dev/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

export const LOGO = { castle: Crown, bird: Feather, shape: Hexagon };
/* Placeholder for the mark's artwork: a glyph for logos, the first letter for wordmarks */
/* The GOORIN wordmark with its trapezoid, drawn in type so no image file is needed */
export const Wordmark = ({ size = 9 }) => <span className="flex items-start font-black leading-none tracking-[-0.06em] text-slate-950" style={{ fontSize: size }}>GOORIN<span className="ml-[0.08em] mt-[0.12em] inline-block bg-slate-950" style={{ width: "0.6em", height: "0.3em", clipPath: "polygon(0 0, 100% 0, 78% 100%, 0 100%)" }} /></span>;
export const MarkTile = ({ mark, size = "h-10 w-10", icon = 18 }) => {
  const Icon = LOGO[mark.logo];
  return <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white text-slate-900 ${size}`}>{mark.photo ? <img src={mark.photo} alt={mark.mark} className="h-full w-full object-cover" /> : mark.logo === "goorin" ? <Wordmark size={icon * 0.5} /> : Icon ? <Icon size={icon} /> : <span className="font-display font-semibold" style={{ fontSize: icon }}>{mark.mark.replace(/[^A-Za-z]/g, "")[0]}</span>}</span>;
};

const STATUS = { Registered: "bg-emerald-50 text-emerald-700", Granted: "bg-emerald-50 text-emerald-700", Pending: "bg-amber-50 text-amber-800", Allowed: "bg-sky-50 text-sky-800", Refused: "bg-rose-50 text-rose-700", Inactive: "bg-slate-100 text-slate-600", Published: "bg-indigo-50 text-indigo-700" };
export const IpStatus = ({ status, ...rest }) => <span className={`inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-[13px] font-medium ${STATUS[status]}`} {...rest}>{status}</span>;

const TONE = { "Not started": "bg-white text-slate-700", "Sent to counsel": "bg-amber-50 text-amber-800 border-amber-200", Filed: "bg-indigo-50 text-indigo-700 border-indigo-200", Done: "bg-emerald-50 text-emerald-700 border-emerald-200" };
export const ProgressPick = ({ value, onChange, testId }) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger data-testid={testId} aria-label="Progress" className={`h-8 w-[150px] shrink-0 gap-1 rounded-lg border-slate-200 text-[13px] font-medium ${TONE[value]}`}><SelectValue /></SelectTrigger>
    <SelectContent>{PROGRESS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
  </Select>
);

const STATUS_RING = { Registered: "border-emerald-200", Pending: "border-amber-200", Allowed: "border-sky-200", Refused: "border-rose-200", Inactive: "border-slate-200", Published: "border-indigo-200" };
export const StatusPick = ({ value, onChange, testId }) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger data-testid={testId} aria-label="Status" className={`h-8 w-auto shrink-0 gap-1.5 rounded-lg px-2.5 text-[13px] font-medium ${STATUS[value]} ${STATUS_RING[value]}`}><SelectValue /></SelectTrigger>
    <SelectContent>{TM_STATUS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
  </Select>
);

export const DueText = ({ d }) => {
  const n = ipDays(d.due);
  const tone = d.progress === "Done" ? "text-slate-500" : n < 0 ? "text-rose-700" : n <= 30 ? "text-amber-700" : "text-slate-950";
  return <span className="w-32 shrink-0 whitespace-nowrap text-right"><span className={`block text-sm font-medium ${tone}`}>{ipDate(d.due)}</span><span className={`block ${isLate(d) ? "text-[13px] font-medium text-rose-700" : META}`}>{d.progress === "Done" ? "done" : ipRel(d.due)}</span></span>;
};

/* One deadline: date tile, what and whose it is, the next action, and how far away it is */
export const DeadlineRow = ({ d, api }) => { const late = isLate(d); const n = ipDays(d.due); const waiting = d.approval && d.approval !== "approved"; return (
  <div data-testid={`ip-dl-${d.id}`} className="flex flex-wrap items-center gap-x-3.5 gap-y-2 border-t border-slate-100 px-5 py-3 transition-colors duration-200 hover:bg-slate-50/70">
    <span className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl ${late ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-950"}`}><span className="text-[10px] font-semibold uppercase leading-none tracking-[0.1em] opacity-70">{ipDate(d.due).split(" ")[0]}</span><span className="mt-1 font-display text-base font-semibold leading-none">{+d.due.slice(8)}</span></span>
    <button data-testid={`ip-dl-open-${d.id}`} onClick={() => api.open(d.mark.id)} className="min-w-[180px] flex-1 text-left"><span className="block truncate text-sm font-medium text-slate-950">{d.mark.mark} <span className="font-light text-slate-500">· {d.mark.country}</span></span><span className={`block truncate ${META}`}><span className="font-normal text-slate-700">{d.kind}</span> · {d.mark.reg} · {ipDate(d.due)}</span></button>
    {waiting && <span data-testid={`ip-dl-approval-${d.id}`} className={`hidden rounded-md px-2 py-0.5 text-[13px] font-medium sm:inline ${d.approval === "needs" ? "bg-amber-50 text-amber-800" : "bg-indigo-50 text-indigo-700"}`}>{d.approval === "needs" ? "Needs approval" : "Approval requested"}</span>}
    {waiting ? <button data-testid={`ip-approve-${d.id}`} onClick={() => api.setApproval(d.mark.id, d.id, "approved")} className="ip-btn-ink !h-9 w-[150px] justify-center !px-3 !text-[13px]"><Check size={13} />Approve</button> : <ProgressPick testId={`ip-dl-progress-${d.id}`} value={d.progress} onChange={(p) => api.setProgress(d.mark.id, d.id, p)} />}
    <span className={`w-[112px] shrink-0 rounded-full px-2.5 py-1 text-center text-[12px] font-medium ${d.progress === "Done" ? "bg-emerald-50 text-emerald-700" : late ? "bg-rose-50 text-rose-700" : n <= 30 ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-700"}`}>{d.progress === "Done" ? "Done" : late ? `${-n} days late` : ipRel(d.due)}</span>
  </div>
); };

/* Deadlines grouped under Overdue / Next 30 days / Next 6 months ... */
const Group = ({ b, mine, api, limit }) => {
  const [all, setAll] = useState(false);
  const fresh = mine.filter((d) => d.progress === "Not started" && (!d.approval || d.approval === "approved"));
  const cut = limit && mine.length > limit + 1;
  const shown = cut && !all ? mine.slice(0, limit) : mine;
  return (
    <div data-testid={`ip-group-${b.id}`}>
      <div className={`flex items-center gap-2 border-t border-slate-100 bg-slate-50 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] ${b.id === "overdue" ? "text-rose-700" : "text-slate-500"}`}>{b.label}<span className="font-normal text-slate-400">{mine.length}</span>{b.id !== "later" && fresh.length > 0 && <button data-testid={`ip-bulk-${b.id}`} onClick={() => api.draft(fresh)} className="ml-auto flex items-center gap-1.5 text-[12px] font-medium normal-case tracking-normal text-slate-600 transition-colors hover:text-slate-950"><Send size={12} />Send {fresh.length} to counsel</button>}</div>
      {shown.map((d) => <DeadlineRow key={d.id} d={d} api={api} />)}
      {cut && <button data-testid={`ip-group-more-${b.id}`} onClick={() => setAll(!all)} className="flex w-full items-center justify-center gap-1.5 border-t border-slate-100 py-2.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-950">{all ? "Show fewer" : `Show ${mine.length - limit} more`}<ChevronDown size={13} className={`transition-transform duration-200 ${all ? "rotate-180" : ""}`} /></button>}
    </div>
  );
};

export const DeadlineGroups = ({ rows, api, empty, limit }) => {
  const sorted = [...rows].sort((a, b) => a.due.localeCompare(b.due));
  if (!sorted.length) return <div className={`border-t border-slate-100 px-5 py-10 text-center ${META}`} data-testid="ip-dl-empty">{empty}</div>;
  return IP_BUCKETS.map((b) => {
    const mine = sorted.filter((d) => b.test(ipDays(d.due)));
    if (!mine.length) return null;
    return <Group key={b.id} b={b} mine={mine} api={api} limit={limit} />;
  });
};

/* Photo of a copyrighted work. Sample photos have a wide margin, so they are zoomed to fill the frame. */
export const CrPhoto = ({ item, className = "h-11 w-11 rounded-lg" }) => (
  <span className={`flex shrink-0 items-center justify-center overflow-hidden border border-slate-200 bg-slate-100 text-slate-400 ${className}`}>
    {item.photo ? <img src={item.photo} alt={item.title} loading="lazy" className={`h-full w-full object-cover ${item.photo.startsWith("blob:") ? "" : "scale-[1.7]"}`} /> : <ImagePlus size={16} />}
  </span>
);

/* Pick a photo from the device; kept in the browser only for this mockup */
export const PhotoPick = ({ testId, onPick, children, className }) => (
  <label className={`cursor-pointer ${className}`}>
    <input data-testid={testId} type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files[0]; if (f) onPick(URL.createObjectURL(f)); e.target.value = ""; }} />
    {children}
  </label>
);

/* Shared look for the side panels: a floating rounded card on desktop, full screen on a phone */
export const IP_SHEET = "ip-root ip-sheet flex w-full flex-col gap-0 overflow-hidden border-slate-200 bg-[#F6F6F7] p-0 shadow-[0_30px_80px_-20px_rgba(24,24,27,0.4)] sm:inset-y-3 sm:right-3 sm:h-auto sm:rounded-2xl sm:border";
export const SheetMenu = ({ testId, children }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild><button data-testid={testId} aria-label="More actions" className="absolute right-[56px] top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F1F3] text-slate-700 transition-colors duration-200 hover:bg-[#E4E4E7]"><MoreHorizontal size={16} /></button></DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="ip-root min-w-[180px] rounded-xl p-1.5">{children}</DropdownMenuContent>
  </DropdownMenu>
);
export const MenuItem = ({ icon: Icon, danger, children, ...p }) => <DropdownMenuItem className={`cursor-pointer gap-2.5 rounded-lg px-2.5 py-2 text-sm ${danger ? "text-rose-700 focus:bg-rose-50 focus:text-rose-700" : ""}`} {...p}><Icon size={15} />{children}</DropdownMenuItem>;
export const SectionTitle = ({ title, children }) => <div className="mb-2.5 flex items-center justify-between gap-3"><h3 className="text-[13px] font-semibold text-slate-950">{title}</h3>{children}</div>;
