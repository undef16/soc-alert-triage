# Tasks: Triage Flow Production Build

**Input**: Design documents from `specs/001-triage-flow-build/` (`plan.md` required, `spec.md` required for user stories, `data-model.md`, `research.md`, `quickstart.md` all present). No `contracts/` (internal UI screen on fake in-memory data — plan.md records the reason). Constitution (`.specify/memory/constitution.md`) is an unfilled template — no extra constraints.

**Tests**: None. No test script exists in this repo (`dev` / `build` / `start` / `lint` only) and the spec requests none. Verification is `npm run build` + `npm run lint` plus the manual `quickstart.md` walkthrough per slice.

**Organization**: Tasks are grouped by user story (spec priority order: US1 P1, US2 P1, US3 P2, US4 P3) so each story is independently implementable and testable. Greenfield route `app/triage/`; file layout per `plan.md` exactly.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no unmet dependencies)
- **[USn]**: Which user story this task belongs to. REQUIRED on story-phase tasks, forbidden elsewhere.
- Every task names its exact file path. Data-shape citations use data-model.md `Entity.field` form (shapes summarized, never redefined — `lib/schemas/` is the source of truth).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify branch, scaffold, data prerequisites, and Next 16 conventions before writing code.

- [x] T001 Verify branch `001-triage-flow-build`, empty `app/triage/` scaffold, and read-only data present (`data/alerts/eval-set.json`, `data/fallback/alert-001…015.json`, `data/wireframe/c-v3-extras.json`) — record result in `specs/001-triage-flow-build/tasks.md` context only, no code changes
- [x] T002 [P] Verify Next 16.4.6 App Router conventions in `node_modules/next/dist/docs/` (per `AGENTS.md`) and Carbon per-route CSS pattern against root `app/layout.tsx` before writing `app/triage/layout.tsx`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared rules module, token-scoped CSS, and route shell that every user story builds on. No story work begins until this phase is complete.

- [x] T003 [P] Create shared rules in `app/triage/triage-state.ts`: `CHOICES` order (Accept, Reject, Modify), `KIND` button map, `SEVERITY_TAG` map (Critical red / High magenta / Medium purple / Low blue per research R5), result-tag map incl. `outline` no-response and `cool-gray` recorded-response, `canApply` gate (data-model.md `Draft.choice`, `Draft.customText`, `Draft.ticked`), sort comparators with response-less-last (data-model.md `TabState.sort`), `initialDraft` (Accept pre-chosen iff recorded response exists, research R1)
- [x] T004 [P] Create token-scoped styles in `app/triage/triage.css`: `.triage-app` scope with only `var(--cds-*)` values, single origin-mark class for `[fake]` / `(payload)` / `(derived)` (data-model.md FakeExtras origin marks, research R10), section divider + heading roles and header stronger divider, type roles per HANDOVER (body-01 for values, no code role, research R11); any copied Carbon value gets a source comment (`@carbon/layout`, `@carbon/type`) plus a `docs/handover/DEV-LOG.md` deviation row (research R12)
- [x] T005 Create route shell in `app/triage/layout.tsx`: import Carbon ready CSS + `app/triage/triage.css`, wrap in `<Theme theme="white" className="triage-app">` (research R6, white-only per Q5); depends on T004 for the CSS file

**Checkpoint**: Foundation ready — `triage-state.ts` rules, `triage.css` tokens, and `layout.tsx` shell exist; user-story work can now begin.

---

## Phase 3: User Story 1 — View queue and case file (Priority: P1) 🎯 MVP

**Goal**: Frame + queue tabs + full case file on fake data; no decision capability yet.

**Independent Test** (from spec acceptance scenarios): open `/triage` on fake data — Needs-review/Done tabs show correct counts (15 / 0), detail prompts to select; select several alerts incl. one with linked extras (001, 003, 010, 011, or 012) and verify the five sections in HANDOVER §3 order with severity/title/time/status/recorded-response labels; simulate a missing fallback file and verify the row shows the `outline` "No recorded response" tag sorted last and the detail shows the error notification with the reason (or "unknown reason"), then restore the file; switch tabs and verify only decided alerts in Done with the same frame.

