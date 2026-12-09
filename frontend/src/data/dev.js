export const SEASON = "FW27";

export const STAGES = [
  { key: "concept", label: "Concept", color: "#9CA3AF" },
  { key: "spec", label: "Spec Development", color: "#5B5BD6" },
  { key: "sampling", label: "Sampling", color: "#F59E0B" },
  { key: "review", label: "Review", color: "#DB2777" },
  { key: "approved", label: "Approved", color: "#3FA878" },
];

export const stageOf = (key) => STAGES.find((s) => s.key === key);
export const nextStage = (key) => STAGES[STAGES.findIndex((s) => s.key === key) + 1];

const P = "FW27 Core Headwear";
const F = "ASI Global Limited";

export const STYLES = [
  { id: "ST-0034", name: "Night Prowl Panther", shape: "Trucker", project: P, factory: F, designer: "Ryan Mirabile", concept: "CN-0012", target: "Mar 15, 2027" },
  { id: "ST-0033", name: "Desert Fox Trucker", shape: "Trucker", project: P, factory: F, designer: "Jamie Lee", concept: "CN-0011", target: "Mar 15, 2027" },
  { id: "ST-0032", name: "Iron Rooster Trucker", shape: "Trucker", project: P, factory: F, designer: "Ryan Mirabile", concept: "CN-0010", target: "Mar 1, 2027" },
  { id: "ST-0031", name: "Midnight Owl Beanie", shape: "Beanie", project: P, factory: "U-Jump", designer: "Jamie Lee", concept: "CN-0009", target: "Feb 20, 2027" },
  { id: "ST-0028", name: "Velour Wolf Trucker", shape: "Trucker", project: P, factory: F, designer: "Ryan Mirabile", concept: "CN-0007", target: "Feb 10, 2027" },
  { id: "ST-0027", name: "Lucky Duck Beanie", shape: "Beanie", project: P, factory: F, designer: "Jamie Lee", concept: "CN-0006", target: "Feb 10, 2027" },
  { id: "ST-0030", name: "Black Sheep Trucker", shape: "Trucker", project: P, factory: F, designer: "Ryan Mirabile", concept: "CN-0008", target: "Jan 30, 2027" },
  { id: "ST-0029", name: "Silver Tiger Trucker", shape: "Trucker", project: P, factory: F, designer: "Jamie Lee", concept: "CN-0005", target: "Jan 30, 2027" },
  { id: "ST-0026", name: "Cash Cow Trucker", shape: "Trucker", project: P, factory: "U-Jump", designer: "Ryan Mirabile", concept: "CN-0004", target: "Jan 20, 2027" },
  { id: "ST-0025", name: "Freedom Eagle Trucker", shape: "Trucker", project: P, factory: F, designer: "Jamie Lee", concept: "CN-0003", target: "Jan 20, 2027" },
];

export const COLORWAYS = [
  { id: "CW-0043", styleId: "ST-0034", name: "Void Black", hex: "#1C1C1F", sku: "", stage: "concept" },
  { id: "CW-0044", styleId: "ST-0034", name: "Chalk Cream", hex: "#E4DCC8", sku: "", stage: "concept" },
  { id: "CW-0042", styleId: "ST-0033", name: "Sand Dune", hex: "#C9A878", sku: "", stage: "concept" },
  { id: "CW-0041", styleId: "ST-0032", name: "Rust Red", hex: "#A8452E", sku: "", stage: "spec" },
  { id: "CW-0040", styleId: "ST-0031", name: "Ink Navy", hex: "#1F2A44", sku: "", stage: "sampling", held: "Sample 6 days late from factory" },
  { id: "CW-0036", styleId: "ST-0028", name: "Gloss Grey", hex: "#8A8D91", sku: "101-2348-GL001", stage: "review", pending: true },
  { id: "CW-0035", styleId: "ST-0027", name: "Guard Green", hex: "#3F5B45", sku: "", stage: "review" },
  { id: "CW-0039", styleId: "ST-0030", name: "Jet Black", hex: "#111113", sku: "101-2351-JB001", stage: "approved" },
  { id: "CW-0038", styleId: "ST-0029", name: "Stone Grey", hex: "#A6A39C", sku: "101-2350-SG001", stage: "approved" },
  { id: "CW-0034", styleId: "ST-0026", name: "Bone White", hex: "#ECE7DC", sku: "101-2346-BW001", stage: "approved" },
  { id: "CW-0033", styleId: "ST-0025", name: "Navy", hex: "#22304F", sku: "101-2345-NV001", stage: "approved" },
  { id: "CW-0032", styleId: "ST-0025", name: "Olive", hex: "#5E6440", sku: "101-2345-OL001", stage: "approved" },
];

export const CHECKS = {
  concept: [["Concept image added", true], ["Concept reviewed", true]],
  spec: [["Tech pack issued", false], ["Factory confirmed", true]],
  sampling: [["Proto sample received", false], ["Fit comments sent", false]],
  review: [["Sample photos added", true], ["Costing confirmed", true]],
  approved: [],
};

export const DUE = [
  { d: "11", title: "Proto sample due", sub: "Midnight Owl Beanie · U-Jump", late: true },
  { d: "15", title: "Tech pack to factory", sub: "Iron Rooster Trucker · ASI Global Limited" },
  { d: "18", title: "Line review", sub: "FW27 Core Headwear · 2 styles in Review" },
];

