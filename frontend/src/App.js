import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Lenis from "lenis";
import { Toaster, toast } from "sonner";
import "@/App.css";
import { COLORWAYS, STYLES, nextStage } from "./data/dev";
import { Panel, META, ease } from "./components/dev/ui";
import { Stepper, SeasonLead, StatStrip, Segmented, TABS } from "./components/dev/shared";
import Dashboard from "./screens/dev/Dashboard";
import DevList from "./screens/dev/DevList";
import StyleDrawer from "./screens/dev/StyleDrawer";
import ProductPage from "./screens/dev/ProductPage";
import TechPack from "./screens/dev/TechPack";

const firstCw = (cws, styleId) => cws.find((c) => c.styleId === styleId).id;

function App() {
  const [cws, setCws] = useState(COLORWAYS);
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
        {page.name === "home" && (
          <>
            <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 data-testid="page-title" className="text-[28px] font-semibold leading-tight tracking-tight text-slate-950 sm:text-[32px]">Development</h1>
                <p className="mt-1 text-sm font-light text-slate-600">Every style and colorway in development, with its project, factory and stage.</p>
              </div>
              <Stepper testId="season-stepper" lead={<SeasonLead />} steps={[
                { label: "Development", sub: `${STYLES.length} styles`, on: true, onClick: () => setTab("dashboard"), testId: "season-step-development" },
                { label: "Line Sheet", sub: `${approved} items`, onClick: () => toast("Line Sheet is not part of this mockup"), testId: "season-step-linesheet" },
              ]} />
            </header>
            <div className="py-4"><StatStrip stats={stats} /></div>
            <div className="pb-4" data-testid="dev-tabs"><Segmented items={TABS} active={tab} onChange={setTab} layoutId="dev-tab-pill" testPrefix="tab" /></div>
            <motion.main key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }} data-testid={`screen-${tab}`}>
              {tab === "dashboard" && <Dashboard cws={cws} onStage={toStage} onOpen={(c) => setDrawer(c.id)} onLineSheet={() => toast("Line Sheet is not part of this mockup")} />}
              {tab === "devlist" && <DevList cws={cws} stage={stage} setStage={setStage} onOpen={(c) => setDrawer(c.id)} onProduct={nav.product} />}
              {!["dashboard", "devlist"].includes(tab) && <Panel className={`px-5 py-14 text-center ${META}`} data-testid="tab-placeholder">{TABS.find((t) => t.id === tab).label} is not part of this mockup. Dashboard and Dev List are.</Panel>}
            </motion.main>
          </>
        )}
        {page.name === "product" && <motion.div key={`p-${page.styleId}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}><ProductPage styleId={page.styleId} cwId={page.cwId} cws={cws} nav={nav} onMove={move} /></motion.div>}
        {page.name === "techpack" && <motion.div key={`t-${page.styleId}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}><TechPack styleId={page.styleId} cwId={page.cwId} cws={cws} nav={nav} /></motion.div>}
      </div>
      <StyleDrawer open={drawer} cws={cws} onClose={() => setDrawer(null)} onPick={setDrawer} onMove={move} onProduct={nav.product} onTechPack={nav.techpack} />
      <Toaster position="bottom-right" toastOptions={{ className: "ip-toast" }} />
    </div>
  );
}

export default App;
