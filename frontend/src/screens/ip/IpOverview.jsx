import { useState } from "react";
import { AlertTriangle, ArrowRight, Building2, CalendarClock, Check, Stamp } from "lucide-react";
import { ipDate, ipDays, isLate, isClosed, officeOf } from "../../data/ip";
import { Panel, Reveal, CountUp, TITLE, META, HEAD, LINK, LABEL, NUM } from "../../components/dev/ui";
import { MarkTile, DeadlineGroups } from "../../components/ip/bits";
import { MonthTimeline } from "./IpExtras";

const BAR = { "Not started": "bg-slate-300", "Sent to counsel": "bg-amber-400", Filed: "bg-indigo-500" };

const Renewals = ({ rows, api }) => {
  const count = (p) => rows.filter((d) => d.progress === p).length;
  return (
    <Panel className="overflow-hidden" data-testid="ip-renewals">
      <div className={HEAD}><h2 className={TITLE}>Renewals due in 12 months <span className="ml-1 font-normal text-slate-400">{rows.length}</span></h2></div>
      <div className="border-t border-slate-100 p-5">
        <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100">{Object.keys(BAR).map((p) => <span key={p} className={`${BAR[p]} transition-[width] duration-500`} style={{ width: `${rows.length ? (count(p) / rows.length) * 100 : 0}%` }} />)}</div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {Object.keys(BAR).map((p) => (
            <button key={p} data-testid={`ip-renewals-${p.split(" ")[0].toLowerCase()}`} onClick={() => api.go("deadlines", { kind: "Renewal", progress: p, win: "365" })} className="rounded-xl border border-slate-200 px-3.5 py-3 text-left transition-colors duration-200 hover:border-slate-400">
              <span className="block font-display text-2xl font-semibold leading-none text-slate-950">{count(p)}</span>
              <span className="mt-1.5 flex items-center gap-1.5 text-[13px] text-slate-600"><span className={`h-2 w-2 rounded-full ${BAR[p]}`} />{p}</span>
            </button>
          ))}
        </div>
      </div>
    </Panel>
  );
};

