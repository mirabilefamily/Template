import { TICKER } from "../../data/mock";

export const Ticker = () => {
  const items = [...TICKER, ...TICKER];
  return (
    <div data-testid="activity-ticker" className="relative overflow-hidden border-y border-slate-200/80 py-3 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <div className="ip-marquee flex w-max items-center gap-10">
        {items.map((t, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap text-[13px] text-slate-500">
            <span><span className="mr-2 font-mono text-[11px] text-slate-400">LIVE</span>{t}</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
          </span>
        ))}
      </div>
    </div>
  );
};
