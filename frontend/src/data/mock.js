export const KPIS = [
  { id: "eligible", label: "Eligible POs", value: 637, sub: "across 7 warehouses", tone: "ink" },
  { id: "recs", label: "In recommendations", value: 626, sub: "98% consolidation coverage", tone: "ink" },
  { id: "groups", label: "In groups", value: 6, sub: "1 draft · 3 quoting · 2 booked", tone: "ink" },
  { id: "risk", label: "At risk", value: 23, sub: "6 already past ship window", tone: "risk" },
];

export const PIPELINE = [
  { n: 1, key: "recs", label: "Recommendations", count: 14, unit: "to accept", note: "covering 626 POs", pct: 100, tab: "recommendations" },
  { n: 2, key: "packing", label: "Packing list", count: 2, unit: "groups", note: "from factory", todo: "1 overdue", pct: 33, tab: "groups" },
  { n: 3, key: "quotes", label: "Freight quotes", count: 3, unit: "groups", note: "11 bids in", todo: "2 to award", pct: 50, tab: "bids" },
  { n: 4, key: "shipping", label: "Shipping", count: 1, unit: "group", note: "ETA Long Beach Jan 06", pct: 17, tab: "groups" },
  { n: 5, key: "delivered", label: "Delivered", count: 4, unit: "groups", note: "last 30 days", pct: 100, tab: "groups" },
];

export const STATUS_MIX = [
  { label: "Draft", count: 1, color: "#9CA3AF" },
  { label: "Packing list", count: 1, color: "#5B5BD6" },
  { label: "Quoting", count: 3, color: "#F59E0B" },
  { label: "Booked", count: 1, color: "#DB2777" },
];

export const ATTENTION = [
  { id: "a1", tone: "risk", title: "23 POs can't be cargo-ready in time", sub: "6 already past their ship window", detail: ["PO614 · ASI Global (China) · 14d late", "PO702 · Baoding Huayihats · 9d late", "PO711 · U-Jump (China) · 6d late"], cta: "Review at-risk POs" },
  { id: "a2", tone: "warn", title: "2 freight quotes waiting for award", sub: "GRP-1038 quotes expire Dec 12", detail: ["GRP-1038 · 4 bids · best $6,420", "GRP-1041 · 3 bids · best $3,980"], cta: "Open bid & award" },
  { id: "a3", tone: "info", title: "1 packing list overdue from factory", sub: "U-Jump (Indonesia), requested 5d ago", detail: ["GRP-1040 · requested Dec 04 · auto-reminder sent Dec 07"], cta: "Send reminder" },
];

export const CARGO_DATES = [
  { date: "2026-12-11", supplier: "ASI Global Limited (Vietnam)", pos: 198, units: 37881, lane: "Vietnam → I3PL (several warehouses)" },
  { date: "2026-12-14", supplier: "ASI Global Limited (China)", pos: 179, units: 12858, lane: "China → I3PL (several warehouses)" },
  { date: "2026-12-14", supplier: "U-Jump (Indonesia)", pos: 189, units: 25883, lane: "ID → I3PL (several warehouses)" },
  { date: "2026-12-15", supplier: "ASI Global Limited (China)", pos: 2, units: 532, lane: "China → HQ - 583", risk: true },
  { date: "2026-12-15", supplier: "Baoding Huayihats", pos: 2, units: 21, lane: "China → HQ - 583", risk: true },
];

export const TICKER = [
  "PO558 cargo-ready at ASI Vietnam",
  "Quote received · GRP-1038 · Kestrel Freight · $6,420",
  "Packing list confirmed · GRP-1039",
  "Auto-reminder sent to U-Jump (Indonesia)",
  "Booking confirmed · GRP-1036 · MSC Aurora",
  "3 POs slipped past ship window",
  "Container 94% full · ASI Global (Vietnam)",
];

export const SUPPLIERS = ["All", "ASI Global Limited", "U-Jump", "Baoding Huayihats"];
export const DESTINATIONS = ["All", "I3PL", "HQ - 583"];

