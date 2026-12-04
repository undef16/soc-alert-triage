# Feature Specification: Triage Flow Production Build

**Feature Branch**: `001-triage-flow-build`

**Created**: 2026-12-04

**Status**: Draft

**Input**: User description: "@docs/handover/BRIEF.md @docs/HANDOVER.md — Build the triage flow from /prototype as production, with the same flow and UX, in its own route/folder, from the rules in docs/HANDOVER.md, logging everything in docs/handover/DEV-LOG.md."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View queue and case file (Priority: P1)

An L1/L2 SOC analyst opens the triage screen, sees the alert queue split into "Needs review" and "Done" with counts, selects an alert, and reads its full case file: header, alert details, what happened, context, linked alerts, and recommendations.

**Why this priority**: This is slice 1 (Must) from BRIEF. Without frame + list + case file there is nothing to decide on; every other slice builds on it.

**Independent Test**: Can be fully tested by opening the new screen on fake data, switching tabs, selecting several alerts (including one with no recorded response), and reading each case-file section. Delivers a readable queue and case file with no decision capability.

**Acceptance Scenarios**:

1. **Given** the triage screen with fake alerts loaded, **When** the analyst looks at the queue, **Then** two tabs show ("Needs review" and "Done") with correct counts, the Needs-review list is shown, and the detail panel prompts to select an alert.
2. **Given** an alert is selected, **When** the analyst reads the detail panel, **Then** the case file appears in the fixed HANDOVER order (header → alert details → what happened → context → linked alerts → recommendations) with the severity, title, time, status and recorded-response labels.
3. **Given** an alert with no recorded response, **When** the analyst selects it, **Then** the list row shows the "No recorded response" label (sorted last) and the detail panel shows the typed error notice with the reason (or "unknown reason") instead of an invented result.
4. **Given** the analyst switches tabs, **When** the Done tab opens, **Then** only decided alerts appear there with their result labels, and switching back preserves the same frame and layout.

---

### User Story 2 - Decide on an alert (Priority: P1)

The analyst picks an action (Accept, Modify, or Reject), ticks "I reviewed the evidence", and applies it. The alert leaves "Needs review" at once, stays selected, and the action form is replaced by a decision record showing the result, the approved/rejected action, the tick, and the time.

**Why this priority**: This is slice 2 (Must) from BRIEF. The decision is the core value of triage; the screen is read-only without it.

**Independent Test**: Can be fully tested by deciding three alerts three ways (Accept, Modify with custom text, Reject), plus attempting to apply with the box unticked and with empty custom text. Delivers end-to-end triage on fake data with in-memory state.

**Acceptance Scenarios**:

1. **Given** an alert with an AI-ready recommendation, **When** the analyst opens its form, **Then** Accept is pre-chosen, the confirmation box starts unticked, and the button reads "Accept".
2. **Given** an alert without a ready recommendation, **When** the analyst opens its form, **Then** nothing is pre-chosen, the button reads "Apply" and stays disabled until an action is chosen and the box is ticked (plus non-empty custom text for Modify).
3. **Given** a completed form, **When** the analyst applies it, **Then** the alert leaves "Needs review" immediately, stays selected, the form is replaced by the decision record ("Moved to Done" while on the Needs-review tab), and the queue counts update.
4. **Given** an already-decided alert, **When** the analyst views it, **Then** the decision record (result word + mark, action, tick, time) shows instead of the form, and no second decision can be applied to it.

---

### User Story 3 - Filter by severity and sort (Priority: P2)

The analyst narrows the active tab to one severity and changes the ordering (severity, newest first, oldest first) to work through the queue in priority order.

**Why this priority**: This is slice 3 (Should) from BRIEF. It speeds triage but the flow works without it.

**Independent Test**: Can be fully tested by applying each severity filter and each sort order in both tabs and confirming counts, order, and reset behavior. Delivers faster queue navigation with no change to decisions.

**Acceptance Scenarios**:

1. **Given** the Needs-review tab, **When** the analyst picks a severity filter, **Then** only alerts of that severity show, the filter shows as selected with a way to clear it, and the visible count reflects the active tab.
2. **Given** a severity filter is active, **When** the analyst switches tabs, **Then** the filter clears while the chosen sort order stays.
3. **Given** any tab + filter combination, **When** the analyst changes sort, **Then** "Severity" orders highest-first then oldest-first with response-less alerts last, and newest/oldest order by time.

