
# Tasks

## File Map

- Create: `homeworks/K3441/Меньшенин Евгений Андреевич/hw2/evidence/lighthouse-before-after/{before,after}.{json,html,png}` and `run.json`.
- Modify: `homeworks/K3441/Меньшенин Евгений Андреевич/hw2/REPORT.md`.
- Optional capture helper: `homeworks/K3441/Меньшенин Евгений Андреевич/hw2/tests/lighthouse-before-after.cjs`, only if needed for reproducibility.
- Create for Task 2: `homeworks/K3441/Меньшенин Евгений Андреевич/hw2/evidence/lighthouse-before-after/{search,login,register,recipe,profile,community}/{before,after}.{json,html,png}` and per-page `run.json`.
- Append dated scope clarification: canonical and planning-mirror `proposal.md` and `design.md`, preserving original Task 1 contract/history.
- Planning mirror: `/Users/mezhendosina/yeba/plans/frontend/2026-12-12/tasks.md`.

## Global Constraints

- Only confirmed site inputs: `/Users/mezhendosina/yeba/artifacts/frontend/2026-12-12/hw2-lighthouse-before-after/{before,after,inputs.json}`. Additional confirmed request/report context: `/Users/mezhendosina/yeba/artifacts/frontend/2026-12-12/hw2-other-pages-a11y/{request.json,current-report.md,main-page-run.json}`. Preserve inputs, attachments, production files and all old/main-page evidence byte-for-byte; report failures without fixing production code.
- Task 1 audits `index.html`; scope addendum dated 12.12.2026 adds Task 2 for `search.html`, `login.html`, `register.html`, `recipe.html`, `profile.html`, `community.html`. Audit Accessibility with Lighthouse 13.6.0 and Chromium 151.0.7922.34; identical desktop settings for every before/after pair: mobile false, 1440 × 1000, deviceScaleFactor 1, screen emulation enabled, throttlingMethod provided.
- Accept baseline only after required Bootstrap, icons, fonts and other resources load and apply. Any replacement resource must be the identical version, transparently documented; otherwise stop with a blocker.
- Save original Lighthouse JSON/HTML and actual browser PNG captures. Never alter scores, composite screenshots or impose a target score. Date the new Russian report section by the actual run, 12.12.2026 or later; retain 08.11.2026 results separately.

## 1. Fresh Lighthouse evidence and report

Interfaces:
- Produces: `evidence/lighthouse-before-after/{before,after}.{json,html,png}` plus `run.json`, consumed by relative links in HW2 `REPORT.md`; no shared code API.

- [x] 1.1 Serve both confirmed snapshots over local HTTP; record input provenance and hashes of existing evidence. Verify baseline resource responses, applied Bootstrap styles and loaded icon/font faces. Verify: inspect browser network/errors, computed styles and font loading; save checks in `run.json`; stop if a valid baseline cannot be established.
- [x] 1.2 Run the paired audits with identical settings; save original JSON/HTML, then open each HTML report and capture an unedited PNG showing the readable Accessibility category and score. Record timestamps, origin commits, commands, URLs, tool/browser versions, effective settings and resource checks in `run.json`; add the optional helper only if useful. Verify: JSON parses, both reports identify Lighthouse 13.6.0 and equal environment/settings; visually inspect both PNGs and compare displayed scores with JSON/HTML.
- [x] 1.3 Add a dated Russian section to HW2 `REPORT.md` with embedded PNGs, links to JSON/HTML/run metadata, actual scores, failed audit IDs, warnings and a concise comparison. State that only the main page was re-audited and automatic Accessibility has limits. Verify: all relative links resolve; every value agrees with the fresh JSON; November results remain intact.
- [x] 1.4 Verify delivered evidence together and preserve the original site/old evidence. Verify: browser opens both PNGs and HTML reports; compare old-evidence hashes and the bounded VCS diff; only the named new evidence, report and optional helper changed. Stop/checkpoint: both complete, readable report sets and metadata match the report, or return the concrete resource/tool blocker without publishing an invalid comparison.

Ruling: CR-DJ1 full suite/build/typecheck/OpenSpec gate is outside this task-level review — finalization reviewer owns that gate; it remains pending, no implementation omission.

Ruling: CR-DJ2 fresh CDN availability and audit recapture are outside this review — the required genuine paired run is complete and its saved HTTP 200/font/style proof independently checked; changing future CDN state does not require rerunning it.

Ruling: CR-DJ3 other pages and interactive states are outside this comparison — the approved contract audits only the main page and the report states that scope explicitly.

Ruling: FCR-DJ1 preservation/OpenSpec checks belong to the separate gate-only reviewer — final review is Approved; this is verification ownership, with no implementation finding.

Ruling: FCR-DJ2 fresh CDN availability and audit recapture are outside the completed delivery — saved successful resource checks and genuine capture procedure establish this run; future availability is not an acceptance requirement.

Ruling: FCR-DJ3 other pages and interactive states are outside the approved main-page comparison — report states the actual scope and automated-audit limits.

