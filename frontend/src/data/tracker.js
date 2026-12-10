/* Sample data for the Project Tracker mockup. "Today" is fixed so the sample dates stay meaningful. */
export const ME = "Ryan Mirabile";
export const TODAY = new Date("2026-12-09T00:00:00");

export const TRACKER_PROJECTS = [
  { id: "finance", name: "Finance", color: "#5B5BD6", owner: "Stanley Nzessi", due: "2026-12-31", shared: true, started: "2026-12-03", people: [{ name: ME, role: "Can edit" }] },
  { id: "operations", name: "Operations", color: "#EC6B5A", owner: ME, due: "2027-02-15", started: "2026-12-02", people: [{ name: "Stanley Nzessi", role: "Can view" }] },
  { id: "edi", name: "EDI", color: "#2F9E77", owner: ME, due: "2027-01-31", parent: "operations", started: "2026-12-02", people: [] },
];

export const TRACKER_STEPS = [
  { id: "s1", projectId: "finance", title: "Clean up billing@goorin.com Inbox", owner: "Stanley Nzessi", due: "2026-12-11", note: "Go through inbox, delete and unsubscribe from junk, and then archive anything that does not need action into the appropriate year archive" },
  { id: "s2", projectId: "finance", title: "Brex Credit Card", owner: "Stanley Nzessi", due: "2026-12-14" },
  { id: "s3", projectId: "finance", title: "Bill.com Reconciliation", owner: "Stanley Nzessi", due: "2026-12-14" },
  { id: "s4", projectId: "finance", title: "ASI Invoices that are able to be posted, post them, ones that cannot be posted, add to spreadsheet", owner: "Stanley Nzessi", due: "2026-12-15" },
  { id: "s5", projectId: "finance", title: "U-Jump Invoices that are able to be posted, post them, ones that cannot be posted, add to spreadsheet", owner: "Stanley Nzessi", due: "2026-12-17" },
  { id: "s6", projectId: "finance", title: "All other suppliers Invoices that are able to be posted, post them, ones that cannot be posted, add to spreadsheet", owner: "Stanley Nzessi", due: "2026-12-18" },
  { id: "s7", projectId: "finance", title: "Collect November supplier statements", owner: "Stanley Nzessi", due: "2026-12-07", done: true, doneOn: "2026-12-07" },
  { id: "s8", projectId: "finance", title: "Set up invoice tracking spreadsheet", owner: ME, due: "2026-12-05", done: true, doneOn: "2026-12-04" },
  { id: "s9", projectId: "operations", title: "Confirm 3PL holiday cutoff calendar", owner: ME, due: "2026-12-08" },
  { id: "s10", projectId: "operations", title: "Review Q1 freight budget", owner: ME, due: "2026-12-16" },
  { id: "s11", projectId: "edi", title: "Nordstrom Setup", owner: ME, due: "2027-01-15" },
  { id: "s12", projectId: "edi", title: "Buckle Setup", owner: ME, due: "2027-01-15" },
];

export const TRACKER_ACTIVITY = [
  { id: "a1", who: "Stanley Nzessi", text: "completed “Collect November supplier statements”", when: "Dec 7", projectId: "finance" },
  { id: "a2", who: "Stanley Nzessi", text: "added 6 steps to Finance", when: "Dec 5", projectId: "finance" },
  { id: "a3", who: ME, text: "completed “Set up invoice tracking spreadsheet”", when: "Dec 4", projectId: "finance" },
  { id: "a4", who: "Stanley Nzessi", text: "shared Finance with you", when: "Dec 3", projectId: "finance" },
  { id: "a5", who: ME, text: "created EDI inside Operations", when: "Dec 2", projectId: "edi" },
  { id: "a6", who: ME, text: "created Operations", when: "Dec 2", projectId: "operations" },
];

export const PEOPLE = [ME, "Stanley Nzessi", "Jamie Lee", "Dana Cole"];
export const ROLES = ["Can edit", "Can view"];
export const REMIND_WHEN = ["On the due date, 9:00 AM", "1 day before", "3 days before", "1 week before"];
export const TRACKER_REMINDERS = [{ id: "r1", projectId: "operations", stepId: "s10", when: "1 day before" }];

const toDate = (iso) => new Date(`${iso}T00:00:00`);
export const daysTo = (iso) => Math.round((toDate(iso) - TODAY) / 864e5);
export const fmtDate = (iso) => toDate(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", ...(iso.startsWith("2026") ? {} : { year: "numeric" }) });
export const monthOf = (iso) => toDate(iso).toLocaleDateString("en-US", { month: "short" });
export const dayOf = (iso) => toDate(iso).getDate();
export const who = (name) => (name === ME ? "You" : name);
const pad = (n) => String(n).padStart(2, "0");
/* The next 14 days starting today, as ISO dates */
export const NEXT_14 = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(TODAY); d.setDate(d.getDate() + i);
  return { iso: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, day: d.getDate(), dow: d.toLocaleDateString("en-US", { weekday: "short" }), weekend: [0, 6].includes(d.getDay()) };
});
export const initials = (name) => name.split(" ").map((w) => w[0]).join("").slice(0, 2);

export const dueLabel = (n) => {
  if (n < 0) return `${-n} day${n === -1 ? "" : "s"} overdue`;
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  return `In ${n} days`;
};

/* Dec 9, 2026 is a Wednesday, so "this week" runs through Sunday Dec 13 */
export const BUCKETS = [
  { id: "overdue", label: "Overdue", test: (n) => n < 0 },
  { id: "week", label: "This week", test: (n) => n >= 0 && n <= 4 },
  { id: "next", label: "Next week", test: (n) => n >= 5 && n <= 11 },
  { id: "later", label: "Later", test: (n) => n >= 12 },
];