- [x] T006 [P] [US1] Implement server-side build-time load in `app/triage/page.tsx`: read `data/alerts/eval-set.json` + all `data/fallback/alert-*.json` + `data/wireframe/c-v3-extras.json`, validate responses against `TriageResult`, pass alerts/recorded-responses/extras to the client frame; page-level load failure renders the detail-panel error notification with the reason and no retry (research R7/R8); NO loading state, NO home-page link (plan deviation choice)
- [x] T007 [P] [US1] Build frame + tabs + empty states in `app/triage/triage-app.tsx`: Carbon `Header`, fixed frame with queue + detail panels scrolling independently, quiet footer `"Prototype. Recorded AI responses only."` (research R9), Needs-review/Done tabs with counts and controlled selection rendering only the active panel, `TabState` client state (data-model.md `TabState.selectedId`, `TabState.tab`, `TabState.decisions`, `TabState.drafts`), nothing-selected Tile prompt, empty-list `"No alerts in this view."`
- [x] T008 [P] [US1] Build queue rows in `app/triage/alert-list.tsx`: severity `Tag` + time/result line + title + linked count, selected-row mark with accessible "Selected" marker, long-title wrap, per-row status tags ("AI ready" teal / "Needs review" high-contrast / no-response `outline`), recorded-response `cool-gray` tag (data-model.md `Alert.id`, `Alert.source`, `Alert.timestamp`, `Alert.title`, data-model.md `RecordedResponse.severity`, data-model.md `RecordedResponse.meta`)
- [x] T009 [US1] Build case-file sections in `app/triage/alert-detail.tsx` in fixed HANDOVER §3 order (header with stronger divider → alert details → what happened → context → linked alerts → recommendations), label-above-value fields, origin marks on every non-source value, §7 placeholders for missing extras (`"No context data for this alert."`, `"None."`, `"No linked alerts."`, `"None for this alert."`, review reasons `"None"`) (data-model.md `Alert.raw_payload`, data-model.md `RecordedResponse.summary`, `RecordedResponse.evidence`, `RecordedResponse.classification`, `RecordedResponse.confidence`, `RecordedResponse.recommended_action`, `RecordedResponse.needs_human_review`, `RecordedResponse.review_reasons`, `RecordedResponse.other_measures`, FakeExtras detail entries + per-alert linked summary)
- [x] T010 [US1] Implement no-response + page-error states in `app/triage/alert-detail.tsx` wired from `app/triage/page.tsx`: no recorded response → row `outline` tag sorted last (all 15 fallbacks present so verify via temporarily renamed fallback file, restore afterwards per `quickstart.md` §2.4) and detail `InlineNotification kind="error"` titled `"No recorded response"` with reason or literal `"unknown reason"` (research R3), never an invented result; no icons anywhere, ✓/✗ text-only (research R11)

**Checkpoint**: US1 fully testable alone — readable queue + case file for all 15 alerts, error states implemented (simulated), zero decision UI.

---

## Phase 4: User Story 2 — Decide on an alert (Priority: P1) 🎯 MVP

**Goal**: Accept / Modify / Reject form with apply gate, Needs-review→Done transition, decision record replacing the form.

**Independent Test** (from spec acceptance scenarios): open an AI-ready alert — Accept pre-chosen, tick unticked, button reads "Accept"; simulated no-response alert — nothing chosen, button reads "Apply" disabled; decide three alerts three ways (Accept; Modify with custom text via tertiary button; Reject via danger button) — each leaves Needs review at once, stays selected, form replaced by decision record ("Moved to Done" on Needs-review tab), counts update; revisit a decided alert — record shows, no second decision possible; blocked cases (unticked, empty Modify text) keep Apply disabled with no invented error.

