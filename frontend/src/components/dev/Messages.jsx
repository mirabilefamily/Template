import { useState } from "react";
import { ArrowUpRight, Send } from "lucide-react";
import { toast } from "sonner";
import { MESSAGES } from "../../data/dev";
import { Panel, TITLE, META, LINK, FIELD } from "./ui";
import { Segmented } from "./shared";

const THREADS = [{ id: "factory", label: "ASI (factory)" }, { id: "customer", label: "Lids (customer)" }];

export const Messages = ({ style, idPrefix = "msg" }) => {
  const [thread, setThread] = useState("factory");
  const [extra, setExtra] = useState({ factory: [], customer: [] });
  const [text, setText] = useState("");
  const send = () => {
    if (!text.trim()) return;
    setExtra((p) => ({ ...p, [thread]: [...p[thread], { who: "Ryan Mirabile", me: true, t: "Just now", text }] }));
    setText("");
  };
  return (
    <Panel className="overflow-hidden" data-testid={`${idPrefix}-panel`}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
        <div><h2 className={TITLE}>Messages</h2><p className={META}>{style.name} · {style.id}</p></div>
        <button data-testid={`${idPrefix}-open-all`} onClick={() => toast("Messages is not part of this mockup")} className={LINK}>Open in Messages <ArrowUpRight size={14} /></button>
      </div>
      <div className="px-5 py-3"><Segmented items={THREADS} active={thread} onChange={setThread} layoutId={`${idPrefix}-thread`} testPrefix={`${idPrefix}-thread`} /></div>
      <div className="space-y-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4">
        {[...MESSAGES[thread], ...extra[thread]].map((m, i) => (
          <div key={i} className={`flex ${m.me ? "justify-end" : ""}`} data-testid={`${idPrefix}-item-${i}`}>
            <div className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm ${m.me ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-800"}`}>
              <div className={`mb-0.5 text-xs ${m.me ? "text-white/60" : "text-slate-500"}`}>{m.who} · {m.t}</div>{m.text}
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2 border-t border-slate-100 p-3">
        <input data-testid={`${idPrefix}-input`} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder={`Message ${THREADS.find((t) => t.id === thread).label}`} className={FIELD} />
        <button data-testid={`${idPrefix}-send`} onClick={send} className="ip-btn-ink shrink-0"><Send size={15} />Send</button>
      </div>
    </Panel>
  );
};
