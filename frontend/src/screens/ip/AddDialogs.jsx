import { useEffect, useState } from "react";
import { Check, ImagePlus, Stamp, Copyright, Type, Shapes, Combine } from "lucide-react";
import { TM_TYPES, IP_TODAY, ipDate } from "../../data/ip";
import { FIELD, LABEL, META } from "../../components/dev/ui";
import { MarkTile, IpStatus } from "../../components/ip/bits";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "../../components/ui/dialog";

const SHELL = "ip-root flex max-h-[92vh] flex-col gap-0 overflow-hidden rounded-2xl border-slate-200 bg-white p-0";
const chip = (on) => `inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-colors duration-200 ${on ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"}`;

const Head = ({ icon: Icon, title, sub }) => (
  <div className="flex items-center gap-3.5 border-b border-slate-200 px-6 py-5">
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white"><Icon size={20} /></span>
    <div className="pr-6"><DialogTitle className="text-lg font-semibold tracking-tight text-slate-950">{title}</DialogTitle><DialogDescription className={META}>{sub}</DialogDescription></div>
  </div>
);
const Foot = ({ prefix, onClose, ok, label, hint }) => (
  <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-[#FAFAFA] px-6 py-4">
    <span className={`mr-auto hidden sm:block ${META}`}>{hint}</span>
    <button type="button" data-testid={`${prefix}-cancel`} onClick={onClose} className="ip-btn-ghost">Cancel</button>
    <button type="submit" data-testid={`${prefix}-create`} disabled={!ok} className="ip-btn-ink disabled:cursor-not-allowed disabled:opacity-40">{label}</button>
  </div>
);
const Field = ({ label, optional, children }) => <div><div className={`mb-1.5 flex items-baseline gap-1.5 ${LABEL}`}>{label}{optional && <span className="text-[12px] font-light text-slate-400">optional</span>}</div>{children}</div>;
const Chips = ({ items, value, onPick, testPrefix, multi }) => (
  <div className="flex flex-wrap gap-1.5">{items.map((it) => { const [v, text] = Array.isArray(it) ? it : [it, it]; const on = multi ? value.includes(v) : value === v; return <button type="button" key={v} data-testid={`${testPrefix}-${v}`} aria-pressed={on} onClick={() => onPick(v)} className={chip(on)}>{multi && on && <Check size={13} />}{text}</button>; })}</div>
);

const TYPES = { Wordmark: [Type, "Words only", "word"], "Figurative Mark": [Shapes, "A logo or symbol", "shape"], "Combined Mark": [Combine, "Words with a logo", "shape"] };
const OFFICES = ["United States", "EUIPO", "United Kingdom", "China", "Canada", "Japan"];
const CLASSES = [["18", "18 · Bags"], ["25", "25 · Headwear & clothing"], ["35", "35 · Retail"]];
const TM_BLANK = { mark: "", country: "", classes: ["25"], type: TM_TYPES[0], route: "Local", app: "" };

export const AddMark = ({ open, preset, onClose, onCreate }) => {
  const [d, setD] = useState(TM_BLANK);
  useEffect(() => { if (open) setD({ ...TM_BLANK, ...preset }); }, [open, preset]);
  const set = (k) => (e) => setD((p) => ({ ...p, [k]: e?.target ? e.target.value : e }));
  const toggle = (c) => setD((p) => ({ ...p, classes: p.classes.includes(c) ? p.classes.filter((x) => x !== c) : [...p.classes, c].sort() }));
  const ok = d.mark.trim() && d.country.trim() && d.classes.length > 0;
  const preview = { mark: d.mark.trim() || "Mark name", logo: TYPES[d.type][2] };
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent data-testid="ip-add-dialog" className={`${SHELL} sm:max-w-[560px]`}>
        <form onSubmit={(e) => { e.preventDefault(); if (!ok) return; onCreate({ ...d, classes: d.classes.join(", "), logo: preview.logo }); setD(TM_BLANK); }} className="flex min-h-0 flex-col">
          <Head icon={Stamp} title="Add trademark" sub="Starts as Pending. Add deadlines once it is filed." />
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div data-testid="ip-add-preview" className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-[#FAFAFA] p-3.5">
              <MarkTile mark={preview} size="h-12 w-12" icon={20} />
              <div className="min-w-0 flex-1"><div className={`truncate text-sm font-medium ${d.mark.trim() ? "text-slate-950" : "text-slate-400"}`}>{preview.mark}</div><div className={`truncate ${META}`}>{d.type} · {d.country.trim() || "Country"} · Class {d.classes.join(", ") || "none"}</div></div>
              <IpStatus status="Pending" />
            </div>
            <Field label="Type">
              <div className="grid grid-cols-3 gap-2">{TM_TYPES.map((t) => { const [Icon, hint] = TYPES[t]; const on = d.type === t; return (
                <button type="button" key={t} data-testid={`ip-add-type-${t.split(" ")[0]}`} aria-pressed={on} onClick={() => set("type")(t)} className={`rounded-xl border p-3 text-left transition-colors duration-200 ${on ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900" : "border-slate-200 hover:border-slate-400"}`}>
                  <Icon size={18} className="text-slate-900" /><span className="mt-2 block text-[13px] font-medium text-slate-950">{t.replace(" Mark", "")}</span><span className="block text-[12px] font-light leading-snug text-slate-500">{hint}</span>
                </button>); })}</div>
            </Field>
            <Field label="Mark"><input data-testid="ip-add-mark" autoFocus value={d.mark} onChange={set("mark")} placeholder="For example: GOORIN BROS." className={FIELD} /></Field>
            <Field label="Country or office">
              <input data-testid="ip-add-country" value={d.country} onChange={set("country")} placeholder="Type one or pick below" className={`${FIELD} mb-2`} />
              <Chips testPrefix="ip-add-office" items={OFFICES} value={d.country} onPick={set("country")} />
            </Field>
            <Field label="Classes"><Chips multi testPrefix="ip-add-class" items={CLASSES} value={d.classes} onPick={toggle} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Filing route"><Chips testPrefix="ip-add-route" items={[["Local", "Local"], ["Madrid (WIPO)", "Madrid"]]} value={d.route} onPick={set("route")} /></Field>
              <Field label="Application no." optional><input data-testid="ip-add-app" value={d.app} onChange={set("app")} placeholder="Once filed" className={FIELD} /></Field>
            </div>
          </div>
          <Foot prefix="ip-add" onClose={onClose} ok={ok} label="Add trademark" hint={ok ? "Opens the new mark when added" : "Mark, country and a class are needed"} />
        </form>
      </DialogContent>
    </Dialog>
  );
};

const CR_KINDS = ["Visual material", "Photograph", "Text"];
const CR_BLANK = { title: "", reg: "", kind: CR_KINDS[0], status: "Pending", regDate: IP_TODAY, photo: null };

export const AddCopyright = ({ open, onClose, onCreate }) => {
  const [d, setD] = useState(CR_BLANK);
  const [over, setOver] = useState(false);
  const set = (k) => (e) => setD((p) => ({ ...p, [k]: e?.target ? e.target.value : e }));
  const take = (f) => f && f.type.startsWith("image/") && set("photo")(URL.createObjectURL(f));
  const ok = d.title.trim() && d.regDate;
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent data-testid="ip-add-cr-dialog" className={`${SHELL} sm:max-w-[640px]`}>
        <form onSubmit={(e) => { e.preventDefault(); if (!ok) return; onCreate({ ...d, title: d.title.trim(), reg: d.reg.trim() }); setD(CR_BLANK); }} className="flex min-h-0 flex-col">
          <Head icon={Copyright} title="Add copyright" sub="Record a work and its registration. No renewals to track." />
          <div className="grid min-h-0 flex-1 auto-rows-max gap-5 overflow-y-auto px-6 py-5 sm:grid-cols-[220px_1fr]">
            <label data-testid="ip-add-cr-drop" onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}
              className={`group relative flex h-44 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border text-center transition-colors duration-200 sm:h-auto sm:min-h-[260px] ${d.photo ? "border-slate-200" : `border-dashed ${over ? "border-slate-900 bg-slate-100" : "border-slate-300 bg-[#FAFAFA] hover:border-slate-500"}`}`}>
              <input data-testid="ip-add-cr-photo" type="file" accept="image/*" className="sr-only" onChange={(e) => { take(e.target.files[0]); e.target.value = ""; }} />
              {d.photo ? <><img src={d.photo} alt="The work" className="absolute inset-0 h-full w-full object-cover" /><span className="absolute bottom-2.5 left-2.5 right-2.5 rounded-lg bg-white/95 py-1.5 text-[13px] font-medium text-slate-900 shadow-sm">Change photo</span></> : <>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm ring-1 ring-slate-200"><ImagePlus size={18} /></span>
                <span className="px-4 text-sm font-medium text-slate-950">Photo of the work</span><span className={`px-4 ${META}`}>Drop an image here or click to choose</span></>}
            </label>
            <div className="space-y-4">
              <Field label="Title of the work"><input data-testid="ip-add-cr-title" autoFocus value={d.title} onChange={set("title")} placeholder="For example: Rooster patch artwork" className={FIELD} /></Field>
              <Field label="Type"><Chips testPrefix="ip-add-cr-kind" items={CR_KINDS} value={d.kind} onPick={set("kind")} /></Field>
              <Field label="Status"><Chips testPrefix="ip-add-cr-status" items={["Pending", "Granted"]} value={d.status} onPick={set("status")} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={d.status === "Granted" ? "Registration no." : "Case no."} optional={d.status !== "Granted"}><input data-testid="ip-add-cr-reg" value={d.reg} onChange={set("reg")} placeholder={d.status === "Granted" ? "VA 2-..." : "Case 1-..."} className={FIELD} /></Field>
                <Field label={d.status === "Granted" ? "Registered" : "Filed"}><input data-testid="ip-add-cr-date" type="date" value={d.regDate} onChange={set("regDate")} className={FIELD} /></Field>
              </div>
            </div>
          </div>
          <Foot prefix="ip-add-cr" onClose={onClose} ok={ok} label="Add copyright" hint={ok ? `${d.status} · ${ipDate(d.regDate)}` : "A title is needed"} />
        </form>
      </DialogContent>
    </Dialog>
  );
};
