import { AlertTriangle, ArrowRight, ChevronRight, MailWarning, Scale } from "lucide-react";
import { ELIGIBLE, STAGE_OF, STAGES_IB, ibIn, ibDays, load } from "../../data/inbound";
import { Panel, Reveal, Badge, TITLE, META, HEAD, LINK } from "../../components/dev/ui";
import { StatStrip } from "../../components/dev/shared";
import { DateTile, RiskTag, FillBar, Empty } from "../../components/inbound/bits";

const Attention = ({ recs, groups, api }) => {
  const risky = recs.filter((r) => r.risk);
  const items = [
    ...(risky.length ? [{ id: "risk", icon: AlertTriangle, title: `${risky.reduce((n, r) => n + r.pos, 0)} POs can't be cargo-ready in time`, sub: `In ${risky.length} recommendation${risky.length > 1 ? "s" : ""}. Review them before accepting.`, cta: "Review", run: () => api.go("recs", "risk") }] : []),
    ...groups.filter((g) => g.status === "quoting" && g.requests.some((r) => r.state === "failed")).map((g) => ({ id: `resend-${g.id}`, icon: MailWarning, title: "A quote request wasn't sent", sub: `${g.id} · ${g.supplier}`, cta: "Resend", run: () => api.act(g.id, "resend") })),
    ...groups.filter((g) => g.status === "quoting" && g.requests.some((r) => r.state === "quoted")).map((g) => ({ id: `award-${g.id}`, icon: Scale, title: `${g.requests.filter((r) => r.state === "quoted").length} of ${g.requests.length} freight quotes are in`, sub: `${g.id} · ${g.supplier}`, cta: "Compare", run: () => api.go("bid") })),
  ];
  return (
    <Panel className="overflow-hidden" data-testid="ib-attention">
      <div className={HEAD}><h2 className={TITLE}>Needs attention</h2>{items.length > 0 && <Badge data-testid="ib-attention-count">{items.length}</Badge>}</div>
      {items.map((it) => (
        <div key={it.id} data-testid={`ib-attention-${it.id}`} className="flex items-center gap-3.5 border-t border-slate-100 px-5 py-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700"><it.icon size={17} /></span>
          <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-950">{it.title}</span><span className={`block truncate ${META}`}>{it.sub}</span></span>
          <button data-testid={`ib-attention-btn-${it.id}`} onClick={it.run} className="ip-btn-ink !h-9 shrink-0">{it.cta}</button>
        </div>
      ))}
      {!items.length && <div className="border-t border-slate-100"><Empty testId="ib-attention-empty" title="Nothing needs you right now" sub="At-risk POs, unsent requests and quotes waiting on a decision show up here." /></div>}
    </Panel>
  );
};

const NextReady = ({ recs, groups, api }) => {
  const rows = [
    ...recs.map((r) => ({ key: r.id, ...r, kind: "Recommendation", open: () => api.openRec(r.id) })),
    ...groups.filter((g) => ["draft", "asked", "quoting", "booked"].includes(g.status)).map((g) => ({ key: g.id, ...g, kind: g.id, open: () => api.openGroup(g.id) })),
  ].sort((a, b) => a.ready.localeCompare(b.ready)).slice(0, 5);
  return (
    <Panel className="overflow-hidden" data-testid="ib-next-ready">
      <div className={HEAD}><h2 className={TITLE}>Next cargo-ready</h2><button data-testid="ib-next-all" onClick={() => api.go("recs")} className={LINK}>All<ArrowRight size={14} /></button></div>
      {rows.map((r) => (
        <button key={r.key} data-testid={`ib-next-${r.key}`} onClick={r.open} className="group flex w-full items-center gap-3.5 border-t border-slate-100 px-5 py-3 text-left transition-colors duration-200 hover:bg-slate-50/70">
          <DateTile iso={r.ready} risk={r.risk} />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-950">{r.supplier}{r.risk && <RiskTag />}</span>
            <span className={`block truncate ${META}`}>{r.kind} · {r.pos} POs · {r.units.toLocaleString("en-US")} units · {r.origin} → {r.dest}</span>
          </span>
          <span className={`shrink-0 text-[13px] ${r.risk || ibDays(r.ready) <= 0 ? "font-medium text-rose-700" : "text-slate-500"}`}>{ibIn(r.ready)}</span>
          <ChevronRight size={15} className="hidden text-slate-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-slate-900 sm:block" />
        </button>
      ))}
      {!rows.length && <div className="border-t border-slate-100"><Empty title="Nothing waiting to ship" sub="New recommendations appear after the next refresh from Fulfil." /></div>}
    </Panel>
  );
};

