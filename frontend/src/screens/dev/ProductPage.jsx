import { useState } from "react";
import { motion } from "framer-motion";
import { Home, ClipboardList, Image as ImageIcon, Package, FileText, ShieldCheck, Plus } from "lucide-react";
import { toast } from "sonner";
import { STYLES, SEASON, stageOf } from "../../data/dev";
import { Panel, Hat, StagePill, TITLE, LABEL, META, HEAD, ease } from "../../components/dev/ui";
import { StageCard } from "../../components/dev/shared";
import { StyleHeader, SideNav } from "../../components/dev/StyleHeader";
import { Messages } from "../../components/dev/Messages";

const KeyFacts = ({ style, cw }) => (
  <Panel className="overflow-hidden" data-testid="key-facts">
    <div className={HEAD}><h2 className={TITLE}>Key facts</h2></div>
    {[["Season", SEASON], ["Shape", style.shape], ["Collection", ""], ["Factory", style.factory], ["Designer", style.designer], ["SKU", cw.sku], ["From concept", style.concept]].map(([k, v]) => (
      <div key={k} className="flex items-center justify-between gap-4 border-t border-slate-100 px-5 py-2.5 text-sm">
        <span className="text-slate-500">{k}</span>
        <span className={v ? "font-medium text-slate-950" : "font-light italic text-slate-400"}>{v || "Not set"}</span>
      </div>
    ))}
  </Panel>
);

const Images = ({ style, siblings }) => (
  <Panel className="overflow-hidden" data-testid="images-panel">
    <div className={HEAD}><h2 className={TITLE}>Images</h2><button data-testid="add-image-btn" onClick={() => toast("Image upload opened")} className="ip-btn-ghost !h-9"><Plus size={15} />Add image</button></div>
    <div className="grid grid-cols-2 gap-4 border-t border-slate-100 p-5 md:grid-cols-3">
      {siblings.map((c) => (
        <div key={c.id} className="overflow-hidden rounded-xl border border-slate-200"><Hat color={c.hex} shape={style.shape} className="aspect-square w-full" /><div className="px-3 py-2 text-[13px] text-slate-700">{c.name} · concept</div></div>
      ))}
    </div>
  </Panel>
);

const Samples = ({ cw }) => {
  const rows = cw.stage === "concept" || cw.stage === "spec" ? [] : [["Proto 1", cw.held ? "Late from factory" : "Received", cw.held ? "Due Dec 3" : "Nov 28"]];
  return (
    <Panel className="overflow-hidden" data-testid="samples-panel">
      <div className={HEAD}><h2 className={TITLE}>Samples</h2><button data-testid="request-sample-btn" onClick={() => toast.success("Sample request sent to factory")} className="ip-btn-ghost !h-9"><Plus size={15} />Request sample</button></div>
      {rows.map(([n, s, d]) => (
        <div key={n} className="flex items-center justify-between gap-4 border-t border-slate-100 px-5 py-3 text-sm"><span className="font-medium text-slate-950">{n}</span><span className={cw.held ? "font-medium text-rose-600" : "text-slate-700"}>{s}</span><span className={META}>{d}</span></div>
      ))}
      {rows.length === 0 && <div className={`border-t border-slate-100 px-5 py-8 ${META}`}>No samples yet. They start once the tech pack is issued.</div>}
    </Panel>
  );
};

export default function ProductPage({ styleId, cwId, cws, nav, onMove }) {
  const [section, setSection] = useState("overview");
  const style = STYLES.find((s) => s.id === styleId);
  const siblings = cws.filter((c) => c.styleId === styleId);
  const cw = siblings.find((c) => c.id === cwId) || siblings[0];
  const items = [
    { id: "overview", label: "Overview", icon: Home },
    { id: "details", label: "Details", icon: ClipboardList },
    { id: "images", label: "Images", icon: ImageIcon, right: <span className="text-xs text-slate-400">{siblings.length}</span> },
    { id: "samples", label: "Samples", icon: Package },
    { id: "techpack", label: "Tech pack", icon: FileText },
  ];
  const pick = (id) => (id === "techpack" ? nav.techpack(styleId, cw.id) : setSection(id));
  return (
    <div className="space-y-4" data-testid="product-page">
      <StyleHeader step="product" style={style} cw={cw} siblings={siblings} total={STYLES.length}
        onBack={nav.home} onProduct={() => setSection("overview")} onTechPack={() => nav.techpack(styleId, cw.id)} onPick={(id) => nav.product(styleId, id)} onStyle={(id) => nav.product(id)}
        sub={`${SEASON} · ${style.shape} · ${siblings.length} ${siblings.length > 1 ? "colorways" : "colorway"}`} chipNote={(c) => stageOf(c.stage).label}
        actions={<>
          <button data-testid="open-gate-btn" onClick={() => setSection("overview")} className="ip-btn-ghost"><ShieldCheck size={15} />Open gate</button>
          <button data-testid="edit-techpack-btn" onClick={() => nav.techpack(styleId, cw.id)} className="ip-btn-ink"><FileText size={15} />Edit tech pack</button>
        </>} />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[200px_minmax(0,1fr)_320px]">
        <SideNav items={items} active={section} onChange={pick} testPrefix="product" />
        <motion.div key={section} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease }} className="min-w-0 space-y-4" data-testid={`product-section-${section}`}>
          {section === "overview" && <><StageCard cw={cw} style={style} onMove={onMove} /><Messages style={style} idPrefix="product-msg" onOpenAll={nav.messages} /></>}
          {section === "details" && <KeyFacts style={style} cw={cw} />}
          {section === "images" && <Images style={style} siblings={siblings} />}
          {section === "samples" && <Samples cw={cw} />}
        </motion.div>
        <div className="space-y-4">
          <Panel className="overflow-hidden" data-testid="product-photo">
            <Hat color={cw.hex} shape={style.shape} className="aspect-square w-full" />
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3"><span className="text-sm font-medium text-slate-950">{cw.name}</span><StagePill stage={cw.stage} label={stageOf(cw.stage).label} /></div>
          </Panel>
          {section !== "details" && <KeyFacts style={style} cw={cw} />}
          <p className={`px-1 ${LABEL}`}>Drawn placeholder; your product photo goes here.</p>
        </div>
      </div>
    </div>
  );
}
