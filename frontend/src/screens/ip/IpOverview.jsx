import { useState } from "react";
import { ArrowRight, Check, Plus, Send } from "lucide-react";
import { IP_TODAY, TM_STATUS, ipDate, ipDays, ipRel, isLate, isClosed, officeOf } from "../../data/ip";
import { Panel, Reveal, CountUp, TITLE, META, HEAD, LINK } from "../../components/dev/ui";
import { MarkTile, ProgressPick, CrPhoto } from "../../components/ip/bits";

const mon = (ym, opts) => new Date(`${ym}-01T00:00:00`).toLocaleDateString("en-US", opts);
const fresh = (rows) => rows.filter((d) => d.progress === "Not started" && (!d.approval || d.approval === "approved"));
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

/* One sentence that says where things stand, with the one thing to do about it */
const Hero = ({ late, month, waiting, gaps, stats, api }) => {
  const send = fresh([...late, ...month]);
  return (
    <Panel className="grid overflow-hidden lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]" data-testid="ip-hero">
      <div className="p-6 sm:p-8">
        <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">Today · {ipDate(IP_TODAY)}</div>
        <h2 className="mt-3 max-w-xl text-[26px] font-semibold leading-[1.2] tracking-tight text-slate-950 sm:text-[32px]" data-testid="ip-hero-line">
          {late.length ? <><span className="text-rose-600">{plural(late.length, "deadline")} overdue</span>{month.length ? <> and {month.length} more due in the next 30 days.</> : "."}</> : month.length ? <>{plural(month.length, "deadline")} due in the next 30 days.</> : <>Nothing is due in the next 30 days.</>}
        </h2>
        <div className="mt-4 flex flex-wrap items-center gap-2" data-testid="ip-hero-notes">
          {waiting.length > 0 && <button data-testid="ip-hero-approval" onClick={() => api.open(waiting[0].mark.id)} className="inline-flex h-8 items-center gap-2 rounded-full bg-amber-50 px-3 text-[13px] font-medium text-amber-800 transition-colors hover:bg-amber-100"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />{waiting.length} waiting for approval</button>}
          {gaps.length > 0 && <a href="#ip-office" data-testid="ip-hero-gaps" onClick={(e) => { e.preventDefault(); document.querySelector('[data-testid="ip-office"]')?.scrollIntoView({ behavior: "smooth", block: "center" }); }} className="inline-flex h-8 items-center gap-2 rounded-full bg-slate-100 px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-200"><span className="h-1.5 w-1.5 rounded-full bg-slate-500" />{plural(gaps.length, "filing office gap")}</a>}
          {!waiting.length && !gaps.length && <span className={META}>No approvals waiting and every checked mark matches its filing office.</span>}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {send.length > 0 && <button data-testid="ip-hero-send" onClick={() => api.draft(send)} className="ip-btn-ink"><Send size={15} />Send {send.length} to counsel</button>}
          <button data-testid="ip-all-deadlines" onClick={() => api.go("deadlines")} className="ip-btn-ghost">All deadlines<ArrowRight size={15} /></button>
        </div>
      </div>
      <div className="grid grid-cols-2 border-t border-slate-100 bg-[#FAFAFA] lg:border-l lg:border-t-0" data-testid="stat-strip">
        {stats.map((k, i) => (
          <button key={k.id} data-testid={`stat-${k.id}`} onClick={k.go} className={`group min-w-0 border-slate-100 px-5 py-5 text-left transition-colors duration-200 hover:bg-white ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t" : ""}`}>
            <div className="font-display text-[30px] font-semibold leading-none tracking-tight text-slate-950"><CountUp value={k.value} /></div>
            <div className="mt-2 flex items-center gap-1 text-sm text-slate-950">{k.label}<ArrowRight size={13} className="text-slate-400 opacity-0 transition-opacity duration-200 group-hover:opacity-100" /></div>
            <div className={`truncate ${META}`}>{k.sub}</div>
          </button>
        ))}
      </div>
    </Panel>
  );
};

