# PRD: Goorin OS Development mockup (was: Inbound Planner mockup)

## Original problem statement
"need nicer UI mock up for this inbound planning app ... only need inside design, looking for something clean, modern organized and premium". Skin only, clickable with sample data, light and airy. Must blend with the user's existing Goorin OS product.

Later (Dec 2026): "make a spin off of this for new development system", with screenshots of the real Goorin OS Development module. User chose to cover Dashboard, Dev List, Style quick view, Product page and Tech pack, and to REPLACE the Inbound Planner mockup.

## What it is
- Static, clickable React mockup. No backend, no auth, no API calls. All data is sample data in `frontend/src/data/dev.js`; state is in memory and resets on reload.
- House style: Lexend, white/grey surfaces (slate remapped to neutral zinc in tailwind.config.js), black primary buttons, coral accent (#EC6B5A / #F0624D), green for approved, grey segmented tabs with white active tab and coral count badges. Tokens in `App.css` (`ip-panel`, `ip-btn-ink`, `ip-btn-ghost`). One shared type scale exported from `components/dev/ui.jsx` (TITLE, LABEL, META, NUM, HEAD, LINK, FIELD).

## Code map
- `src/App.js`: state (colorways, tab, stage filter, drawer, page), navigation, move-stage logic.
- `src/components/dev/ui.jsx`: Panel, Pill, Reveal, CountUp, Badge, StagePill, Hat (drawn product placeholder), type scale.
- `src/components/dev/shared.jsx`: Stepper, SeasonLead, StatStrip, Segmented tabs, StageCard (stage tracker + gate).
- `src/components/dev/StyleHeader.jsx`: crumbs + pager + style header + colorway chips, SideNav.
- `src/components/dev/Messages.jsx`: factory/customer threads with send.
- `src/screens/dev/`: Dashboard, DevList, StyleDrawer (shadcn Sheet), ProductPage, TechPack.

## Implemented (Dec 2026)
- Dashboard: stat strip (styles, colorways, awaiting approval, approved), "Needs you today" (approval + held up, one-click open), "Due in the next 14 days", FW27 pipeline (In development > Approved > On the line sheet) and stage breakdown chips that open the Dev List filtered.
- Dev List: search, stage filter, show/hide approved, table grouped by style, gallery view, empty state.
- Style quick view (side panel): colorway switcher, stage tracker, gate checks, Move to next stage (persists to list and dashboard counts), messages, links to Product page and Tech pack.
- Product page: crumbs (Dev List > Product page > Tech pack), prev/next style pager, colorway chips, side nav (Overview, Details, Images, Samples, Tech pack), stage card, messages, photo placeholder, key facts.
- Tech pack: section checklist with done ticks and ready counter, Details, Sizing, Measurements and tolerances (add row), Components, Artwork, Construction, Factory notes, Issue Rev N per colorway.
- Tested by testing agent: `/app/test_reports/iteration_2.json`, 100% pass at 1400/1024/390px, no console errors.

- Line Sheet page (stepper step 2): approved colorways with grouped columns (Development details, Item, Merchandising, Sales, Operations), search, view switcher (Master Line / Sales / Operations), export toast. Newly approved colorways appear with "Add" placeholders and count as "Missing details". Tested: iteration_3.json, 100%.
- Libraries tab: Colors (derived from colorways), Fabrics, Patches, Back straps & closures, Labels, Trims; search, empty states. Tested: iteration_3.json.
- Projects tab: project table, show/hide archived, row opens Dev List. Tested: iteration_3.json.
- Messages tab (screens/dev/Inbox.jsx): conversation list with Factories/Customers and Unread filters, search, thread with send, "Open item" to product page; unread count drives the tab badge. Self-checked by screenshot and clicks only.
- Settings tab (screens/dev/Settings.jsx): Setup (Seasons, Collections, Fields), Workflow (Stage gates, Project timelines, Tech pack templates), Partners (Factories, Customers); add, delete, on/off per row. Self-checked by screenshot and clicks only.

- Line Sheet filters and columns: Filters popover (Collection, Delivery window, Channel, Country of origin, Shape, Missing details only) with removable chips and count badge; Columns popover to hide/show any column, groups disappear when all their columns are hidden. Header stepper now stays in the same place on Development and Line Sheet. Self-checked by screenshot and clicks.

- Line sheet item summary (screens/dev/LineItem.jsx): a Line Sheet row now opens a read-only summary page (not the Development side panel): back to Line Sheet, prev/next item, other colorways on the sheet, photo, "Ready to sell" checklist, Merchandising (with margin), Sales, Operations, read-only Development details. No tech pack or Development links. Line Sheet search/filters/hidden columns are kept when coming back. Self-checked by screenshot and clicks.

- Line sheet item summary redesigned (user: "does not look good"): one hero panel (photo, name, colorway chips, SKU, Approved, then Retail / Wholesale / Margin / Ready to sell as headline numbers, coral "still needed" strip) and one details panel (Merchandising, Sales, Operations as three columns, read-only Development details as a grey footer). Page width capped at 1180px. Screenshot-checked desktop and phone.

- Line Sheet refinement: sortable column headers (asc, desc, off), a Ready column (n/6, green when complete), row chevron. "Missing details" now means any of the six sell fields is empty (prices, collection, delivery window, channels, HTS, UPC), so all five sample items start as missing (no UPC). Line data lives in App state (`line`).
- Line item summary refinement: department details are editable in place (prices, collection, delivery window, channel toggles, HTS, origin, UPC); headline numbers, margin, Ready to sell and the Line Sheet row update live. Prev/Next follow the Line Sheet's current search, filters and sort. Read-only "Product details" footer adds sizes, materials, closure, patch (invented sample spec per shape). Self-checked by screenshot and clicks.

- Line Sheet pass 3: item identity (thumbnail, style, colorway) is one sticky first column on desktop; "Group" select (None / Collection / Delivery window / Country of origin) with section header rows; Item group columns removed (now in the sticky column). Item summary: per-department completeness tags, empty fields shown as dashed coral boxes, "More from <collection>" cards at the bottom. Screenshot-checked desktop.
- Development pass: Dev List stage filter is now a segmented bar with counts inside the panel (stat strip only on Dashboard); duplicate Color column replaced by "Next step" (waiting on / ready to move / awaiting approval / held up); stage progress dots beside the stage tag. "Open in Messages" from a style now opens the Messages tab. Tech pack has a Revisions section listing issued revisions. Self-checked by screenshot and clicks.

- Project Tracker page added (module switch at top: Development | Project Tracker). Files: screens/tracker/*, components/tracker/StepRow.jsx, data/tracker.js. Tabs: Dashboard (stats, Deadlines grouped Overdue/This week/Next week with Everyone/Mine toggle, Assigned to me, Progress, collapsible Recent activity), My tasks (Open/Done), All projects (expandable cards, nested sub-projects, search, inline add step). Steps can be ticked done with Undo; New project dialog. In-memory sample data, "today" fixed at Dec 9, 2026. Tested by testing agent (iteration_4.json, all passed).

- Project Tracker polish: two-week day strip above Deadlines (dot per open step, click a day to filter), own steps show "You", completed steps in a project fold under "Show N completed", My tasks hides the redundant owner. Self-checked by screenshot and clicks (no testing agent on this pass).

- Project page added inside Project Tracker (screens/tracker/ProjectPage.jsx, components/tracker/ProjectSteps.jsx, ProjectSide.jsx). Opens from Dashboard progress rows, step titles, and "Open" on All projects cards; New project opens its page directly. Contains: header with status + Remind/Share/Edit, summary strip, steps (sort, tick, inline edit of name/due/assignee/note, delete with undo, per-step reminder, add with date), sub-projects (open/add, "Part of" link), People (roles, remove, invite), Reminders (add/remove), History. Tested by testing agent (iteration_5.json, all passed).

- Inbound Planner module added (third entry in module switch). Files: screens/inbound/* (InboundPlanner state+api, InboundOverview, Recommendations, RecDrawer, Groups + GroupDrawer, BidShip, InboundSettings), components/inbound/bits.jsx + ShipFill.jsx, data/inbound.js. Flow: accept recommendation (whole or part) -> draft group -> ask factory -> confirm list -> quotes (resend / check inbox gives sample replies) -> award -> shipment booked -> shipped -> delivered. Settings: LCL limit is live; dry-run toggle drives header chip; automation toggles, target fill, wait window are display-only. "Today" fixed at Dec 10, 2026. Tested by testing agent (iteration_6.json, all passed).
- Recommendation cards are now full width with the container load drawn as a cargo ship (ShipFill, 28 deck boxes); same ship in the recommendation drawer. Screenshot-checked desktop + 390px only.

- ShipFill redrawn in a flatter, modern style (curved gradient hull with raked bow, coral keel band, rounded container tiles, soft fading waterline). Screenshot-checked desktop only.

- Inbound transport modes: each recommendation/group has mode ocean | truck | parcel (BHM = parcel, Bollman + Dorfman = truck, others ocean). load(cbm, lclLimit, mode) in data/inbound.js: parcel cap 3 CBM; truck LTL <= 15 CBM else FTL 85; ocean LCL <= lclLimit (default now 13) else FCL 20' (28) / FCL 40' (58). ShipFill draws a container ship (36 boxes), semi truck (26) or cut-away delivery van (10 taped parcels). Screenshot-checked only.

- Inbound group detail is now a full page (screens/inbound/GroupPage.jsx; drawer removed): header + cancel (undo), summary with vehicle drawing, 5-step workflow with next-step button, packing list state, per-group "Award automatically" (awards lowest once all quotes are in; default from Settings), quote cards + requests table (resend / remind), emails, purchase orders. Settings rebuilt with side nav: Locations (ticks drive eligible PO + warehouse counts), Grouping rules, Suppliers, Forwarders, Quote inbox, Automation, Quote scoring (price weight), Fulfil shipment. Tested by testing agent (iteration_7.json); its one bug (auto-award log line missing) fixed afterwards. "(assumed)" on mode labels kept on purpose (user's own wording). Field mapping and Email templates sections not built.
- Bid & award redesigned as side-by-side columns per forwarder: price (+ difference from lowest, per CBM), transit, arrival with days to spare vs arrive-by, free days, validity, score out of 100 (weight from Settings > Quote scoring), "Best overall" column highlighted and sorted first; unsent / waiting forwarders show as dashed columns with Resend / Check inbox. Self-checked by screenshot + clicks.

- Inbound Overview layout: stats, then pipeline (with step arrows), then two balanced columns (Needs attention + Load fill | Next cargo-ready + Done for you). Bid & award is now an aligned comparison grid (attribute labels in a sticky left column, one column per forwarder, best column outlined), a verdict banner with one-click "Award <best>", and a "Recently awarded" list. Self-checked by screenshot + clicks, no testing agent.

- Inbound Overview simplified to three modules (user found it too busy): "Today" band (headline "N things need you today", four compact numbers, Needs attention actions), Next cargo-ready list (mode icon, fill, date), Inbound pipeline as a vertical 5-step list with the latest automated action as its footer. Load fill and Done for you panels removed. Screenshot-checked desktop + 390px.

- Bid & award now compares exactly two quotes (best overall + runner-up) with a Variance column (gap and who it favours per row); other quotes / pending forwarders listed underneath with "Compare with <best>", Resend, Check inbox. Overview: Next cargo-ready got a footer so it matches the pipeline panel height (measured equal at 1400px). Self-checked, no testing agent.

- Bid & award polish: variance rows carry an arrow pointing at the better quote, tally footer ("X leads on N, Y on M"), "More" tag on free days, values vertically centred, score hidden until two quotes exist. Screenshot-checked.

- Inbound Overview polish: attention items colour-coded (rose/amber/indigo) with only the top one as primary button; mini fill bar on each cargo-ready row; connector line down the pipeline steps. Screenshot-checked.

- IP Tracking module added (fourth entry in module switch). Files: screens/ip/* (IpTracking state+api, IpOverview, IpTables = Trademarks/Copyrights/Deadlines, MarkDrawer), components/ip/bits.jsx, data/ip.js. Overview: stats, Needs attention grouped by Overdue / Next 30 days / Next 6 months with inline progress, Renewals by progress (click-through to filtered Deadlines), Filing office checks with one-click "Add renewal". Trademark drawer: facts, status, deadlines (progress, add, remove), filing office, history, archive/delete with undo. "Today" fixed at Dec 10, 2026; 21 sample trademarks, 10 copyrights; mark artwork is a placeholder glyph. Tested by testing agent (iteration_8.json, all passed).
- IP header button: "Add trademark" on Trademarks, "Add copyright" on Copyrights, plain "Add" with a Trademark / Copyright dropdown on Overview and Deadlines. Add copyright dialog added. Self-checked by clicks.

- IP Tracking pass 2: "Send N to counsel" bulk action on each deadline group (undo), "Edit details" form in the trademark side panel (numbers, classes, owner, dates, type, route), copyright rows open a side panel (status, delete with undo), Trademarks sort (Next deadline default / Mark / Country). Self-checked by screenshot + clicks, no testing agent.

- IP Tracking copyright photos: thumbnail in each Copyrights row, large photo in the side panel with Change photo, optional photo in the Add copyright form. The 10 sample photos are AI-generated placeholder patches (URLs in data/ip.js), not the registered artwork; picked photos are browser-only (object URLs). Self-checked by screenshot + upload clicks.

- IP Tracking add forms redesigned (screens/ip/AddDialogs.jsx): Add trademark has live preview, type cards, office quick-picks, class chips (multi), filing route, optional application no.; Add copyright has drag-and-drop photo area, type and status chips, number and date. Self-checked desktop both forms; phone width checked for copyright only.

- IP Tracking Add menu restyled: split-style Add button with rotating chevron; menu has a heading, icon tile, label, one-line description and current count per option, with hover highlight and arrow. Self-checked desktop.

- IP Tracking pass 3 (self-checked by screenshot + clicks, desktop; phone width checked for page overflow and drawer Details tab only):
  - Trademark side panel rebuilt (screens/ip/MarkDrawer.jsx): picture + status in header, tabs Details / Filing office / History; details card, deadline cards with Send to counsel + change due date + remove, Documents with Send for signature (mock), office check with status/expiry/last checked + Check now, attorney card, office history and history as timelines. Attorney and office history are sample values from data/ip.js officeInfo().
  - Overview: "Next 12 months" month chart (screens/ip/IpExtras.jsx MonthTimeline); clicking a month filters the Deadlines tab (filter.month chip).
  - Trademarks: List / Coverage toggle; Coverage is a marks x countries grid, cells open the mark.

- IP Tracking pass 4 (self-checked by clicks on desktop; phone width: no page overflow, settings panel top only):
  - Settings button + side panel (screens/ip/IpSettings.jsx): check frequency for trademarks/copyrights, "Checks right now" counts with simulated Check all now, reminder lead times + bell/email switches, Save enabled only when changed. Kept in page state only.
  - Send to counsel opens a review dialog with an email draft (screens/ip/CounselDraft.jsx); no email is sent.
  - Coverage: empty cell starts Add trademark prefilled with mark + country. Copyrights: List / Gallery toggle. Overview stat cards are clickable.

- IP Tracking pass 5: trademark side panel redesigned for rich USPTO records (self-checked desktop by clicks; phone width glanced at only). New sample mark tm22 "GOORIN Combined Mark" (US, Allowed) carries the USPTO sample (data/ip.js USPTO_SAMPLE). Tabs: Overview (office status callout, deadlines with approval step + Show done, details, for signature), Mark and goods (drawing, detail grid, goods per class collapsed with Show all), Filing office (check, attorney with email/phone/docket, office documents with Show all, prosecution history), History. Inline delete confirmation; picture Remove. New status "Allowed", new deadline kind "Statement of use or extension".

- IP Tracking pass 6 (self-checked by clicks on desktop; phone width: overview no overflow only):
  - Trademarks table: table-fixed, no sideways scroll on desktop, Attorney column + filter, Current / Refused-inactive / All scope (statuses Refused, Inactive; sample tm23, tm24), class note line, overdue red edge.
  - Whole-module refine: neutral tab counts (only Deadlines alert is red), freshness line under the title, Overview "Waiting for approval" and "Where marks are filed" panels (country click filters Trademarks), needs-attention groups capped at 5 with Show more, approval badge on deadline rows, copyright side panel restyled to match trademarks with delete confirmation.

- IP Tracking pass 7: Overview stats + month chart merged into one summary panel (stats 2x2 left, "Deadlines by month" right; stacked on phone). Click-to-sort column headings on Trademarks and Copyrights (Sort dropdown removed). Export (real CSV download of the filtered rows) on Trademarks, Copyrights, Deadlines. Deadlines search box. Trademarks show as cards below tablet width. Self-checked: summary panel desktop + phone, sort, deadlines search + export; copyright sort/export and trademark export not clicked.

- IP Tracking pass 8, side panels (self-checked desktop by clicks; phone: trademark panel top viewed, then spacing tweak not rechecked):
  - Shared floating panel shell (IP_SHEET, SheetMenu in components/ip/bits.jsx): rounded card inset from the edge, round close button, "..." menu with Copy number / Archive / Delete; footer removed, delete confirmation bar remains.
  - Trademark panel: lifecycle stepper (Filed, Published, Allowed for US, Registered), key-facts strip (status, next deadline, class, route), pill tabs, deadline cards with date chip + countdown pill.
  - Copyright panel rebuilt (screens/ip/CopyrightDrawer.jsx): thumbnail header, facts strip, tabs Details / Filing office / History, photo with Remove + Change, editable details (title, type, claimant, patch #, number, date), own deadlines list with Add deadline, Copyright Office record card, real history log, Archive. Copyright deadlines are NOT shown on the Deadlines tab or Overview.
  - Settings uses the same shell.

- IP Tracking pass 9, Overview: four action tiles under the summary (Overdue, Due in 30 days, Waiting for approval, Filing office gaps), each with count, one-line context and one action (send to counsel draft, approve, add missing renewals); a cleared tile shows "All clear". Separate "Waiting for approval" and "Filing office checks" panels removed (the US "needs USPTO key" note now lives only in Settings). Needs-attention groups capped at 4. Self-checked desktop by clicks; phone overflow check only.

- IP Tracking pass 10:
  - New Overview (screens/ip/IpOverview.jsx rewritten; previous version not kept in repo): hero sentence with "Send N to counsel", four stats beside it, "The year ahead" runway (Overdue column + 12 months, one tile per deadline, click opens the mark), "Up next" agenda (7 nearest + anything waiting approval, with Approve or progress pick), Portfolio (status bar, country chips that filter Trademarks, filing office gaps with Add renewals). Viewed on desktop only; buttons on it not clicked this pass.
  - Trademark and copyright side panels share components/ip/panel.jsx (PanelHead, Steps, Stat, PanelTabs, ConfirmBar, DateChip, DuePill): same header, progress line, four-fact strip (Status, Next deadline, Type, fourth fact), tab names (Overview / Filing office / History), section order (deadlines before details), deadline card style, delete bar, 640px width. Copyright panel clicked through on desktop; trademark panel viewed.

- IP Tracking pass 11 (testing agent iteration_9: all passed, no bugs; later tweaks self-checked on desktop):
  - Overview: a KPI-cards + donut redesign was rejected by the user ("worse") and reverted to the hero + "The year ahead" runway + "Up next" + Portfolio design. Then refined: clickable note chips in the hero (waiting for approval, filing office gaps), shorter runway, Up next capped at 6 with Show more, new Copyrights thumbnail card under Portfolio (opens the copyright panel).
  - Side panels redesigned again as one record layout shared via components/ip/panel.jsx: title bar with next-deadline chip; left rail (artwork with change/remove on hover, status, vertical progress, key facts, last change); main column with underline tabs (Overview / Filing office / History, plus Mark and goods for USPTO-rich marks); every Overview tab starts with a filing office banner, then Deadlines, then Details. Word marks show the mark text as artwork. Width 900px; rail stacks on top on a phone.

- IP Tracking pass 12 (self-checked by clicks on desktop; phone: overflow check on Overview and Deadlines only; no testing agent after iteration_9):
  - One shared deadline row (DeadlineRow in components/ip/bits.jsx) used on Overview "Up next" and the Deadlines tab: date tile, mark, Approve button or progress pick, countdown pill.
  - Toolbars aligned: count, Export and view toggle sit together on the right on Trademarks and Copyrights. Copyrights list has a sortable Patch # column, and search covers patch numbers.
  - Every trademark now has a sample attorney (China marks: invented placeholder "Li Wei, Sample China IP Agency").
  - Overview: runway months with deadlines are wider and empty months narrow, tiles sit side by side (up to 6); hero has a progress bar with clickable counts (not started / sent to counsel / filed).

- IP Tracking pass 13, Overview redone as a board (screens/ip/IpOverview.jsx): slim summary strip (headline sentence + 4 clickable numbers); "Open deadlines" board with four columns (Needs approval, Not started, With counsel, Filed), one card per open deadline, each card's button moves it to the next step (Approve, Send to counsel via draft dialog, Mark filed, Mark done), 4 cards per column with Show more, "Send all" on Not started; below: Portfolio and Copyrights cards kept. The hero + runway + Up next design was replaced. Self-checked by clicks on desktop; phone: stacks, no overflow. No testing agent.

- IP Tracking pass 14, Overview rebuilt from the user's picks (to-do list + charts and numbers + calendar; keep headline sentence, year strip, board columns; minimal-to-balanced): Hero (headline, note chips, Send to counsel, progress bar, 4 numbers), "The year ahead" strip where clicking a month (or Overdue) filters the to-do, "To do" panel with List / Board switch (list = shared DeadlineRow, board = four step columns with move-along buttons), Portfolio card. Copyright thumbnails card removed from Overview. Self-checked by clicks on desktop; phone: overflow check only. No testing agent.

- IP Tracking pass 15, Overview refine: hero more compact, the four numbers each have an icon and sit in a tighter 2x2; picked month tints its column in the year strip; with a month picked the to-do footer offers "Send N to counsel" for that month; month hint hidden on phone. Self-checked desktop by clicks; phone viewed.

## Known limits / mocked
- Everything is MOCKED sample data. Style names beyond the three in the user's screenshots, colours, dates, messages, measurements and components are invented.
- Product images are drawn SVG placeholders tinted per colorway, not real photos.
- Settings changes are display only: e.g. switching a stage-gate check off does not change the Move button; seasons added are not offered in the season picker. Rename opens a toast only.
- The Messages tab and the per-style Messages panel (drawer / product page) use separate sample threads; a message sent in one does not appear in the other.
- Not built from the real app: Messages "By style / By collection" grouping, Line Sheet Status filter, Tech pack References and Revisions sections.
- Project/Owner/Factory/Designer filters, Save view, More filters, column sorting, bulk select from the real app are not in the mockup.

## History
- The Inbound Planner mockup (Overview, Recommendations, Groups table, Bid & award comparison, Settings with Locations/Grouping/Suppliers/Forwarders/Quote inbox/Automation) went through several restyles (v1 slate, v2 "Kayden" serif, v3 Goorin house style) and was removed when the user chose to replace it. It is recoverable via the platform's rollback.

## Backlog
- P1: real product photos in place of drawn placeholders (user to supply).
- P1: one shared message store so inbox and per-style panels stay in sync.
- P2: Tech pack References + Revisions sections, PDF preview layout.
- P2: Line Sheet inline editing, column chooser, status filter.
- P2: Dev List extras (project/designer/factory filters, saved views, bulk actions, sortable columns).
- P2: make Settings drive the rest (stage gates, seasons, collections).
