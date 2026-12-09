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

## Known limits / mocked
- Everything is MOCKED sample data. Style names beyond the three in the user's screenshots, colours, dates, messages, measurements and components are invented.
- Product images are drawn SVG placeholders tinted per colorway, not real photos.
- Libraries, Projects, Messages, Settings tabs and Line Sheet show a "not part of this mockup" note.
- Project/Owner/Factory/Designer filters, Save view, More filters, column sorting, bulk select from the real app are not in the mockup.

## History
- The Inbound Planner mockup (Overview, Recommendations, Groups table, Bid & award comparison, Settings with Locations/Grouping/Suppliers/Forwarders/Quote inbox/Automation) went through several restyles (v1 slate, v2 "Kayden" serif, v3 Goorin house style) and was removed when the user chose to replace it. It is recoverable via the platform's rollback.

## Backlog
- P1: real product photos in place of drawn placeholders (user to supply).
- P1: Line Sheet screen; Messages tab; Projects tab.
- P2: Dev List extras (project/designer/factory filters, saved views, bulk actions, sortable columns).
- P2: Tech pack PDF preview layout, Revisions history, References section.
- P2: Libraries and Settings tabs.