/* The year laid out left to right: every deadline is a tile sitting in its month */
const Runway = ({ open, api }) => {
  const [y, m] = IP_TODAY.split("-").map(Number);
  const months = Array.from({ length: 12 }, (_, i) => { const d = new Date(y, m - 1 + i, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; });
  const late = open.filter(isLate);
  const cols = [{ id: "overdue", label: "Overdue", rows: late, go: { win: "overdue" } }, ...months.map((ym) => ({ id: ym, label: mon(ym, { month: "short" }), year: ym.endsWith("-01") || ym === months[0] ? ym.slice(0, 4) : "", rows: open.filter((d) => d.due.startsWith(ym) && !isLate(d)), go: { month: ym } }))];
  return (
    <Panel className="overflow-hidden" data-testid="ip-runway">
      <div className={HEAD}><h2 className={TITLE}>The year ahead</h2><div className={`flex shrink-0 items-center gap-3 whitespace-nowrap ${META}`}><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] border border-slate-900 bg-white" />Renewal</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] border border-dashed border-slate-400 bg-white" />Use filing</span></div></div>
      <div className="ip-noscroll overflow-x-auto border-t border-slate-100">
        <div className="grid min-w-[860px] grid-cols-[repeat(13,minmax(0,1fr))]">
          {cols.map((c, i) => (
            <div key={c.id} data-testid={`ip-run-${c.id}`} className={`flex min-h-[156px] flex-col border-slate-100 ${i ? "border-l" : ""} ${c.id === "overdue" ? "bg-rose-50/50" : i === 1 ? "bg-slate-50" : ""}`}>
              <div className="flex flex-1 flex-col-reverse items-center gap-1.5 px-1 pb-2 pt-3">
                {c.rows.slice(0, 3).map((d) => (
                  <button key={d.id} data-testid={`ip-run-tile-${d.id}`} onClick={() => api.open(d.mark.id)} title={`${d.mark.mark} (${d.mark.country}) · ${d.kind} · ${ipDate(d.due)} · ${d.progress}`} className={`relative rounded-[10px] transition-transform duration-200 hover:-translate-y-0.5 ${d.kind === "Renewal" ? "ring-1 ring-slate-900" : "ring-1 ring-dashed ring-slate-300"} ${d.progress !== "Not started" ? "opacity-60" : ""}`}>
                    <MarkTile mark={d.mark} size="h-9 w-9" icon={15} />
                    {d.progress !== "Not started" && <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-600 text-white"><Check size={9} strokeWidth={3} /></span>}
                  </button>
                ))}
                {!c.rows.length && <span className="mb-3 h-1 w-1 rounded-full bg-slate-200" />}
                {c.rows.length > 3 && <button onClick={() => api.go("deadlines", c.go)} className="text-[12px] font-medium text-slate-600 hover:text-slate-950">+{c.rows.length - 3}</button>}
              </div>
              <button disabled={!c.rows.length} onClick={() => api.go("deadlines", c.go)} data-testid={`ip-month-${c.id}`} className={`border-t border-slate-100 px-1 py-2 text-center transition-colors enabled:hover:bg-slate-100 ${c.id === "overdue" ? "text-rose-700" : c.rows.length ? "text-slate-950" : "text-slate-400"}`}>
                <span className="block text-[12px] font-medium">{c.label}{c.rows.length > 0 && <span className="ml-1 font-normal opacity-60">{c.rows.length}</span>}</span>
                <span className="block text-[11px] font-light text-slate-400">{c.year || (i === 1 ? "Now" : "\u00a0")}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
};

const Agenda = ({ rows, total, api }) => { const [all, setAll] = useState(false); const shown = all ? rows : rows.slice(0, 6); return (
  <Panel className="overflow-hidden" data-testid="ip-attention">
    <div className={HEAD}><h2 className={TITLE}>Up next <span className="ml-1 font-normal text-slate-400" data-testid="ip-attention-count">{total}</span></h2><button onClick={() => api.go("deadlines")} className={LINK}>See all<ArrowRight size={14} /></button></div>
    {shown.map((d) => { const late = isLate(d); const n = ipDays(d.due); return (
      <div key={d.id} data-testid={`ip-dl-${d.id}`} className="flex flex-wrap items-center gap-x-3.5 gap-y-2 border-t border-slate-100 px-5 py-3 transition-colors duration-200 hover:bg-slate-50/70">
        <span className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl ${late ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-950"}`}><span className="text-[10px] font-semibold uppercase leading-none tracking-[0.1em] opacity-70">{ipDate(d.due).split(" ")[0]}</span><span className="mt-1 font-display text-base font-semibold leading-none">{+d.due.slice(8)}</span></span>
        <button data-testid={`ip-dl-open-${d.id}`} onClick={() => api.open(d.mark.id)} className="min-w-[180px] flex-1 text-left"><span className="block truncate text-sm font-medium text-slate-950">{d.mark.mark} <span className="font-light text-slate-500">· {d.mark.country}</span></span><span className={`block truncate ${META}`}>{d.kind} · {d.mark.reg}</span></button>
        {d.approval && d.approval !== "approved" ? <button data-testid={`ip-approve-${d.id}`} onClick={() => api.setApproval(d.mark.id, d.id, "approved")} className="ip-btn-ink !h-8 !px-3 !text-[13px]"><Check size={13} />Approve</button> : <ProgressPick testId={`ip-dl-progress-${d.id}`} value={d.progress} onChange={(p) => api.setProgress(d.mark.id, d.id, p)} />}
        <span className={`w-[104px] shrink-0 rounded-full px-2.5 py-1 text-center text-[12px] font-medium ${late ? "bg-rose-50 text-rose-700" : n <= 30 ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-700"}`}>{late ? `${-n} days late` : ipRel(d.due)}</span>
      </div>
    ); })}
    {!rows.length && <div className={`border-t border-slate-100 px-5 py-10 text-center ${META}`}>Nothing is coming up.</div>}
    {rows.length > 6 && <button data-testid="ip-agenda-more" onClick={() => setAll(!all)} className="flex w-full items-center justify-center border-t border-slate-100 py-2.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-950">{all ? "Show fewer" : `Show ${rows.length - 6} more`}</button>}
  </Panel>
); };

const Works = ({ copyrights, api }) => {
  const pending = copyrights.filter((c) => c.status !== "Granted").length;
  return (
    <Panel className="overflow-hidden" data-testid="ip-works">
      <div className={HEAD}><h2 className={TITLE}>Copyrights</h2><button onClick={() => api.go("copyrights")} className={LINK}>{copyrights.length - pending} granted{pending > 0 && ` · ${pending} pending`}<ArrowRight size={14} /></button></div>
      <div className="grid grid-cols-5 gap-2 border-t border-slate-100 p-4">
        {copyrights.slice(0, 10).map((c) => (
          <button key={c.id} data-testid={`ip-work-${c.id}`} onClick={() => api.openCr(c.id)} title={`${c.title} · ${c.status}`} className="group relative overflow-hidden rounded-xl transition-transform duration-200 hover:-translate-y-0.5">
            <CrPhoto item={c} className="aspect-square w-full rounded-xl" />
            {c.status !== "Granted" && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-white" />}
          </button>
        ))}
      </div>
    </Panel>
  );
};

const TONE = { Registered: "bg-emerald-500", Allowed: "bg-sky-500", Published: "bg-indigo-500", Pending: "bg-amber-400" };
const Portfolio = ({ marks, gaps, api }) => {
  const by = TM_STATUS.filter((s) => TONE[s]).map((s) => [s, marks.filter((m) => m.status === s).length]).filter(([, n]) => n);
  const countries = Object.entries(marks.reduce((a, m) => ({ ...a, [m.country]: (a[m.country] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return (
    <Panel className="overflow-hidden" data-testid="ip-portfolio">
      <div className={HEAD}><h2 className={TITLE}>Portfolio</h2><span className={META}>{marks.length} marks in {countries.length} places</span></div>
      <div className="space-y-5 border-t border-slate-100 p-5">
        <div>
          <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">{by.map(([s, n]) => <span key={s} className={`${TONE[s]} transition-[width] duration-500`} style={{ width: `${(n / marks.length) * 100}%` }} />)}</div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">{by.map(([s, n]) => <span key={s} className="flex items-center gap-1.5 text-[13px] text-slate-700"><span className={`h-2 w-2 rounded-full ${TONE[s]}`} />{s}<span className="font-medium tabular-nums text-slate-950">{n}</span></span>)}</div>
        </div>
        <div>
          <div className={`mb-2 ${META}`}>Where they are filed</div>
          <div className="flex flex-wrap gap-1.5" data-testid="ip-countries">{countries.map(([c, n]) => <button key={c} data-testid={`ip-country-${c.replace(/ /g, "-")}`} onClick={() => api.go("trademarks", { country: c })} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-[13px] text-slate-800 transition-colors duration-200 hover:border-slate-900">{c}<span className="font-medium tabular-nums text-slate-950">{n}</span></button>)}</div>
        </div>
      </div>
      {gaps.length > 0 && (
        <div className="border-t border-slate-100 bg-amber-50/60 px-5 py-3.5" data-testid="ip-office">
          <div className="flex flex-wrap items-center gap-2"><span className="min-w-[160px] flex-1 text-sm text-amber-900"><span className="font-medium">{plural(gaps.length, "filing office gap")}.</span> The office shows an expiry with no renewal tracked here.</span><button data-testid="ip-office-fix-all" onClick={() => gaps.forEach((g) => api.addDeadline(g.id, "Renewal", g.office.expiry))} className="ip-btn-ghost !h-9 shrink-0"><Plus size={14} />Add {plural(gaps.length, "renewal")}</button></div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">{gaps.map((g) => <button key={g.id} onClick={() => api.open(g.id)} className="text-[13px] text-amber-900 underline-offset-2 hover:underline">{g.mark} · {g.country}</button>)}</div>
        </div>
      )}
    </Panel>
  );
};

export default function IpOverview({ marks, copyrights, deadlines, api }) {
  const live = marks.filter((m) => !isClosed(m));
  const open = deadlines.filter((d) => d.progress !== "Done").sort((a, b) => a.due.localeCompare(b.due));
  const late = open.filter(isLate);
  const month = open.filter((d) => ipDays(d.due) >= 0 && ipDays(d.due) <= 30);
  const year = open.filter((d) => ipDays(d.due) <= 365);
  const waiting = open.filter((d) => d.approval && d.approval !== "approved");
  const gaps = live.filter((m) => officeOf(m).state === "issue");
  const stats = [
    { id: "tm", go: () => api.go("trademarks"), label: "Trademarks", value: live.length, sub: `${live.filter((m) => m.status === "Registered").length} registered` },
    { id: "cr", go: () => api.go("copyrights"), label: "Copyrights", value: copyrights.length, sub: `${copyrights.filter((c) => c.status === "Granted").length} granted` },
    { id: "due", go: () => api.go("deadlines", { win: "365" }), label: "Due in 12 months", value: year.length, sub: `${year.filter((d) => d.kind === "Renewal").length} renewals` },
    { id: "countries", go: () => api.go("trademarks"), label: "Countries", value: new Set(live.map((m) => m.country)).size, sub: "and offices" },
  ];
  const next = [...waiting.filter((d) => !open.slice(0, 7).includes(d)), ...open.slice(0, 7)].sort((a, b) => a.due.localeCompare(b.due));
  return (
    <div className="space-y-4">
      <Reveal><Hero late={late} month={month} waiting={waiting} gaps={gaps} stats={stats} api={api} /></Reveal>
      <Reveal delay={0.05}><Runway open={open} api={api} /></Reveal>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Reveal delay={0.1}><Agenda rows={next} total={open.length} api={api} /></Reveal>
        <div className="space-y-4"><Reveal delay={0.15}><Portfolio marks={live} gaps={gaps} api={api} /></Reveal><Reveal delay={0.2}><Works copyrights={copyrights} api={api} /></Reveal></div>
      </div>
    </div>
  );
}
