import { useState } from "react";
import { ArrowRight, Check, Lock, Plus } from "lucide-react";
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

const Approvals = ({ rows, api }) => (
  <Panel className="overflow-hidden !border-amber-200" data-testid="ip-approvals">
    <div className={HEAD}><h2 className={TITLE}>Waiting for approval <span className="ml-1 font-normal text-slate-400">{rows.length}</span></h2><span className={META}>Before counsel files</span></div>
    {rows.map((d) => (
      <div key={d.id} className="flex flex-wrap items-center gap-x-3.5 gap-y-2 border-t border-slate-100 px-5 py-3">
        <button onClick={() => api.open(d.mark.id)} data-testid={`ip-approval-open-${d.id}`} className="flex min-w-[180px] flex-1 items-center gap-3.5 text-left"><MarkTile mark={d.mark} /><span className="min-w-0"><span className="block truncate text-sm font-medium text-slate-950">{d.mark.mark} <span className="font-light text-slate-500">· {d.mark.country}</span></span><span className={`block truncate ${META}`}>{d.kind} · due {ipDate(d.due)}</span></span></button>
        <button data-testid={`ip-approval-approve-${d.id}`} onClick={() => api.setApproval(d.mark.id, d.id, "approved")} className="ip-btn-ink !h-9 shrink-0"><Check size={14} />Approve</button>
      </div>
    ))}
  </Panel>
);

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

const Office = ({ marks, api }) => {
  const checks = marks.map((m) => ({ m, o: officeOf(m) }));
  const issues = checks.filter((c) => c.o.state === "issue");
  const checked = checks.filter((c) => ["ok", "issue"].includes(c.o.state)).length;
  const locked = checks.filter((c) => c.o.state === "locked").length;
  return (
    <Panel className="overflow-hidden" data-testid="ip-office">
      <div className={HEAD}><h2 className={TITLE}>Filing office checks</h2><span className={META} data-testid="ip-office-count">{checked} of {marks.length} checked</span></div>
      {issues.map(({ m, o }) => (
        <div key={m.id} data-testid={`ip-office-${m.id}`} className="flex flex-wrap items-center gap-x-3.5 gap-y-2 border-t border-slate-100 px-5 py-3">
          <button onClick={() => api.open(m.id)} data-testid={`ip-office-open-${m.id}`} className="flex min-w-[180px] flex-1 items-center gap-3.5 text-left">
            <MarkTile mark={m} />
            <span className="min-w-0"><span className="block truncate text-sm font-medium text-slate-950">{m.mark} <span className="font-light text-slate-500">· {m.country}</span></span><span className="block text-[13px] text-amber-700">{o.text}</span></span>
          </button>
          <button data-testid={`ip-office-fix-${m.id}`} onClick={() => api.addDeadline(m.id, "Renewal", m.office.expiry)} className="ip-btn-ghost !h-9 shrink-0"><Plus size={14} />Add renewal</button>
        </div>
      ))}
      {!issues.length && <div className="flex items-center gap-2.5 border-t border-slate-100 px-5 py-4 text-sm text-emerald-700" data-testid="ip-office-clear"><Check size={16} />Every checked mark matches its filing office.</div>}
      {locked > 0 && <div className={`flex items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-2.5 ${META}`}><Lock size={13} className="shrink-0" />{locked} US trademark{locked > 1 ? "s need" : " needs"} a USPTO API key before {locked > 1 ? "they" : "it"} can be checked.</div>}
    </Panel>
  );
};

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
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Reveal>
          <Panel className="overflow-hidden" data-testid="ip-attention">
            <div className={HEAD}><h2 className={TITLE}>Needs attention <span className="ml-1 font-normal text-slate-400" data-testid="ip-attention-count">{soon.length}</span></h2><div className="flex items-center gap-4"><span className={`hidden sm:inline ${META}`}>Overdue and next 6 months</span><button data-testid="ip-all-deadlines" onClick={() => api.go("deadlines")} className={LINK}>All deadlines<ArrowRight size={14} /></button></div></div>
            <DeadlineGroups rows={soon} api={api} limit={5} empty="Nothing is due in the next 6 months." />
          </Panel>
        </Reveal>
        <div className="space-y-4">
          {waiting.length > 0 && <Reveal><Approvals rows={waiting} api={api} /></Reveal>}
          <Reveal delay={0.05}><Renewals rows={renewals} api={api} /></Reveal>
          <Reveal delay={0.1}><Office marks={marks.filter((m) => !isClosed(m))} api={api} /></Reveal>
          <Reveal delay={0.15}><Countries marks={marks.filter((m) => !isClosed(m))} api={api} /></Reveal>
        </div>
      </div>
    </div>
  );
}
