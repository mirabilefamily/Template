import { motion } from "framer-motion";
import { ease } from "./ui";

const toneFor = (fill) => (fill >= 85 ? "#2F6B4C" : fill >= 60 ? "#5E8C7B" : fill >= 35 ? "#C98A3B" : "#B5AD9A");

export const ContainerMeter = ({ box, fill, cap, cbm, testId }) => {
  const color = toneFor(fill);
  const cells = 24;
  const lit = Math.round((fill / 100) * cells);
  const room = Math.max(cap - cbm, 0).toFixed(1);
  return (
    <div className="flex items-center gap-3" data-testid={testId}>
      <span className="shrink-0 rounded-md bg-slate-900 px-2 py-1 font-mono text-[11px] font-semibold text-white">{box}</span>
      <div className="relative flex h-7 flex-1 items-stretch gap-[3px] rounded-lg border border-slate-200 bg-slate-50 p-[3px]">
        {Array.from({ length: cells }).map((_, i) => (
          <motion.span
            key={i}
            className="flex-1 rounded-[3px]"
            initial={{ backgroundColor: "#E6DFD0" }}
            whileInView={{ backgroundColor: i < lit ? color : "#E6DFD0" }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.25, delay: 0.15 + i * 0.025, ease }}
          />
        ))}
        <span className="absolute -right-[5px] top-1/2 h-3 w-[3px] -translate-y-1/2 rounded-full bg-slate-300" />
      </div>
      <div className="shrink-0 text-right leading-tight">
        <div className="font-mono text-sm font-semibold text-slate-900">{fill}%</div>
        <div className="text-[11px] text-slate-500">{room} CBM room</div>
      </div>
    </div>
  );
};