export const MESSAGES = {
  factory: [
    { who: "Ryan Mirabile", me: true, t: "Dec 7, 12:14 PM", text: "Sharing the concept. Patch is woven, 60 × 50 mm. Can you confirm the mesh colour options?" },
    { who: "Lina (ASI)", t: "Dec 8, 9:02 AM", text: "Received. Black and charcoal mesh are in stock. Cream needs 10 days." },
  ],
  customer: [
    { who: "Dana (Lids)", t: "Dec 6, 3:40 PM", text: "Love the panther. Can we see it in cream before the line review?" },
  ],
};

export const TP_SECTIONS = [
  { id: "details", label: "Details", done: true },
  { id: "sizing", label: "Sizing", done: true },
  { id: "measurements", label: "Measurements", done: true },
  { id: "components", label: "Components", done: true },
  { id: "artwork", label: "Artwork", done: false },
  { id: "construction", label: "Construction", done: false },
  { id: "notes", label: "Factory notes", done: false },
];

export const MEASUREMENTS = [
  ["A", "Crown height (front)", "16.5", "0.3"],
  ["B", "Brim length", "7.0", "0.2"],
  ["C", "Brim width", "18.5", "0.3"],
  ["D", "Circumference (closed)", "56.0", "0.5"],
  ["E", "Patch width × height", "6.0 × 5.0", "0.1"],
];

export const COMPONENTS = [
  ["Front panel", "Cotton twill, 280 gsm", "Colorway colour", "ASI stock"],
  ["Back panels", "Polyester mesh", "Black", "ASI stock"],
  ["Brim", "Cotton twill over PE board", "Colorway colour", "ASI stock"],
  ["Patch", "Woven, merrowed edge", "Per artwork", "Nominated"],
  ["Closure", "Plastic snapback, 7 hole", "Black", "ASI stock"],
];

/* Line sheet: department details per approved colorway */
export const LINE = {
  "CW-0039": { retail: 50, wholesale: 25, collection: "Animal Farm", window: "Aug 2027", channels: ["Wholesale", "Retail", "Ecommerce"], hts: "6505.00.2060", origin: "China" },
  "CW-0038": { retail: 50, wholesale: 25, collection: "Animal Farm", window: "Aug 2027", channels: ["Wholesale", "Retail", "Ecommerce"], hts: "6505.00.2060", origin: "China" },
  "CW-0034": { retail: 45, wholesale: 22.5, collection: "Animal Farm", window: "Jul 2027", channels: ["Wholesale", "Retail", "Ecommerce", "Lids"], hts: "6505.00.1540", origin: "Indonesia" },
  "CW-0033": { retail: 40, wholesale: 20, collection: "Americana", window: "Sep 2027", channels: ["Wholesale", "Retail", "Ecommerce"], hts: "6505.00.2060", origin: "China" },
  "CW-0032": { retail: 40, wholesale: 20, collection: "Americana", window: "Sep 2027", channels: ["Retail", "Ecommerce"], hts: "6505.00.2060", origin: "China" },
};

export const LIBRARY = [
  { id: "colors", label: "Colors", cols: ["Name", "Code", "Pantone / supplier reference", "Supplier", "Files"] },
  { id: "fabrics", label: "Fabrics", cols: ["Name", "Code", "Composition", "Supplier", "Files"], rows: [
    ["Cotton twill 280 gsm", "TWL", "100% cotton", "ASI Global Limited", "1"],
    ["Polyester mesh", "MSH", "100% polyester", "ASI Global Limited", ""],
    ["Velour", "VEL", "80% cotton, 20% polyester", "ASI Global Limited", ""],
    ["Rib knit", "RIB", "100% acrylic", "U-Jump", "1"],
    ["Foam front", "FOM", "Polyester foam laminate", "ASI Global Limited", ""],
    ["Corduroy 8 wale", "COR", "100% cotton", "", ""],
  ] },
  { id: "patches", label: "Patches", cols: ["Name", "Code", "Size", "Supplier", "Files"], rows: [] },
  { id: "closures", label: "Back straps & closures", cols: ["Name", "Code", "Detail", "Supplier", "Files"], rows: [["Plastic snapback", "SNP", "7 hole", "ASI Global Limited", ""]] },
  { id: "labels", label: "Labels", cols: ["Name", "Code", "Size", "Supplier", "Files"], rows: [] },
  { id: "trims", label: "Trims", cols: ["Name", "Code", "Detail", "Supplier", "Files"], rows: [] },
];

export const PROJECTS = [
  { id: "PR-01", name: "FW27 Core Headwear", note: "Core trucker and beanie line", type: "Standard", customer: "Lids", season: "FW27", owner: "", factories: "ASI Global Limited, U-Jump", target: "Mar 15, 2027", health: "On track", status: "Active", live: true },
  { id: "PR-00", name: "SS27 Lids Capsule", note: "Closed out last season", type: "Collab", customer: "Lids", season: "SS27", owner: "Jamie Lee", factories: "ASI Global Limited", target: "Sep 1, 2026", health: "Done", status: "Archived", items: 6 },
];
