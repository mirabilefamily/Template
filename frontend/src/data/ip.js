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
export const KINDS = ["Renewal", "Proof of Use", "5 Year Dependency Deadline", "Statement of use or extension"];
export const TM_STATUS = ["Registered", "Allowed", "Published", "Pending", "Refused", "Inactive"];
export const isClosed = (m) => ["Refused", "Inactive"].includes(m.status);
const MW = { name: "Margarita Wallach, Esq.", firm: "McCarter & English, LLP" };
const CN_AGENT = { name: "Li Wei", firm: "Sample China IP Agency" };
const BA = { name: "Britt L. Anderson", firm: "Ashurst Perkins Coie" };
const CN = { classNote: "Severely limited goods" };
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
  deadlines: deadlines.map(([kind, due, progress = "Not started", approval], i) => ({ id: `${id}-d${i}`, kind, due, progress, approval })),
  attorney: country === "China" ? CN_AGENT : MW, history: [IMPORTED], ...extra,
});
/* Sample of what a USPTO lookup returns for one application */
const G25 = "bathing drawers; bathing suits; bathing trunks; beach clothes, namely, swimsuits and coverups; beanies; berets; bodices; bodies being underclothing; boxer shorts; brassieres; camisoles; clothing belts; clothing jackets; clothing of imitations of leather, namely, jackets and pants; clothing of leather, namely, jackets and pants; coats; combinations of clothing, namely, shirt and short sets; cuffs and wristbands; driving gloves; earmuffs; embroidered clothing, namely, tops, bottoms, headwear, underwear, swimwear, sweatshirts, jackets, coats, footwear, socks, gloves, scarfs, shawls; fingerless gloves; footwear; gloves; hat frames; hats; headwear; headbands; headwear, namely, caps; headscarves; hoods; hosiery; clothing jerseys; jumpers in the nature of sweaters, dresses and coveralls; kimonos; knickers and panties; knitwear, namely, tops, bottoms, and dresses; leg warmers; leggings; leotards; money belts; neck gaiters; neck tube scarves; neckties; outer clothing, namely, jackets and coats; overalls; overcoats; pajamas; pants; parkas; pocket squares; pockets for clothing; ponchos; pullovers; rain jackets; sarongs; scarves; shawls; shirts; shorts; skirts; sleepwear; socks; suits; sweatshirts; sweaters; swim shorts; swimsuits; tights; top hats; topcoats; trousers; t-shirts; turbans; underwear; uniforms; vests; visors being headwear; waistcoats; waterproof jackets";
const ITU = (d1, d2) => [{ name: "Notice of ITU Extension Approval - E", kind: "XML", when: d2 }, { name: "ITU Unit Action", kind: "MULTI", when: d1 }, { name: "Extension of Time to File SOU", kind: "MULTI", when: d1 }];
const USPTO_SAMPLE = {
  status: "A third request for extension of time to file a Statement of Use has been granted.", checked: "Dec 11, 2026, 1:09 AM",
  details: [["Register", "Principal"], ["Mark type", "Trademark"], ["Literal elements", "GOORIN"], ["Standard character claim", "No"], ["Published for opposition", "Jan 21, 2025"], ["Notice of allowance", "Mar 18, 2025"], ["Owner entity type", "Corporation"], ["Owner organized in", "California"], ["File location at USPTO", "Intent To Use Section"], ["Attorney fax", "(212) 609-6921"],
    ["Drawing type", "3 - An illustration drawing which includes word(s) / letter(s) / number(s)", true], ["Description of the mark", "The mark consists of the word GOORIN in a stylized font with an upside trapezoid appearing after the word GOORIN.", true], ["Colors claimed", "Color is not claimed as a feature of the mark.", true]],
  attorney: { name: "Margarita Wallach, Esq.", firm: "McCarter & English, LLP", address: "250 W. 55th Street, 13th Floor, New York, NY 10019", email: "mwallach@mccarter.com", phone: "212-609-6800", docket: "139484-00032", examiner: "Golden, Laura Dawn, Law Office 103" },
  goods: [{ cls: "25", state: "Active", text: G25, us: "022, 039" }],
  docTotal: 25,
  docs: [...ITU("Sep 18, 2026", "Sep 19, 2026"), ...ITU("Mar 18, 2026", "Mar 19, 2026"), ...ITU("Sep 18, 2025", "Sep 19, 2025"), { name: "Notice of Allowance", kind: "XML", when: "Mar 18, 2025" }],
  events: [["Notice of approval of extension request e-mailed", "Sep 19, 2026"], ["SOU extension 3 granted", "Sep 18, 2026"], ["SOU extension 3 filed", "Sep 18, 2026"], ["Notice of approval of extension request e-mailed", "Mar 19, 2026"], ["SOU extension 2 granted", "Mar 18, 2026"], ["SOU extension 1 granted", "Sep 18, 2025"], ["Notice of allowance issued", "Mar 18, 2025"], ["Published for opposition", "Jan 21, 2025"], ["Approved for publication", "Dec 12, 2024"], ["New application entered", "Jul 12, 2024"]].map(([text, when]) => ({ text, when })),
};

