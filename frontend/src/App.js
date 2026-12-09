import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Lenis from "lenis";
import { Toaster } from "sonner";
import "@/App.css";
import { Header } from "./components/planner/Header";
import { Tabs } from "./components/planner/Tabs";
import { Sidebar, TopBar } from "./components/planner/Shell";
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
      <Sidebar />
      <div className="lg:pl-[264px]">
        <TopBar />
        <div className="px-4 pb-20 pt-5 sm:px-7">
          <Header />
          <div className="sticky top-0 z-20 -mx-4 bg-[#FAFAFA]/90 px-4 py-4 backdrop-blur-xl sm:-mx-7 sm:px-7 lg:top-16">
            <Tabs active={tab} onChange={go} />
          </div>
          <motion.main key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }} data-testid={`screen-${tab}`}>
            <Screen onGo={go} />
          </motion.main>
        </div>
      </div>
      <Toaster position="bottom-right" toastOptions={{ className: "ip-toast" }} />
    </div>
  );
}

export default App;
