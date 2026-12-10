import { AlertTriangle, ArrowRight, ChevronRight, MailWarning, Package, Scale, Ship, Truck } from "lucide-react";
import { IB_TODAY, STAGE_OF, STAGES_IB, ibDate, ibIn, load } from "../../data/inbound";
import { Panel, Reveal, TITLE, META, LABEL, HEAD, LINK } from "../../components/dev/ui";
import { Empty } from "../../components/inbound/bits";

const MODE_ICON = { ocean: Ship, truck: Truck, parcel: Package };
const todayLabel = new Date(`${IB_TODAY}T00:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });

const attentionOf = (recs, groups, api) => {
  const risky = recs.filter((r) => r.risk);
  return [
    ...(risky.length ? [{ id: "risk", icon: AlertTriangle, title: `${risky.reduce((n, r) => n + r.pos, 0)} POs can't be cargo-ready in time`, sub: `In ${risky.length} recommendation${risky.length > 1 ? "s" : ""}. Review them before accepting.`, cta: "Review", tone: "bg-rose-50 text-rose-700", run: () => api.go("recs", "risk") }] : []),
    ...groups.filter((g) => g.status === "quoting" && g.requests.some((r) => r.state === "failed")).map((g) => ({ id: `resend-${g.id}`, icon: MailWarning, title: "A quote request wasn't sent", sub: `${g.id} · ${g.supplier}`, cta: "Resend", tone: "bg-amber-50 text-amber-700", run: () => api.act(g.id, "resend") })),
    ...groups.filter((g) => g.status === "quoting" && g.requests.some((r) => r.state === "quoted")).map((g) => ({ id: `award-${g.id}`, icon: Scale, title: `${g.requests.filter((r) => r.state === "quoted").length} of ${g.requests.length} freight quotes are in`, sub: `${g.id} · ${g.supplier}`, cta: "Compare", tone: "bg-indigo-50 text-indigo-700", run: () => api.go("bid") })),
  ];
};

/* Top band: what needs you today on the right, the headline numbers on the left */
const Today = ({ items, stats }) => (
  <Panel className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr]" data-testid="ib-today">
    <div className="flex flex-col p-6 lg:p-7">
      <div className={LABEL}>{todayLabel}</div>
      <h2 className="mt-2 font-display text-[30px] font-semibold leading-[1.1] tracking-tight text-slate-950 sm:text-[36px]" data-testid="ib-today-headline">{items.length ? <>{items.length} thing{items.length > 1 ? "s" : ""} need{items.length > 1 ? "" : "s"} you <span className="text-[#EC6B5A]">today</span></> : <>You're all caught up</>}</h2>
      <p className="mt-2 max-w-md text-sm font-light text-slate-600">{items.length ? "Clear these and the rest of inbound keeps moving on its own." : "Nothing is blocked. New recommendations appear after the next refresh from Fulfil."}</p>
      <div className="mt-auto grid grid-cols-2 gap-x-5 gap-y-4 pt-8 sm:grid-cols-4" data-testid="stat-strip">
        {stats.map((k) => (
          <div key={k.id} data-testid={`stat-${k.id}`} className={`min-w-0 border-l-2 pl-3 ${k.tone === "warn" ? "border-[#EC6B5A]" : "border-slate-200"}`}>
            <div className={`font-display text-2xl font-semibold leading-none tracking-tight ${k.tone === "warn" ? "text-[#C2412D]" : k.tone === "good" ? "text-emerald-700" : "text-slate-950"}`}>{k.value}{k.unit}</div>
            <div className="mt-1.5 truncate text-[13px] font-medium text-slate-950">{k.label}</div>
            <div className="truncate text-[12px] font-light text-slate-500">{k.sub}</div>
          </div>
        ))}
      </div>
    </div>
    <div className="border-t border-slate-100 bg-slate-50/60 p-3 lg:border-l lg:border-t-0" data-testid="ib-attention">
      <div className="flex items-center justify-between px-3 pb-2 pt-2"><h3 className={TITLE}>Needs attention</h3>{items.length > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EC6B5A] px-1.5 text-[11px] font-medium text-white" data-testid="ib-attention-count">{items.length}</span>}</div>
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={it.id} data-testid={`ib-attention-${it.id}`} className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white px-4 py-3.5 transition-[border-color,box-shadow] duration-200 hover:border-slate-300 hover:shadow-[0_4px_14px_rgba(0,0,0,0.05)]">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${it.tone}`}><it.icon size={17} /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-950">{it.title}</span><span className={`block truncate ${META}`}>{it.sub}</span></span>
            <button data-testid={`ib-attention-btn-${it.id}`} onClick={it.run} className={`${i === 0 ? "ip-btn-ink" : "ip-btn-ghost"} !h-9 shrink-0`}>{it.cta}</button>
          </div>
        ))}
        {!items.length && <Empty testId="ib-attention-empty" title="Nothing needs you right now" sub="At-risk POs, unsent requests and quotes waiting on a decision show up here." />}
      </div>
    </div>
  </Panel>
);

