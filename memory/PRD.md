# Inbound Planner – UI Mockup

## Original problem statement
need nicer UI mock up for this inbound planning app, it is supposed to help us consolidate manage inbound freight, bid and award, automate, only need inside design, looking for something clean, modern organized and premium
(User choices: all 5 screens; light and airy; "I just need the skin not a working app, but use best UI/UX"; clickable with sample data.)

## Architecture
Frontend-only React mockup (no backend use). framer-motion + lenis. Sample data in `src/data/mock.js`. Screens in `src/screens/`, shared parts in `src/components/planner/`.

## User personas
Inbound/logistics planners and admins at the brand (Goorin OS users).

## Core requirements
Inner content area only (no ERP sidebar/top bar), clean premium light UI, screens: Overview, Recommendations, Groups, Bid & award, Automation.

## Implemented (2026-12-09)
- Header with masked title reveal, Fulfil sync state, export/optimizer actions, live activity ticker, sticky animated tabs
- Overview: count-up KPIs, 5-stage pipeline, status mix bar, expandable Needs attention, cargo-ready dates
- Recommendations: search/filters/risk toggle/sort, cards with segmented container-fill meter, accept/reject/undo
- Groups: 6-stage board with move-forward, table view
- Bid & award: RFQ list, side-by-side quotes, score, on-time check, award/unaward
- Automation: When/If/Then rules with toggles, grouping sliders, equipment chips, forwarder panel, activity log
- Responsive down to 390px

## Backlog
- P1: PO review drawer, packing-list upload screen, rule builder modal
- P2: Dark mode variant, drag-and-drop on board

