import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { WEEKLY_VOLUME } from "../../data/mock";
import { Panel } from "./ui";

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
  <Panel className="h-full p-5" data-testid="weekly-volume">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-display text-base font-semibold tracking-tight">Volume becoming cargo-ready</h2>
        <p className="text-[13px] font-light text-slate-500">CBM by week for the next 8 weeks.</p>
      </div>
      <div className="flex items-center gap-4 pt-1"><Legend color="#3FA878" label="On time" /><Legend color="#E11D48" label="At risk" /></div>
    </div>
    <div className="mt-4 h-[200px]">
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