Ruling: final verification scope uses focused evidence/report checks plus strict OpenSpec validation — approved design Decision5 and caller direction exclude a full application suite/build/typecheck for this evidence-only delivery; this resolves stale broader-suite wording in CR-DJ1 and the prior checkpoint.

## Scope addendum — 12.12.2026

- Actual follow-up request: “check other pages a11y”; same approved Lighthouse Accessibility method now covers the six remaining pages in Task 2. This dated extension supersedes index-only scope statements in proposal/design for Task 2; historical Task 1 results, rulings and main-page section remain valid for that earlier run.
- Checking only: record all actual current failures, warnings and limitations; no target score and no production fixes. Preserve every existing evidence file and the completed main-page section. Do not recapture index.html.
- Caller disposition remains: keep files reviewable and uncommitted; no commit, push or archive. Focused artifact verification plus strict OpenSpec validation replaces application build/full-suite work for this evidence-only extension.

Ruling: SR-1/CR-DJ planning baseline limitation is accepted by caller as a metadata limitation — exact prior untracked-text preservation cannot be independently established; do not infer or fabricate prior hashes. Review complete current proposal/design as the explicit user-authorized six-page scope extension; freeze all four current artifacts in dispatch/planning-current.sha256.json for subsequent passes. Product/main-page/old evidence preservation remains required against real immutable/hash evidence.

Ruling: PCR2-DJ1 historical untracked planning prose preservation remains independently unverifiable — caller accepts this disclosed metadata limitation, full current artifacts are reviewed Approved and frozen; no historical hashes are asserted.

Ruling: PCR2-DJ2 actual six-page audit outcomes/resources/screenshots remain pending implementation — Task 2 owns these checks; planning review claims no completed audits or scores.

## 2. Other six pages: paired Accessibility evidence and report

Interfaces:
- Consumes: confirmed `{before,after}/<page>.html` site snapshots and preserved main-page evidence; no shared code API.
- Produces: `evidence/lighthouse-before-after/<page>/{before,after}.{json,html,png}` plus per-page `run.json` for page in `search`, `login`, `register`, `recipe`, `profile`, `community`, consumed by the new six-row table and relative evidence links in HW2 `REPORT.md`; no shared code API.

- [x] 2.1 Establish provenance/preservation hashes for existing site, old audits and seven main-page evidence files; serve both confirmed snapshots and validate each of the six baseline/current pages has successfully loaded required CSS, JS, icon and text fonts. Verify: save per-page HTTP responses, computed styles/font checks and input hashes in each `run.json`; stop with page/resource-specific blocker if an authentic comparable baseline cannot be established.
- [x] 2.2 Capture all twelve genuine Lighthouse Accessibility reports with pinned identical browser/settings and save original JSON/HTML plus readable unedited browser PNGs under each page folder. Record actual timestamps, exact commands, URLs, versions/settings, provenance and resource checks in per-page `run.json`; optional existing capture helper extension only if useful. Verify: 12 JSONs parse, all page identities/tool versions/settings agree, scores/failures/warnings match original HTML, and visually inspect all 12 actual PNGs for readable category and scores.
- [x] 2.3 Append a dated Russian section to HW2 `REPORT.md` with exactly six page rows showing actual before/after scores, failures/warnings and links to every page’s JSON/HTML/PNG/run metadata; clearly identify default-page automatic-audit scope and manual/interactive-state limits. Verify: all 42 evidence links resolve, six rows match the corresponding original JSON, and November plus completed main-page sections are preserved without changing historical claims.
- [x] 2.4 Verify all six delivered pairs together without modifying website behavior or prior evidence. Verify: independent file/hash and link validation, focused report/audit consistency checks, all 12 PNGs open and remain readable, initial preservation manifest matches, and bounded `git diff --check` passes. Stop/checkpoint: six complete comparable pairs and honest report are ready for spec/code review, or report a concrete blocked page without inventing evidence; no production fixes, commits or recapture of prior evidence.

Ruling: T2-FONT — caller confirms auditing the unchanged actual snapshots. Before must load its declared Google Fonts; after intentionally omits the external text-font stylesheet and uses declared CSS system/serif fallbacks. Record computed/loaded fonts honestly; undeclared after text fonts are not broken resources and must not be injected. All declared CSS, JS and icon-font resources must load. Confirmed ruling: `/Users/mezhendosina/yeba/artifacts/frontend/2026-12-12/hw2-other-pages-a11y/caller-ruling-t2-font.json`. This supersedes any addendum requiring Manrope/Lora to load in both variants.

Ruling: T2-SR-DJ1 live recapture, manual accessibility, full application suite/build and strict OpenSpec validation are outside task-level spec review — saved audit evidence is verified; manual/interactive limits are disclosed, final reviewer owns the remaining focused artifact/OpenSpec gate.


Ruling: T2-CR-DJ1 live recapture/future CDN availability and manual or interactive accessibility are outside the completed saved-evidence scope — all twelve actual reports and recorded resource checks are verified; REPORT states automatic/default-state limits.

Ruling: T2-CR-DJ2 full application suite/build is excluded for this evidence-only extension by caller direction; fresh finalization reviewer owns focused artifact checks and strict OpenSpec validation — task-level gate is complete, final gate pending.

