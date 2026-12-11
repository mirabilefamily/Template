import { useEffect, useState } from "react";
import { Check, ImagePlus, Trash2 } from "lucide-react";
import { ipDate } from "../../data/ip";
import { LABEL, META } from "../../components/dev/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { CrPhoto, PhotoPick } from "../../components/ip/bits";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "../../components/ui/sheet";

const H = ({ children }) => <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">{children}</h3>;
const Fact = ({ label, children }) => <div><div className={LABEL}>{label}</div><div className="mt-0.5 text-sm font-medium text-slate-950">{children}</div></div>;

const TONE = { Granted: "border-emerald-200 bg-emerald-50 text-emerald-700", Pending: "border-amber-200 bg-amber-50 text-amber-800" };

export default function CopyrightDrawer({ item, onClose, api }) {
  const [confirm, setConfirm] = useState(false);
  useEffect(() => setConfirm(false), [item?.id]);
  if (!item) return <Sheet open={false} />;
  const granted = item.status === "Granted";
  return (
    <Sheet open onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" data-testid="ip-cr-drawer" data-lenis-prevent className="ip-root flex w-full flex-col gap-0 overflow-hidden border-slate-200 bg-[#FAFAFA] p-0 sm:max-w-[500px]">
        <div className="border-b border-slate-200 bg-white px-6 py-5">
          <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">Copyright · United States</div>
          <SheetTitle className="mt-0.5 pr-8 text-[22px] font-semibold leading-tight tracking-tight text-slate-950" data-testid="ip-cr-drawer-title">{item.title}</SheetTitle>
          <SheetDescription className={`mt-1 ${META}`}>{item.reg}</SheetDescription>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <Select value={item.status} onValueChange={(s) => api.setCrStatus(item.id, s)}>
              <SelectTrigger data-testid="ip-cr-drawer-status" aria-label="Status" className={`h-8 w-auto gap-1.5 rounded-lg px-2.5 text-[13px] font-medium ${TONE[item.status]}`}><SelectValue /></SelectTrigger>
              <SelectContent>{["Granted", "Pending"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
            <span className={META}>{item.kind} · {granted ? "Registered" : "Filed"} {ipDate(item.regDate)}</span>
          </div>
        </div>
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <div className="relative" data-testid="ip-cr-drawer-photo">
            <CrPhoto item={item} className="aspect-[4/3] w-full rounded-xl" />
            <PhotoPick testId="ip-cr-photo-input" onPick={(photo) => api.setCrPhoto(item.id, photo)} className="absolute bottom-3 right-3 inline-flex h-9 items-center gap-2 rounded-[10px] border border-slate-200 bg-white/95 px-3 text-sm font-medium text-slate-900 shadow-sm backdrop-blur transition-colors hover:border-slate-400"><ImagePlus size={15} />{item.photo ? "Change photo" : "Add photo"}</PhotoPick>
          </div>
          <section>
            <H>Details</H>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-xl border border-slate-200 bg-white p-4">
              <Fact label="Type">{item.kind}</Fact><Fact label="Owner">Goorin Bros Inc.</Fact>
              <Fact label={granted ? "Registration no." : "Case no."}>{item.reg}</Fact><Fact label={granted ? "Registered" : "Filed"}>{ipDate(item.regDate)}</Fact>
            </div>
          </section>
          <section>
            <H>Deadlines</H>
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"><Check size={16} className="mt-0.5 shrink-0 text-emerald-700" />{granted ? "Nothing to renew. Copyright registrations do not expire on a renewal cycle." : "Nothing due from you. The Copyright Office is still examining this claim."}</div>
          </section>
          <section data-testid="ip-cr-drawer-history">
            <H>History</H>
            <ol className="relative ml-1.5 space-y-4 border-l border-slate-200 pl-5">
              {[granted && ["Registration granted", ipDate(item.regDate)], [granted ? "Application filed" : "Application filed, under examination", granted ? "Earlier" : ipDate(item.regDate)]].filter(Boolean).map(([text, when], i) => (
                <li key={text} className="relative"><span className={`absolute -left-[25.5px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-[#FAFAFA] ${i === 0 ? "bg-slate-900" : "bg-slate-300"}`} /><div className="text-sm text-slate-900">{text}</div><div className={META}>{when}</div></li>
              ))}
            </ol>
          </section>
        </div>
        {confirm ? (
          <div className="flex flex-wrap items-center gap-2 border-t border-rose-200 bg-rose-50 px-6 py-4" data-testid="ip-cr-drawer-confirm">
            <span className="min-w-[180px] flex-1 text-sm text-rose-900">Delete <span className="font-medium">{item.title}</span>?</span>
            <button data-testid="ip-cr-drawer-confirm-cancel" onClick={() => setConfirm(false)} className="ip-btn-ghost">Keep it</button>
            <button data-testid="ip-cr-drawer-confirm-delete" onClick={() => api.removeCr(item.id)} className="inline-flex h-[38px] items-center gap-2 rounded-[10px] bg-rose-600 px-3.5 text-sm font-medium text-white transition-colors hover:bg-rose-700"><Trash2 size={15} />Delete</button>
          </div>
        ) : (
          <div className="flex items-center gap-2 border-t border-slate-200 bg-white px-6 py-4">
            <button data-testid="ip-cr-drawer-close" onClick={onClose} className="mr-auto text-sm text-slate-600 hover:text-slate-950">Close</button>
            <button data-testid="ip-cr-drawer-delete" onClick={() => setConfirm(true)} className="inline-flex h-[38px] items-center gap-2 rounded-[10px] border border-rose-200 bg-white px-3.5 text-sm font-medium text-rose-700 transition-colors hover:border-rose-400"><Trash2 size={15} />Delete</button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
