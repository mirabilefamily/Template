import { useState, useEffect } from "react";
import { Copy, Send } from "lucide-react";
import { toast } from "sonner";
import { ipDate, ipRel } from "../../data/ip";
import { FIELD, LABEL, META } from "../../components/dev/ui";
import { MarkTile } from "../../components/ip/bits";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "../../components/ui/dialog";

/* Review the instruction to counsel before the deadlines are marked as sent. Nothing is emailed from the mockup. */
export default function CounselDraft({ rows, onClose, onConfirm }) {
  const [picked, setPicked] = useState([]);
  const [note, setNote] = useState("");
  useEffect(() => { if (rows) { setPicked(rows.map((d) => d.id)); setNote(""); } }, [rows]);
  if (!rows) return null;
  const chosen = rows.filter((d) => picked.includes(d.id));
  const subject = `Instructions: ${chosen.length} trademark deadline${chosen.length === 1 ? "" : "s"}`;
  const body = `Hello,\n\nPlease proceed with the following on behalf of Goorin Bros Inc.:\n\n${chosen.map((d) => `- ${d.kind}: ${d.mark.mark} (${d.mark.country}), Reg. ${d.mark.reg}, Class ${d.mark.classes}, due ${ipDate(d.due)}`).join("\n")}\n${note.trim() ? `\n${note.trim()}\n` : ""}\nPlease confirm receipt and send the fee estimate.\n\nThank you`;
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent data-testid="ip-draft" className="ip-root flex max-h-[92vh] flex-col gap-0 overflow-hidden rounded-2xl border-slate-200 bg-white p-0 sm:max-w-[620px]">
        <div className="flex items-center gap-3.5 border-b border-slate-200 px-6 py-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white"><Send size={18} /></span>
          <div className="pr-6"><DialogTitle className="text-lg font-semibold tracking-tight text-slate-950">Send to counsel</DialogTitle><DialogDescription className={META}>Review the instruction, then mark these deadlines as sent.</DialogDescription></div>
        </div>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div>
            <div className={`mb-1.5 ${LABEL}`}>Deadlines to include · {chosen.length} of {rows.length}</div>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {rows.map((d) => (
                <label key={d.id} data-testid={`ip-draft-row-${d.id}`} className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-slate-50">
                  <input type="checkbox" checked={picked.includes(d.id)} onChange={() => toggle(d.id)} className="h-4 w-4 accent-slate-900" />
                  <MarkTile mark={d.mark} size="h-8 w-8" icon={14} />
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-950">{d.mark.mark} <span className="font-light text-slate-500">· {d.mark.country}</span></span><span className={`block truncate ${META}`}>{d.kind} · {d.mark.reg}</span></span>
                  <span className="shrink-0 text-right"><span className="block text-[13px] font-medium text-slate-950">{ipDate(d.due)}</span><span className={`block ${META}`}>{ipRel(d.due)}</span></span>
                </label>
              ))}
            </div>
          </div>
          <label className="block"><span className={LABEL}>Note to counsel <span className="text-[12px] font-light text-slate-400">optional</span></span><input data-testid="ip-draft-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example: please file before the holidays" className={`${FIELD} mt-1.5`} /></label>
          <div>
            <div className={`mb-1.5 flex items-center justify-between ${LABEL}`}>Email draft<button type="button" data-testid="ip-draft-copy" onClick={() => { navigator.clipboard?.writeText(`${subject}\n\n${body}`); toast.success("Email text copied"); }} className="flex items-center gap-1.5 text-[13px] font-medium text-slate-700 hover:text-slate-950"><Copy size={13} />Copy text</button></div>
            <div className="rounded-xl border border-slate-200 bg-[#FAFAFA]">
              <div className="border-b border-slate-200 px-4 py-2.5 text-sm"><span className="text-slate-500">Subject </span><span className="font-medium text-slate-950" data-testid="ip-draft-subject">{subject}</span></div>
              <pre data-testid="ip-draft-body" className="whitespace-pre-wrap px-4 py-3 font-[inherit] text-[13px] font-light leading-relaxed text-slate-700">{body}</pre>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-[#FAFAFA] px-6 py-4">
          <span className={`mr-auto hidden sm:block ${META}`}>Sample only: no email is sent.</span>
          <button data-testid="ip-draft-cancel" onClick={onClose} className="ip-btn-ghost">Cancel</button>
          <button data-testid="ip-draft-confirm" disabled={!chosen.length} onClick={() => onConfirm(chosen)} className="ip-btn-ink disabled:cursor-not-allowed disabled:opacity-40">Mark {chosen.length} as sent</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