const W = "Wordmark", F = "Figurative Mark", C = "Combined Mark", M = "Madrid (WIPO)", L = "Local";

export const TRADEMARKS = [
  tm("tm1", "GOORIN BROS. BOLD HATMAKERS", C, "word", "Israel", L, "25", "280932", "2015-12-20", "Registered", [["Renewal", "2025-12-20"]]),
  tm("tm2", "GOORIN", W, "word", "China", L, "25", "70279245", "2023-12-14", "Registered", [["Proof of Use", "2026-12-14"]], CN),
  tm("tm3", "GOORIN BROS. & Castle Design", C, "castle", "China", L, "25", "70254287", "2023-12-14", "Registered", [["Proof of Use", "2026-12-14"]], CN),
  tm("tm4", "GOORIN BROS. & Design (script)", C, "word", "China", L, "25", "70280677", "2023-12-14", "Registered", [["Proof of Use", "2026-12-14", "Sent to counsel"]], CN),
  tm("tm5", "THE FARM", W, "word", "China", L, "25", "70257154", "2023-12-14", "Registered", [["Proof of Use", "2026-12-14"]], CN),
  tm("tm6", "GOORIN BROS. & Castle Design", C, "castle", "China", L, "18", "70265935", "2023-12-21", "Registered", [["Proof of Use", "2026-12-21"]]),
  tm("tm7", "(Figurative Mark)", F, "castle", "EUIPO", L, "18, 25, 35", "5670823", "2007-02-07", "Registered", [["Renewal", "2027-02-07", "Sent to counsel"]], { office: { src: "EUIPO", expiry: "2027-02-07" } }),
  tm("tm8", "GOORIN", W, "word", "EUIPO", L, "25", "5670856", "2007-02-07", "Registered", [["Renewal", "2027-02-07"]], { office: { src: "EUIPO", expiry: "2027-02-07" } }),
  tm("tm9", "GOORIN", W, "word", "United Kingdom", L, "25", "UK00905670856", "2007-02-07", "Registered", [["Renewal", "2027-02-07"]]),
  tm("tm10", "(Figurative Mark)", F, "castle", "United Kingdom", L, "18, 25, 35", "UK00905670823", "2007-02-07", "Registered", [["Renewal", "2027-02-07", "Filed"]]),
  tm("tm11", "(Figurative Mark)", F, "castle", "China", L, "25", "72601592", "2024-03-07", "Registered", [["Proof of Use", "2027-03-07"]]),
  tm("tm12", "Trapezoid with Castle Logo", F, "shape", "China", L, "25", "72582418", "2024-03-07", "Registered", [["Proof of Use", "2027-03-07"]]),
  tm("tm13", "NUTS", C, "word", "Australia", M, "25", "WO1374857", "2017-09-27", "Registered", [["Renewal", "2027-09-27"]], { office: { src: "WIPO", expiry: "2027-09-27" } }),
  tm("tm14", "Eagle Logo", F, "bird", "Canada", L, "25", "TMA 1,350,884", "2025-09-29", "Registered", [["Proof of Use", "2028-09-29"], ["Renewal", "2035-09-29"]], { app: "2239084", applied: "2023-02-09", attorney: BA }),
  tm("tm15", "Cock Logo (New)", F, "bird", "Canada", L, "25", "TMA 1,349,206", "2025-09-22", "Registered", [["Proof of Use", "2028-09-22"]], { attorney: BA }),
  tm("tm16", "GOORIN", W, "word", "Australia", M, "25", "WO1839218", "2024-09-05", "Published", [["5 Year Dependency Deadline", "2029-09-05"]], { office: { src: "WIPO", expiry: "2034-09-05" } }),
  tm("tm17", "GOORIN", W, "word", "Canada", M, "25", "WO1839218", "2024-09-05", "Pending", [["5 Year Dependency Deadline", "2029-09-05"]], { office: { src: "WIPO", expiry: "2034-09-05" } }),
  tm("tm18", "Updated Trapezoid with Smooth Castle Logo", F, "shape", "Canada", M, "25", "WO1851102", "2025-04-10", "Registered", [], { office: { src: "WIPO", expiry: "2035-04-10" } }),
  tm("tm19", "GOORIN BROS.", W, "word", "Argentina", L, "25", "App. 3713686", "2018-06-01", "Pending"),
  tm("tm20", "(Figurative Mark)", F, "castle", "Brazil", L, "18", "910682194", "2018-04-03", "Registered", [["Renewal", "2028-04-03"]]),
  tm("tm22", "GOORIN Combined Mark", C, "goorin", "United States", L, "25", "App. 98646514", "2024-07-12", "Allowed",
    [["Statement of use or extension", "2027-03-18", "Not started", "needs"], ["Statement of use or extension", "2026-09-18", "Done"]],
    { applied: "2024-07-12", owner: "Goorin Bros., Inc.", goods: "", uspto: USPTO_SAMPLE }),
  tm("tm23", "GOORIN BROS.", W, "word", "Israel", M, "25", "WO1202408", "2014-04-01", "Refused", [], { attorney: MW }),
  tm("tm24", "(Figurative Mark)", F, "castle", "Philippines", M, "25", "WO1202220", "2014-04-01", "Inactive", [], { attorney: MW }),
  tm("tm21", "GOORIN BROS.", W, "word", "United States", L, "25", "3,512,884", "2008-10-07", "Registered", [["Renewal", "2028-10-07"]]),
];