Ruling: T2-CR-DJ3 an enduring six-page capture helper is outside the required deliverables — helper is optional, all six genuine audit pairs and their commands/settings/provenance are preserved. Current temporary helper selects only the final four pages; restoring search/login selection is needed for repeating those pairs and is disclosed as a replay limitation, not a missing audit.

Ruling: FEXT-DJ1 aggregate integrity/preservation, final task consistency and strict OpenSpec validation belong to the separate final gate-only pass — the integration review is Approved; this is verification ownership with no implementation finding.

Ruling: FEXT-DJ2 live recapture/future CDN availability, repeated PNG rendering and manual/interactive accessibility are outside the completed saved-evidence integration scope — both task gates verified the saved PNGs/content, and REPORT states automatic/default-load limits.

Ruling: FEXT-DJ3 application suite/build/typecheck and optional helper expansion are outside this evidence-only extension — approved design Decision5, caller direction and existing T2-CR-DJ3 ruling apply; focused aggregate artifact/OpenSpec checks form the final gate.

## Review Focus

- CDN/font failure masquerading as baseline defects: task 1.1 checks responses, computed styling and loaded fonts; task 1.4 confirms the saved resource evidence before accepting the comparison.
- New screenshots or prose disagreeing with audit output: tasks 1.2–1.4 compare scores, failed audits and warnings against original JSON and inspect PNGs visually.

- Per-page resource failures or accidental reuse of index evidence: tasks 2.1–2.2 independently verify resources, final URL and page identity for all twelve audits.
- Missing/altered legacy evidence or report values: tasks 2.3–2.4 resolve all 42 links, compare every row to original JSON and compare start-manifest hashes byte-for-byte.

## Deferred

- none

## QA Notes

Historical Task 1 QA below records its completed main-page delivery. Completed Task 2 QA follows within this existing section.

**What was implemented:**

- Fresh original Lighthouse 13.6.0 Accessibility JSON/HTML and actual browser PNGs for before/after, with provenance and baseline resource proof in run.json.
- Dated Russian HW2 report comparison for 12.12.2026: 95 → 100, baseline color-contrast failure, no failed after audits or run warnings.

**Critical scenarios to test:**

- Open both embedded PNGs and linked original reports; readable Accessibility scores agree with JSON and report text.
- Confirm matching Chromium 151.0.7922.34 and desktop settings 1440 × 1000, baseline required resource responses and applied fonts/styles.
- Confirm seven links resolve and all 46 old-evidence plus 26 site hashes remain unchanged against the immutable base.

**Edge cases and known limitations:**

- Automatic Accessibility covers only index.html; other pages, interactive states and manual accessibility checks are outside this comparison.
- Baseline favicon404 is disclosed; required resources loaded successfully, and both saved reports have no run warnings.
- No application behavior/dependency changes; focused artifact checks and strict OpenSpec validation are the final gate. Full application suite/build/typecheck and new audit capture are not required by approved design Decision5 and caller direction.
- Completed files remain reviewable and uncommitted on codex/complete-homeworks; no commit, push or archive requested.

**Test targets:**

- `homeworks/K3441/Меньшенин Евгений Андреевич/hw2/REPORT.md:51–70`.
- `homeworks/K3441/Меньшенин Евгений Андреевич/hw2/evidence/lighthouse-before-after/{before,after}.{json,html,png}` and `run.json` (entire evidence files).
- Final review and gate evidence: `openspec/changes/hw2-lighthouse-before-after/dispatch/finalization.evidence.md`.


### Task 2 QA — six additional pages, 12.12.2026

- Implemented: twelve original Lighthouse 13.6.0 Accessibility JSON/HTML reports and twelve actual readable 1440 × 1000 PNGs, six run.json files, six-row Russian REPORT append and 42 relative links.
- Actual scores: search94→100, login92→100, register93→100, recipe96→100, profile96→100, community92→100. Every before report fails only color-contrast; after reports have no failed automated audits. Lighthouse run warnings/runtime errors absent.
- Verified independently by spec/code reviewers: delivery hashes, 12 embeddedHTML/JSON matches, page identity/settings/source hashes, resource/font proof, 12 PNGs, 42 links, 79 preserved files and full frozenREPORTprefix, canonical/mirror tasks equality and bounded diffcheck. Task gate approved; no deferred issues.
- Fonts: declared before GoogleFonts loaded; after intentional CSSfallback state retained per T2-FONT. Declared required resources successful. Search/register audit network has disclosed favicon404 only, no required-resource blocker.
- Limits: default-load automatic audit only; manual and interactive accessibility untested. Optional temporary helper currently selects final4pages and requires restoring page selection to repeat search/login. Product and all prior main-page evidence unchanged; no commit/push/archive; task-owned server/browser stopped.
- Test targets: HW2 REPORT.md:91–108 and evidence/lighthouse-before-after/{search,login,register,recipe,profile,community}/{before,after}.{json,html,png},run.json. Task review evidence:dispatch/task-2.evidence.md. Fresh whole-change integration review Approved with no findings; final focused artifact/OpenSpec gate and final content identifiers are recorded in dispatch/finalization.evidence.md.
