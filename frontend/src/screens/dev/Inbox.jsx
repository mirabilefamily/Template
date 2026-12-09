import { useState } from "react";
import { Search, Plus, Send, ArrowUpRight, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { STYLES } from "../../data/dev";
import { Panel, Hat, Badge, META, FIELD } from "../../components/dev/ui";
import { Segmented } from "../../components/dev/shared";

const KINDS = [{ id: "all", label: "All" }, { id: "factory", label: "Factories" }, { id: "customer", label: "Customers" }];

export default function Inbox({ convs, setConvs, cws, onProduct }) {
  const [kind, setKind] = useState("all");
  const [read, setRead] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState("cv-3");
  const [text, setText] = useState("");
  const styleOf = (c) => STYLES.find((s) => s.id === c.styleId);
  const unreadN = convs.filter((c) => c.unread).length;
  const list = convs.filter((c) => (kind === "all" || c.kind === kind) && (read === "all" || c.unread) && (!q || `${styleOf(c).name} ${c.party} ${c.messages.map((m) => m.text).join(" ")}`.toLowerCase().includes(q.toLowerCase())));
  const conv = convs.find((c) => c.id === open);
  const style = conv && styleOf(conv);
  const pick = (id) => { setOpen(id); setText(""); setConvs((p) => p.map((c) => (c.id === id ? { ...c, unread: false } : c))); };
  const send = () => {
    if (!text.trim()) return;
    setConvs((p) => p.map((c) => (c.id === open ? { ...c, date: "Now", messages: [...c.messages, { who: "Ryan Mirabile", me: true, t: "Just now", text }] } : c)));
    setText("");
  };
  const hex = (c) => cws.find((w) => w.styleId === c.styleId).hex;
  return (
    <div className="space-y-4" data-testid="inbox-page">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <Segmented items={KINDS} active={kind} onChange={setKind} layoutId="inbox-kind" testPrefix="inbox-kind" />
        <Segmented items={[{ id: "all", label: "All" }, { id: "unread", label: "Unread", count: unreadN || undefined }]} active={read} onChange={setRead} layoutId="inbox-read" testPrefix="inbox-read" />
        <div className="relative lg:w-80">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input data-testid="inbox-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search styles, partners, messages" className={`${FIELD} pl-10`} />
        </div>
      </div>
      <Panel className="grid min-h-[520px] grid-cols-1 overflow-hidden lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className={`border-slate-100 lg:block lg:border-r ${conv ? "hidden" : ""}`} data-testid="inbox-list">
          <div className="p-3"><button data-testid="inbox-new" onClick={() => toast("New conversation opened")} className="ip-btn-ghost w-full justify-center"><Plus size={15} />New conversation</button></div>
          {list.map((c) => (
            <button key={c.id} data-testid={`inbox-conv-${c.id}`} onClick={() => pick(c.id)} className={`flex w-full items-start gap-3 border-t border-slate-100 px-4 py-3 text-left transition-colors duration-200 ${c.id === open ? "bg-slate-50" : "hover:bg-slate-50/70"}`}>
              <Hat color={hex(c)} shape={styleOf(c).shape} className="h-10 w-10 shrink-0 rounded-lg" />
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2"><span className={`truncate text-sm text-slate-950 ${c.unread ? "font-semibold" : "font-medium"}`}>{styleOf(c).name}</span><span className="shrink-0 text-xs font-light text-slate-500">{c.date}</span></span>
                <span className={`block truncate ${META}`}>{c.party} · {c.kind === "factory" ? "Factory" : "Customer"} · {c.styleId}</span>
                <span className="mt-0.5 flex items-center gap-2"><span className={`min-w-0 flex-1 truncate text-[13px] ${c.unread ? "text-slate-950" : "font-light text-slate-600"}`}>{c.messages[c.messages.length - 1].text}</span>{c.unread && <Badge data-testid={`inbox-unread-${c.id}`}>1</Badge>}</span>
              </span>
            </button>
          ))}
          {list.length === 0 && <div data-testid="inbox-empty" className={`border-t border-slate-100 px-4 py-10 text-center ${META}`}>No conversations match.</div>}
        </div>
        {conv ? (
          <div className="flex min-w-0 flex-col" data-testid="inbox-thread">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-3">
              <button data-testid="inbox-back" onClick={() => setOpen(null)} className="text-slate-500 hover:text-slate-950 lg:hidden"><ArrowLeft size={18} /></button>
              <div className="min-w-0 flex-1"><div className="truncate text-base font-semibold text-slate-950" data-testid="inbox-thread-title">{style.name}</div><div className={`truncate ${META}`}>{style.id} · FW27 · {conv.party} ({conv.kind})</div></div>
              <button data-testid="inbox-open-item" onClick={() => onProduct(style.id)} className="flex shrink-0 items-center gap-1 text-[13px] font-medium text-slate-600 transition-colors hover:text-slate-950">Open item <ArrowUpRight size={14} /></button>
            </div>
            <div className="flex-1 space-y-3 bg-slate-50/60 px-5 py-4">
              {conv.messages.map((m, i) => (
                <div key={i} className={`flex ${m.me ? "justify-end" : ""}`} data-testid={`inbox-msg-${i}`}>
                  <div className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-sm ${m.me ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-800"}`}><div className={`mb-0.5 text-xs ${m.me ? "text-white/60" : "text-slate-500"}`}>{m.who} · {m.t}</div>{m.text}</div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 border-t border-slate-100 p-3">
              <input data-testid="inbox-input" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder={`Message ${conv.party}`} className={FIELD} />
              <button data-testid="inbox-send" onClick={send} className="ip-btn-ink shrink-0"><Send size={15} />Send</button>
            </div>
          </div>
        ) : <div className={`hidden items-center justify-center lg:flex ${META}`}>Pick a conversation.</div>}
      </Panel>
    </div>
  );
}