/* What the filing office says about a mark, compared with what is tracked here */
export const officeOf = (m) => {
  if (m.uspto) return { state: "ok", text: `USPTO: ${m.uspto.status}` };
  if (m.country === "United States") return { state: "locked", text: "US trademarks need a USPTO API key before they can be checked." };
  if (!m.office) return { state: "manual", text: "No public lookup for this office; keep the status here up to date by hand." };
  const tracked = m.deadlines.some((d) => d.kind === "Renewal" && d.due === m.office.expiry);
  return tracked ? { state: "ok", text: `${m.office.src} expiry ${ipDate(m.office.expiry)} matches the renewal here.` } : { state: "issue", text: `Office expiry ${ipDate(m.office.expiry)} · no renewal tracked` };
};

/* Sample patch photos (generated placeholders, not the registered artwork) */
const CR_IMG = "https://static.prod-images.emergentagent.com/jobs/efe491ec-d594-4b46-ac89-008b15af0622/images/";
const CR_PHOTO = {"c1": "2f4300d992236ffbcf101afe0d5e379c996783ba01396830abff95d2387eb1c8", "c2": "9d3e3baa9304277ea305c3ac82544d1a20d92218732a029cd9bf932ce1084a53", "c3": "cda63842242c2a68cb30bd2213a3bff9fe3e1d58a1a00314582cb5dea4e4e46a", "c4": "55c8c71de8e7442032fea5e8bb777f01bce3fd4b82e440841a9ff780f5c36574", "c5": "dc01adced29900b6acc2655a4f29d5687d674dc0272c8423be973de970c18cb9", "c6": "e020b5a3cd1f281d2ea9fc35d11232974da796fb5a990e3f56833f64e5720a7f", "c7": "87ffd92de5c902f81ff4dce39b1dd4d7e225fc213c1da238708e830ce2f2b3e0", "c8": "b24a2130cdabc0c53f90e720c65601fa1db033d6fc20c718a19eef42beede5aa", "c9": "6d8b6ca3454b070889cfaf712fe35b3d0c1384f4f5a18852e54914d366ab84db", "c10": "749fc52f43c1165d295c67ff02c178738bb6d062799a89a89038112b8a9665ad"};
/* What the office record holds for marks that have a public lookup (sample values) */
const OFFICE_STATUS = { Registered: "Protection granted", Published: "Published for opposition", Pending: "Under examination" };
export const officeInfo = (m) => m.uspto ? { src: "USPTO", ...m.uspto } : m.office && {
  expiry: m.office.expiry,
  src: m.office.src, status: OFFICE_STATUS[m.status], checked: "Dec 10, 2026, 6:45 PM",
  attorney: { name: "Margarita Wallach, Esq.", firm: "McCarter & English, LLP", address: "250 W. 55th Street, 13th Floor, New York NY 10019" },
  events: [
    m.status !== "Pending" && { text: m.status === "Registered" ? "Statement of grant of protection" : "Published for opposition", when: ipDate(m.regDate.replace(/^(\d{4})/, (y) => +y + 1)) },
    { text: "Change in the name or address of the representative", when: "Nov 10, 2025" },
    { text: m.office.src === "WIPO" ? "International registration" : "Registration", when: ipDate(m.regDate) },
  ].filter(Boolean).sort((a, b) => new Date(b.when) - new Date(a.when)),
};

