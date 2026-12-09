import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Lenis from "lenis";
import { Toaster } from "sonner";
import "@/App.css";
import { Header } from "./components/planner/Header";
import { Tabs } from "./components/planner/Tabs";
import { Ticker } from "./components/planner/Ticker";
import { ease } from "./components/planner/ui";
import Overview from "./screens/Overview";
import Recommendations from "./screens/Recommendations";
import Groups from "./screens/Groups";
import BidAward from "./screens/BidAward";
import Automation from "./screens/Automation";

const SCREENS = { overview: Overview, recommendations: Recommendations, groups: Groups, bids: BidAward, automation: Automation };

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
      <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-8 sm:px-8 lg:px-12 lg:pt-12">
        <Header />
        <div className="mt-8"><Ticker /></div>
        <div className="sticky top-0 z-30 -mx-4 bg-[#F7F7F5]/80 px-4 py-4 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
          <Tabs active={tab} onChange={go} />
        </div>
        <motion.main key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }} className="mt-2" data-testid={`screen-${tab}`}>
          <Screen onGo={go} />
        </motion.main>
      </div>
      <Toaster position="bottom-right" toastOptions={{ className: "ip-toast" }} />
    </div>
  );
}

export default App;
