/* Sample data for the Inbound Planner mockup. "Today" is fixed so the sample dates stay meaningful. */
export const IB_TODAY = "2026-12-10";
export const ELIGIBLE = { noDeadline: 2 };
const SD = "I3PL, 1601 Landmark Rd Ste 201, San Diego";
export const LOCATIONS = [
  { id: "I3PL-GENERAL-B2B", name: "I3PL - General B2B", city: "San Diego, US", shipTo: SD, pos: 310, units: 43575, on: true },
  { id: "PORT-WAREHOUSE", name: "Port Warehouse", city: "San Francisco, US", shipTo: "Goorin Bros, 583 Shotwell St, San Francisco", pos: 118, units: 267542 },
  { id: "I3PL-DTC", name: "I3PL - DTC", city: "San Diego, US", shipTo: SD, pos: 88, units: 18495, on: true },
  { id: "I3PL-CROSS-DOCK-BUCKLE", name: "I3PL - Cross Dock Buckle", city: "San Diego, US", shipTo: SD, pos: 50, units: 13768, on: true },
  { id: "RMBHM", name: "Raw Material - BHM", city: "Newark, US", shipTo: "Boldhatmakers (BHM), 200 Wright St, Newark", pos: 45, units: 36306 },
  { id: "I3PL-CROSS-DOCK", name: "I3PL - Cross Dock", city: "San Diego, US", shipTo: SD, pos: 44, units: 62587, on: true },
  { id: "I3PL-CROSS-DOCK-LIDS-CANADA", name: "I3PL - Cross Dock Lids Canada", city: "San Diego, US", shipTo: SD, pos: 21, units: 10912, on: true },
  { id: "I3PL-ATS", name: "I3PL - ATS", city: "San Diego, US", shipTo: SD, pos: 96, units: 22140, on: true },
  { id: "I3PL-WHOLESALE", name: "I3PL - Wholesale", city: "San Diego, US", shipTo: SD, pos: 44, units: 9860, on: true },
];
export const SUPPLIERS = [
  { name: "ASI Global Limited (China)", email: "shipping@asiglobal.example" }, { name: "ASI Global Limited (Vietnam)", email: "vn@asiglobal.example" },
  { name: "U-Jump (Indonesia)", email: "export@ujump.example" }, { name: "Bollman Hat Company", email: "logistics@bollman.example" },
  { name: "Boldhatmakers (BHM)", email: "" }, { name: "Dorfman Milano", email: "" },
];
export const FORWARDERS = [
  { id: "silq", name: "Silq", email: "quotes@silq.example" },
  { id: "flexport", name: "Flexport", email: "rfq@flexport.example" },
  { id: "expeditors", name: "Expeditors", email: "ocean@expeditors.example" },
];
/* Sample replies used when "Check inbox" finds an answer */
export const SAMPLE_QUOTES = { silq: { price: 4850, days: 24, free: 7, valid: "2026-12-20" }, flexport: { price: 5390, days: 21, free: 5, valid: "2026-12-17" }, expeditors: { price: 4640, days: 29, free: 10, valid: "2026-12-24" } };