export const RECOMMENDATIONS = [
  { id: "r1", supplier: "ASI Global Limited (Vietnam)", group: "ASI Global Limited", lane: "Vietnam → I3PL", whs: 6, dest: "I3PL", mode: "Ocean", ready: "2026-12-11", arrive: "2027-01-15", pos: 198, units: 37881, skus: 114, cbm: 54.5, box: "40'", cap: 58, fill: 94, driver: "SO49030 ship window (starts 2027-01-15)", poList: ["PO558", "PO614", "PO615", "PO617", "PO619", "PO620"], passed: 198, risk: false, saving: 4280 },
  { id: "r2", supplier: "U-Jump (Indonesia)", group: "U-Jump", lane: "ID → I3PL", whs: 5, dest: "I3PL", mode: "Ocean", ready: "2026-12-14", arrive: "2027-01-18", pos: 189, units: 25883, skus: 28, cbm: 28.2, box: "40'", cap: 58, fill: 49, driver: "Launch of SKU 101-3788-MULTI-O/S (launches 2027-02-01)", poList: ["PO618", "PO621", "PO623", "PO625", "PO637", "PO639"], passed: 189, risk: false, saving: 2150 },
  { id: "r3", supplier: "ASI Global Limited (China)", group: "ASI Global Limited", lane: "China → I3PL", whs: 4, dest: "I3PL", mode: "Ocean", ready: "2026-12-14", arrive: "2027-01-18", pos: 179, units: 12858, skus: 46, cbm: 41.2, box: "40'", cap: 58, fill: 71, driver: "SO49112 ship window (starts 2027-01-20)", poList: ["PO640", "PO644", "PO648", "PO652", "PO655"], passed: 0, risk: false, saving: 3120 },
  { id: "r4", supplier: "U-Jump (China)", group: "U-Jump", lane: "China → I3PL", whs: 3, dest: "I3PL", mode: "Ocean", ready: "2026-12-15", arrive: "2027-03-01", pos: 31, units: 6120, skus: 19, cbm: 18.6, box: "20'", cap: 28, fill: 66, driver: "Spring replenishment, arrive-by 2027-03-01", poList: ["PO690", "PO693", "PO695", "PO711"], passed: 4, risk: true, saving: 860 },
  { id: "r5", supplier: "ASI Global Limited (China)", group: "ASI Global Limited", lane: "China → HQ - 583", whs: 1, dest: "HQ - 583", mode: "LCL", ready: "2026-12-15", arrive: "2027-01-05", pos: 2, units: 532, skus: 6, cbm: 2.1, box: "LCL", cap: 15, fill: 14, driver: "Sample shipment for HQ product review", poList: ["PO614", "PO702"], passed: 2, risk: true, saving: 0 },
  { id: "r6", supplier: "Baoding Huayihats", group: "Baoding Huayihats", lane: "China → HQ - 583", whs: 1, dest: "HQ - 583", mode: "Air", ready: "2026-12-15", arrive: "2026-12-28", pos: 2, units: 21, skus: 3, cbm: 0.4, box: "Air", cap: 2, fill: 20, driver: "Trade show samples, hard date 2027-01-04", poList: ["PO705", "PO706"], passed: 2, risk: true, saving: 0 },
];

export const GROUP_STAGES = [
  { key: "draft", label: "Draft", color: "#9CA3AF" },
  { key: "packing", label: "Packing list", color: "#5B5BD6" },
  { key: "quoting", label: "Freight quotes", color: "#F59E0B" },
  { key: "booked", label: "Booked", color: "#DB2777" },
  { key: "transit", label: "In transit", color: "#2563EB" },
  { key: "delivered", label: "Delivered", color: "#3FA878" },
];

