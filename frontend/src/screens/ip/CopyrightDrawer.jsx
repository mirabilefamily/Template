import { ImagePlus, Trash2 } from "lucide-react";
import { ipDate } from "../../data/ip";
import { LABEL, META } from "../../components/dev/ui";
import { Pick } from "../../components/inbound/bits";
import { CrPhoto, PhotoPick } from "../../components/ip/bits";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "../../components/ui/sheet";

const Fact = ({ label, children }) => <div><div className={LABEL}>{label}</div><div className="mt-0.5 text-sm font-medium text-slate-950">{children}</div></div>;

export default function CopyrightDrawer({ item, onClose, api }) {
  if (!item) return <Sheet open={false} />;
  return (
    <Sheet open onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" data-testid="ip-cr-drawer" data-lenis-prevent className="ip-root flex w-full flex-col gap-0 overflow-hidden border-slate-200 bg-[#FAFAFA] p-0 sm:max-w-[480px]">
        <div className="border-b border-slate-200 bg-white px-6 py-5">
          <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">Copyright · United States</div>
          <SheetTitle className="mt-1 pr-8 text-2xl font-semibold tracking-tight text-slate-950" data-testid="ip-cr-drawer-title">{item.title}</SheetTitle>
          <SheetDescription className={`mt-1 ${META}`}>{item.reg}</SheetDescription>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div className="relative" data-testid="ip-cr-drawer-photo">
            <CrPhoto item={item} className="aspect-[4/3] w-full rounded-xl" />
            <PhotoPick testId="ip-cr-photo-input" onPick={(photo) => api.setCrPhoto(item.id, photo)} className="absolute bottom-3 right-3 inline-flex h-9 items-center gap-2 rounded-[10px] border border-slate-200 bg-white/95 px-3 text-sm font-medium text-slate-900 shadow-sm backdrop-blur transition-colors hover:border-slate-400"><ImagePlus size={15} />{item.photo ? "Change photo" : "Add photo"}</PhotoPick>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3.5">
            <Fact label="Type">{item.kind}</Fact><Fact label="Owner">Goorin Bros Inc.</Fact>
            <Fact label={item.status === "Granted" ? "Registered" : "Filed"}>{ipDate(item.regDate)}</Fact><Fact label="Renewal">None needed</Fact>
          </div>
          <div><div className={`mb-1 ${LABEL}`}>Status</div><Pick testId="ip-cr-drawer-status" value={item.status} onChange={(s) => api.setCrStatus(item.id, s)} options={["Granted", "Pending"]} /></div>
          <p className={`rounded-xl bg-slate-100 px-4 py-3 ${META}`}>Copyright registrations do not expire on a renewal cycle, so there are no deadlines to track here.</p>
        </div>
        <div className="flex items-center gap-2 border-t border-slate-200 bg-white px-6 py-4">
          <button data-testid="ip-cr-drawer-close" onClick={onClose} className="mr-auto text-sm text-slate-600 hover:text-slate-950">Close</button>
          <button data-testid="ip-cr-drawer-delete" onClick={() => api.removeCr(item.id)} className="inline-flex h-[38px] items-center gap-2 rounded-[10px] border border-rose-200 bg-white px-3.5 text-sm font-medium text-rose-700 transition-colors hover:border-rose-400"><Trash2 size={15} />Delete</button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
