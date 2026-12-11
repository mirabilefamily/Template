import { useState } from "react";
import { ArrowRight, Check, Plus, Send } from "lucide-react";
import { IP_TODAY, TM_STATUS, ipDate, ipDays, ipRel, isLate, isClosed, officeOf } from "../../data/ip";
import { Panel, Reveal, CountUp, TITLE, META, HEAD, LINK } from "../../components/dev/ui";
import { MarkTile, CrPhoto } from "../../components/ip/bits";

const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

/* A slim strip: where things stand in one sentence, with the four numbers beside it */
const Summary = ({ late, month, stats }) => (
  <Panel className="flex flex-col gap-x-8 gap-y-4 px-6 py-5 lg:flex-row lg:items-center" data-testid="ip-hero">
    <div className="min-w-0 flex-1">
      <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">Today · {ipDate(IP_TODAY)}</div>
      <h2 className="mt-1.5 text-xl font-semibold leading-snug tracking-tight text-slate-950 sm:text-2xl" data-testid="ip-hero-line">
        {late.length ? <><span className="text-rose-600">{plural(late.length, "deadline")} overdue</span>{month.length ? <>, {month.length} more due in 30 days.</> : "."}</> : month.length ? <>{plural(month.length, "deadline")} due in the next 30 days.</> : <>Nothing is due in the next 30 days.</>}
      </h2>
    </div>
    <div className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4 lg:shrink-0" data-testid="stat-strip">
      {stats.map((k) => (
        <button key={k.id} data-testid={`stat-${k.id}`} onClick={k.go} className="group text-left">
          <span className="block font-display text-2xl font-semibold leading-none tracking-tight text-slate-950"><CountUp value={k.value} /></span>
          <span className="mt-1.5 flex items-center gap-1 whitespace-nowrap text-[13px] text-slate-600 transition-colors group-hover:text-slate-950">{k.label}<ArrowRight size={12} className="opacity-0 transition-opacity duration-200 group-hover:opacity-100" /></span>
        </button>
      ))}
    </div>
  </Panel>
);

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
  const waiting = (d) => d.approval && d.approval !== "approved";
  const gaps = live.filter((m) => officeOf(m).state === "issue");
  const stats = [
    { id: "tm", go: () => api.go("trademarks"), label: "Trademarks", value: live.length },
    { id: "cr", go: () => api.go("copyrights"), label: "Copyrights", value: copyrights.length },
    { id: "due", go: () => api.go("deadlines", { win: "365" }), label: "Due in 12 months", value: year.length },
    { id: "countries", go: () => api.go("trademarks"), label: "Countries", value: new Set(live.map((m) => m.country)).size },
  ];
  const step = (p) => ({ run: (d) => api.setProgress(d.mark.id, d.id, p) });
  const cols = [
    { id: "approval", label: "Needs approval", dot: "bg-amber-500", rows: open.filter(waiting), act: { label: "Approve", run: (d) => api.setApproval(d.mark.id, d.id, "approved") } },
    { id: "todo", label: "Not started", dot: "bg-slate-400", rows: open.filter((d) => d.progress === "Not started" && !waiting(d)), act: { label: "Send to counsel", run: (d) => api.draft([d]) }, bulk: { label: "Send all", run: (rows) => api.draft(rows) } },
    { id: "counsel", label: "With counsel", dot: "bg-amber-400", rows: open.filter((d) => d.progress === "Sent to counsel" && !waiting(d)), act: { label: "Mark filed", ...step("Filed") } },
    { id: "filed", label: "Filed", dot: "bg-indigo-500", rows: open.filter((d) => d.progress === "Filed" && !waiting(d)), act: { label: "Mark done", ...step("Done") } },
  ];
  return (
    <div className="space-y-4">
      <Reveal><Summary late={late} month={month} stats={stats} /></Reveal>
      <Reveal delay={0.05}>
        <section data-testid="ip-board">
          <div className="mb-2.5 flex items-center justify-between px-1"><h2 className={TITLE}>Open deadlines <span className="ml-1 font-normal text-slate-400" data-testid="ip-attention-count">{open.length}</span></h2><button data-testid="ip-all-deadlines" onClick={() => api.go("deadlines")} className={LINK}>See as a list<ArrowRight size={14} /></button></div>
          <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 xl:grid-cols-4">{cols.map((c) => <Column key={c.id} col={c} api={api} />)}</div>
        </section>
      </Reveal>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Reveal delay={0.1}><Portfolio marks={live} gaps={gaps} api={api} /></Reveal>
        <Reveal delay={0.15}><Works copyrights={copyrights} api={api} /></Reveal>
      </div>
    </div>
  );
}