## Redesign v2 (Dec 2026): "Kayden" warm editorial luxury
- New look: ivory paper (#FBF9F5), deep forest green (#1A2E26), brass (#BFA15F), Cormorant Garamond serif headings, Plus Jakarta Sans body, JetBrains Mono figures.
- Palette applied by overriding slate/indigo/emerald/rose/amber in tailwind.config.js plus tokens in App.css.
- Removed at user request: large hero headline, intro paragraph and activity marquee (Ticker.jsx deleted). Replaced by a compact brand bar and a serif page title per tab.
- Top pill tabs kept. New logo mark + favicon.svg. Still a static clickable mockup with sample data, no backend.
- Verified by screenshot: Overview, Recommendations, Bid & award (desktop). Groups, Automation and mobile not re-checked after the re-skin.

## Redesign v3 (Dec 2026): Goorin OS house style (supersedes v2 "Kayden")
- User asked for the planner to blend with the existing Goorin OS product (reference screenshot of the Development page).
- Lexend type, neutral white/grey surfaces, black primary buttons, coral (#F0624D) accent, green gradient progress bars, grey segmented tabs with white active tab.
- Added Shell.jsx: static replica of the Goorin OS dark sidebar and top bar (desktop only, non-clickable) so the planner is shown in context. The "GOORIN OS" wordmark is text, not the real logo file.
- Page header is now "Inbound Planner" title + one-line description + actions. Serif "Kayden" branding removed.
- Screenshot-checked: all five tabs on desktop, Overview at 390px mobile. Still a static clickable mockup, no backend.

## Refinement v3.1 (Dec 2026)
- Removed the Goorin OS sidebar/top bar replica (Shell.jsx deleted): user only needs the inner page.
- Fixed cramped Overview at mid widths: pipeline cards now 1/2/3/5 columns (5 only at xl), labels truncate instead of clipping, number badges no longer squash, header actions drop under the title below xl.
- Screenshot-checked Overview at 1920, 1100 and 760px. Other tabs not re-checked at mid widths.

## Refinement v3.2 (Dec 2026)
- Groups: kanban board replaced by a table matching the user's reference (stage filter tabs with counts inside the panel; columns Group, Stage, Next step, Supplier and lane, Cargo-ready, CBM, Updated; inbox status + "Start from packing list" above). Clicking a row moves the group to its next stage (sample behaviour).
- Bid & award: four quote cards replaced by one side-by-side comparison table (best transit / free time highlighted, awarded column tinted).
- Overview pipeline: 5 across from lg, 2 across below (last card full width). Header actions inline from lg. Automation side panels sit side by side at mid widths.
- Screenshot-checked at 1920 and ~1100px: Overview, Groups, Bid & award, Automation. Bid table also at 390px (scrolls sideways). Final Groups column-width tweak not re-shot.

## Refinement v3.3 (Dec 2026): Overview + Settings
- Overview: pipeline stages linked with chevrons; status chips show count and share; Needs attention gets four count tiles (At risk POs, To award, Lists overdue, Expiring soon) above the expandable list and is wider than the cargo-ready list, which now uses date badges.
- Settings (tab renamed from "Automation"): left section nav with five sections: Automation rules + recent activity, Grouping rules (window, min fill, default CBM per unit) + Equipment and targets table, Forwarder panel table, Supplier contacts table (one missing email flagged), Inbox and Fulfil toggles. Files: screens/Settings.jsx, components/planner/settings/*.
- All settings values are sample data (forwarder/supplier emails are placeholders on .example domains).
- User shared their real group detail page (workflow steps, freight quotes, cargo, PO table) as FYI; a refined group detail page is offered but NOT built yet. Row click in Groups still just advances the stage.
- Screenshot-checked at 1400px: Overview and all five Settings sections. Mobile not viewed; final label/CBM-field tweak not re-shot.

## Refinement v3.4 (Dec 2026)
- Overview: new bottom row with "Volume becoming cargo-ready" stacked bar chart (CBM per week, on time vs at risk, recharts) and "Container fill" summary (average fill on ocean loads, est. saving vs LCL, per-recommendation bars). File: components/planner/OverviewCharts.jsx. Weekly volumes after the first two weeks are invented sample figures.
- Settings nav regrouped to match user's real app: Planning (Locations, Grouping rules, Suppliers) and Inbound workflow (Forwarders, Quote inbox, Automation). New Locations section (selectable warehouse table, coral check + left bar, live "N locations selected · N destinations"). Two warehouses (I3PL - Wholesale, HQ - 583 figures) are invented sample rows.
- NOT built from user's real settings list: Field mapping, Email templates, Quote scoring, Fulfil shipment. Group detail page also still not built.
- Screenshot-checked at 1400px: Overview lower half, Settings > Locations (toggle verified). Mobile not viewed.

## Refinement v3.5 (Dec 2026): Overview rebuilt (compact, action first, more visual)
- Layout now three rows that fit about one desktop screen: (1) dark "Today · 3 things need you" panel with coral glow and one-click Review / Award / Remind, next to four KPI tiles (Eligible POs, In recommendations, Average fill, Est. saving); (2) slim connected 5-stage pipeline with status bar and chips; (3) weekly cargo-ready volume chart next to the next four cargo-ready dates.
- Removed from Overview: big KPI strip, accordion attention list, count tiles, Container fill panel (its two headline numbers moved into the KPI tiles), 42% ring, "At risk" KPI (now the first action).
- Fixed sideways overflow on phones (page width verified 390px).
- Screenshot-checked at 1400, 1024 and 390px; Award button navigation verified. Last mobile text-wrap tweak on the action rows not re-shot.

## Refinement v3.6 (Dec 2026)
- Overview "Today" panel changed from black to white (user: the dark panel doesn't fit). Soft coral glow, coral "3", action rows as white cards with a coloured left edge; first action uses the black button, the others outlined. Rest of Overview unchanged from v3.5.
- Screenshot-checked at 1400px and 390px.

## Refinement v3.7 (Dec 2026): Overview detail pass
- KPI tiles: number sits under the label, each tile has a small visual at the bottom (POs by warehouse bars, coverage bar, fill cells, saving split).
- Today panel: "Next deadline Dec 11 · in 2 days" chip, plus an "Also ready: 14 recommendations to accept" link under the three actions.
- Pipeline: "42% of POs grouped" mini bar in the header; coral "1 overdue" / "2 to award" tags on the stages that need action.
- Volume chart: three headline figures above the bars (total CBM, at-risk CBM, busiest week). Cargo-ready rows show "in Nd" on the right.
- Screenshot-checked at 1400px; phone width verified no sideways overflow (not viewed).

## Refinement v3.8 (Dec 2026)
- Tab bar bug fixed: earlier restyle had silently not applied (cream pill track). Now grey track (#EFEFEF), white raised active tab with bold label, coral round count badges with white text (user's reference style). Verified by testing agent (iteration_1.json, 100% pass) before the coral badge colour change; badge colour screenshot-checked after.
- Overview simplified with one type scale and equal padding: slim 4-number strip; "Needs you today" (3 actions) + "Next cargo-ready" (3 rows); pipeline (5 stages, coral tags where action is needed). Removed: glow, headline, deadline chip, KPI visuals, status bar row, weekly volume chart (OverviewCharts.jsx deleted).
- Then added back "a little more": Container fill (4 ocean loads with fill bars) + "Done for you" (recent automation activity, links to Settings).
- Screenshot-checked at 1400px; 390px verified no sideways overflow.