export const GROUPS = [
  { id: "GRP-1042", units: 1240, ready: "2026-12-18", fill: 21, updated: "2h 10m ago", stage: "draft", supplier: "ASI Global Limited (Vietnam)", lane: "Hai Phong → Long Beach", pos: 6, cbm: 3.1, box: "LCL", date: "Ready Dec 18", owner: "RM" },
  { id: "GRP-1040", units: 25883, ready: "2026-12-14", fill: 49, updated: "5d ago", stage: "packing", supplier: "U-Jump (Indonesia)", lane: "Jakarta → Oakland", pos: 189, cbm: 28.2, box: "40'", date: "Requested Dec 04", owner: "RM", flag: "Overdue" },
  { id: "GRP-1039", units: 8420, ready: "2026-12-16", fill: 39, updated: "3h 02m ago", stage: "packing", supplier: "ASI Global Limited (China)", lane: "Ningbo → Long Beach", pos: 44, cbm: 22.8, box: "40'", date: "Confirmed today", owner: "JL" },
  { id: "GRP-1038", units: 37881, ready: "2026-12-11", fill: 94, updated: "42m ago", stage: "quoting", supplier: "ASI Global Limited (Vietnam)", lane: "Hai Phong → Long Beach", pos: 198, cbm: 54.5, box: "40' HC", date: "4 bids · due Dec 12", owner: "RM" },
  { id: "GRP-1041", units: 6120, ready: "2026-12-15", fill: 66, updated: "1d ago", stage: "quoting", supplier: "U-Jump (China)", lane: "Shenzhen → Oakland", pos: 31, cbm: 18.6, box: "20'", date: "3 bids · due Dec 13", owner: "JL" },
  { id: "GRP-1037", units: 21, ready: "2026-12-15", fill: 20, updated: "6h 15m ago", stage: "quoting", supplier: "Baoding Huayihats", lane: "Tianjin → HQ", pos: 2, cbm: 0.4, box: "Air", date: "4 bids · due Dec 11", owner: "RM" },
  { id: "GRP-1036", units: 16940, ready: "2026-12-12", fill: 88, updated: "1d ago", stage: "booked", supplier: "ASI Global Limited (China)", lane: "Ningbo → Long Beach", pos: 88, cbm: 51.0, box: "40'", date: "ETD Dec 16 · MSC Aurora", owner: "JL" },
  { id: "GRP-1033", units: 24310, ready: "2026-11-20", fill: 96, updated: "3d ago", stage: "transit", supplier: "U-Jump (Indonesia)", lane: "Jakarta → Oakland", pos: 120, cbm: 55.9, box: "40' HC", date: "ETA Jan 06", owner: "RM" },
  { id: "GRP-1029", units: 27650, ready: "2026-10-22", fill: 99, updated: "11d ago", stage: "delivered", supplier: "ASI Global Limited (Vietnam)", lane: "Hai Phong → Long Beach", pos: 140, cbm: 57.2, box: "40' HC", date: "Received Nov 28", owner: "RM" },
];

export const RFQS = [
  { id: "GRP-1038", units: 37881, ready: "2026-12-11", fill: 94, updated: "42m ago", supplier: "ASI Global Limited (Vietnam)", lane: "Hai Phong → Long Beach → I3PL", box: "1 × 40' HC", cbm: 54.5, arrive: "2027-01-15", due: "Dec 12", bids: 4 },
  { id: "GRP-1041", units: 6120, ready: "2026-12-15", fill: 66, updated: "1d ago", supplier: "U-Jump (China)", lane: "Shenzhen → Oakland → I3PL", box: "1 × 20'", cbm: 18.6, arrive: "2027-03-01", due: "Dec 13", bids: 3 },
  { id: "GRP-1037", units: 21, ready: "2026-12-15", fill: 20, updated: "6h 15m ago", supplier: "Baoding Huayihats", lane: "Tianjin → LAX → HQ - 583", box: "Air · 62 kg", cbm: 0.4, arrive: "2026-12-28", due: "Dec 11", bids: 4 },
];