const cr = (id, title, reg, regDate, status = "Granted") => ({ id, title, reg, regDate, status, kind: "Visual material", claimant: "Goorin Bros.", patch: `R${1300 + +id.slice(1) * 7}`, deadlines: [], photo: `${CR_IMG}${CR_PHOTO[id]}.jpeg`,
  history: [{ text: status === "Granted" ? "Updated from the Copyright Office · Office status: Registered (published)" : "Updated from the Copyright Office · Claim under examination", when: "Dec 10, 2026, 7:38 PM" }, { text: "Imported from the Master IP List spreadsheet", when: "Dec 10, 2026, 4:52 PM" }] });
export const COPYRIGHTS = [
  cr("c1", "Rooster patch artwork", "VA 2-104-551", "2018-03-12"), cr("c2", "Black Sheep patch artwork", "VA 2-104-552", "2018-03-12"),
  cr("c3", "Freedom (eagle) patch artwork", "VA 2-118-207", "2018-08-30"), cr("c4", "King (lion) patch artwork", "VA 2-118-208", "2018-08-30"),
  cr("c5", "Queen (lioness) patch artwork", "VA 2-131-940", "2019-01-22"), cr("c6", "Lone Wolf patch artwork", "VA 2-131-941", "2019-01-22"),
  cr("c7", "Panther patch artwork", "VA 2-207-316", "2020-06-04"), cr("c8", "Gateway (stag) patch artwork", "VA 2-207-317", "2020-06-04"),
  cr("c9", "Truth Seeker (owl) patch artwork", "Case 1-14402771", "2026-10-02", "Pending"), cr("c10", "Silver Tiger patch artwork", "Case 1-14402772", "2026-10-02", "Pending"),
];
