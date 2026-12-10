import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Lenis from "lenis";
import { Toaster, toast } from "sonner";
import "@/App.css";
import { COLORWAYS, CONVERSATIONS, LINE, STYLES, nextStage } from "./data/dev";
import { ease } from "./components/dev/ui";
import { Stepper, SeasonLead, StatStrip, Segmented, TABS } from "./components/dev/shared";
import Dashboard from "./screens/dev/Dashboard";
import DevList from "./screens/dev/DevList";
import StyleDrawer from "./screens/dev/StyleDrawer";
import ProductPage from "./screens/dev/ProductPage";
import TechPack from "./screens/dev/TechPack";
import LineSheet from "./screens/dev/LineSheet";
import LineItem from "./screens/dev/LineItem";
import Libraries from "./screens/dev/Libraries";
import Projects from "./screens/dev/Projects";
import Inbox from "./screens/dev/Inbox";
import Settings from "./screens/dev/Settings";
import ProjectTracker from "./screens/tracker/ProjectTracker";
import InboundPlanner from "./screens/inbound/InboundPlanner";
import IpTracking from "./screens/ip/IpTracking";

const firstCw = (cws, styleId) => cws.find((c) => c.styleId === styleId).id;

function App() {
  const [cws, setCws] = useState(COLORWAYS);
  const [convs, setConvs] = useState(CONVERSATIONS);
  const [line, setLine] = useState(LINE);
  const [tab, setTab] = useState("dashboard");
  const [stage, setStage] = useState("all");
  const [drawer, setDrawer] = useState(null);
  const [page, setPage] = useState({ name: "home" });

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    let id;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);

  const top = () => window.scrollTo({ top: 0 });
  const nav = {
    home: () => { setPage({ name: "home" }); setTab("devlist"); top(); },
    messages: () => { setDrawer(null); setPage({ name: "home" }); setTab("messages"); top(); },
    product: (styleId, cwId) => { setDrawer(null); setPage({ name: "product", styleId, cwId: cwId || firstCw(cws, styleId) }); top(); },
    techpack: (styleId, cwId) => { setDrawer(null); setPage({ name: "techpack", styleId, cwId: cwId || firstCw(cws, styleId) }); top(); },
  };
  const move = (cwId) => {
    const cw = cws.find((c) => c.id === cwId);
    const next = nextStage(cw.stage);
    setCws((p) => p.map((c) => (c.id === cwId ? { ...c, stage: next.key, pending: false, held: undefined } : c)));
    toast.success(`${cw.name} moved to ${next.label}`);
  };
  const toStage = (s) => { setStage(s); setTab("devlist"); top(); };
  const toLineSheet = () => { setPage({ name: "linesheet" }); top(); };
  const approved = cws.filter((c) => c.stage === "approved").length;
  const stats = [
    { id: "styles", label: "Styles", value: STYLES.length, sub: "in FW27" },
    { id: "colorways", label: "Colorways", value: cws.length, sub: "across all styles" },
    { id: "awaiting", label: "Awaiting approval", value: cws.filter((c) => c.pending).length, sub: "waiting for you", tone: "warn" },
    { id: "approved", label: "Approved", value: approved, sub: "on the line sheet", tone: "good" },
  ];

  return (
    <div className="ip-root min-h-screen" data-testid="development-app">
      <div className="mx-auto max-w-[1560px] px-4 pb-20 pt-6 sm:px-7">
        {["home", "linesheet", "tracker", "inbound", "ip"].includes(page.name) && (
          <nav data-testid="module-nav" className="mb-5 flex flex-wrap items-center gap-1 text-sm">
            {[["development", "Development", !["tracker", "inbound", "ip"].includes(page.name), () => setPage({ name: "home" })], ["tracker", "Project Tracker", page.name === "tracker", () => setPage({ name: "tracker" })], ["inbound", "Inbound Planner", page.name === "inbound", () => setPage({ name: "inbound" })], ["ip", "IP Tracking", page.name === "ip", () => setPage({ name: "ip" })]].map(([id, label, on, go]) => (
              <button key={id} data-testid={`module-${id}`} onClick={() => { go(); top(); }} className={`rounded-full px-3.5 py-1.5 transition-colors duration-200 ${on ? "bg-slate-900 font-medium text-white" : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-950"}`}>{label}</button>
            ))}
          </nav>
        )}
        {page.name === "tracker" && <ProjectTracker />}
        {page.name === "inbound" && <InboundPlanner />}
        {page.name === "ip" && <IpTracking />}
        {(page.name === "home" || page.name === "linesheet") && (
          <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h1 data-testid="page-title" className="text-[28px] font-semibold leading-tight tracking-tight text-slate-950 sm:text-[32px]">{page.name === "home" ? "Development" : "Line Sheet"}</h1>
              <p className="mt-1 text-sm font-light text-slate-600">{page.name === "home" ? "Every style and colorway in development, with its project, factory and stage." : "Approved items from Development, with the details other departments need. Development columns are read-only."}</p>
            </div>
            <div className="max-w-full lg:shrink-0"><Stepper testId="season-stepper" lead={<SeasonLead />} steps={[
              { label: "Development", sub: `${STYLES.length} styles`, on: page.name === "home", onClick: () => { setPage({ name: "home" }); top(); }, testId: "season-step-development" },
              { label: "Line Sheet", sub: `${approved} items`, on: page.name === "linesheet", onClick: toLineSheet, testId: "season-step-linesheet" },
            ]} /></div>
          </header>
        )}
        {page.name === "home" && (
          <>
            <div className="py-4" data-testid="dev-tabs"><Segmented items={TABS.map((t) => (t.id === "messages" ? { ...t, count: convs.filter((c) => c.unread).length || undefined } : t))} active={tab} onChange={setTab} layoutId="dev-tab-pill" testPrefix="tab" /></div>
            <motion.main key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }} data-testid={`screen-${tab}`} className="space-y-4">
              {tab === "dashboard" && <StatStrip stats={stats} />}
              {tab === "dashboard" && <Dashboard cws={cws} onStage={toStage} onOpen={(c) => setDrawer(c.id)} onLineSheet={toLineSheet} />}
              {tab === "devlist" && <DevList cws={cws} stage={stage} setStage={setStage} onOpen={(c) => setDrawer(c.id)} onProduct={nav.product} />}
              {tab === "libraries" && <Libraries cws={cws} />}
              {tab === "projects" && <Projects cws={cws} onOpen={() => toStage("all")} />}
              {tab === "messages" && <Inbox convs={convs} setConvs={setConvs} cws={cws} onProduct={nav.product} />}
              {tab === "settings" && <Settings />}
            </motion.main>
          </>
        )}
        {["linesheet", "lineitem"].includes(page.name) && (
          <motion.main initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }} className={page.name === "linesheet" ? "pt-4" : "hidden"} data-testid="screen-linesheet">
            <LineSheet cws={cws} line={line} onOpen={(c, ids) => { setPage({ name: "lineitem", cwId: c.id, ids }); top(); }} />
          </motion.main>
        )}
        {page.name === "lineitem" && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease }}><LineItem cwId={page.cwId} ids={page.ids} cws={cws} line={line[page.cwId] || {}} lines={line} onEdit={(patch) => setLine((p) => ({ ...p, [page.cwId]: { ...p[page.cwId], ...patch } }))} onBack={toLineSheet} onPick={(id) => setPage((p) => ({ ...p, cwId: id }))} /></motion.div>}
        {page.name === "product" && <motion.div key={`p-${page.styleId}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}><ProductPage styleId={page.styleId} cwId={page.cwId} cws={cws} nav={nav} onMove={move} /></motion.div>}
        {page.name === "techpack" && <motion.div key={`t-${page.styleId}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}><TechPack styleId={page.styleId} cwId={page.cwId} cws={cws} nav={nav} /></motion.div>}
      </div>
      <StyleDrawer open={drawer} cws={cws} onClose={() => setDrawer(null)} onPick={setDrawer} onMove={move} onProduct={nav.product} onTechPack={nav.techpack} onMessages={nav.messages} />
      <Toaster position="bottom-right" toastOptions={{ className: "ip-toast" }} />
    </div>
  );
}

export default App;