const NextReady = ({ recs, groups, lclLimit, api }) => {
  const all = [
    ...recs.map((r) => ({ key: r.id, ...r, open: () => api.openRec(r.id) })),
    ...groups.filter((g) => ["draft", "asked", "quoting", "booked"].includes(g.status)).map((g) => ({ key: g.id, ...g, open: () => api.openGroup(g.id) })),
  ].sort((a, b) => a.ready.localeCompare(b.ready));
  const total = all.length;
  const rows = all.slice(0, 5);
  return (
    <Panel className="overflow-hidden" data-testid="ib-next-ready">
      <div className={HEAD}><h2 className={TITLE}>Next cargo-ready</h2><button data-testid="ib-next-all" onClick={() => api.go("recs")} className={LINK}>All<ArrowRight size={14} /></button></div>
      {rows.map((r) => {
        const Icon = MODE_ICON[r.mode];
        const l = load(r.cbm, lclLimit, r.mode);
        return (
          <button key={r.key} data-testid={`ib-next-${r.key}`} onClick={r.open} className="group flex w-full items-center gap-3.5 border-t border-slate-100 px-5 py-3 text-left transition-colors duration-200 hover:bg-slate-50/70">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${r.risk ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-700"}`}><Icon size={17} /></span>
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-950">{r.supplier}</span><span className={`block truncate ${META}`}>{r.status ? r.key : "Recommendation"} · {r.pos} POs</span></span>
            <span className="hidden w-52 shrink-0 items-center gap-2.5 sm:flex"><span className="w-14 shrink-0 whitespace-nowrap text-right font-mono text-[11px] text-slate-500">{l.type}</span><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><span className={`block h-full rounded-full ${l.pct >= 75 ? "bg-emerald-500" : l.pct >= 40 ? "bg-slate-400" : "bg-[#EC6B5A]"}`} style={{ width: `${l.pct}%` }} /></span><span className="w-8 shrink-0 text-right text-[12px] tabular-nums text-slate-700">{l.pct}%</span></span>
            <span className="w-16 shrink-0 text-right"><span className="block text-sm font-medium text-slate-950">{ibDate(r.ready)}</span><span className={`block text-[13px] ${r.risk ? "font-medium text-rose-700" : "font-light text-slate-500"}`}>{r.risk ? "At risk" : ibIn(r.ready)}</span></span>
            <ChevronRight size={15} className="hidden text-slate-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-slate-900 sm:block" />
          </button>
        );
      })}
      {rows.length > 0 && <div className={`flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-2.5 ${META}`} data-testid="ib-next-footer"><span className="truncate">Showing {rows.length} of {total} loads waiting to ship</span><span className="shrink-0">{all.filter((r) => r.risk).length} at risk</span></div>}
      {!rows.length && <div className="border-t border-slate-100"><Empty title="Nothing waiting to ship" sub="New recommendations appear after the next refresh from Fulfil." /></div>}
    </Panel>
  );
};

const Pipeline = ({ recs, groups, log, api }) => {
  const steps = [
    { id: "recs", label: "Recommendations", n: recs.length, sub: recs.length ? `covering ${recs.reduce((n, r) => n + r.pos, 0)} POs` : "all handled", go: () => api.go("recs") },
    ...STAGES_IB.map((s) => { const mine = groups.filter((g) => STAGE_OF[g.status] === s.id); return { id: s.id, label: s.label, n: mine.length, sub: mine.length ? `${mine.reduce((n, g) => n + g.pos, 0)} POs` : "", go: () => api.go("groups", s.id) }; }),
  ];
  return (
    <Panel className="overflow-hidden" data-testid="ib-pipeline">
      <div className={HEAD}><h2 className={TITLE}>Inbound pipeline</h2><button data-testid="ib-pipeline-all" onClick={() => api.go("groups")} className={LINK}>All groups<ArrowRight size={14} /></button></div>
      {steps.map((s, i) => (
        <button key={s.id} data-testid={`ib-pipe-${s.id}`} onClick={s.go} className="group relative flex min-h-[65px] w-full items-center gap-3.5 border-t border-slate-100 px-5 py-3 text-left transition-colors duration-200 hover:bg-slate-50/70">
          {i < steps.length - 1 && <span aria-hidden="true" className="absolute left-[31.5px] top-1/2 h-full w-px bg-slate-200" />}
          <span className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-medium ${s.n ? "bg-[#EC6B5A] text-white" : "border border-slate-300 bg-white text-slate-500"}`}>{i + 1}</span>
          <span className="min-w-0 flex-1"><span className={`text-sm ${s.n ? "font-medium text-slate-950" : "text-slate-500"}`}>{s.label}</span>{s.sub && <span className={`ml-2 ${META}`}>{s.sub}</span>}</span>
          <span className={`font-display text-xl font-semibold tabular-nums ${s.n ? "text-slate-950" : "text-slate-300"}`}>{s.n}</span>
          <ChevronRight size={15} className="text-slate-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-slate-900" />
        </button>
      ))}
      {log[0] && <button data-testid="ib-done-automation" onClick={() => api.go("settings", "automation")} className={`flex w-full items-center gap-2.5 border-t border-slate-100 bg-slate-50/70 px-5 py-2.5 text-left ${META}`}><span className={`h-2 w-2 shrink-0 rounded-full ${log[0].bad ? "bg-rose-500" : "bg-emerald-500"}`} /><span className="min-w-0 flex-1 truncate" data-testid="ib-latest">Done for you: {log[0].text}</span><span className="shrink-0">{log[0].when}</span></button>}
    </Panel>
  );
};

export default function InboundOverview({ recs, groups, log, eligible, lclLimit, api }) {
  const risky = recs.filter((r) => r.risk);
  const avg = recs.length ? Math.round(recs.reduce((n, r) => n + load(r.cbm, lclLimit, r.mode).pct, 0) / recs.length) : 0;
  const stats = [
    { id: "eligible", label: "Eligible POs", value: eligible.pos, sub: `${eligible.warehouses} warehouses` },
    { id: "inrecs", label: "Recommended", value: recs.reduce((n, r) => n + r.pos, 0), sub: `POs in ${recs.length} loads` },
    { id: "fill", label: "Average fill", value: avg, unit: "%", sub: "per load" },
    { id: "risk", label: "At risk", value: risky.reduce((n, r) => n + r.pos, 0), sub: risky.length ? "POs running late" : "all on time", tone: risky.length ? "warn" : "good" },
  ];
  return (
    <div className="space-y-4">
      <Reveal><Today items={attentionOf(recs, groups, api)} stats={stats} /></Reveal>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.15fr_1fr]">
        <Reveal delay={0.05}><NextReady recs={recs} groups={groups} lclLimit={lclLimit} api={api} /></Reveal>
        <Reveal delay={0.1}><Pipeline recs={recs} groups={groups} log={log} api={api} /></Reveal>
      </div>
    </div>
  );
}