- [x] T011 [P] [US2] Build action form in `app/triage/action-controls.tsx`: `Dropdown type="inline"` with Accept/Reject/Modify order + per-action captions, `"Custom action"` TextInput for Modify only, `"I reviewed the evidence"` checkbox always starting unticked, button label naming the choice (`Accept`/`Modify`/`Reject`, `Apply` only while nothing chosen), `KIND` map (Accept primary, Modify tertiary, Reject danger, nothing-chosen primary-disabled), `canApply` gate from `app/triage/triage-state.ts`, unique `idPrefix` per form instance + accessible names (data-model.md `Draft.choice`, `Draft.customText`, `Draft.ticked`)
- [x] T012 [US2] Implement Apply transition + decision record in `app/triage/alert-detail.tsx`: on Apply the alert leaves Needs review at once and stays selected, form replaced by record (result `Tag` + ✓/✗, approved/rejected action text, tick confirmation, time, `"Moved to Done"` while on Needs-review tab), no second decision possible (data-model.md `DecisionRecord.result`, `DecisionRecord.actionText`, `DecisionRecord.tickConfirmed`, `DecisionRecord.decidedAt`, `DecisionRecord.movedMarker`)
- [x] T013 [US2] Wire queue counts + Done tab + no-re-decide in `app/triage/triage-app.tsx`: `TabState.decisions` / `TabState.drafts` updates on Apply, per-tab counts refresh, Done tab shows decided alerts with result labels, `"View more"` accordion resets to closed on each selection (data-model.md `TabState.decisions`, `TabState.drafts`, data-model.md `DecisionRecord.result`)

**Checkpoint**: US1 + US2 deliver the MVP — end-to-end triage (read → decide → Done) on fake data with in-memory state.

---

## Phase 5: User Story 3 — Filter by severity and sort (Priority: P2)

**Goal**: Severity filter + three sort orders inside the active tab; filter clears on tab switch, sort stays.

**Independent Test** (from spec acceptance scenarios): pick each severity filter — only that severity shows, filter shows selected state with clear path (`DismissibleTag` X + ghost "Clear filter"), visible count reflects the active tab; switch tabs — filter clears, sort order stays; cycle Severity / Newest first / Oldest first in each tab + filter combo — Severity orders highest-first then oldest-first with response-less last, newest/oldest order by time.

- [x] T014 [P] [US3] Build severity filter in `app/triage/alert-list.tsx`: per-severity counts inside the active tab, selected/unselected/clear states + group label (`DismissibleTag` X + ghost "Clear filter"), visible count reflecting the active tab (data-model.md `TabState.severityFilter`, data-model.md `RecordedResponse.severity`)
- [x] T015 [P] [US3] Build sort comparators in `app/triage/triage-state.ts`: Severity (highest first, then oldest first, response-less last in every order) / Newest first / Oldest first by time, alert count beside the control (data-model.md `TabState.sort`, data-model.md `Alert.timestamp`)
- [x] T016 [US3] Wire filter + sort interaction in `app/triage/triage-app.tsx`: filter and sort apply inside the active tab + filter combo, tab switch clears `severityFilter` and keeps `sort`, selection does not disturb the filter (data-model.md `TabState.tab`, data-model.md `TabState.severityFilter`, data-model.md `TabState.sort`)

**Checkpoint**: US1 + US2 + US3 work independently — faster queue navigation with no change to decisions.

---

## Phase 6: User Story 4 — Linked-alerts popup (Priority: P3)

**Goal**: "View all" opens the large linked-alerts modal (reason → table → decide form), single primary action in the modal footer, cancel loses nothing.

**Independent Test** (from spec acceptance scenarios): from an alert with linked alerts open "View all" — large `ComposedModal` shows link reason → linked table → `"Decide <id>"` form without its own second apply button, footer Cancel (secondary) + action-named apply only; with modal open the panel form renders with `showApply={false}` (exactly one usable primary action); decide from inside the modal, then cancel-path from another alert with no state change; open from a decided alert — record shows, footer apply gone; alerts without linked entries show `"No linked alerts."` and the modal behavior follows the logged HANDOVER-grounded choice.

