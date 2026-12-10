import { useState } from "react";
import { ArrowLeft, ArrowUpRight, Award, Bell, Check, ChevronDown, Clock, FileText, Mail, Paperclip, RefreshCw, X } from "lucide-react";
import { FLOW, addDays, flowStep, ibDate, ibDays, load, money, nextOf } from "../../data/inbound";
import { Panel, Reveal, TITLE, LABEL, META } from "../../components/dev/ui";
import { StatusTag, ModeTag, Empty } from "../../components/inbound/bits";
import { ShipFill } from "../../components/inbound/ShipFill";
import { Switch } from "../../components/ui/switch";
import { fwdName, ReqTag } from "./Groups";

const HEADROW = "border-y border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500";
const TH = "px-4 py-2.5 font-semibold first:pl-5";
const SECTION = "flex flex-wrap items-center justify-between gap-3 px-5 py-4";
const CTA = { ask: "Ask factory", confirm: "Confirm list", resend: "Resend request", inbox: "Check inbox", ship: "Mark shipped", deliver: "Mark delivered" };

const Summary = ({ group, lclLimit }) => {
  const l = load(group.cbm, lclLimit, group.mode);
  const room = +(l.cap - group.cbm).toFixed(1);
  return (
    <Panel className="p-5 lg:p-6" data-testid="gp-summary">
      <div className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            {[["POs", group.pos], ["Units", group.units.toLocaleString("en-US")], ["SKUs", group.skus], ["CBM", group.cbm]].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-slate-200 px-4 py-3"><div className={LABEL}>{k}</div><div className="mt-1 text-xl font-semibold tabular-nums text-slate-950">{v}</div></div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl bg-slate-50 px-4 py-3">
            <span className="flex items-center gap-2"><Clock size={15} className="text-slate-500" /><span className={LABEL}>Cargo-ready</span><span className="text-base font-semibold text-slate-950" data-testid="gp-ready">{ibDate(group.ready)}</span></span>
            <span className={META}>{group.arriveBy ? `Arrive by ${ibDate(group.arriveBy)}` : "No arrive-by date"}</span>
          </div>
          {group.note && <p className="mt-4 text-sm text-slate-700"><span className="font-medium text-slate-950">What sets the date. </span>{group.note}</p>}
          {group.flags?.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{group.flags.map((f) => <span key={f} className="rounded-md bg-amber-50 px-2 py-0.5 text-[13px] font-medium text-amber-800">{f}</span>)}</div>}
        </div>
        <div>
          <div className="mb-2 flex items-center gap-2"><span className={LABEL}>Load</span><span className={`rounded-full px-2 py-0.5 text-[12px] font-medium ${l.pct >= 75 ? "bg-emerald-50 text-emerald-700" : l.pct >= 40 ? "bg-slate-100 text-slate-700" : "bg-[#FFF1EE] text-[#C2412D]"}`}>{l.pct >= 75 ? "Well filled" : l.pct >= 40 ? "Room to add" : "Mostly empty"}</span></div>
          <ShipFill cbm={group.cbm} lclLimit={lclLimit} mode={group.mode} testId="gp-fill" />
          <p className={`mt-2 ${META}`}>{l.how}. {room > 0 ? `${room} CBM of room left.` : "No room left."}</p>
        </div>
      </div>
    </Panel>
  );
};

const Workflow = ({ group, api }) => {
  const step = flowStep(group);
  const next = nextOf(group);
  const listed = step >= 2;
  return (
    <Panel className="overflow-hidden" data-testid="gp-workflow">
      <div className={SECTION}>
        <div className="min-w-0"><h2 className={TITLE}>Inbound workflow</h2><div className="mt-1 flex flex-wrap items-center gap-2 text-sm"><span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[13px] font-medium text-indigo-700">Next</span><span className="font-medium text-slate-950" data-testid="gp-next-label">{next.act === "bid" ? "Award a quote below" : next.label}</span><span className={next.warn ? "text-[13px] text-[#C2412D]" : META}>{next.sub}</span></div></div>
        {CTA[next.act] && <button data-testid="gp-next-btn" onClick={() => api.act(group.id, next.act)} className="ip-btn-ink">{CTA[next.act]}</button>}
      </div>
      <ol className="grid grid-cols-5 gap-1.5 px-5 pb-5" data-testid="gp-steps">
        {FLOW.map((label, i) => (
          <li key={label} data-state={i < step ? "done" : i === step ? "current" : "todo"} aria-current={i === step ? "step" : undefined}>
            <span className={`block h-1.5 rounded-full ${i < step ? "bg-emerald-500" : i === step ? "bg-slate-900" : "bg-slate-200"}`} />
            <span className={`mt-2 flex items-center gap-1 text-[13px] leading-tight ${i === step ? "font-medium text-slate-950" : "font-light text-slate-500"}`}>{i < step ? <Check size={13} className="shrink-0 text-emerald-600" /> : <span className="hidden sm:inline">{i + 1}.</span>}<span className="max-sm:sr-only">{label}</span></span>
          </li>
        ))}
      </ol>
      <div className="flex items-start gap-3 border-t border-slate-100 px-5 py-3.5" data-testid="gp-packing">
        <FileText size={17} className="mt-0.5 shrink-0 text-slate-500" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-950">Packing list<span className={`rounded-md px-2 py-0.5 text-[13px] ${listed ? "bg-emerald-50 text-emerald-700" : step === 1 ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-700"}`}>{listed ? "Confirmed" : step === 1 ? "Waiting on factory" : "Not requested"}</span></div>
          <div className={META}>{listed ? `${group.pos} POs · ${group.units.toLocaleString("en-US")} units · ${group.cbm} CBM. Every line matched the purchase orders.` : step === 1 ? `${group.supplier} was asked to send it.` : "Ask the factory to start. Until then this group stays internal."}</div>
        </div>
      </div>
      <div className="flex items-center gap-3 border-t border-slate-100 px-5 py-3.5">
        <Award size={17} className="shrink-0 text-slate-500" />
        <div className="min-w-0 flex-1"><div className="text-sm font-medium text-slate-950">Award automatically</div><div className={META}>Picks the lowest quote once every forwarder has replied.</div></div>
        <Switch data-testid="gp-auto-award" aria-label="Award automatically" checked={!!group.autoAward} disabled={step > 3} onCheckedChange={(v) => api.setAuto(group.id, v)} />
      </div>
    </Panel>
  );
};

const Quotes = ({ group, api }) => {
  const reqs = group.requests || [];
  const quoted = reqs.filter((r) => r.state === "quoted");
  const open = group.status === "quoting";
  const cheapest = quoted.length > 1 && Math.min(...quoted.map((r) => r.price));
  const fastest = quoted.length > 1 && Math.min(...quoted.map((r) => r.days));
  const waiting = reqs.length - quoted.length;
  return (
    <Panel className="overflow-hidden" data-testid="gp-quotes">
      <div className={SECTION}>
        <div><h2 className={TITLE}>Freight quotes</h2><p className={META}>{!reqs.length ? "Requests go out once the packing list is confirmed." : group.forwarder ? `Awarded to ${group.forwarder} for ${money(group.cost)}.` : waiting ? `${quoted.length} in. Waiting on ${waiting} forwarder${waiting > 1 ? "s" : ""}.` : "All quotes are in."}</p></div>
        {open && waiting > 0 && <button data-testid="gp-check-inbox" onClick={api.checkInbox} className="ip-btn-ghost"><RefreshCw size={15} />Check inbox</button>}
      </div>
      {quoted.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 p-5 sm:grid-cols-2 xl:grid-cols-3">
          {quoted.map((r) => (
            <div key={r.fwd} data-testid={`gp-quote-${r.fwd}`} className={`rounded-xl border p-4 ${group.awarded === r.fwd ? "border-emerald-300 bg-emerald-50/50" : "border-slate-200"}`}>
              <div className="flex items-center justify-between gap-2"><span className="text-sm font-medium text-slate-950">{fwdName(r.fwd)}</span><span className="flex gap-1">{r.price === cheapest && <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[13px] font-medium text-emerald-700">Lowest</span>}{r.days === fastest && <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[13px] font-medium text-indigo-700">Fastest</span>}</span></div>
              <div className="mt-2 text-2xl font-semibold tabular-nums text-slate-950">{money(r.price)}</div>
              <div className={META}>{r.days} days · arrives {ibDate(addDays(group.ready, r.days + 3))}</div>
              {open ? <button data-testid={`gp-award-${r.fwd}`} onClick={() => api.award(group.id, r.fwd)} className="ip-btn-ink mt-3 w-full justify-center !h-9"><Award size={15} />Award</button> : group.awarded === r.fwd && <div className="mt-3 flex items-center gap-1.5 text-sm font-medium text-emerald-700"><Check size={15} />Awarded</div>}
            </div>
          ))}
        </div>
      ) : <div className="border-t border-slate-100"><Empty testId="gp-quotes-empty" title="No quotes yet" sub="Replies to quotes@goorin.io are filed here automatically." /></div>}
      {reqs.length > 0 && (
        <div className="overflow-x-auto border-t border-slate-100" data-testid="gp-requests">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead><tr className={`${HEADROW} !border-t-0`}>{["Forwarder", "Reference", "Status", "Reply by"].map((h) => <th key={h} className={TH}>{h}</th>)}<th /></tr></thead>
            <tbody>
              {reqs.map((r, i) => (
                <tr key={r.fwd} data-testid={`gp-req-${r.fwd}`} className="border-b border-slate-100 last:border-b-0">
                  <td className="py-3 pl-5 pr-4 font-medium text-slate-950">{fwdName(r.fwd)}</td>
                  <td className="px-4 py-3 font-mono text-[12px] text-slate-600">{group.id}-FWD{i + 1}</td>
                  <td className="px-4 py-3"><ReqTag state={r.state} />{r.state === "failed" && <div className="mt-1 text-[13px] text-rose-700">The email did not go out. Resend it.</div>}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-700">{ibDate(addDays(group.ready, -1))}</td>
                  <td className="py-2.5 pr-5 text-right">{open && r.state === "failed" && <button data-testid={`gp-resend-${r.fwd}`} onClick={() => api.act(group.id, "resend")} className="ip-btn-ghost !h-9"><RefreshCw size={14} />Resend</button>}{open && r.state === "waiting" && <button data-testid={`gp-remind-${r.fwd}`} onClick={() => api.remind(group.id, r.fwd)} className="ip-btn-ghost !h-9"><Bell size={14} />Remind</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
};

const Emails = ({ group }) => {
  const rows = [
    ...(group.requests || []).flatMap((r, i) => [
      ...(r.state === "quoted" ? [{ id: `in-${r.fwd}`, inbound: true, kind: "Quote", who: `From ${fwdName(r.fwd)}`, subject: `Re: [${group.id}-FWD${i + 1}] ${money(r.price)}, ${r.days} days transit` }] : []),
      { id: `out-${r.fwd}`, kind: "Quote request", who: `To ${fwdName(r.fwd)}`, subject: `[${group.id}-FWD${i + 1}] Freight quote request: ${group.origin} to ${group.dest}`, failed: r.state === "failed", file: true },
    ]),
    ...(group.status !== "draft" ? [{ id: "factory", kind: "Packing list", who: `To ${group.supplier}`, subject: `[${group.id}] Please send the packing list for ${group.pos} POs` }] : []),
  ];
  return (
    <Panel className="overflow-hidden" data-testid="gp-emails">
      <div className={SECTION}><div><h2 className={TITLE}>Emails <span className="ml-1 font-normal text-slate-400">{rows.length}</span></h2><p className={META}>Everything sent to and received from forwarders and the factory for this group.</p></div></div>
      {rows.map((m) => (
        <div key={m.id} data-testid={`gp-email-${m.id}`} className="flex items-center gap-3 border-t border-slate-100 px-5 py-3">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${m.inbound ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{m.inbound ? <Mail size={15} /> : <ArrowUpRight size={15} />}</span>
          <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-950">{m.who} <span className="font-light text-slate-500">· {m.kind}</span></span><span className={`block truncate ${META}`}>{m.subject}</span></span>
          {m.file && <Paperclip size={14} className="shrink-0 text-slate-400" />}
          {m.failed && <span className="shrink-0 rounded-md bg-rose-50 px-2 py-0.5 text-[13px] font-medium text-rose-700">Not sent</span>}
        </div>
      ))}
      {!rows.length && <div className="border-t border-slate-100"><Empty title="No emails yet" sub="The first one goes out when you ask the factory for the packing list." /></div>}
    </Panel>
  );
};

const PO_TAG = { late: ["Already late", "bg-rose-50 text-rose-700"], ok: ["On time", "bg-emerald-50 text-emerald-700"], sets: ["Sets the date", "bg-slate-900 text-white"] };
const PoRow = ({ po }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-slate-100" data-testid={`gp-po-${po.id}`}>
      <button data-testid={`gp-po-toggle-${po.id}`} aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-left transition-colors duration-200 hover:bg-slate-50/70">
        <span className="w-16 text-sm font-semibold text-slate-950">{po.id}</span>
        <span className={`rounded-md px-2 py-0.5 text-[13px] font-medium ${PO_TAG[po.status][1]}`}>{PO_TAG[po.status][0]}</span>
        <span className={`${META} sm:ml-auto`}>Ready {ibDate(po.ready)} · needed by <span className={ibDays(po.readyBy) < 0 ? "font-medium text-rose-700" : ""}>{ibDate(po.readyBy)}</span> · {po.units.toLocaleString("en-US")} units · {po.cbm} CBM</span>
        <ChevronDown size={15} className={`text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <p className="bg-slate-50/70 px-5 pb-3.5 pt-1 text-[13px] font-light leading-relaxed text-slate-600">{po.why}</p>}
    </div>
  );
};