const Countries = ({ marks, api }) => {
  const [all, setAll] = useState(false);
  const rows = Object.entries(marks.reduce((a, m) => ({ ...a, [m.country]: (a[m.country] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const max = rows[0]?.[1] || 1;
  return (
    <Panel className="overflow-hidden" data-testid="ip-countries">
      <div className={HEAD}><h2 className={TITLE}>Where marks are filed</h2><span className={META}>{rows.length} countries and offices</span></div>
      <div className="border-t border-slate-100 px-2.5 py-2">
        {(all ? rows : rows.slice(0, 5)).map(([c, n]) => (
          <button key={c} data-testid={`ip-country-${c.replace(/ /g, "-")}`} onClick={() => api.go("trademarks", { country: c })} className="group flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors duration-200 hover:bg-slate-50">
            <span className="w-32 shrink-0 truncate text-sm text-slate-900">{c}</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-slate-900 transition-[width] duration-500" style={{ width: `${(n / max) * 100}%` }} /></span>
            <span className="w-5 text-right text-sm font-medium tabular-nums text-slate-950">{n}</span>
            <ArrowRight size={14} className="text-slate-300 transition-colors group-hover:text-slate-900" />
          </button>
        ))}
        {rows.length > 5 && <button data-testid="ip-countries-more" onClick={() => setAll(!all)} className={`mx-2.5 my-1.5 ${LINK}`}>{all ? "Show fewer" : `Show all ${rows.length}`}</button>}
      </div>
    </Panel>
  );
};

const TILE = { rose: ["border-rose-200 bg-rose-50/60", "bg-rose-600 text-white", "text-rose-700"], amber: ["border-amber-200 bg-amber-50/60", "bg-amber-500 text-white", "text-amber-800"], slate: ["border-slate-200 bg-white", "bg-slate-900 text-white", "text-slate-950"] };
/* The few things that need a decision today, each with its one action */
const Actions = ({ items }) => (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" data-testid="ip-actions">
    {items.map(({ id, icon: Icon, tone, n, title, sub, cta, run }) => { const clear = n === 0; const [box, chip, num] = TILE[clear ? "slate" : tone]; return (
      <div key={id} data-testid={`ip-action-${id}`} className={`flex flex-col rounded-[14px] border p-4 transition-shadow duration-200 hover:shadow-[0_10px_30px_-18px_rgba(24,24,27,0.35)] ${box}`}>
        <div className="flex items-center gap-3">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${clear ? "bg-emerald-50 text-emerald-700" : chip}`}>{clear ? <Check size={17} /> : <Icon size={17} />}</span>
          <span className="min-w-0 flex-1 text-sm font-medium text-slate-950">{title}</span>
          <span className={`font-display text-2xl font-semibold leading-none tabular-nums ${clear ? "text-slate-300" : num}`}>{n}</span>
        </div>
        <p className={`mt-2.5 line-clamp-2 min-h-[38px] ${META}`}>{clear ? "All clear." : sub}</p>
        {!clear && <button data-testid={`ip-action-btn-${id}`} onClick={run} className="mt-2.5 flex items-center gap-1.5 self-start text-[13px] font-medium text-slate-950 underline-offset-4 hover:underline">{cta}<ArrowRight size={14} /></button>}
      </div>
    ); })}
  </div>
);

export default function IpOverview({ marks, copyrights, deadlines, api }) {
  const open = deadlines.filter((d) => d.progress !== "Done");
  const year = open.filter((d) => ipDays(d.due) <= 365);
  const renewals = year.filter((d) => d.kind === "Renewal");
  const late = open.filter(isLate).length;
  const stats = [
    { id: "tm", onClick: () => api.go("trademarks"), label: "Trademarks", value: marks.filter((m) => !isClosed(m)).length, sub: `${marks.filter((m) => m.status === "Registered").length} registered · ${marks.filter((m) => m.status !== "Registered" && !isClosed(m)).length} in progress` },
    { id: "cr", onClick: () => api.go("copyrights"), label: "Copyrights", value: copyrights.length, sub: `${copyrights.filter((c) => c.status === "Granted").length} granted` },
    { id: "due", onClick: () => api.go("deadlines", { win: "365" }), label: "Due in 12 months", value: year.length, sub: `${renewals.length} renewals · ${year.length - renewals.length} use / other` },
    { id: "overdue", onClick: () => api.go("deadlines", { win: "overdue" }), label: "Overdue", value: late, sub: late ? "past due, not done" : "nothing is past due", tone: late ? "warn" : "good" },
  ];
  const waiting = open.filter((d) => d.approval && d.approval !== "approved");
  const overdue = open.filter(isLate).sort((a, b) => a.due.localeCompare(b.due));
  const month = open.filter((d) => ipDays(d.due) >= 0 && ipDays(d.due) <= 30).sort((a, b) => a.due.localeCompare(b.due));
  const fresh = (rows) => rows.filter((d) => d.progress === "Not started" && (!d.approval || d.approval === "approved"));
  const gaps = marks.filter((m) => !isClosed(m) && officeOf(m).state === "issue");
  const who = (d) => `${d.mark.mark} (${d.mark.country})`;
  const actions = [
    { id: "overdue", icon: AlertTriangle, tone: "rose", n: overdue.length, title: "Overdue", sub: overdue[0] && `${who(overdue[0])}, ${overdue[0].kind.toLowerCase()} was due ${ipDate(overdue[0].due)}.`, cta: fresh(overdue).length ? "Send to counsel" : "Review", run: () => (fresh(overdue).length ? api.draft(fresh(overdue)) : api.go("deadlines", { win: "overdue" })) },
    { id: "month", icon: CalendarClock, tone: "amber", n: month.length, title: "Due in 30 days", sub: month[0] && `Next: ${who(month[0])} on ${ipDate(month[0].due)}. ${fresh(month).length} not started.`, cta: fresh(month).length ? `Send ${fresh(month).length} to counsel` : "Review", run: () => (fresh(month).length ? api.draft(fresh(month)) : api.go("deadlines", { win: "365" })) },
    { id: "approval", icon: Stamp, tone: "amber", n: waiting.length, title: "Waiting for approval", sub: waiting[0] && `${who(waiting[0])}, ${waiting[0].kind.toLowerCase()} due ${ipDate(waiting[0].due)}.`, cta: waiting.length === 1 ? "Approve" : "Review", run: () => (waiting.length === 1 ? api.setApproval(waiting[0].mark.id, waiting[0].id, "approved") : api.open(waiting[0].mark.id)) },
    { id: "office", icon: Building2, tone: "slate", n: gaps.length, title: "Filing office gaps", sub: gaps[0] && `The office shows an expiry with no renewal tracked here, e.g. ${gaps[0].mark} (${gaps[0].country}).`, cta: `Add ${gaps.length} renewal${gaps.length === 1 ? "" : "s"}`, run: () => gaps.forEach((m) => api.addDeadline(m.id, "Renewal", m.office.expiry)) },
  ];
  const soon = open.filter((d) => ipDays(d.due) <= 183);
  return (
    <div className="space-y-4">
      <Reveal>
        <Panel className="grid overflow-hidden lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]" data-testid="ip-summary">
          <div className="grid grid-cols-[repeat(2,minmax(0,1fr))]" data-testid="stat-strip">
            {stats.map((k, i) => (
              <button key={k.id} data-testid={`stat-${k.id}`} onClick={k.onClick} className={`group min-w-0 border-slate-100 px-5 py-4 text-left transition-colors duration-200 hover:bg-slate-50 ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t" : ""}`}>
                <div className={`flex items-center justify-between ${LABEL}`}>{k.label}<ArrowRight size={14} className="text-slate-300 opacity-0 transition-opacity duration-200 group-hover:opacity-100" /></div>
                <div className={`mt-2 ${NUM} ${k.tone === "good" ? "text-emerald-700" : k.tone === "warn" ? "text-[#C2412D]" : "text-slate-950"}`}><CountUp value={k.value} /></div>
                <div className={`mt-1.5 truncate ${META}`}>{k.sub}</div>
              </button>
            ))}
          </div>
          <div className="flex min-w-0 border-t border-slate-100 lg:border-l lg:border-t-0"><MonthTimeline deadlines={deadlines} api={api} /></div>
        </Panel>
      </Reveal>
      <Reveal delay={0.05}><Actions items={actions} /></Reveal>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Reveal>
          <Panel className="overflow-hidden" data-testid="ip-attention">
            <div className={HEAD}><h2 className={TITLE}>Needs attention <span className="ml-1 font-normal text-slate-400" data-testid="ip-attention-count">{soon.length}</span></h2><div className="flex items-center gap-4"><span className={`hidden sm:inline ${META}`}>Overdue and next 6 months</span><button data-testid="ip-all-deadlines" onClick={() => api.go("deadlines")} className={LINK}>All deadlines<ArrowRight size={14} /></button></div></div>
            <DeadlineGroups rows={soon} api={api} limit={4} empty="Nothing is due in the next 6 months." />
          </Panel>
        </Reveal>
        <div className="space-y-4">
          <Reveal delay={0.05}><Renewals rows={renewals} api={api} /></Reveal>
                    <Reveal delay={0.15}><Countries marks={marks.filter((m) => !isClosed(m))} api={api} /></Reveal>
        </div>
      </div>
    </div>
  );
}