- [x] T017 [US4] Build linked-alerts modal body in `app/triage/linked-alerts-modal.tsx`: large `ComposedModal` with own `idPrefix`, body order link-reason → table (columns id / source / time / title / reason, research R4 deviation) → `"Decide <id>"` form rendered with `showApply={false}`, footer Cancel (secondary) + action-named apply only, single `proto-origin`-equivalent class in modal (research R10) (FakeExtras linked entries data-model.md `Alert.id`, `Alert.source`, `Alert.timestamp`, `Alert.title` + reason/`fake`, per-alert linked summary; placeholders otherwise)
- [x] T018 [US4] Wire modal open/close + decide-from-modal in `app/triage/triage-app.tsx`: "View all" entry from the linked section, panel apply suppressed under the overlay, decide inside modal applies the same transition as T012 then allows close, Cancel changes no state, decided alerts show the record with no footer apply (data-model.md `TabState.selectedId`, data-model.md `DecisionRecord.result`)
- [x] T019 [US4] Handle no-linked-alerts case in `app/triage/alert-detail.tsx` + `app/triage/linked-alerts-modal.tsx`: section shows `"No linked alerts."` placeholder; modal-still-opens vs not-offered follows the logged HANDOVER-grounded choice with a `docs/handover/DEV-LOG.md` deviation row either way

**Checkpoint**: All four stories independently functional — full prototype flow reproduced in production code.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Gates, side-by-side fidelity check, and dev-log completeness. No new behavior.

- [x] T020 Run production build gate (`package.json` `build` script): `npm run build` passes on the final state (Next 16.4.6); fix only what the gate reports, no refactors
- [x] T021 Run lint gate (`package.json` `lint` script): `npm run lint` passes on the final state; fix only what the gate reports, no refactors
- [x] T022 Side-by-side fidelity check per built slice against `docs/HANDOVER.md` section by section (components, order, labels, tag types, spacing/type roles, states) and the live prototype URL in `docs/handover/BRIEF.md` (`prototype.zip` stays archived — never restore/unzip/read); every difference fixed or logged as a `docs/handover/DEV-LOG.md` deviation with its HANDOVER section — unexplained difference fails SC-004
- [x] T023 Complete `docs/handover/DEV-LOG.md`: hours available (up front), per-slice status + hours, every question/deviation/rework row (incl. plan deviation choices R1–R13 and any new-token copies from T004), and the "Prototype code: kept / changed / rewritten" section; verify `git status` shows only `app/triage/` + `docs/handover/DEV-LOG.md` (+ this spec folder) with `app/prototype/`, `prototype.zip`, `docs/HANDOVER.md` byte-identical

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately. T001 first, T002 parallel (read-only verification).
- **Foundational (Phase 2)**: Depends on Setup. BLOCKS all user stories. T003 + T004 in parallel (different files: `triage-state.ts` vs `triage.css`); T005 after T004 (imports the CSS).
- **User Stories (Phases 3–6)**: All depend on Foundational completion. Run sequentially in priority order (P1 → P1 → P2 → P3) for the half-day timebox; parallel staffing possible per notes below. Each story independently testable per its checkpoint.
- **Polish (Phase 7)**: Depends on all desired stories. T020 → T021 → T022 → T023 in order.

### User Story Dependencies

