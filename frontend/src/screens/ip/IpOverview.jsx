import { useState } from "react";
import { ArrowRight, CalendarClock, Check, Columns3, Copyright, Globe, List, Plus, Send, Stamp, X } from "lucide-react";
import { IP_TODAY, TM_STATUS, ipDate, ipDays, ipRel, isLate, isClosed, officeOf } from "../../data/ip";
import { Panel, Reveal, CountUp, TITLE, META, HEAD, LINK } from "../../components/dev/ui";
import { MarkTile, DeadlineRow } from "../../components/ip/bits";
import { monthLabel } from "./IpExtras";

const mon = (ym, opts) => new Date(`${ym}-01T00:00:00`).toLocaleDateString("en-US", opts);
const fresh = (rows) => rows.filter((d) => d.progress === "Not started" && (!d.approval || d.approval === "approved"));
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

/* One sentence that says where things stand, with the one thing to do about it */
const Hero = ({ late, month, waiting, gaps, stats, open, api }) => {
  const send = fresh([...late, ...month]);
  const stand = [["Not started", "bg-slate-300"], ["Sent to counsel", "bg-amber-400"], ["Filed", "bg-indigo-500"]].map(([p, c]) => [p, c, open.filter((d) => d.progress === p).length]);
  return (
    <Panel className="grid overflow-hidden lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]" data-testid="ip-hero">
      <div className="p-6 sm:px-8 sm:py-7">
        <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">Today · {ipDate(IP_TODAY)}</div>
        <h2 className="mt-2.5 max-w-xl text-[24px] font-semibold leading-[1.2] tracking-tight text-slate-950 sm:text-[28px]" data-testid="ip-hero-line">
          {late.length ? <><span className="text-rose-600">{plural(late.length, "deadline")} overdue</span>{month.length ? <> and {month.length} more due in the next 30 days.</> : "."}</> : month.length ? <>{plural(month.length, "deadline")} due in the next 30 days.</> : <>Nothing is due in the next 30 days.</>}
        </h2>
        <div className="mt-4 flex flex-wrap items-center gap-2" data-testid="ip-hero-notes">
          {waiting.length > 0 && <button data-testid="ip-hero-approval" onClick={() => api.open(waiting[0].mark.id)} className="inline-flex h-8 items-center gap-2 rounded-full bg-amber-50 px-3 text-[13px] font-medium text-amber-800 transition-colors hover:bg-amber-100"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />{waiting.length} waiting for approval</button>}
          {gaps.length > 0 && <a href="#ip-office" data-testid="ip-hero-gaps" onClick={(e) => { e.preventDefault(); document.querySelector('[data-testid="ip-office"]')?.scrollIntoView({ behavior: "smooth", block: "center" }); }} className="inline-flex h-8 items-center gap-2 rounded-full bg-slate-100 px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-200"><span className="h-1.5 w-1.5 rounded-full bg-slate-500" />{plural(gaps.length, "filing office gap")}</a>}
          {!waiting.length && !gaps.length && <span className={META}>No approvals waiting and every checked mark matches its filing office.</span>}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {send.length > 0 && <button data-testid="ip-hero-send" onClick={() => api.draft(send)} className="ip-btn-ink"><Send size={15} />Send {send.length} to counsel</button>}
          <button data-testid="ip-hero-all" onClick={() => api.go("deadlines")} className="ip-btn-ghost">All deadlines<ArrowRight size={15} /></button>
        </div>
        <div className="mt-6 max-w-xl border-t border-slate-100 pt-4" data-testid="ip-hero-progress">
          <div className="flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-slate-100">{stand.map(([p, c, n]) => n > 0 && <span key={p} className={`${c} transition-[width] duration-500`} style={{ width: `${(n / (open.length || 1)) * 100}%` }} />)}</div>
          <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1">{stand.map(([p, c, n]) => <button key={p} data-testid={`ip-renewals-${p.split(" ")[0].toLowerCase()}`} onClick={() => api.go("deadlines", { progress: p })} className="flex items-center gap-1.5 text-[13px] text-slate-600 transition-colors hover:text-slate-950"><span className={`h-2 w-2 rounded-full ${c}`} /><span className="font-medium tabular-nums text-slate-950">{n}</span>{p.toLowerCase()}</button>)}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 grid-rows-2 border-t border-slate-100 bg-[#FAFAFA] lg:border-l lg:border-t-0" data-testid="stat-strip">
        {stats.map((k, i) => (
          <button key={k.id} data-testid={`stat-${k.id}`} onClick={k.go} className={`group flex min-w-0 items-center gap-3.5 border-slate-100 px-5 py-4 text-left transition-colors duration-200 hover:bg-white ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t" : ""}`}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-slate-700 ring-1 ring-slate-200 transition-colors duration-200 group-hover:bg-slate-900 group-hover:text-white group-hover:ring-slate-900"><k.icon size={17} /></span>
            <span className="min-w-0">
              <span className="block font-display text-[26px] font-semibold leading-none tracking-tight text-slate-950"><CountUp value={k.value} /></span>
              <span className="mt-1.5 block truncate text-[13px] text-slate-950">{k.label}</span>
              <span className={`block truncate ${META}`}>{k.sub}</span>
            </span>
          </button>
        ))}
      </div>
    </Panel>
  );
};