export default function GroupPage({ group, lclLimit, api }) {
  const hidden = group.pos - group.poList.length;
  return (
    <div className="space-y-4" data-testid="group-page">
      <button data-testid="gp-back" onClick={() => api.go("groups")} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm text-slate-600 transition-colors hover:border-slate-400 hover:text-slate-950"><ArrowLeft size={15} />Back to <span className="font-medium text-slate-950">Groups</span></button>
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5"><h1 data-testid="page-title" className="text-[28px] font-semibold leading-tight tracking-tight text-slate-950 sm:text-[32px]">{group.id}</h1><StatusTag status={group.status} data-testid="gp-status" /><span className="rounded-md bg-slate-100 px-2 py-0.5 text-[13px] text-slate-700">{group.source === "packing" ? "From packing list" : "From recommendation"}</span></div>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm font-light text-slate-600"><span className="font-medium text-slate-950">{group.supplier}</span><span>· {group.origin} → {group.dest} ·</span><ModeTag mode={group.mode} /><span>· created {group.created}</span></p>
        </div>
        {!["transit", "delivered"].includes(group.status) && <button data-testid="gp-cancel" onClick={() => api.cancelGroup(group.id)} className="inline-flex h-[38px] shrink-0 items-center gap-2 self-start rounded-[10px] border border-rose-200 bg-white px-3.5 text-sm font-medium text-rose-700 transition-colors hover:border-rose-400"><X size={15} />Cancel group</button>}
      </header>
      <Reveal><Summary group={group} lclLimit={lclLimit} /></Reveal>
      <Reveal delay={0.05}><Workflow group={group} api={api} /></Reveal>
      <Reveal delay={0.1}><Quotes group={group} api={api} /></Reveal>
      <Reveal><Emails group={group} /></Reveal>
      <Reveal>
        <Panel className="overflow-hidden" data-testid="gp-pos">
          <div className={SECTION}><div><h2 className={TITLE}>Purchase orders <span className="ml-1 font-normal text-slate-400">{group.pos}</span></h2><p className={META}>Open a PO for why it is in this group.{group.status !== "draft" && " POs can't change once the factory has been asked."}</p></div></div>
          {group.poList.map((p) => <PoRow key={p.id} po={p} />)}
          {hidden > 0 && <div className={`border-t border-slate-100 bg-slate-50/70 px-5 py-2.5 ${META}`}>Showing {group.poList.length} of {group.pos} POs in this sample.</div>}
        </Panel>
      </Reveal>
    </div>
  );
}
