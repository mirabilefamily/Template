import { useState } from "react";
import { Info, Ruler, Table2, ListTree, Palette, Wrench, StickyNote, Check, Send, Eye, LayoutTemplate, Plus, CircleCheck } from "lucide-react";
import { toast } from "sonner";
import { STYLES, SEASON, TP_SECTIONS, MEASUREMENTS, COMPONENTS } from "../../data/dev";
import { Panel, Hat, TITLE, LABEL, META, FIELD } from "../../components/dev/ui";
import { StyleHeader, SideNav } from "../../components/dev/StyleHeader";

const ICONS = { details: Info, sizing: Ruler, measurements: Table2, components: ListTree, artwork: Palette, construction: Wrench, notes: StickyNote };

const Section = ({ id, title, sub, action, children }) => (
  <Panel id={`tp-${id}`} className="scroll-mt-6 overflow-hidden" data-testid={`tp-section-${id}`}>
    <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-4"><div><h2 className={TITLE}>{title}</h2>{sub && <p className={META}>{sub}</p>}</div>{action}</div>
    <div className="p-5 pt-4">{children}</div>
  </Panel>
);

const Field = ({ label, children }) => <label className="block"><span className={`mb-1.5 block ${LABEL}`}>{label}</span>{children}</label>;
const TH = "whitespace-nowrap px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500";

