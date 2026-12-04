# Dev log: implement the prototype

Draft v0, AI-assisted, pending security expert review.

Log as it happens, not at the end. Do not fix the rules quietly: if `docs/HANDOVER.md` has no answer, or you leave it, write a row. The log is the evidence of how easy the handover was, so an honest gap is more useful than a clean result. Do not edit `docs/HANDOVER.md`.

Types:
- **question:** the rules had no answer (`[MISSING]` or not covered), or you had to read the prototype code to answer.
- **deviation:** you left a rule, or made your own choice because nobody answered in time.
- **rework:** something already built had to change because of a rule you found or a rule that was clarified.

## Hours available

Stated up front, before you start: half day (~4h), set 2026-12-04. Timebox: Must slices 1-2 first; slices 3-4 only if time remains.

## Slices

| # | Slice | Status (done / partly / not started) | Hours spent |
|---|---|---|---|
| 1 | Frame, alert list, case file (Must) | done | ~1.5h |
| 2 | The decision (Must) | done | ~1h |
| 3 | Severity filter and sort (Should) | done | ~0.5h |
| 4 | Linked alerts popup (Could) | done | ~0.5h |

## Log

| # | date | type (question / deviation / rework) | what happened | HANDOVER section | how it was resolved |
|---|---|---|---|---|---|
| 1 | 2026-12-04 | question | Q1: one class for origin marks — panel uses `proto-helper`, modal uses `proto-origin`. Which single class should the new screen use? | 1 Component map | Asked the owner in `docs/handover/QUESTIONS.md` (Q1). Answer 2026-12-04: one class — `proto-origin` — in the panel and the modal. |
| 2 | 2026-12-04 | question | Q2: icon rule — are icons allowed at all, and if so from which set, where, with what accessibility requirement? | 1 Component map | Asked the owner in `docs/handover/QUESTIONS.md` (Q2). Answer 2026-12-04: no icons in v0, text marks only. |
| 3 | 2026-12-04 | question | Q3: `Stack` gaps beyond 3/5 and spacing above `spacing-09` — apply the copy-Carbon-value rule, or stop and ask per case? | 4 Spacing | Asked the owner in `docs/handover/QUESTIONS.md` (Q3). Answer 2026-12-04: option (a) — copy Carbon's value, comment the source, log each new token. |
| 4 | 2026-12-04 | question | Q4: type roles beyond the six (e.g. code/monospace for IPs and identifiers) — new role, and which Carbon token? | 5 Type | Asked the owner in `docs/handover/QUESTIONS.md` (Q4). Answer 2026-12-04: body role for everything in v0; code role deferred to later. |
| 5 | 2026-12-04 | question | Q5: theme — is white the only theme for v0, or is dark/another theme in scope for this build? | 6 Color and theme | Asked the owner in `docs/handover/QUESTIONS.md` (Q5). Answer 2026-12-04: white only. |
| 6 | 2026-12-04 | question | Q6: loading state — does the new screen load like the prototype (no state needed), or is there runtime loading needing a pattern? | 7 States | Asked the owner in `docs/handover/QUESTIONS.md` (Q6). Answer 2026-12-04: load like the prototype, no loading state. |
| 7 | 2026-12-04 | question | Q7: page-level error when the alert data itself fails — layout, text, retry action? Closest thing to a true stopper. | 7 States | Asked the owner in `docs/handover/QUESTIONS.md` (Q7). Answer 2026-12-04: mirror the per-alert pattern at page level — error notification in the detail panel with the reason, no retry in v0. |
| 8 | 2026-12-04 | question | Q8: labelling a live (non-recorded) response — confirm v0 stays recorded-only, or specify the live label text, tag type, and `meta.source` use. | 7 States | Asked the owner in `docs/handover/QUESTIONS.md` (Q8). Answer 2026-12-04: recorded only in v0; live labelling deferred, not decided. |
| 9 | 2026-12-04 | deviation | D1: AI-ready = a recorded fallback response exists and validates (research R1). All 15 fallbacks present, so every alert is AI-ready on current data. | 7 States | Pre-authorized in plan; implemented in page load + `initialDraft`; verified 15/0 on first load. |
| 10 | 2026-12-04 | deviation | D2: tab, filter, sort, drafts and decisions live in client state only and reset on reload (research R2). | 3 Layout | Pre-authorized in plan; implemented with `useState` in triage-app; verified by reload returning to 15/0. |
| 11 | 2026-12-04 | deviation | D3: no-response failure reason is the load-failure message, else the literal "unknown reason" (research R3). | 7 States | Pre-authorized in plan; implemented in alert-detail; reason verified via simulation, literal path code-verified only. |
| 12 | 2026-12-04 | deviation | D4: linked-alerts table columns are id/source/time/title/reason (research R4). | 1 Component map | Pre-authorized in plan; implemented in linked-alerts-modal; verified 3-row table for alert-011. |
| 13 | 2026-12-04 | deviation | D5: HANDOVER severity colors win over the spec paraphrase (research R5). | 6 Color and theme | Pre-authorized in plan; implemented via SEVERITY_TAG in triage-state. |
| 14 | 2026-12-04 | deviation | D6: Q1–Q8 owner answers applied throughout (single `triage-origin` class, no icons, copy-Carbon-value with source comment, body role for code-like values, white only, build-time load, page-error mirror, recorded-only labelling). | 1, 4, 5, 6, 7 | Owner go-ahead "choose, log it, go on"; verified per quickstart walkthrough. |
| 15 | 2026-12-04 | deviation | D7: no-response error state implemented although unreachable on current data (all 15 fallbacks present). | 7 States | Pre-authorized in plan; verified via temporary fallback rename + rebuild, file restored immediately. |
| 16 | 2026-12-04 | deviation | Header link: HANDOVER cites `/prototype`; new route uses href `/triage` with name "Alert Triage". | 1 Component map | Own choice, no covering rule; logged and continued per owner go-ahead. |
| 17 | 2026-12-04 | deviation | Accordion content unspecified: "View more" expands to "More evidence" (remaining evidence) plus "All alert fields" (raw_payload values with `(payload)` marks). | 3 Case file | Own choice; logged and continued per owner go-ahead; verified on alert-010. |
| 18 | 2026-12-04 | deviation | Alerts without linked entries show "No linked alerts." and offer no "View all" button (rather than opening an empty modal). | 3 Linked alerts | Own choice; logged and continued per owner go-ahead; verified on alert-004. |
| 19 | 2026-12-04 | deviation | Page-level error title text "Could not load alerts" (Q7 authorized the mirror pattern, not the title). | 7 States | Own choice; logged and continued per owner go-ahead; code-verified only, simulation skipped as optional per quickstart §2.5. |
| 20 | 2026-12-04 | rework | No-response detail first shipped without the decision form; quickstart §3.2 requires the blocked Apply (reads "Apply", primary, disabled). Added the form/record block to the no-response branch of alert-detail. | 7 States, 2 Actions | Fixed same session; re-verified via simulation (Apply disabled, "Choose an action", unticked box). |
| 21 | 2026-12-04 | deviation | DismissibleTag (selected severity filter) gets `title="Clear filter"` as the accessible name for its X. | 1 Component map | Own choice: HANDOVER says "its X clears the filter" but names no accessible label; logged and continued per owner go-ahead. |
| 22 | 2026-12-04 | deviation | No-recorded-response form offers Reject only (Accept/Modify not offered): Accept would record "Recommended action approved" with no recommendation existing — an invented result. | 8 Do and don't + ADR-07 | Review-verified option (a), least-invasive (`choices={["Reject"]}` on the no-response form; apply gate and disabled-Apply behavior unchanged); logged and continued per owner go-ahead ("choose, log it, go on"). |
| 23 | 2026-12-04 | question | E2E (D1) reported the page-level error state as unreachable because `npm run build` fails first (`app/concepts/concepts-data.ts` reads eval-set.json at module level). Did not reproduce here: build passes, `/triage` and `/concepts/*` prerender (eval-set.json present). The module-level read stays a latent fragility. | 7 States | Gap logged, not fixed: the concepts route is out of scope for this slice; needs an owner/ADR call on whether to harden concepts-data or accept the coupling. |
| 24 | 2026-12-04 | question | `ContainedListItem onClick` stays mouse-only (inherited from the prototype pattern). Keyboard activation rework? | 1 Component map | Left as-is (review-verified); needs an owner/ADR call before any keyboard rework. |

## Prototype code: kept / changed / rewritten

| File or area | Kept / changed / rewritten | Why |
|---|---|---|
| Frame, queue, case file, decision form, linked modal (`app/triage/`) | rewritten from HANDOVER | `app/prototype/` was archived to `app/prototype.zip` and never read; every triage component is new code written against HANDOVER sections, not adapted from prototype code. |