export const QUOTES = {
  "GRP-1038": [
    { id: "q1", forwarder: "Kestrel Freight", total: 6420, ocean: 4850, origin: 620, dest: 950, transit: 19, free: 14, eta: "2027-01-09", valid: "Dec 20", tag: "Best value", score: 94 },
    { id: "q2", forwarder: "Harbor Line Logistics", total: 6180, ocean: 4600, origin: 580, dest: 1000, transit: 27, free: 7, eta: "2027-01-17", valid: "Dec 18", tag: "Lowest price", score: 71, late: true },
    { id: "q3", forwarder: "Meridian Global", total: 7050, ocean: 5300, origin: 700, dest: 1050, transit: 16, free: 21, eta: "2027-01-06", valid: "Dec 22", tag: "Fastest", score: 86 },
    { id: "q4", forwarder: "Northbound Cargo", total: 6890, ocean: 5100, origin: 690, dest: 1100, transit: 21, free: 10, eta: "2027-01-11", valid: "Dec 15", score: 79 },
  ],
  "GRP-1041": [
    { id: "q5", forwarder: "Meridian Global", total: 3980, ocean: 2900, origin: 430, dest: 650, transit: 22, free: 14, eta: "2027-01-12", valid: "Dec 21", tag: "Best value", score: 91 },
    { id: "q6", forwarder: "Kestrel Freight", total: 4120, ocean: 3050, origin: 420, dest: 650, transit: 20, free: 10, eta: "2027-01-10", valid: "Dec 19", tag: "Fastest", score: 87 },
    { id: "q7", forwarder: "Harbor Line Logistics", total: 4310, ocean: 3200, origin: 460, dest: 650, transit: 25, free: 7, eta: "2027-01-15", valid: "Dec 17", score: 74 },
  ],
  "GRP-1037": [
    { id: "q8", forwarder: "SkyBridge Air", total: 1240, ocean: 980, origin: 120, dest: 140, transit: 4, free: 3, eta: "2026-12-21", valid: "Dec 14", tag: "Best value", score: 93 },
    { id: "q9", forwarder: "Meridian Global", total: 1380, ocean: 1090, origin: 140, dest: 150, transit: 3, free: 3, eta: "2026-12-20", valid: "Dec 13", tag: "Fastest", score: 88 },
    { id: "q10", forwarder: "Northbound Cargo", total: 1190, ocean: 930, origin: 120, dest: 140, transit: 6, free: 2, eta: "2026-12-23", valid: "Dec 12", tag: "Lowest price", score: 84 },
    { id: "q11", forwarder: "Kestrel Freight", total: 1460, ocean: 1150, origin: 150, dest: 160, transit: 5, free: 3, eta: "2026-12-22", valid: "Dec 15", score: 72 },
  ],
};

export const RULES = [
  { id: "ru1", name: "Auto-accept full containers", when: "Recommendation created", cond: "Container fill ≥ 90% and no at-risk POs", then: "Accept and open a draft group", on: true, runs: 12 },
  { id: "ru2", name: "Request packing lists early", when: "Group accepted", cond: "Cargo-ready within 21 days", then: "Email factory for packing list, remind every 3 days", on: true, runs: 31 },
  { id: "ru3", name: "Send RFQ to forwarder panel", when: "Packing list confirmed", cond: "Mode is Ocean or Air", then: "Request quotes from 4 forwarders, due in 3 days", on: true, runs: 18 },
  { id: "ru4", name: "Auto-award within threshold", when: "All bids received", cond: "Best-value quote meets arrive-by and is within 5% of lowest", then: "Award and create Fulfil supplier shipment", on: false, runs: 0 },
  { id: "ru5", name: "Escalate slipping POs", when: "Daily at 08:00", cond: "PO cargo-ready is past its ship window", then: "Flag at risk and notify the planner on Slack", on: true, runs: 64 },
];

export const ACTIVITY = [
  { t: "09:42", text: "Requested packing list from U-Jump (Indonesia)", rule: "Request packing lists early" },
  { t: "08:00", text: "Flagged 3 POs at risk", rule: "Escalate slipping POs" },
  { t: "Yesterday", text: "Sent RFQ for GRP-1041 to 3 forwarders", rule: "Send RFQ to forwarder panel" },
  { t: "Yesterday", text: "Accepted ASI Global (China) recommendation · 96% full", rule: "Auto-accept full containers" },
];

export const FORWARDERS = ["Kestrel Freight", "Meridian Global", "Harbor Line Logistics", "Northbound Cargo", "SkyBridge Air"];

export const EQUIPMENT = [
  { box: "20'", target: 28, on: true },
  { box: "40'", target: 58, on: true },
  { box: "40' HC", target: 68, on: true },
  { box: "LCL", target: 15, on: true },
  { box: "Air", target: 2, on: false },
];