---

### User Story 4 - Linked-alerts popup (Priority: P3)

The analyst opens "View all" from the linked-alerts section and sees why the alerts are linked, the linked table, and the same decision form, then confirms or cancels without losing context.

**Why this priority**: This is slice 4 (Could) from BRIEF. It adds context for connected alerts but the decision already works from the panel.

**Independent Test**: Can be fully tested by opening the popup from several alerts (including one with no linked alerts and one already decided), deciding from inside it, and cancelling. Delivers linked context plus in-modal decision.

**Acceptance Scenarios**:

1. **Given** an alert with linked alerts, **When** the analyst opens "View all", **Then** a large popup shows the link reason, the linked table, and the "Decide <id>" form, with Cancel and the action-named apply button as the only footer actions.
2. **Given** the popup is open, **When** the analyst looks at the background panel, **Then** there is only one usable primary action (the popup's); the panel form has no second apply button.
3. **Given** an already-decided alert, **When** the analyst opens its popup, **Then** the decision record shows and the footer apply button is gone.

---

### Edge Cases

- Nothing selected: detail panel shows the "select an alert" prompt, not an empty case file.
- Empty list (including after a filter): list shows "No alerts in this view."
- Empty case-file parts use the HANDOVER placeholder texts ("No context data for this alert.", "None.", "No linked alerts.", "None for this alert.", review reasons "None").
- Apply gate failures: unticked box, no action chosen, or Modify with empty custom text keep the button disabled; no error is invented.
- Rules gap ([MISSING] in HANDOVER or uncovered behavior): no value is invented — the builder stops, writes a dev-log question, and asks the owner; if no quick answer, makes a best choice, logs it as a deviation, and continues.
- Prototype stays untouched: the prototype route and HANDOVER doc are byte-identical after the work; only the new location, the dev log, and the PR contain the work.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The new screen MUST live in its own route and folder (BRIEF example: `/triage`) and MUST NOT modify the prototype route or `docs/HANDOVER.md`.
- **FR-002**: The screen MUST present the full-width app frame from HANDOVER §3: app header, fixed frame with two side-by-side panels (fixed-width queue, flexible detail) that scroll independently, and a quiet footer line.
- **FR-003**: The queue MUST show "Needs review" and "Done" tabs with per-tab counts, controlled selection, only the active panel rendered, and tab switches MUST clear the severity filter while keeping the sort order.
- **FR-004**: Each queue row MUST show severity label, time + result on one line, title, and linked count; a selected row MUST be visually marked and expose an accessible "Selected" marker; long titles wrap.
- **FR-005**: The case file MUST show the five HANDOVER sections in fixed order ending with the decision (form or record) as the last element, each section with divider + heading, and the header with a stronger divider; read-only values use label-above-value fields.
- **FR-006**: Severity and result meanings MUST be carried by label type + word + mark (never color alone), using exactly the HANDOVER mappings (severity: Critical/Magenta-like high/medium/low tiers; results Accepted/Modified with ✓, Rejected with ✗, No-response outline, "AI ready", "Needs review", recorded-response labels).
- **FR-007**: The action form MUST offer Accept, Reject, Modify in that dropdown order with the per-action caption, "Custom action" text field for Modify only, and an "I reviewed the evidence" checkbox; the button label MUST name the chosen action ("Accept"/"Modify"/"Reject") and read "Apply" only while nothing is chosen.
- **FR-008**: The button kind MUST follow the chosen action per the HANDOVER map (Accept=primary, Modify=tertiary, Reject=danger, nothing-chosen=primary disabled); no other button in the view may be primary, and while the linked modal is open the modal owns the primary action.
- **FR-009**: The apply gate MUST require a chosen action plus a ticked box plus non-empty custom text for Modify; defaults MUST be Accept pre-chosen for AI-ready alerts, nothing chosen otherwise, tick always starting unticked.
- **FR-010**: After Apply, the alert MUST leave "Needs review" at once, stay selected, and the form MUST be replaced by the decision record showing result tag, "Moved to Done" (while on Needs review), the approved/rejected action, the tick, and the time.
- **FR-011**: The severity filter MUST show per-severity counts inside the active tab with selected/unselected/clear states and a group label; sort MUST offer Severity / Newest first / Oldest first with the alert count beside it, working inside the active tab + filter with response-less alerts last.
- **FR-012**: The linked-alerts popup MUST be the large variant with body order (link reason → table → "Decide <id>" form without its own second apply button) and footer (Cancel + action-named apply); for decided alerts the footer apply MUST be replaced by the record.
- **FR-013**: Every form instance MUST carry a unique id prefix (panel vs modal), and lists, groups, and regions MUST carry accessible names.
- **FR-014**: The screen MUST use only the component set, token set, type roles, and spacing scale HANDOVER allows; the case file is the only custom layout; any new layout need gets a new token-based class, and any framework-internal override beyond the HANDOVER allow-list MUST be logged in the dev log.
- **FR-015**: Non-source values MUST carry origin marks (`[fake]`, `(payload)`, `(derived)`); styling MUST NOT use page containers, site headers, utility-first styling, inline styles, custom hex colors, or custom fonts/sizes.
- **FR-016**: The screen MUST run on the same fake data the prototype reads with in-memory state only — no backend, no live calls; labels and review rules stay exactly as specified (draft v0, no additions/changes/interpretations); NO new packages without asking; NO secrets or `.env` files.
- **FR-017**: Missing coverage ([MISSING] or not covered in HANDOVER) MUST NOT be invented: the builder stops, logs a dev-log question, and asks the owner; if no quick answer, best choice + logged deviation, then continue.
- **FR-018**: The dev log MUST record hours available (up front), per-slice status + hours, every question/deviation/rework, and the "Prototype code: kept / changed / rewritten" section with reasons.
- **FR-019**: Done MUST mean: built slices work on fake data, match the prototype side by side, the project's verification gates (build + lint) pass, the dev log is complete, and the work is in a branch of the fork with a pull request opened at stop time.

### Key Entities

- **Alert**: queue item under triage; attributes: id, title, severity, time, source, classification, confidence, summary, evidence, context, linked ids, status (needs review / done).
- **Recorded response**: the pre-recorded suggestion attached to an alert; attributes: recommended action, detail, review reasons, other measures, fallback marker; may be absent with a reason (never invented).
- **Analyst draft**: the in-progress decision; attributes: chosen action (Accept/Reject/Modify), custom text (Modify only), evidence tick.
- **Decision record**: the applied outcome replacing the form; attributes: result word + mark, approved/rejected action text, tick confirmation, time, "Moved to Done" marker while on Needs review.
- **Queue view**: Needs review vs Done tab with counts; severity filter and sort apply inside the active view.
- **Linked-alert entry**: an alert connected to the open one; attributes: id, reason-for-linking, table row fields.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: An analyst can open the new screen and, for any fake alert, select it and read its complete case file (all five sections in order) with no page reload.
- **SC-002**: An analyst can complete each decision path (Accept, Modify with custom text, Reject) end to end, and the alert reaches Done with a correct decision record in every case.
- **SC-003**: Blocked decisions stay blocked: with the box unticked, with no action chosen, or with empty Modify text, Apply cannot be triggered (verified across all three paths).
- **SC-004**: For every slice built, the new screen matches the prototype side by side with no unexplained visual, textual, or ordering differences; every difference is either fixed or logged as a deviation.
- **SC-005**: The project's own verification gates (production build and lint) pass on the final state.
- **SC-006**: The dev log is complete per FR-018 (hours, slice status, all questions/deviations/rework, prototype-code accounting) and the work is delivered as a branch of the fork with an opened pull request.

## Assumptions

- Timebox guess from BRIEF (~one working day for all four slices) is a planning aid, not a target; work proceeds by priority (Must → Should → Could) and any stop point is valid.
- Desktop only for this version; no small-width behavior is specified (HANDOVER §3: "Desktop only in v0").
- Single light theme only; no dark/other theme specified (HANDOVER §6 [MISSING]).
- State stays in memory and resets on reload, matching the prototype.
- Data is the existing fake set (alerts + recorded responses + fake extras); metrics in docs follow the repo rule (no invented numbers).
- Known HANDOVER gaps travel with the work and are NOT resolved here: single origin-mark class, icon rule, Stack gaps beyond 3/5 and tokens above spacing-09, type roles beyond the six (e.g. code/monospace), loading state, page-level error, live-response labelling.
- Constitution file in this repo is still the unfilled template, so no additional governance constraints apply beyond BRIEF, HANDOVER, and the repo's own CLAUDE.md rules.
