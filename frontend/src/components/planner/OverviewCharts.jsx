import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ArrowRight } from "lucide-react";
import { WEEKLY_VOLUME, RECOMMENDATIONS } from "../../data/mock";
import { Panel, fmt } from "./ui";

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const [ok, risk] = [payload.find((p) => p.dataKey === "ok")?.value || 0, payload.find((p) => p.dataKey === "risk")?.value || 0];
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      <div className="font-medium text-slate-950">Week of {label}</div>
      <div className="mt-1 text-slate-600">{(ok + risk).toFixed(1)} CBM ready</div>
      {risk > 0 && <div className="text-rose-600">{risk.toFixed(1)} CBM at risk</div>}
    </div>
  );
};

const Legend = ({ color, label }) => <span className="inline-flex items-center gap-1.5 text-xs font-light text-slate-500"><span className="h-2 w-2 rounded-sm" style={{ background: color }} />{label}</span>;

export const WeeklyVolume = () => (
  <Panel className="p-5 sm:p-6" data-testid="weekly-volume">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-display text-lg font-semibold tracking-tight">Volume becoming cargo-ready</h2>
        <p className="text-sm font-light text-slate-500">CBM by week for the next 8 weeks.</p>
      </div>
      <div className="flex items-center gap-4 pt-1"><Legend color="#3FA878" label="On time" /><Legend color="#E11D48" label="At risk" /></div>
    </div>
    <div className="mt-5 h-[220px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={WEEKLY_VOLUME} margin={{ top: 4, right: 0, left: -18, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke="#F0F0F2" />
          <XAxis dataKey="w" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#71717A" }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#A1A1AA" }} />
          <Tooltip cursor={{ fill: "#F4F4F5" }} content={<Tip />} />
          <Bar dataKey="ok" stackId="a" fill="#3FA878" radius={[0, 0, 4, 4]} />
          <Bar dataKey="risk" stackId="a" fill="#E11D48" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </Panel>
);

const barColor = (f) => (f >= 85 ? "#3FA878" : f >= 60 ? "#6FC29A" : f >= 35 ? "#F59E0B" : "#D4D4D8");

export const FillSummary = ({ onGo }) => {
  const ocean = RECOMMENDATIONS.filter((r) => r.mode === "Ocean");
  const avg = Math.round(ocean.reduce((a, r) => a + r.fill, 0) / ocean.length);
  const saving = RECOMMENDATIONS.reduce((a, r) => a + r.saving, 0);
  return (
    <Panel className="flex h-full flex-col p-5 sm:p-6" data-testid="fill-summary">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold tracking-tight">Container fill</h2>
        <button data-testid="fill-summary-all-btn" onClick={() => onGo("recommendations")} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">Recommendations <ArrowRight size={14} /></button>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-slate-50 p-3.5"><div className="font-display text-2xl font-semibold leading-none text-slate-950" data-testid="avg-fill">{avg}%</div><div className="mt-1.5 text-[13px] font-light text-slate-500">average on {ocean.length} ocean loads</div></div>
        <div className="rounded-xl bg-emerald-50/70 p-3.5"><div className="font-display text-2xl font-semibold leading-none text-emerald-700" data-testid="est-saving">${fmt(saving)}</div><div className="mt-1.5 text-[13px] font-light text-slate-500">estimated saving vs LCL</div></div>
      </div>
      <div className="mt-5 space-y-3.5">
        {ocean.map((r) => (
          <div key={r.id} data-testid={`fill-row-${r.id}`}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate text-slate-800">{r.supplier}<span className="ml-2 font-mono text-[11px] text-slate-400">{r.box}</span></span>
              <span className="shrink-0 font-medium text-slate-950">{r.fill}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${r.fill}%`, background: barColor(r.fill) }} /></div>
          </div>
        ))}
      </div>
    </Panel>
  );
};