const toDate = (iso) => new Date(`${iso}T00:00:00`);
export const ibDays = (iso) => Math.round((toDate(iso) - toDate(IB_TODAY)) / 864e5);
export const ibDate = (iso) => toDate(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", ...(iso.startsWith("2026") ? {} : { year: "numeric" }) });
export const ibMonth = (iso) => toDate(iso).toLocaleDateString("en-US", { month: "short" });
export const ibDay = (iso) => toDate(iso).getDate();
export const ibIn = (iso) => { const n = ibDays(iso); return n <= 0 ? "today" : n === 1 ? "tomorrow" : `in ${n}d`; };
export const addDays = (iso, n) => { const d = toDate(iso); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export const money = (n) => `$${n.toLocaleString("en-US")}`;

/* Which container a volume fits, and how full it is */
const LTL_LIMIT = 15;
export const load = (cbm, lclLimit = 13, mode = "ocean") => {
  const pick = () => {
    if (mode === "parcel") return ["Parcel", 3, "3 CBM parcel limit", "Ship by parcel carrier"];
    if (mode === "truck") return cbm <= LTL_LIMIT ? ["LTL", LTL_LIMIT, `${LTL_LIMIT} CBM LTL limit`, "Ship LTL on a shared truck"] : ["FTL", 85, "85 CBM in a 53' trailer", "Ship on a full truck"];
    if (cbm <= lclLimit) return ["LCL", lclLimit, `${lclLimit} CBM LCL limit`, "Ship LCL in a shared container"];
    return cbm <= 28 ? ["FCL 20'", 28, "28 CBM in a 20' container", "Ship FCL in its own 20' container"] : ["FCL 40'", 58, "58 CBM in a 40' container", "Ship FCL in its own 40' container"];
  };
  const [type, cap, unit, how] = pick();
  return { type, cap, unit, how, pct: Math.min(100, Math.round((cbm / cap) * 100)) };
};

const late = (id, units, cbm, readyBy, sku) => ({ id, units, cbm, ready: "2026-12-10", readyBy, status: "late", warnings: 3, why: `Already behind on its own: it needed to be ready by ${ibDate(readyBy)} for the launch of SKU ${sku}. Its ship date has passed, so grouping does not hold it back any further.` });
const ok = (id, units, cbm, ready, readyBy) => ({ id, units, cbm, ready, readyBy, status: "ok", warnings: 0, why: `Ready ${ibDate(ready)}, needed by ${ibDate(readyBy)}. Waiting for the group costs it no time.` });
const RISK_NOTE = "Every dated PO is already behind, so the target is when all POs are ready. Some POs can't make their own dates even if shipped alone.";

export const RECS = [
  { id: "r1", mode: "truck", supplier: "Bollman Hat Company", origin: "Los Angeles, United States", dest: "I3PL - DTC", ready: "2026-12-10", pos: 5, units: 1598, skus: 35, cbm: 13.3, risk: true, note: RISK_NOTE, flags: ["5 past due", "5 ship dates passed", "5 launch conflicts"],
    poList: [late("PO1151", 30, 0.25, "2026-09-13", "100-0333-BRN02-L"), late("PO1152", 660, 5.47, "2026-09-13", "100-0333-BRN02-M"), late("PO1325", 420, 3.5, "2026-10-02", "100-0412-BLK01-L"), late("PO1326", 288, 2.4, "2026-10-02", "100-0412-BLK01-M"), late("PO1334", 200, 1.68, "2026-10-20", "100-0518-NVY03-L")] },
  { id: "r2", mode: "parcel", supplier: "Boldhatmakers (BHM)", origin: "Newark, United States", dest: "I3PL - DTC", ready: "2026-12-10", pos: 9, units: 1448, skus: 14, cbm: 1.86, risk: true, note: RISK_NOTE, flags: ["9 past due", "9 ship dates passed", "9 launch conflicts"],
    poList: ["PO608", "PO609", "PO1306", "PO1307", "PO1190", "PO1191", "PO1192", "PO1193", "PO1201"].map((id, i) => late(id, i === 8 ? 168 : 160, i === 8 ? 0.18 : 0.21, "2026-09-28", `101-2345-OL00${i + 1}`)) },
  { id: "r3", mode: "ocean", supplier: "U-Jump (Indonesia)", origin: "Indonesia", dest: "I3PL (5 warehouses)", ready: "2026-12-14", arriveBy: "2027-01-18", pos: 189, units: 25883, skus: 28, cbm: 28.2, flags: [],
    poList: [ok("PO2040", 312, 0.34, "2026-12-11", "2026-12-20"), ok("PO2041", 144, 0.16, "2026-12-11", "2026-12-20"), ok("PO2058", 480, 0.52, "2026-12-12", "2026-12-22"), ok("PO2059", 96, 0.1, "2026-12-14", "2026-12-22"), ok("PO2073", 240, 0.26, "2026-12-14", "2026-12-28")] },
  { id: "r4", mode: "ocean", supplier: "ASI Global Limited (China)", origin: "China", dest: "I3PL (3 warehouses)", ready: "2026-12-14", arriveBy: "2027-01-18", pos: 178, units: 9558, skus: 17, cbm: 13.7, flags: [],
    poList: [ok("PO1702", 72, 0.1, "2026-12-10", "2026-12-21"), ok("PO1703", 48, 0.07, "2026-12-12", "2026-12-21"), ok("PO1711", 120, 0.17, "2026-12-13", "2026-12-24"), ok("PO1718", 60, 0.09, "2026-12-14", "2026-12-24"), ok("PO1725", 36, 0.05, "2026-12-14", "2026-12-30")] },
  { id: "r5", mode: "parcel", supplier: "Boldhatmakers (BHM)", origin: "Newark, United States", dest: "I3PL - DTC", ready: "2026-12-15", pos: 5, units: 1667, skus: 9, cbm: 2.1, risk: true, note: "Two POs can't make their own dates even if shipped alone.", flags: ["2 past due", "2 launch conflicts"],
    poList: [late("PO1402", 320, 0.4, "2026-11-20", "101-2390-GRY01"), late("PO1403", 347, 0.44, "2026-11-20", "101-2390-GRY02"), ok("PO1410", 400, 0.5, "2026-12-15", "2026-12-22"), ok("PO1411", 300, 0.38, "2026-12-15", "2026-12-22"), ok("PO1415", 300, 0.38, "2026-12-14", "2026-12-29")] },
  { id: "r6", mode: "truck", supplier: "Dorfman Milano", origin: "Guadalajara, Mexico", dest: "I3PL - General B2B", ready: "2026-12-21", arriveBy: "2027-01-08", pos: 48, units: 3120, skus: 12, cbm: 9.4, flags: [],
    poList: [ok("PO1880", 96, 0.29, "2026-12-17", "2026-12-28"), ok("PO1881", 60, 0.18, "2026-12-18", "2026-12-28"), ok("PO1890", 72, 0.22, "2026-12-21", "2026-12-30"), ok("PO1894", 48, 0.14, "2026-12-21", "2026-12-30")] },
];

/* status: draft > asked > quoting > booked > transit > delivered */
export const GROUPS = [
  { id: "CONS-2026-0007", mode: "ocean", supplier: "ASI Global Limited (Vietnam)", origin: "Vietnam", dest: "I3PL - General B2B, I3PL - Cross Dock", ready: "2026-12-14", arriveBy: "2027-01-18", pos: 208, units: 32670, skus: 114, cbm: 47.1, status: "quoting", updated: "39m ago", source: "packing", created: "Dec 10, 1:06 AM", autoAward: false,
    note: "Driven by the launch of SKU 101-2457-VOI01-O/S on Feb 1, 2027, which needs the goods to arrive by Jan 18, 2027.", flags: ["208 ship dates passed"],
    poList: [{ ...ok("PO614", 50, 0.07, "2026-12-10", "2026-12-14"), status: "sets", why: "Sets the cargo-ready date: it must be ready by Dec 14 to meet the launch of SKU 101-2457-VOI01-O/S after a 35-day ocean transit." }, ok("PO615", 35, 0.05, "2026-12-10", "2026-12-14"), ok("PO617", 90, 0.14, "2026-12-10", "2026-12-14"), ok("PO619", 24, 0.04, "2026-12-10", "2026-12-14"), ok("PO620", 48, 0.07, "2026-12-10", "2026-12-14")],
    requests: [{ fwd: "silq", state: "quoted", ...SAMPLE_QUOTES.silq }, { fwd: "flexport", state: "failed" }, { fwd: "expeditors", state: "waiting" }] },
];

export const FLOW = ["Ask the factory", "Packing list", "Freight quotes", "Award", "Fulfil shipment"];
/* Which workflow step a group is on (5 = all done) */
export const flowStep = (g) => ({ draft: 0, asked: 1, quoting: g.requests?.every((r) => r.state === "quoted") ? 3 : 2, booked: 4, transit: 4, delivered: 5 }[g.status]);
export const STAGE_OF = { draft: "packing", asked: "packing", quoting: "quotes", booked: "shipping", transit: "shipping", delivered: "delivered" };
export const STAGES_IB = [{ id: "packing", label: "Packing list" }, { id: "quotes", label: "Freight quotes" }, { id: "shipping", label: "Shipping" }, { id: "delivered", label: "Delivered" }];
export const STATUS_LABEL = { draft: ["Draft", "bg-slate-100 text-slate-700"], asked: ["Waiting on factory", "bg-amber-50 text-amber-800"], quoting: ["Out for quotes", "bg-[#FFF1EE] text-[#C2412D]"], booked: ["Booked", "bg-indigo-50 text-indigo-700"], transit: ["In transit", "bg-indigo-50 text-indigo-700"], delivered: ["Delivered", "bg-emerald-50 text-emerald-700"] };

/* What the group needs next: label, detail, and which action runs */
export const nextOf = (g) => {
  if (g.status === "draft") return { label: "Ask the factory for the packing list", sub: "Nothing has been sent yet", act: "ask" };
  if (g.status === "asked") return { label: "Confirm the packing list", sub: "Factory was asked", act: "confirm" };
  if (g.status === "quoting") {
    const failed = g.requests.filter((r) => r.state === "failed").length;
    const quoted = g.requests.filter((r) => r.state === "quoted").length;
    if (failed) return { label: "Resend quote requests", sub: `${failed} request not sent`, warn: true, act: "resend" };
    if (quoted === g.requests.length) return { label: "Compare quotes and award", sub: `${quoted} quotes in`, act: "bid" };
    return { label: quoted ? "Compare quotes, or wait for the rest" : "Waiting on forwarders", sub: `${quoted} of ${g.requests.length} quotes in`, act: quoted ? "bid" : "inbox" };
  }
  if (g.status === "booked") return { label: "Mark as shipped", sub: `Booked with ${g.forwarder}`, act: "ship" };
  if (g.status === "transit") return { label: "Mark as delivered", sub: `Arriving ${ibDate(g.eta)}`, act: "deliver" };
  return { label: "Nothing left to do", sub: "Delivered", act: null };
};

export const IB_LOG = [
  { id: "l1", text: "Sent quote request CONS-2026-0007-FWD1 to Silq", when: "37m ago" },
  { id: "l2", text: "Couldn't send the quote request to Flexport. It needs resending.", when: "37m ago", bad: true },
  { id: "l3", text: "Confirmed the packing list automatically (every line matched the purchase orders)", when: "37m ago" },
  { id: "l4", text: "Read the packing list: it matches the purchase orders", when: "37m ago" },
];