const Pipeline = ({ recs, groups, dryRun, eligible, api }) => {
  const steps = [
    { id: "recs", label: "Recommendations", n: recs.length, unit: "to accept", sub: recs.length ? `covering ${recs.reduce((n, r) => n + r.pos, 0)} POs` : "all handled", go: () => api.go("recs") },
    ...STAGES_IB.map((s) => {
      const mine = groups.filter((g) => STAGE_OF[g.status] === s.id);
      const quoting = s.id === "quotes" && mine.length ? `${mine.length} out for quotes` : null;
      return { id: s.id, label: s.label, n: mine.length, unit: mine.length === 1 ? "group" : "groups", sub: quoting || (mine.length ? `${mine.reduce((n, g) => n + g.pos, 0)} POs` : ""), go: () => api.go("groups", s.id) };
    }),
  ];
  const active = groups.filter((g) => g.status !== "delivered").length;
  return (
    <Panel className="overflow-hidden" data-testid="ib-pipeline">
      <div className={HEAD}><div><h2 className={TITLE}>Inbound pipeline</h2></div><div className="flex items-center gap-4"><span className={`hidden sm:inline ${META}`}>{active} active group{active === 1 ? "" : "s"}</span><button data-testid="ib-pipeline-all" onClick={() => api.go("groups")} className={LINK}>All groups<ArrowRight size={14} /></button></div></div>
      <div className="grid grid-cols-2 border-t border-slate-100 sm:grid-cols-3 lg:grid-cols-5">
        {steps.map((s, i) => (
          <button key={s.id} data-testid={`ib-pipe-${s.id}`} onClick={s.go} className="group relative border-b border-r border-slate-100 px-5 py-4 text-left transition-colors duration-200 hover:bg-slate-50/70 lg:border-b-0 lg:last:border-r-0">
            <span className="flex items-center gap-1.5 text-[13px] text-slate-500"><span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-medium ${s.n ? "bg-[#EC6B5A] text-white" : "border border-slate-300 text-slate-500"}`}>{i + 1}</span>{s.label}</span>
            <span className="mt-2 flex items-baseline gap-1.5"><span className={`font-display text-[28px] font-semibold leading-none tracking-tight ${s.n ? "text-slate-950" : "text-slate-300"}`}>{s.n}</span><span className={META}>{s.unit}</span></span>
            <span className={`mt-1.5 block h-5 truncate ${META}`}>{s.sub}</span>
            {i < steps.length - 1 && <ChevronRight size={16} className="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-white text-slate-300 lg:block" />}
          </button>
        ))}
      </div>
      <div className={`bg-slate-50/70 px-5 py-2.5 ${META}`}>{eligible.pos} eligible POs in {eligible.warehouses} warehouses · {ELIGIBLE.noDeadline} with no deadline{dryRun && " · Fulfil is in dry run, so nothing is sent to it"}</div>
    </Panel>
  );
};

const Fill = ({ recs, lclLimit, api }) => {
  const rows = [...recs].sort((a, b) => load(b.cbm, lclLimit, b.mode).pct - load(a.cbm, lclLimit, a.mode).pct).slice(0, 5);
  return (
    <Panel className="overflow-hidden" data-testid="ib-fill">
      <div className={HEAD}><h2 className={TITLE}>Load fill</h2><button data-testid="ib-fill-all" onClick={() => api.go("recs")} className={LINK}>Recommendations<ArrowRight size={14} /></button></div>
      {rows.map((r) => (
        <button key={r.id} data-testid={`ib-fill-${r.id}`} onClick={() => api.openRec(r.id)} className="block w-full border-t border-slate-100 px-5 py-3 text-left transition-colors duration-200 hover:bg-slate-50/70">
          <span className="mb-1.5 flex items-baseline justify-between gap-3"><span className="truncate text-sm font-medium text-slate-950">{r.supplier}</span><span className={`shrink-0 ${META}`}>{r.cbm} CBM</span></span>
          <FillBar cbm={r.cbm} lclLimit={lclLimit} mode={r.mode} compact />
        </button>
      ))}
      {!rows.length && <div className="border-t border-slate-100"><Empty title="No open recommendations" sub="Fill shows here for each recommended load." /></div>}
    </Panel>
  );
};

const Done = ({ log, api }) => (
  <Panel className="overflow-hidden" data-testid="ib-done">
    <div className={HEAD}><h2 className={TITLE}>Done for you</h2><button data-testid="ib-done-automation" onClick={() => api.go("settings", "automation")} className={LINK}>Automation<ArrowRight size={14} /></button></div>
    {log.slice(0, 6).map((l) => (
      <div key={l.id} data-testid={`ib-log-${l.id}`} className="flex items-start gap-3 border-t border-slate-100 px-5 py-3">
        <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${l.bad ? "bg-rose-500" : "bg-emerald-500"}`} />
        <span className={`min-w-0 flex-1 text-sm ${l.bad ? "text-rose-700" : "text-slate-700"}`}>{l.text}</span>
        <span className={`shrink-0 ${META}`}>{l.when}</span>
      </div>
    ))}
  </Panel>
);

export default function InboundOverview({ recs, groups, log, dryRun, eligible, lclLimit, api }) {
  const risky = recs.filter((r) => r.risk);
  const inRecs = recs.reduce((n, r) => n + r.pos, 0);
  const avg = recs.length ? Math.round(recs.reduce((n, r) => n + load(r.cbm, lclLimit, r.mode).pct, 0) / recs.length) : 0;
  const stats = [
    { id: "eligible", label: "Eligible POs", value: eligible.pos, sub: `in ${eligible.warehouses} warehouses` },
    { id: "inrecs", label: "In recommendations", value: inRecs, sub: `across ${recs.length} recommendations` },
    { id: "fill", label: "Average fill %", value: avg, sub: "of each recommended load" },
    { id: "risk", label: "At-risk POs", value: risky.reduce((n, r) => n + r.pos, 0), sub: risky.length ? "can't be cargo-ready in time" : "everything is on time", tone: risky.length ? "warn" : "good" },
  ];
  return (
    <div className="space-y-4">
      <StatStrip stats={stats} />
      <Reveal><Pipeline recs={recs} groups={groups} dryRun={dryRun} eligible={eligible} api={api} /></Reveal>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-4">
          <Reveal><Attention recs={recs} groups={groups} api={api} /></Reveal>
          <Reveal delay={0.05}><Fill recs={recs} lclLimit={lclLimit} api={api} /></Reveal>
        </div>
        <div className="space-y-4">
          <Reveal delay={0.05}><NextReady recs={recs} groups={groups} api={api} /></Reveal>
          <Reveal delay={0.1}><Done log={log} api={api} /></Reveal>
        </div>
      </div>
    </div>
  );
}