export const FORWARDER_PANEL = [
  { name: "Kestrel Freight", email: "quotes@kestrelfreight.example", lanes: "Vietnam, China → US West", modes: "Ocean, LCL", ontime: 96, on: true },
  { name: "Meridian Global", email: "rates@meridianglobal.example", lanes: "All Asia → US", modes: "Ocean, Air", ontime: 93, on: true },
  { name: "Harbor Line Logistics", email: "desk@harborline.example", lanes: "China → US West", modes: "Ocean", ontime: 81, on: true },
  { name: "Northbound Cargo", email: "bids@northbound.example", lanes: "Indonesia, China → US", modes: "Ocean, Air", ontime: 88, on: true },
  { name: "SkyBridge Air", email: "ops@skybridgeair.example", lanes: "China → LAX", modes: "Air", ontime: 97, on: false },
];

export const SUPPLIER_CONTACTS = [
  { name: "ASI Global Limited (Vietnam)", email: "shipping@asiglobal-vn.example", port: "Hai Phong", lead: 35 },
  { name: "ASI Global Limited (China)", email: "shipping@asiglobal-cn.example", port: "Ningbo", lead: 35 },
  { name: "U-Jump (Indonesia)", email: "export@ujump-id.example", port: "Jakarta", lead: 38 },
  { name: "U-Jump (China)", email: "", port: "Shenzhen", lead: 35 },
  { name: "Baoding Huayihats", email: "sales@huayihats.example", port: "Tianjin", lead: 32 },
];

export const WEEKLY_VOLUME = [
  { w: "Dec 7", ok: 54.5, risk: 0 },
  { w: "Dec 14", ok: 69.4, risk: 21.1 },
  { w: "Dec 21", ok: 46.0, risk: 0 },
  { w: "Dec 28", ok: 12.4, risk: 6.2 },
  { w: "Jan 4", ok: 61.3, risk: 0 },
  { w: "Jan 11", ok: 33.0, risk: 0 },
  { w: "Jan 18", ok: 24.8, risk: 3.5 },
  { w: "Jan 25", ok: 18.2, risk: 0 },
];

const I3PL = "I3PL, 1601 Landmark Rd Ste 201, San Diego";
const HQ = "Goorin Bros, 583 Shotwell St, San Francisco";
export const LOCATIONS = [
  { name: "I3PL - General B2B", code: "I3PL-GENERAL-B2B", city: "San Diego, US", shipTo: I3PL, pos: 592, units: 43318, on: true },
  { name: "Port Warehouse", code: "PORT-WAREHOUSE", city: "San Francisco, US", shipTo: HQ, pos: 148, units: 472163, on: false },
  { name: "I3PL - DTC", code: "I3PL-DTC", city: "San Diego, US", shipTo: I3PL, pos: 72, units: 22742, on: true },
  { name: "I3PL - Cross Dock Buckle", code: "I3PL-CROSS-DOCK-BUCKLE", city: "San Diego, US", shipTo: I3PL, pos: 49, units: 17564, on: true },
  { name: "I3PL - Cross Dock", code: "I3PL-CROSS-DOCK", city: "San Diego, US", shipTo: I3PL, pos: 45, units: 63574, on: true },
  { name: "Raw Material - BHM", code: "RMBHM", city: "Newark, US", shipTo: "Boldhatmakers (BHM), 200 Wright St, Newark", pos: 39, units: 2336, on: false },
  { name: "I3PL - Cross Dock Lids Canada", code: "I3PL-CROSS-DOCK-LIDS", city: "San Diego, US", shipTo: I3PL, pos: 21, units: 8696, on: true },
  { name: "I3PL - Wholesale", code: "I3PL-WHOLESALE", city: "San Diego, US", shipTo: I3PL, pos: 14, units: 5210, on: true },
  { name: "HQ - 583", code: "HQ-583", city: "San Francisco, US", shipTo: HQ, pos: 4, units: 553, on: true },
];

export const KPIS_COMPACT = [
  { id: "eligible", label: "Eligible POs", value: 637, sub: "across 7 warehouses" },
  { id: "recs", label: "In recommendations", value: 626, sub: "98% coverage" },
  { id: "fill", label: "Average fill", value: 70, suffix: "%", sub: "on 4 ocean loads" },
  { id: "saving", label: "Est. saving", value: 10410, prefix: "$", sub: "vs shipping LCL", tone: "good" },
];