export default function TechPack({ styleId, cwId, cws, nav }) {
  const style = STYLES.find((s) => s.id === styleId);
  const siblings = cws.filter((c) => c.styleId === styleId);
  const cw = siblings.find((c) => c.id === cwId) || siblings[0];
  const [active, setActive] = useState("details");
  const [issued, setIssued] = useState({});
  const [rows, setRows] = useState(MEASUREMENTS);
  const [notes, setNotes] = useState({ construction: "", notes: "" });
  const done = (id) => (id === "construction" || id === "notes" ? notes[id].trim().length > 0 : TP_SECTIONS.find((s) => s.id === id).done);
  const required = TP_SECTIONS.filter((s) => ["details", "sizing", "measurements", "components"].includes(s.id)).every((s) => done(s.id));
  const rev = issued[cw.id];
  const jump = (id) => { setActive(id); document.getElementById(`tp-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const issue = () => { setIssued((p) => ({ ...p, [cw.id]: (p[cw.id] || 0) + 1 })); toast.success(`Rev ${(rev || 0) + 1} issued to ${style.factory}`, { description: `${style.name} · ${cw.name}` }); };
  const items = TP_SECTIONS.map((s) => ({ id: s.id, label: s.label, icon: ICONS[s.id], right: done(s.id) ? <Check size={15} className="text-emerald-600" data-testid={`tp-done-${s.id}`} /> : null }));
  return (
    <div className="space-y-4" data-testid="techpack-page">
      <StyleHeader step="techpack" style={style} cw={cw} siblings={siblings} total={STYLES.length}
        onBack={nav.home} onProduct={() => nav.product(styleId, cw.id)} onTechPack={() => jump("details")} onPick={(id) => nav.techpack(styleId, id)} onStyle={(id) => nav.techpack(id)}
        sub={<>{cw.name} tech pack · <span data-testid="tp-issue-status">{rev ? `Rev ${rev} issued just now` : "Never issued"}</span> · Draft saved Dec 7, 12:09 PM by Ryan Mirabile</>}
        chipNote={(c) => (issued[c.id] ? `Rev ${issued[c.id]}` : "Not issued")}
        actions={<>
          <button data-testid="tp-templates-btn" onClick={() => toast("Templates opened")} className="ip-btn-ghost"><LayoutTemplate size={15} />Templates</button>
          <button data-testid="tp-preview-btn" onClick={() => toast("PDF preview opened")} className="ip-btn-ghost"><Eye size={15} />Preview PDF</button>
          <button data-testid="tp-issue-btn" disabled={!required} onClick={issue} className="ip-btn-ink disabled:opacity-50"><Send size={15} />Issue Rev {(rev || 0) + 1}</button>
        </>} />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
        <SideNav items={items} active={active} onChange={jump} testPrefix="tp"
          header={<div className="hidden items-center gap-2 border-b border-slate-200 px-3 pb-3 text-sm font-medium text-slate-950 lg:flex" data-testid="tp-ready"><CircleCheck size={16} className="text-emerald-600" />{required ? "Ready to issue" : "Not ready yet"}<span className="ml-auto font-light text-slate-500">{TP_SECTIONS.filter((s) => done(s.id)).length}/{TP_SECTIONS.length}</span></div>} />
        <div className="min-w-0 space-y-4">
          <Section id="details" title={`${cw.name} · ${cw.id}`} sub="Set on the product page and the Dev List; they print on the tech pack." action={<button data-testid="tp-edit-devlist-btn" onClick={nav.home} className="ip-btn-ghost !h-9">Edit in Dev List</button>}>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-4">
              {[["Season", SEASON], ["Shape", style.shape], ["SKU", cw.sku], ["Factory", style.factory]].map(([k, v]) => (
                <div key={k}><div className={LABEL}>{k}</div><div className={`mt-1 text-sm ${v ? "font-medium text-slate-950" : "font-light italic text-slate-400"}`}>{v || "Not set"}</div></div>
              ))}
            </div>
          </Section>
          <Section id="sizing" title="Sizing">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Size range"><select data-testid="tp-size-range" defaultValue="os" className={FIELD}><option value="os">One size (adjustable)</option><option value="sm">S/M, L/XL</option><option value="fitted">Fitted (7 1/8 to 7 3/4)</option></select></Field>
              <Field label="Sizes and fits"><input data-testid="tp-sizes" defaultValue="O/S" className={FIELD} /></Field>
            </div>
            <div className="mt-4"><Field label="Fit notes"><textarea data-testid="tp-fit-notes" defaultValue="Standard Goorin fit." rows={2} className={`${FIELD} h-auto py-2.5`} /></Field></div>
          </Section>
          <Section id="measurements" title="Measurements and tolerances" sub="Every point needs a value and a ± tolerance before the tech pack can be issued." action={<button data-testid="tp-add-measurement" onClick={() => setRows((r) => [...r, [String.fromCharCode(65 + r.length), "New point", "", ""]])} className="ip-btn-ghost !h-9"><Plus size={15} />Measurement</button>}>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[520px] text-sm">
                <thead><tr className="bg-slate-50"><th className={`${TH} w-12`}>Pt</th><th className={TH}>Point of measure</th><th className={`${TH} w-32`}>O/S (cm)</th><th className={`${TH} w-28`}>± Tol</th></tr></thead>
                <tbody>
                  {rows.map(([pt, name, v, tol], i) => (
                    <tr key={pt} className="border-t border-slate-100" data-testid={`tp-measure-row-${pt}`}>
                      <td className="px-3 py-2 font-mono text-[13px] text-slate-500">{pt}</td>
                      <td className="px-3 py-2 text-slate-950">{name}</td>
                      <td className="px-3 py-2"><input defaultValue={v} placeholder="0.0" className={`${FIELD} !h-8 font-mono`} data-testid={`tp-measure-value-${i}`} /></td>
                      <td className="px-3 py-2"><input defaultValue={tol} placeholder="0.0" className={`${FIELD} !h-8 font-mono`} data-testid={`tp-measure-tol-${i}`} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
          <Section id="components" title="Components" sub="Materials and trims for this colorway.">
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[560px] text-sm">
                <thead><tr className="bg-slate-50">{["Part", "Material", "Colour", "Source"].map((h) => <th key={h} className={TH}>{h}</th>)}</tr></thead>
                <tbody>{COMPONENTS.map((r) => <tr key={r[0]} className="border-t border-slate-100">{r.map((c, i) => <td key={i} className={`px-3 py-2.5 ${i === 0 ? "font-medium text-slate-950" : "font-light text-slate-700"}`}>{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
          </Section>
          <Section id="artwork" title="Artwork" sub="Patch and embroidery placement.">
            <div className="flex flex-wrap items-center gap-4">
              <Hat color={cw.hex} shape={style.shape} className="h-28 w-28 rounded-xl" />
              <button data-testid="tp-add-artwork" onClick={() => toast("Artwork upload opened")} className="flex h-28 flex-1 flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 text-sm text-slate-600 transition-colors hover:border-slate-500 hover:text-slate-950"><Plus size={16} />Add artwork file<span className={META}>Optional before Rev 1</span></button>
            </div>
          </Section>
          <Section id="construction" title="Construction" sub="Stitching, panels and finishing.">
            <textarea data-testid="tp-construction" value={notes.construction} onChange={(e) => setNotes((p) => ({ ...p, construction: e.target.value }))} rows={3} placeholder="e.g. 5 panel, structured front, double-needle topstitch on brim" className={`${FIELD} h-auto py-2.5`} />
          </Section>
          <Section id="notes" title="Factory notes" sub="Anything the factory should know before sampling.">
            <textarea data-testid="tp-factory-notes" value={notes.notes} onChange={(e) => setNotes((p) => ({ ...p, notes: e.target.value }))} rows={3} placeholder="Notes for the factory" className={`${FIELD} h-auto py-2.5`} />
          </Section>
          <Section id="revisions" title="Revisions" sub="Each issued revision is kept as its own copy for the factory.">
            {rev ? (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                {Array.from({ length: rev }, (_, i) => rev - i).map((n) => (
                  <div key={n} data-testid={`tp-rev-${n}`} className="flex items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-sm first:border-t-0">
                    <span className="font-medium text-slate-950">Rev {n}{n === rev && <span className="ml-2 rounded-md bg-emerald-50 px-2 py-0.5 text-[13px] font-medium text-emerald-700">Current</span>}</span>
                    <span className={META}>Issued to {style.factory} · Dec 9 · Ryan Mirabile</span>
                  </div>
                ))}
              </div>
            ) : <p className={META} data-testid="tp-rev-empty">Nothing issued yet. Issue Rev 1 once the checklist is ready.</p>}
          </Section>
        </div>
      </div>
    </div>
  );
}
