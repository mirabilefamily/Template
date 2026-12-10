import { useState } from "react";
import { motion } from "framer-motion";
import { Download, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { RECS, GROUPS, IB_LOG, FORWARDERS, SAMPLE_QUOTES, LOCATIONS, addDays } from "../../data/inbound";
import { ease, META } from "../../components/dev/ui";
import { Segmented } from "../../components/dev/shared";
import InboundOverview from "./InboundOverview";
import Recommendations, { PackingDialog } from "./Recommendations";
import RecDrawer from "./RecDrawer";
import Groups, { fwdName } from "./Groups";
import GroupPage from "./GroupPage";
import { BidAward, Shipments } from "./BidShip";
import InboundSettings from "./InboundSettings";

const freshRequests = () => FORWARDERS.map((f) => ({ fwd: f.id, state: "waiting" }));

export default function InboundPlanner() {
  const [recs, setRecs] = useState(RECS);
  const [groups, setGroups] = useState(GROUPS);
  const [log, setLog] = useState(IB_LOG);
  const [tab, setTab] = useState("overview");
  const [risk, setRisk] = useState("all");
  const [stage, setStage] = useState("all");
  const [recOpen, setRecOpen] = useState(null);
  const [groupOpen, setGroupOpen] = useState(null);
  const [packing, setPacking] = useState(false);
  const [sec, setSec] = useState("locations");
  const [updated, setUpdated] = useState("26m ago");
  const [checked, setChecked] = useState("37s ago");
  const [busy, setBusy] = useState(false);
  const [settings, setSettings] = useState({ lclLimit: 13, targetFill: 85, wait: 7, dryRun: true, autoConfirm: true, autoQuote: true, autoAward: false, locations: LOCATIONS.filter((l) => l.on).map((l) => l.id), priceWeight: 70 });

  const note = (text, bad) => setLog((l) => [{ id: `l-${Date.now()}-${l.length}`, text, when: "Just now", bad }, ...l]);
  const patch = (id, fn) => setGroups((gs) => gs.map((g) => (g.id === id ? { ...g, ...fn(g), updated: "Just now" } : g)));
  const go = (t, arg) => { setTab(t); setGroupOpen(null); if (t === "recs") setRisk(arg || "all"); if (t === "groups") setStage(arg || "all"); if (t === "settings") setSec(arg || "locations"); window.scrollTo({ top: 0 }); };

  /* Accept all of a recommendation, or only part of it: POs left out stay behind as a smaller recommendation */
  const makeGroup = (recId, off = [], status = "draft") => {
    const rec = recs.find((r) => r.id === recId);
    const out = rec.poList.filter((p) => off.includes(p.id));
    const sum = (k) => out.reduce((n, p) => n + p[k], 0);
    const id = `CONS-2026-${String(8 + groups.length - GROUPS.length).padStart(4, "0")}`;
    setGroups((gs) => [{ id, mode: rec.mode, supplier: rec.supplier, origin: rec.origin, dest: rec.dest, ready: rec.ready, arriveBy: rec.arriveBy, note: rec.note, flags: rec.flags, skus: rec.skus, poList: rec.poList.filter((p) => !off.includes(p.id)), source: status === "asked" ? "packing" : "rec", created: "Just now", autoAward: settings.autoAward, pos: rec.pos - out.length, units: rec.units - sum("units"), cbm: +(rec.cbm - sum("cbm")).toFixed(2), status, updated: "Just now" }, ...gs]);
    setRecs((rs) => rs.flatMap((r) => {
      if (r.id !== recId) return [r];
      if (!out.length) return [];
      const late = out.filter((p) => p.status === "late").length;
      return [{ ...r, pos: out.length, units: sum("units"), cbm: +sum("cbm").toFixed(2), skus: Math.max(1, Math.round((r.skus * out.length) / r.pos)), poList: out, risk: late > 0, note: late ? r.note : undefined, flags: late ? [`${late} past due`] : [] }];
    }));
    return { id, rec };
  };

  const booked = (g, q) => { const etd = addDays(g.ready, 3); return { status: "booked", awarded: q.fwd, forwarder: fwdName(q.fwd), cost: q.price, etd, eta: addDays(etd, q.days) }; };
  const api = {
    go,
    setAuto: (id, v) => patch(id, () => ({ autoAward: v })),
    remind: (id, fwd) => { note(`Sent a reminder to ${fwdName(fwd)} for ${id}`); toast.success(`Reminder sent to ${fwdName(fwd)}`); },
    cancelGroup: (id) => {
      const g = groups.find((x) => x.id === id);
      setGroups((gs) => gs.filter((x) => x.id !== id)); setGroupOpen(null); setTab("groups");
      toast(`${id} cancelled`, { description: "Its POs go back to the eligible pool.", action: { label: "Undo", onClick: () => setGroups((gs) => [g, ...gs]) } });
    },
    openRec: (id) => setRecOpen(id),
    openGroup: (id) => { setRecOpen(null); setGroupOpen(id); window.scrollTo({ top: 0 }); },
    acceptRec: (recId, off) => {
      const { id, rec } = makeGroup(recId, off);
      toast.success(`${id} started as a draft`, { description: rec.supplier, action: { label: "Open group", onClick: () => { go("groups"); setGroupOpen(id); } } });
    },
    fromPacking: (recId) => {
      const { id } = makeGroup(recId, [], "asked");
      note(`Read the packing list for ${id}`);
      go("groups"); setGroupOpen(id);
      toast.success(`${id} started from the packing list`);
    },
    rejectRec: (id) => {
      const rec = recs.find((r) => r.id === id);
      setRecs((rs) => rs.filter((r) => r.id !== id));
      toast(`Rejected ${rec.supplier}`, { description: "Its POs go back to the eligible pool.", action: { label: "Undo", onClick: () => setRecs((rs) => [...rs, rec]) } });
    },
    act: (id, act) => {
      const g = groups.find((x) => x.id === id);
      if (act === "bid") return go("bid");
      if (act === "inbox") return api.checkInbox();
      if (act === "ask") { patch(id, () => ({ status: "asked" })); toast.success("Factory asked for the packing list"); }
      if (act === "confirm") { patch(id, () => ({ status: "quoting", requests: freshRequests() })); note(`Sent ${FORWARDERS.length} quote requests for ${id}`); toast.success("Packing list confirmed. Quote requests sent."); }
      if (act === "resend") { patch(id, (x) => ({ requests: x.requests.map((r) => (r.state === "failed" ? { ...r, state: "waiting" } : r)) })); note(`Resent the quote request for ${id} to ${g.requests.filter((r) => r.state === "failed").map((r) => fwdName(r.fwd)).join(", ")}`); toast.success("Quote request resent"); }
      if (act === "ship") { patch(id, () => ({ status: "transit" })); toast.success(`${id} marked as shipped`); }
      if (act === "deliver") { patch(id, () => ({ status: "delivered" })); toast.success(`${id} marked as delivered`); }
    },
    checkInbox: () => {
      const waiting = groups.filter((g) => g.status === "quoting").flatMap((g) => g.requests.filter((r) => r.state === "waiting").map((r) => ({ g, r })));
      setChecked("just now");
      if (!waiting.length) return toast("No new replies");
      const auto = [];
      const nextGroups = groups.map((g) => {
        if (g.status !== "quoting") return g;
        const requests = g.requests.map((r) => (r.state === "waiting" ? { ...r, state: "quoted", ...SAMPLE_QUOTES[r.fwd] } : r));
        const next = { ...g, updated: "Just now", requests };
        if (!g.autoAward || requests.some((r) => r.state !== "quoted")) return next;
        const best = requests.reduce((a, b) => (b.price < a.price ? b : a));
        auto.push(`${g.id} to ${fwdName(best.fwd)}`);
        return { ...next, ...booked(g, best) };
      });
      setGroups(nextGroups);
      waiting.forEach(({ g, r }) => note(`Read the quote from ${fwdName(r.fwd)} for ${g.id}`));
      auto.forEach((t) => note(`Awarded ${t} automatically (lowest quote)`));
      toast.success(`${waiting.length} new quote${waiting.length > 1 ? "s" : ""} in`, { description: "Sample replies for this mockup." });
    },
    award: (id, fwd) => {
      const g = groups.find((x) => x.id === id);
      const q = g.requests.find((r) => r.fwd === fwd);
      patch(id, () => booked(g, q));
      toast.success(`${id} awarded to ${fwdName(fwd)}`);
    },
  };

  const refresh = () => { setBusy(true); setTimeout(() => { setBusy(false); setUpdated("just now"); toast.success("Refreshed from Fulfil", { description: "No changes in this sample." }); }, 800); };
  const quoting = groups.filter((g) => g.status === "quoting").length;
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "recs", label: "Recommendations", count: recs.length || undefined },
    { id: "groups", label: "Groups", count: groups.filter((g) => !["transit", "delivered"].includes(g.status)).length || undefined },
    { id: "bid", label: "Bid & award", count: quoting || undefined },
    { id: "ships", label: "Shipments" },
    { id: "settings", label: "Settings" },
  ];
  const lclLimit = settings.lclLimit;

  const sel = LOCATIONS.filter((l) => settings.locations.includes(l.id));
  const eligible = { pos: sel.reduce((n, l) => n + l.pos, 0), warehouses: sel.length };
  const current = groups.find((g) => g.id === groupOpen);
  if (current) {
    return (
      <motion.div key={current.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }} data-testid="inbound-planner">
        <GroupPage group={current} lclLimit={lclLimit} api={api} />
      </motion.div>
    );
  }

  return (
    <div data-testid="inbound-planner">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3"><h1 data-testid="page-title" className="text-[28px] font-semibold leading-tight tracking-tight text-slate-950 sm:text-[32px]">Inbound Planner</h1>{settings.dryRun && <span data-testid="ib-dryrun-chip" className="rounded-full border border-dashed border-slate-300 px-2.5 py-0.5 text-[13px] text-slate-600">Fulfil dry run</span>}</div>
          <p className="mt-1 text-sm font-light text-slate-600">Open POs grouped to ship together, from packing list to freight quotes to award.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`mr-1 flex items-center gap-2 ${META}`} data-testid="ib-updated"><span className="h-2 w-2 rounded-full bg-emerald-500" />Updated {updated}</span>
          <button data-testid="ib-refresh" onClick={refresh} disabled={busy} className="ip-btn-ghost disabled:opacity-60"><RefreshCw size={15} className={busy ? "animate-spin" : ""} />Refresh from Fulfil</button>
          <button data-testid="ib-export" onClick={() => toast.success("Export started", { description: "Sample only. No file is made in this mockup." })} className="ip-btn-ghost"><Download size={15} />Export</button>
        </div>
      </header>
      <div className="py-4" data-testid="ib-tabs"><Segmented items={tabs} active={tab} onChange={(t) => go(t)} layoutId="ib-tab-pill" testPrefix="ib-tab" /></div>
      <motion.main key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }} data-testid={`ib-screen-${tab}`}>
        {tab === "overview" && <InboundOverview recs={recs} groups={groups} log={log} dryRun={settings.dryRun} eligible={eligible} lclLimit={lclLimit} api={api} />}
        {tab === "recs" && <Recommendations recs={recs} risk={risk} setRisk={setRisk} lclLimit={lclLimit} onPacking={() => setPacking(true)} api={api} />}
        {tab === "groups" && <Groups groups={groups} stage={stage} setStage={setStage} lclLimit={lclLimit} checked={checked} onPacking={() => setPacking(true)} api={api} />}
        {tab === "bid" && <BidAward groups={groups} priceWeight={settings.priceWeight} api={api} />}
        {tab === "ships" && <Shipments groups={groups} api={api} />}
        {tab === "settings" && <InboundSettings sec={sec} setSec={setSec} settings={settings} set={(k, v) => setSettings((s) => ({ ...s, [k]: v }))} />}
      </motion.main>
      <RecDrawer rec={recs.find((r) => r.id === recOpen)} lclLimit={lclLimit} onClose={() => setRecOpen(null)} api={api} />
      <PackingDialog open={packing} onClose={() => setPacking(false)} recs={recs} onCreate={api.fromPacking} />
    </div>
  );
}
