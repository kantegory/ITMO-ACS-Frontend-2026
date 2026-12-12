# Design

## Context

The instructor README, linked report template and Vue manual were preserved and reviewed on 08.11.2026. The existing student hierarchy and recipe-site subject are retained. The complete local input ledger and detailed plan are in the parent workspace at `plans/frontend/2026-11-08/`.

## Decisions

- Keep a complete independent folder for each homework so every submission runs and can be reviewed on its own.
- Base HW2 on lab1. Carry its accessibility improvements into the separate HW3 and HW4 snapshots. Vendor the runtime assets used by the static pages.
- Apply semantic CSS tokens to both custom styles and Bootstrap interaction states. Resolve the theme before first content display; persist explicit choices and honor system changes.
- Use one external SVG symbol sprite with accessible control names and decorative icon instances.
- Follow the Vue manual's notes example with component props, layout slot, lazy route, Axios DI and persisted Pinia. Correct the manual's single-object POST assignment and native-only form-reset mistakes.
- Record actual browser results. The optional game replay script is disclosed as syntax-checked; the original 72 exercises were completed through normal game input and native success checks.

## Validation

All 72 learning exercises were accepted. The PDF was rendered and every page visually checked. Independent Chromium/Firefox integration runs passed 50 checks across HW2–HW4. Lighthouse scored all seven HW2 pages at 100; Firefox DevTools backend results retain one focusable-tabpanel warning. Additional page/theme and interactive-state audits are saved with their incomplete results. All 17 sprite symbols rendered in both browsers. HW5 passed 11 component/HTTP tests, eight browser scenarios and its production build. Separate specification and quality reviews approved all submissions.

## Limits

The static recipe-site forms demonstrate client behavior. The Vue example uses a local educational API and fixed user 1. External game selectors may change, and automatic accessibility checks do not establish a full manual screen-reader certification. Each report distinguishes observed results from these limits.
