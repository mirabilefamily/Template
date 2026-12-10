/* Sample data for the IP Tracking mockup. "Today" is fixed so the sample dates stay meaningful. */
export const IP_TODAY = "2026-12-10";
const toDate = (iso) => new Date(`${iso}T00:00:00`);
export const ipDays = (iso) => Math.round((toDate(iso) - toDate(IP_TODAY)) / 864e5);
export const ipDate = (iso) => toDate(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
export const ipRel = (iso) => {
  const n = ipDays(iso);
  if (n < 0) return `${-n} day${n === -1 ? "" : "s"} overdue`;
  if (n === 0) return "today";
  return n < 60 ? `in ${n} day${n === 1 ? "" : "s"}` : `in ${Math.round(n / 30.4)} months`;
};

export const PROGRESS = ["Not started", "Sent to counsel", "Filed", "Done"];
export const KINDS = ["Renewal", "Proof of Use", "5 Year Dependency Deadline"];
export const TM_STATUS = ["Registered", "Pending", "Published"];
export const TM_TYPES = ["Wordmark", "Figurative Mark", "Combined Mark"];
export const catOf = (kind) => (kind === "Renewal" ? "Renewal" : "Use / declaration");
export const isLate = (d) => d.progress !== "Done" && ipDays(d.due) < 0;
export const IP_BUCKETS = [
  { id: "overdue", label: "Overdue", test: (n) => n < 0 },
  { id: "30", label: "Next 30 days", test: (n) => n >= 0 && n <= 30 },
  { id: "183", label: "Next 6 months", test: (n) => n > 30 && n <= 183 },
  { id: "365", label: "Next 12 months", test: (n) => n > 183 && n <= 365 },
  { id: "later", label: "Later", test: (n) => n > 365 },
];

const GOODS = {
  25: "Class 25: Hats; headwear namely fedoras, baseball caps, flat caps, cadet caps, fisherman caps, bowlers, top hats, berets, toques, knit hats.",
  18: "Class 18: Bags, wallets and small leather goods.",
  35: "Class 35: Retail and online retail store services featuring headwear.",
};
const IMPORTED = { text: "Imported from the Master IP List spreadsheet", when: "Dec 10, 2026, 4:52 PM" };
const tm = (id, mark, type, logo, country, route, classes, reg, regDate, status, deadlines = [], extra = {}) => ({
  id, mark, type, logo, country, route, classes, reg, regDate, status, owner: "Goorin Bros Inc.",
  goods: classes.split(", ").map((c) => GOODS[c]).join(" "),
  deadlines: deadlines.map(([kind, due, progress = "Not started"], i) => ({ id: `${id}-d${i}`, kind, due, progress })),
  history: [IMPORTED], ...extra,
});
const W = "Wordmark", F = "Figurative Mark", C = "Combined Mark", M = "Madrid (WIPO)", L = "Local";

export const TRADEMARKS = [
  tm("tm1", "GOORIN BROS. BOLD HATMAKERS", C, "word", "Israel", L, "25", "280932", "2015-12-20", "Registered", [["Renewal", "2025-12-20"]]),
  tm("tm2", "GOORIN", W, "word", "China", L, "25", "70279245", "2023-12-14", "Registered", [["Proof of Use", "2026-12-14"]]),
  tm("tm3", "GOORIN BROS. & Castle Design", C, "castle", "China", L, "25", "70254287", "2023-12-14", "Registered", [["Proof of Use", "2026-12-14"]]),
  tm("tm4", "GOORIN BROS. & Design (script)", C, "word", "China", L, "25", "70280677", "2023-12-14", "Registered", [["Proof of Use", "2026-12-14", "Sent to counsel"]]),
  tm("tm5", "THE FARM", W, "word", "China", L, "25", "70257154", "2023-12-14", "Registered", [["Proof of Use", "2026-12-14"]]),
  tm("tm6", "GOORIN BROS. & Castle Design", C, "castle", "China", L, "18", "70265935", "2023-12-21", "Registered", [["Proof of Use", "2026-12-21"]]),
  tm("tm7", "(Figurative Mark)", F, "castle", "EUIPO", L, "18, 25, 35", "5670823", "2007-02-07", "Registered", [["Renewal", "2027-02-07", "Sent to counsel"]], { office: { src: "EUIPO", expiry: "2027-02-07" } }),
  tm("tm8", "GOORIN", W, "word", "EUIPO", L, "25", "5670856", "2007-02-07", "Registered", [["Renewal", "2027-02-07"]], { office: { src: "EUIPO", expiry: "2027-02-07" } }),
  tm("tm9", "GOORIN", W, "word", "United Kingdom", L, "25", "UK00905670856", "2007-02-07", "Registered", [["Renewal", "2027-02-07"]]),
  tm("tm10", "(Figurative Mark)", F, "castle", "United Kingdom", L, "18, 25, 35", "UK00905670823", "2007-02-07", "Registered", [["Renewal", "2027-02-07", "Filed"]]),
  tm("tm11", "(Figurative Mark)", F, "castle", "China", L, "25", "72601592", "2024-03-07", "Registered", [["Proof of Use", "2027-03-07"]]),
  tm("tm12", "Trapezoid with Castle Logo", F, "shape", "China", L, "25", "72582418", "2024-03-07", "Registered", [["Proof of Use", "2027-03-07"]]),
  tm("tm13", "NUTS", C, "word", "Australia", M, "25", "WO1374857", "2017-09-27", "Registered", [["Renewal", "2027-09-27"]], { office: { src: "WIPO", expiry: "2027-09-27" } }),
  tm("tm14", "Eagle Logo", F, "bird", "Canada", L, "25", "TMA 1,350,884", "2025-09-29", "Registered", [["Proof of Use", "2028-09-29"], ["Renewal", "2035-09-29"]], { app: "2239084", applied: "2023-02-09" }),
  tm("tm15", "Cock Logo (New)", F, "bird", "Canada", L, "25", "TMA 1,349,206", "2025-09-22", "Registered", [["Proof of Use", "2028-09-22"]]),
  tm("tm16", "GOORIN", W, "word", "Australia", M, "25", "WO1839218", "2024-09-05", "Published", [["5 Year Dependency Deadline", "2029-09-05"]], { office: { src: "WIPO", expiry: "2034-09-05" } }),
  tm("tm17", "GOORIN", W, "word", "Canada", M, "25", "WO1839218", "2024-09-05", "Pending", [["5 Year Dependency Deadline", "2029-09-05"]], { office: { src: "WIPO", expiry: "2034-09-05" } }),
  tm("tm18", "Updated Trapezoid with Smooth Castle Logo", F, "shape", "Canada", M, "25", "WO1851102", "2025-04-10", "Registered", [], { office: { src: "WIPO", expiry: "2035-04-10" } }),
  tm("tm19", "GOORIN BROS.", W, "word", "Argentina", L, "25", "App. 3713686", "2018-06-01", "Pending"),
  tm("tm20", "(Figurative Mark)", F, "castle", "Brazil", L, "18", "910682194", "2018-04-03", "Registered", [["Renewal", "2028-04-03"]]),
  tm("tm21", "GOORIN BROS.", W, "word", "United States", L, "25", "3,512,884", "2008-10-07", "Registered", [["Renewal", "2028-10-07"]]),
];

/* What the filing office says about a mark, compared with what is tracked here */
export const officeOf = (m) => {
  if (m.country === "United States") return { state: "locked", text: "US trademarks need a USPTO API key before they can be checked." };
  if (!m.office) return { state: "manual", text: "No public lookup for this office; keep the status here up to date by hand." };
  const tracked = m.deadlines.some((d) => d.kind === "Renewal" && d.due === m.office.expiry);
  return tracked ? { state: "ok", text: `${m.office.src} expiry ${ipDate(m.office.expiry)} matches the renewal here.` } : { state: "issue", text: `Office expiry ${ipDate(m.office.expiry)}, no open renewal here` };
};

const cr = (id, title, reg, regDate, status = "Granted") => ({ id, title, reg, regDate, status, kind: "Visual art" });
export const COPYRIGHTS = [
  cr("c1", "Rooster patch artwork", "VA 2-104-551", "2018-03-12"), cr("c2", "Black Sheep patch artwork", "VA 2-104-552", "2018-03-12"),
  cr("c3", "Freedom (eagle) patch artwork", "VA 2-118-207", "2018-08-30"), cr("c4", "King (lion) patch artwork", "VA 2-118-208", "2018-08-30"),
  cr("c5", "Queen (lioness) patch artwork", "VA 2-131-940", "2019-01-22"), cr("c6", "Lone Wolf patch artwork", "VA 2-131-941", "2019-01-22"),
  cr("c7", "Panther patch artwork", "VA 2-207-316", "2020-06-04"), cr("c8", "Gateway (stag) patch artwork", "VA 2-207-317", "2020-06-04"),
  cr("c9", "Truth Seeker (owl) patch artwork", "Case 1-14402771", "2026-10-02", "Pending"), cr("c10", "Silver Tiger patch artwork", "Case 1-14402772", "2026-10-02", "Pending"),
];