- **US1 (P1)**: After Foundational only. No story dependencies. Delivers readable queue + case file.
- **US2 (P1)**: After Foundational + US1 (renders inside US1's frame/detail; reuses `Draft`/`DecisionRecord` shapes). MVP complete with US1.
- **US3 (P2)**: After Foundational + US1 (extends `alert-list.tsx` + `triage-app.tsx`). No change to decisions.
- **US4 (P3)**: After Foundational + US1 + US2 (modal embeds the US2 decide form via `showApply={false}`). Cancel-safe by construction.

### Within Each Story

- Rules/types (`triage-state.ts`) before UI that consumes them (already in Foundational).
- Frame/list before detail; form component before the transition that embeds it.
- Same-file tasks run sequentially (T009→T010 in `alert-detail.tsx`; T017→T019 modal/detail pair); different-file tasks marked [P] can overlap once interfaces are fixed.

### Parallel Opportunities

- Foundational: T003 (`triage-state.ts`) + T004 (`triage.css`) in parallel.
- US1: T006 (`page.tsx`) + T007 (`triage-app.tsx`) + T008 (`alert-list.tsx`) in parallel; then T009 → T010 sequentially in `alert-detail.tsx`.
- US2: T011 (`action-controls.tsx`, new file) can start in parallel with US1 tail work; T012 → T013 sequential (detail → frame wiring).
- US3: T014 (`alert-list.tsx` filter) + T015 (`triage-state.ts` sort helpers) in parallel; then T016 wiring.
- US4: single-file chain (T017 → T018 → T019), no internal parallelism — pair with Polish prep instead.
- Polish is strictly sequential (build → lint → side-by-side → dev-log).

---

## Parallel Example: User Story 1

```bash
# Launch together (different files, interfaces fixed by Foundational phase):
Task: "T006 server-side build-time load in app/triage/page.tsx"
Task: "T007 frame + tabs + empty states in app/triage/triage-app.tsx"
Task: "T008 queue rows in app/triage/alert-list.tsx"
# Then sequentially (same-file integration):
Task: "T009 case-file sections in app/triage/alert-detail.tsx"
Task: "T010 no-response + page-error states in app/triage/alert-detail.tsx"
```

## Parallel Example: User Story 3

```bash
# Launch together (different files, no shared edits):
Task: "T014 severity filter in app/triage/alert-list.tsx"
Task: "T015 sort comparators in app/triage/triage-state.ts"
# Then (depends on both):
Task: "T016 filter + sort interaction in app/triage/triage-app.tsx"
```

---

## Implementation Strategy

### MVP First (US1 + US2 Only)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: Foundational (T003–T005) — CRITICAL, blocks all stories
3. Complete Phase 3: US1 queue + case file (T006–T010)
4. Complete Phase 4: US2 decision (T011–T013)
5. **STOP and VALIDATE**: run the `quickstart.md` slices 1–2 walkthrough + `npm run build` + `npm run lint`; demo-able MVP (read → decide → Done on fake data)

### Incremental Delivery

1. Setup + Foundational → rules/CSS/shell ready
2. + US1 (T006–T010) → readable triage screen, no decisions
3. + US2 (T011–T013) → MVP: end-to-end triage, in-memory Done
4. + US3 (T014–T016) → faster queue navigation, decisions untouched
5. + US4 (T017–T019) → linked context + in-modal decision
6. + Polish (T020–T023) → gates green, dev-log complete, fidelity proven

### Parallel Team Strategy

With multiple developers (after Foundational completes together):

1. Developer A: US1 frame/detail (T006–T010)
2. Developer B: US2 form/record (T011–T013, form component T011 can start in parallel with A)
3. Developer C: US3 filter/sort (T014–T016, after US1 list exists) then US4 modal (T017–T019, after US2 form exists)

Stories integrate through the fixed `triage-state.ts` interfaces — no cross-story file conflicts except the documented sequential same-file chains.

---

## MVP Scope

**MVP = Phase 1 + Phase 2 + US1 (T006–T010) + US2 (T011–T013).** An analyst can open `/triage`, read all 15 case files, and complete Accept / Modify / Reject decisions end to end with correct Done transitions and records, verified by `quickstart.md` slices 1–2 + `npm run build` + `npm run lint`. US3 (filter/sort) and US4 (modal) are Should/Could follow-ons that add value without breaking the MVP.

---

## Notes

- [P] = different files, no unmet dependencies. Same-file chains (T009→T010, T012→T013 detail/frame order, T017→T019) are sequential by construction.
- [USn] appears on every story-phase task (T006–T019) and nowhere else.
- No test tasks: no test script in the repo, spec requests none — `quickstart.md` is the verification.
- Never touch `prototype.zip` (no restore/unzip/read), `app/prototype/`, or `docs/HANDOVER.md` — `git status` must show only `app/triage/` + `docs/handover/DEV-LOG.md` (+ this spec folder).
- No new npm packages, no `.env` files (only `.env.example` may ever be read), no Tailwind/inline styles/hex colors in new code (Carbon only, ADR-06).
- No invented values: HANDOVER gaps resolve via QUESTIONS.md Q1–Q8 answers or a logged deviation (blanket rule); unevaluated numbers stay `TBD after eval run`.
- Commit after each task or logical group; stop at any checkpoint to validate the story independently.
