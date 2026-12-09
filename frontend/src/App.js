import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Lenis from "lenis";
import { Toaster } from "sonner";
import "@/App.css";
import { Header } from "./components/planner/Header";
import { Tabs } from "./components/planner/Tabs";
import { ease } from "./components/planner/ui";
import Overview from "./screens/Overview";
import Recommendations from "./screens/Recommendations";
import Groups from "./screens/Groups";
import BidAward from "./screens/BidAward";
import Automation from "./screens/Automation";

const SCREENS = { overview: Overview, recommendations: Recommendations, groups: Groups, bids: BidAward, automation: Automation };
const TITLES = {
  overview: ["Overview", "637 eligible POs · 7 warehouses"],
  recommendations: ["Recommendations", "14 consolidations to review"],
  groups: ["Groups", "9 groups, draft to delivered"],
  bids: ["Bid & award", "3 open requests · 11 bids in"],
  automation: ["Automation", "Rules and grouping settings"],
};

const PageTitle = ({ tab }) => (
  <div className="mb-7 mt-6" data-testid="page-title">
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 pb-4">
      <h1 className="overflow-hidden font-display text-4xl font-semibold leading-[1.05] text-slate-950 sm:text-5xl">
        <motion.span key={tab} className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.8, ease }}>{TITLES[tab][0]}</motion.span>
      </h1>
      <motion.p key={`${tab}-sub`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.25 }} className="pb-1.5 font-display text-lg italic text-slate-500">{TITLES[tab][1]}</motion.p>
    </div>
    <motion.div key={`${tab}-rule`} className="ip-rule origin-left" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, ease, delay: 0.1 }} />
  </div>
);

function App() {
  const [tab, setTab] = useState("overview");
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    let id;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);
  const go = (t) => { setTab(t); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const Screen = SCREENS[tab];
  return (
    <div className="ip-root min-h-screen" data-testid="inbound-planner">
      <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-6 sm:px-8 lg:px-12 lg:pt-8">
        <Header />
        <div className="sticky top-0 z-30 -mx-4 mt-4 bg-[#FBF9F5]/85 px-4 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
          <Tabs active={tab} onChange={go} />
        </div>
        <PageTitle tab={tab} />
        <motion.main key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }} data-testid={`screen-${tab}`}>
          <Screen onGo={go} />
        </motion.main>
      </div>
      <Toaster position="bottom-right" toastOptions={{ className: "ip-toast" }} />
    </div>
  );
}

export default App;