/* The year laid out left to right: every deadline is a tile sitting in its month */
const Runway = ({ open, api, pick, setPick }) => {
  const [y, m] = IP_TODAY.split("-").map(Number);
  const months = Array.from({ length: 12 }, (_, i) => { const d = new Date(y, m - 1 + i, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; });
  const late = open.filter(isLate);
  const cols = [{ id: "overdue", label: "Overdue", rows: late, go: { win: "overdue" } }, ...months.map((ym) => ({ id: ym, label: mon(ym, { month: "short" }), year: ym.endsWith("-01") || ym === months[0] ? ym.slice(0, 4) : "", rows: open.filter((d) => d.due.startsWith(ym) && !isLate(d)), go: { month: ym } }))];
  return (
    <Panel className="overflow-hidden" data-testid="ip-runway">
      <div className={HEAD}><h2 className={TITLE}>The year ahead <span className="ml-1.5 hidden text-[13px] font-light text-slate-500 sm:inline">Click a month to see only its deadlines</span></h2><div className={`flex shrink-0 items-center gap-3 whitespace-nowrap ${META}`}><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] border border-slate-900 bg-white" />Renewal</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-[3px] border border-dashed border-slate-400 bg-white" />Use filing</span></div></div>
      <div className="ip-noscroll overflow-x-auto border-t border-slate-100">
        <div className="grid min-w-[860px]" style={{ gridTemplateColumns: cols.map((c, i) => (i === 0 ? "minmax(0,1fr)" : c.rows.length ? "minmax(0,1.5fr)" : "minmax(0,0.6fr)")).join(" ") }}>
          {cols.map((c, i) => (
            <div key={c.id} data-testid={`ip-run-${c.id}`} className={`flex min-h-[132px] flex-col border-slate-100 ${i ? "border-l" : ""} ${pick === c.id ? "bg-slate-100" : c.id === "overdue" ? "bg-rose-50/50" : i === 1 ? "bg-slate-50" : ""}`}>
              <div className="flex flex-1 flex-wrap-reverse content-start items-end justify-center gap-1.5 px-1.5 pb-2.5 pt-3">
                {c.rows.slice(0, 6).map((d) => (
                  <button key={d.id} data-testid={`ip-run-tile-${d.id}`} onClick={() => api.open(d.mark.id)} title={`${d.mark.mark} (${d.mark.country}) · ${d.kind} · ${ipDate(d.due)} · ${d.progress}`} className={`relative rounded-[10px] transition-transform duration-200 hover:-translate-y-0.5 ${d.kind === "Renewal" ? "ring-1 ring-slate-900" : "ring-1 ring-dashed ring-slate-300"} ${d.progress !== "Not started" ? "opacity-60" : ""}`}>
                    <MarkTile mark={d.mark} size="h-9 w-9" icon={15} />
                    {d.progress !== "Not started" && <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-600 text-white"><Check size={9} strokeWidth={3} /></span>}
                  </button>
                ))}
                {!c.rows.length && <span className="mb-3.5 h-1 w-1 rounded-full bg-slate-200" />}
                {c.rows.length > 6 && <button onClick={() => setPick(pick === c.id ? null : c.id)} className="w-full text-center text-[12px] font-medium text-slate-600 hover:text-slate-950">+{c.rows.length - 6} more</button>}
              </div>
              <button disabled={!c.rows.length} onClick={() => setPick(pick === c.id ? null : c.id)} data-testid={`ip-month-${c.id}`} aria-pressed={pick === c.id} className={`border-t px-1 py-2 text-center transition-colors enabled:hover:bg-slate-100 ${pick === c.id ? "border-slate-900 bg-slate-900 !text-white enabled:hover:bg-slate-900" : "border-slate-100"} ${c.id === "overdue" ? "text-rose-700" : c.rows.length ? "text-slate-950" : "text-slate-400"}`}>
                <span className="block text-[12px] font-medium">{c.label}{c.rows.length > 0 && <span className="ml-1 font-normal opacity-60">{c.rows.length}</span>}</span>
                <span className={`block text-[11px] font-light ${pick === c.id ? "text-white/70" : "text-slate-400"}`}>{c.year || (i === 1 ? "Now" : "\u00a0")}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
};

/* Every open deadline as a card in the column for its current step; the button moves it to the next step */
const Card = ({ d, act, api }) => { const late = isLate(d); const n = ipDays(d.due); return (
  <div data-testid={`ip-card-${d.id}`} className={`rounded-xl border bg-white p-3 shadow-[0_1px_2px_rgba(24,24,27,0.04)] transition-[border-color,box-shadow] duration-200 hover:border-slate-300 hover:shadow-[0_10px_24px_-16px_rgba(24,24,27,0.35)] ${late ? "border-rose-200" : "border-slate-200/80"}`}>
    <button data-testid={`ip-dl-open-${d.id}`} onClick={() => api.open(d.mark.id)} className="flex w-full items-center gap-3 text-left">
      <MarkTile mark={d.mark} size="h-9 w-9" icon={15} />
      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-950">{d.mark.mark}</span><span className={`block truncate ${META}`}>{d.mark.country} · {d.kind}</span></span>
    </button>
    <div className="mt-3 flex items-center justify-between gap-2">
      <span className={`rounded-full px-2.5 py-1 text-[12px] font-medium ${late ? "bg-rose-50 text-rose-700" : n <= 30 ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-700"}`} title={ipDate(d.due)}>{late ? `${-n} days late` : `${ipDate(d.due).replace(/, \d{4}$/, "")} · ${ipRel(d.due)}`}</span>
      <button data-testid={`ip-card-act-${d.id}`} onClick={() => act.run(d)} className="flex shrink-0 items-center gap-1 whitespace-nowrap text-[13px] font-medium text-slate-950 underline-offset-4 hover:underline">{act.label}<ArrowRight size={13} /></button>
    </div>
  </div>
); };

const Column = ({ col, api }) => {
  const [all, setAll] = useState(false);
  const shown = all ? col.rows : col.rows.slice(0, 4);
  return (
    <div className="flex min-w-0 flex-col rounded-[14px] bg-[#F1F1F3] p-2" data-testid={`ip-col-${col.id}`}>
      <div className="flex items-center gap-2 px-2 pb-2.5 pt-1.5">
        <span className={`h-2 w-2 rounded-full ${col.dot}`} /><h3 className="text-[13px] font-semibold text-slate-950">{col.label}</h3><span className="text-[13px] tabular-nums text-slate-500" data-testid={`ip-col-count-${col.id}`}>{col.rows.length}</span>
        {col.bulk && col.rows.length > 1 && <button data-testid={`ip-col-bulk-${col.id}`} onClick={() => col.bulk.run(col.rows)} className="ml-auto flex items-center gap-1 text-[12px] font-medium text-slate-600 transition-colors hover:text-slate-950"><Send size={12} />{col.bulk.label}</button>}
      </div>
      <div className="space-y-2">
        {shown.map((d) => <Card key={d.id} d={d} act={col.act} api={api} />)}
        {!col.rows.length && <div className={`flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3 py-6 ${META}`}><Check size={14} />Nothing here</div>}
        {col.rows.length > 4 && <button data-testid={`ip-col-more-${col.id}`} onClick={() => setAll(!all)} className="w-full rounded-lg py-1.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-white hover:text-slate-950">{all ? "Show fewer" : `Show ${col.rows.length - 4} more`}</button>}
      </div>
    </div>
  );
};

/* The to-do: one prioritised list, or the same deadlines as a board. A month picked in the year strip narrows both. */
const Todo = ({ rows, cols, pick, setPick, view, setView, api }) => {
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, 6);
  return (
    <Panel className="overflow-hidden" data-testid="ip-attention">
      <div className={`${HEAD} flex-wrap gap-y-2`}>
        <h2 className={TITLE}>To do <span className="ml-1 font-normal text-slate-400" data-testid="ip-attention-count">{rows.length}</span></h2>
        {pick && <button data-testid="ip-todo-month" onClick={() => setPick(null)} className="mr-auto inline-flex h-7 items-center gap-1.5 rounded-full bg-slate-900 px-2.5 text-[12px] font-medium text-white">{pick === "overdue" ? "Overdue" : monthLabel(pick)}<X size={12} /></button>}
        <div className="inline-flex rounded-lg bg-[#EFEFEF] p-0.5" data-testid="ip-todo-view">{[["list", List, "List"], ["board", Columns3, "Board"]].map(([id, Icon, label]) => <button key={id} data-testid={`ip-todo-view-${id}`} aria-pressed={view === id} onClick={() => setView(id)} className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors ${view === id ? "bg-white font-semibold text-slate-950 shadow-[0_1px_2px_rgba(0,0,0,0.12)]" : "text-slate-600 hover:text-slate-950"}`}><Icon size={14} />{label}</button>)}</div>
      </div>
      {view === "board" ? (
        <div className="grid grid-cols-1 items-start gap-3 border-t border-slate-100 p-3 sm:grid-cols-2 xl:grid-cols-4" data-testid="ip-board">{cols.map((c) => <Column key={c.id} col={c} api={api} />)}</div>
      ) : (
        <>
          {shown.map((d) => <DeadlineRow key={d.id} d={d} api={api} />)}
          {!rows.length && <div className={`border-t border-slate-100 px-5 py-10 text-center ${META}`}>Nothing to do here.</div>}
          <div className="flex items-center gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-2.5">
            {rows.length > 6 ? <button data-testid="ip-agenda-more" onClick={() => setAll(!all)} className={LINK}>{all ? "Show fewer" : `Show ${rows.length - 6} more`}</button> : <span className={META}>{plural(rows.length, "deadline")}</span>}
            {pick && fresh(rows).length > 0 && <button data-testid="ip-todo-send" onClick={() => api.draft(fresh(rows))} className={`ml-auto ${LINK}`}><Send size={13} />Send {fresh(rows).length} to counsel</button>}
            <button data-testid="ip-all-deadlines" onClick={() => api.go("deadlines")} className={`${pick && fresh(rows).length > 0 ? "" : "ml-auto"} ${LINK}`}>Open Deadlines<ArrowRight size={14} /></button>
          </div>
        </>
      )}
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
  const [pick, setPick] = useState(null);
  const [view, setView] = useState("list");
  const live = marks.filter((m) => !isClosed(m));
  const open = deadlines.filter((d) => d.progress !== "Done").sort((a, b) => a.due.localeCompare(b.due));
  const late = open.filter(isLate);
  const month = open.filter((d) => ipDays(d.due) >= 0 && ipDays(d.due) <= 30);
  const year = open.filter((d) => ipDays(d.due) <= 365);
  const waiting = (d) => d.approval && d.approval !== "approved";
  const gaps = live.filter((m) => officeOf(m).state === "issue");
  const stats = [
    { id: "tm", go: () => api.go("trademarks"), icon: Stamp, label: "Trademarks", value: live.length, sub: `${live.filter((m) => m.status === "Registered").length} registered` },
    { id: "cr", go: () => api.go("copyrights"), icon: Copyright, label: "Copyrights", value: copyrights.length, sub: `${copyrights.filter((c) => c.status === "Granted").length} granted` },
    { id: "due", go: () => api.go("deadlines", { win: "365" }), icon: CalendarClock, label: "Due in 12 months", value: year.length, sub: `${year.filter((d) => d.kind === "Renewal").length} renewals` },
    { id: "countries", go: () => api.go("trademarks"), icon: Globe, label: "Countries", value: new Set(live.map((m) => m.country)).size, sub: "and offices" },
  ];
  const rows = !pick ? open : pick === "overdue" ? late : open.filter((d) => d.due.startsWith(pick) && !isLate(d));
  const step = (p) => ({ run: (d) => api.setProgress(d.mark.id, d.id, p) });
  const cols = [
    { id: "approval", label: "Needs approval", dot: "bg-amber-500", rows: rows.filter(waiting), act: { label: "Approve", run: (d) => api.setApproval(d.mark.id, d.id, "approved") } },
    { id: "todo", label: "Not started", dot: "bg-slate-400", rows: rows.filter((d) => d.progress === "Not started" && !waiting(d)), act: { label: "Send to counsel", run: (d) => api.draft([d]) }, bulk: { label: "Send all", run: (r) => api.draft(r) } },
    { id: "counsel", label: "With counsel", dot: "bg-amber-400", rows: rows.filter((d) => d.progress === "Sent to counsel" && !waiting(d)), act: { label: "Mark filed", ...step("Filed") } },
    { id: "filed", label: "Filed", dot: "bg-indigo-500", rows: rows.filter((d) => d.progress === "Filed" && !waiting(d)), act: { label: "Mark done", ...step("Done") } },
  ];
  const todo = <Reveal delay={0.1}><Todo rows={rows} cols={cols} pick={pick} setPick={setPick} view={view} setView={setView} api={api} /></Reveal>;
  const portfolio = <Reveal delay={0.15}><Portfolio marks={live} gaps={gaps} api={api} /></Reveal>;
  return (
    <div className="space-y-4">
      <Reveal><Hero late={late} month={month} waiting={open.filter(waiting)} gaps={gaps} stats={stats} open={open} api={api} /></Reveal>
      <Reveal delay={0.05}><Runway open={open} api={api} pick={pick} setPick={setPick} /></Reveal>
      {view === "board" ? <>{todo}{portfolio}</> : <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.5fr_1fr]">{todo}{portfolio}</div>}
    </div>
  );
}
