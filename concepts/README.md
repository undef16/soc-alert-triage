# Concepts

Step 2 of the workflow: low-fidelity wireframe concepts for the two views of the primary user (L1/L2 analyst): **alert list** and **alert detail**.

Pages (run `npm run dev`, then open):

- Index: `/concepts` (questions, comparison table, links, missing fields).
- [Concept A: Ranked queue](http://localhost:3000/concepts/a): `/concepts/a`
- [Concept B: Lanes](http://localhost:3000/concepts/b): `/concepts/b`
- [Concept C: Case file, one at a time](http://localhost:3000/concepts/c): `/concepts/c`
- [Concept C v2: Case file with lanes](http://localhost:3000/concepts/c-v2): `/concepts/c-v2` (a revision of C)
- [Concept C v2.1: Case file with lanes](http://localhost:3000/concepts/c-v2-1): `/concepts/c-v2-1` (a revision of C v2, its own page)
- [Concept C v3: Case file with severity bar](http://localhost:3000/concepts/c-v3): `/concepts/c-v3` (a revision of C v2.1, its own page)
- [Concept C v3.1: Case file with tabs and one action](http://localhost:3000/concepts/c-v3-1): `/concepts/c-v3-1` (a revision of C v3, its own page)

Each concept page starts with the design questions and its own answers, then the idea, trade-off, analyst assumption and screens. A toggle at the top of each page shows the Carbon pattern labels.

Rules for this step:

- Greyscale and static. No Carbon, no colors.
- The AI is drawn as always right. Real AI behavior is judged in a later step.
- Eval labels and review rules are draft v0, pending security review. They are shown as they are, not judged.
- Data comes from `data/alerts/eval-set.json` and `data/fallback/`. Fields we do not have are listed below, not invented.
- Detail screens: alert-006 and alert-011 show the recorded answer. alert-003 shows the eval label (`true_positive`, `reset_credentials`). Lists use the eval labels for all 15 alerts.

Design questions are section 8 of [`docs/REQUIREMENTS.md`](../docs/REQUIREMENTS.md):

1. How does the screen tell "quick confirm" apart from "investigate before acting"?
2. How is the alert list prioritized and sorted?
3. What happens after the analyst confirms or rejects an action?
4. Which fields appear on the list and which on the detail screen?

## Index

| Concept | Idea | Tag |
|---|---|---|
| [A. Ranked queue](#a-ranked-queue) ([page](http://localhost:3000/concepts/a)) | One sorted table. Detail opens in a side panel. | conservative |
| [B. Lanes](#b-lanes) ([page](http://localhost:3000/concepts/b)) | The list is split into lanes by how much attention an alert needs. | novel |
| [C. Case file, one at a time](#c-case-file-one-at-a-time) ([page](http://localhost:3000/concepts/c)) | No table. A rail leads, one alert is open as a case file. | novel |
| [C v2. Case file with lanes](#c-v2-case-file-with-lanes) ([page](http://localhost:3000/concepts/c-v2)) | A revision of C. A lane switch, a list and one case file. The decision block comes last. | novel |
| [C v2.1. Case file with lanes](#c-v21-case-file-with-lanes) ([page](http://localhost:3000/concepts/c-v2-1)) | A revision of C. Lanes with filter and sort, one case file, and a decision panel that holds the recommended action. | novel |
| [C v3. Case file with severity bar](#c-v3-case-file-with-severity-bar) ([page](http://localhost:3000/concepts/c-v3)) | A revision of C v2.1. Severity bar and status segments over one list, a detail in five sections, Accept / Modify / Reject. | novel |
| [C v3.1. Case file with tabs and one action](#c-v31-case-file-with-tabs-and-one-action) ([page](http://localhost:3000/concepts/c-v3-1)) | A revision of C v3. Needs review and Done tabs, text that wraps, one action dropdown with Apply, also in the linked-alerts popup. | novel |

## A. Ranked queue

**Idea:** one sorted table, the detail opens in a side panel next to it.

| Question | Answer |
|---|---|
| 1. Quick confirm or investigate | Review tag on the row. Confirm stays disabled until the analyst ticks "I reviewed the evidence". No review needed: one click. |
| 2. Sorting | One flat table: review first, then severity, then oldest. |
| 3. After confirm or reject | The row greys out and stays in the table. The panel shows the decision. |
| 4. Fields | List: id, source, title, severity, classification, action, review, time. Detail: the rest. |

**Trade-off:** good: familiar, the whole queue stays visible. Costs: a checkbox gate can be ticked without reading.
**Assumes about the analyst:** scans a table, picks their own order, decides alone.

## B. Lanes

**Idea:** the list is split into lanes by how much attention an alert needs.

| Question | Answer |
|---|---|
| 1. Quick confirm or investigate | The lane. "Confirm" rows have a confirm button on the row. "Review first" rows only open the detail. |
| 2. Sorting | Lane first, then severity, then oldest. |
| 3. After confirm or reject | The row leaves its lane and goes to a Done strip. |
| 4. Fields | Row: id, title, action, plus severity in the review lane. Detail: the rest. |

**Trade-off:** good: easy alerts clear fast, effort is visible at a glance. Costs: the row button confirms without showing the AI reasoning.
**Assumes about the analyst:** wants to clear the easy alerts in a batch, then give time to the rest.

## C. Case file, one at a time

**Idea:** no table. A rail leads, and one alert is open as a case file.

| Question | Answer |
|---|---|
| 1. Quick confirm or investigate | The layout. No review: confirm on top. Review: evidence first, confirm at the bottom. |
| 2. Sorting | Same order as A, but the rail leads. The analyst does not pick. |
| 3. After confirm or reject | Moves to the next alert. The decided alert greys out in the rail. |
| 4. Fields | Rail: id, severity. Case file: everything else, with `raw_payload` always beside the verdict. |

**Trade-off:** good: focus, payload next to the reasoning. Costs: no overview of the queue, fixed order.
**Assumes about the analyst:** works the queue in order and trusts the ranking.

## C v2. Case file with lanes

**Idea:** a revision of C. A lane switch ("Quick confirm" / "Needs review") and a list on the left, one case file on the right. The decision block comes last.

| Question | Answer |
|---|---|
| 1. Quick confirm or investigate | The switch. Quick confirm: 2 clicks (select, Confirm). Needs review: 3 clicks (select, tick the statement "I reviewed the evidence", Confirm). The tick is a statement, not proof of a review. |
| 2. Sorting | The switch picks the lane. Inside a lane: severity, then oldest. |
| 3. After confirm or reject | The card stays in its lane, greyed, with the new status. The decision block shows the same status. No Undo and no next step after Reject. |
| 4. Fields | Card and detail share one order: status, severity, time, id: title. The detail continues with source, summary, evidence, action and raw fields. |

**What changed from C:** a lane switch replaces the single ranked rail. The detail is one column and the decision block is at the end, with the review status, the tick (Needs review only) and Confirm / Reject together. After an action the card stays in the list instead of moving to the next alert.
**Trade-off:** good: effort is split by lane, the detail reads top-down and the decision comes after the evidence. Costs: the tick can be set without reading, and the other lane is hidden until the switch is used.
**Assumes about the analyst:** clears the Quick confirm lane first, then reads each Needs review detail top-down.
**Not reviewed yet:** the owner reviews C v2 blind first. It is not checked against `core/review-criteria.md`.

## C v2.1. Case file with lanes

**Idea:** a revision of C v2, on its own page (`/concepts/c-v2-1`). C v2 keeps its page. A lane switch, a filter and a sort with a list on the left, one case file on the right. Every detail has an overview, a details link and a decision panel that holds the recommended action and the buttons.

| Question | Answer |
|---|---|
| 1. Quick confirm or investigate | The switch. Every detail has the same structure: overview, then "View more details", then the decision panel. Quick confirm: details collapsed. 2 clicks: select, Confirm. Needs review: details open, so the evidence is in view before the tick. 3 clicks: select, tick "I reviewed the evidence", Confirm. The tick is a statement, not proof of a review. |
| 2. Sorting | The switch picks the lane. A filter (All, Not reviewed, Confirmed, Rejected) and a sort (severity, time) sit under it. Default: severity, then oldest. |
| 3. After confirm or reject | The row stays in its lane, not greyed, and gets a mark: a check for confirmed, an X for rejected. The detail shows the new status at the top. The panel keeps the record: the recommended action, the tick as it was set (read-only) and the result in place of the buttons. No Undo and no next step after Reject. |
| 4. Fields | Row: severity, time, id: title, and the result mark at the right edge. Detail: severity, status, time, id: title, then overview, details and the decision panel. |

**What changed from C v2:** the row has no "Needs review" label (the switch says it) and a result mark replaces the greyed row. A filter and a sort sit under the switch. The detail starts with severity, then status. The recommended action moved into the decision panel with the tick and buttons. Every detail has an overview, a details link and then the decision panel. The details are collapsed in Quick confirm and open in Needs review. One extra frame shows alert-006 with the details open. "Severity" is the data field (the owner's decision), not a new "criticality" field.
**Trade-off:** good: effort is split by lane, the row says only what the lane does not, and the buttons sit with the action they decide. Costs: the tick can be set without reading, and Quick confirm hides the evidence under "View more details".
**Assumes about the analyst:** clears the Quick confirm lane first from the overview, then reads each Needs review detail top-down.
**Not drawn:** the filter and sort in a non-default position, and the empty state of a filter.

## C v3. Case file with severity bar

**Idea:** a revision of C v2.1 from the expert session, on its own page (`/concepts/c-v3`). C v2.1 keeps its page. A severity summary bar and status segments over one list, a detail panel in five sections, and one recommendations block with Accept, Modify and Reject.

| Question | Answer |
|---|---|
| 1. Quick confirm or investigate | The status segments: Ready to confirm and Needs review. Needs review alerts have the tick "I reviewed the evidence", which enables Accept, Modify and Reject. Ready to confirm: 2 clicks (select, Accept). Needs review: 3 clicks (select, tick, Accept). The tick is a statement, not proof of a review. |
| 2. Sorting | Severity, then oldest, in every segment. The severity bar counts all open alerts (the shift summary). A click on a severity filters the list. |
| 3. After confirm or reject | The alert leaves its open segment and moves to Done with a mark: a check for Accepted or Modified, an X for Rejected. The panel keeps the record (result, action, tick as set, who and when as placeholders) in place of the controls. No Undo and no next step after Reject. |
| 4. Fields | Row: severity, time, id: title, the link mark (count of linked alerts) and the result mark. Detail: header id: title, then alert details, what happened (with the evidence), context, linked alerts and recommendations. |

**What changed from C v2.1:**
- **List:**
  - A severity summary bar on top. It always counts all open alerts.
  - Status segments (All, Ready to confirm, Needs review, Done) replace the lane switch, the filter and the sort.
  - A link mark on rows with linked alerts.
  - A stronger highlight on the selected row.
- **Detail:**
  - A header with `id: title` and an empty state "Select an alert".
  - Sections in this order: alert details (up to the summary); what happened (count, source, time, then the AI evidence); context (outside factors only); linked alerts with "View all" (a modal with a table); recommendations.
  - "View more details" is gone.
- **Recommendations:**
  - One main action from the data, and "Other measures" (collapsible).
  - A custom action field, the tick, and Accept / Modify / Reject, each with a one-line caption.
  - Accept replaces Confirm. Modify is disabled until the custom action has text.
  - The tick gates all three actions on Needs review alerts.

**Button captions:** Accept: "Approves the recommended action. The alert moves to Done." Modify: "Approves your custom action instead. The alert moves to Done." Reject: "No action is approved. The alert moves to Done."
**Fake data:** linked alerts (ids 901 to 909), context, event counts and other measures are not in the repo. They live in `data/wireframe/c-v3-extras.json`. Each value is marked fake, payload or derived, and the page tags fake values `[fake]`. Eval labels, recorded responses and review rules are unchanged. Linked alerts are not rows in the list.
Measures are placeholders. Real measures come from the security reviewer.
**Exception to the skill:** the link mark is a text glyph (`↔` plus a count, with a screen-reader label). The skill allows only a check and an X. This is the owner's decision for this concept. The skill is not changed.
**Trade-off:** good: the shift is summarized at the top, linked alerts show before opening, and the analyst can approve a different action. Costs: a long detail panel, and linked alerts, context and other measures are fake until real sources exist.
**Assumes about the analyst:** scans the severity bar first, works the highest severity, and reads each detail top-down before deciding.
**Not drawn:** a Modify record as its own frame (it looks like the Accept record, with Modified and the custom action), the Ready to confirm segment and a severity filter with no matches.
**Not reviewed:** no self-review and no review skill run, on the owner's instruction.

## C v3.1. Case file with tabs and one action

**Idea:** a revision of C v3 from the owner's blind review, on its own page (`/concepts/c-v3-1`). C v3 keeps its page. Needs review and Done tabs, a severity bar inside the tab, text that wraps instead of being cut, and one action dropdown with Apply, also inside the linked-alerts popup.

| Question | Answer |
|---|---|
| 1. Quick confirm or investigate | Every open alert is in Needs review. Alerts with no review rule carry the tag "AI ready", and their dropdown starts at Accept. Every alert has the tick, and Apply needs the tick and an action. Clicks from the start screen: AI-ready alert 3 (select, tick, Apply). Other alerts 5 (select, open the dropdown, pick, tick, Apply). Modify adds typing. Reaching a lower row can add a scroll or a severity click. The tick is a statement, not proof of a review. |
| 2. Sorting | Two tabs: Needs review and Done. Inside a tab: severity, then oldest. The severity bar counts the alerts in the active tab, and a click filters inside the tab. No sort control. |
| 3. After confirm or reject | After Apply the alert leaves the Needs review list at once, and both counters change. The panel keeps the record with the line "Moved to Done". The Done row shows a mark and a word (Accepted, Modified, Rejected). The record holds the result, the action (the analyst's own action for Modify), the tick as set, who and when as placeholders. No Undo and no next step after Reject. |
| 4. Fields | Row, three lines: severity and time, with the result (or the AI ready tag) on the right; `id: title`, wrapped; "n linked" when there are links. Detail: severity, then `id: title`, then alert details (time first), what happened (preview, View more for every field), context, linked alerts, recommendations with the full action and all other measures. |

**What changed from C v3:**
- **List:**
  - Two tabs (Needs review, Done) replace the four status segments.
  - The severity bar counts inside the active tab.
  - Rows have three lines: severity and time, with the result (`✓ Accepted`, `✓ Modified`, `✗ Rejected`) or the "AI ready" tag on the right; the title, wrapped; "n linked" as plain text when there are links.
- **Detail:**
  - Severity first, then `id: title`.
  - The empty state is centered teaser text.
  - The time sits right under "Alert details".
  - "What happened" is a preview with View more. View more fills the screen and shows every evidence field and every alert field in full.
  - Nothing is cut: lines wrap.
- **Action:**
  - One dropdown ("Choose your action": Accept, Modify, Reject) replaces the three buttons. The caption shows to the right of the dropdown.
  - Custom action appears only for Modify.
  - Every alert has the tick. Apply needs the tick and an action.
  - AI-ready alerts start with Accept chosen.
  - The linked-alerts popup follows the modal pattern: an X close in the title bar, the same dropdown and tick, and one footer row with Cancel on the left and Apply (primary) on the right.
- **Frames:**
  - Captions say what the frame shows, with no click counts. The click counts are in the answer to question 1.
  - A frame right after Apply, still on the Needs review tab: the alert has left the list, the counters show Needs review 14 and Done 1, and the panel keeps the record with "Moved to Done". The Done tab frames follow it.
  - The detail is taller than the frame, so five frames show it scrolled down to the recommendations, with a scroll mark.

**Data:** no new data. The same fake values from `data/wireframe/c-v3-extras.json`. "AI ready" is `needs_human_review = false` in the eval labels.
Measures are placeholders. Real measures come from the security reviewer.
**Conflicts with the wireframe skill, kept as the owner's decisions:**
- "max 1 line of text per block": text wraps here.
- "count the clicks" in captions: the counts are in the question 1 answer instead.

The skill is not changed.
**Trade-off:** good: nothing is cut, decided alerts leave the queue, and the analyst can decide from the linked-alerts view. Costs: the panel is taller than the screen and must scroll, and the pre-set Accept on AI-ready alerts makes approving the AI one tick away.
**Assumes about the analyst:** works the Needs review tab by severity, scrolls each detail down to the recommendations, and checks linked alerts before deciding.
**Not drawn:**
- the dropdown open with its three options
- the state after Apply inside the popup (assumed: the popup closes and the alert moves to Done)
- a severity filter in the Done tab
- the top of a scrolled panel for alert-011

**Not reviewed:** no self-review and no review skill run, on the owner's instruction.

## Open questions

- **Will analysts tick "I reviewed the evidence" on autopilot?** Ask the SOC analyst. (C v2, C v2.1)
- **Should Reject also need the tick?** Assumed no, the tick gates only Confirm. Ask the SOC analyst. (C v2, C v2.1, assumption)
- **What belongs in the Quick confirm overview, and what in more details?** Ask the SOC analyst. (C v2.1)
- **Key signals are the first 2 evidence fields, and details are the rest of the evidence plus the raw fields.** This is a placeholder and an assumption, pending the SOC analyst. (C v2.1)
- **Is a "needs review" label in the list useful, or redundant?** v2.1 removes it because the lane switch says it. Ask the SOC analyst. (C v2.1)
- **Is Undo needed after Confirm or Reject? For how long?** v2.1 has none. Ask the SOC analyst. (C v2.1)
- **Where do linked alerts, context and other measures come from in a real product?** All fake in v3. Ask the security reviewer. (C v3)
- **Does Reject need a reason?** v3 has none. The custom action field could hold one. Ask the SOC analyst. (C v3, assumption)
- **Does the severity filter combine with every segment, or reset it?** v3 draws the filter in All only. (C v3, assumption)
- **Does a pre-set Accept on AI-ready alerts make approval too easy?** One tick and Apply approve the AI. Ask the SOC analyst. (C v3.1)
- **Is a long scrolling detail panel acceptable during a shift, or should sections collapse?** Ask the SOC analyst. (C v3.1)

Fields the screens need and the repo does not have. They are listed, not filled.

- **Decision record.** No field for confirm or reject, who decided, or when.
- **Reject.** No reason field and no defined next step (back to the queue? to L2?).
- **Status, assignee, Done.** None of them exists on an alert.
- **Confidence in the eval labels.** The eval labels have no confidence, so lists do not show it. The alert-003 detail shows a placeholder.
- **Text for the eval label.** alert-003 uses the eval label, which has no summary, evidence text or action detail. Those are placeholders. Only the `must_cite_fields` are shown, with their real values.
- **alert-003: eval label and recorded answer differ.** Eval label: `true_positive`, severity High, `reset_credentials`. Recorded answer: `needs_investigation`, severity High, `escalate`, with `review_reasons` "Classification is needs_investigation". This step drew the eval label. Which side is right is not judged here. It goes to the judgment step.
- **alert-006.** The alert does not name the file that was modified (the recorded answer says so too).
- **alert-011.** No field for the user's normal location.
- **alert-003 review reason.** The reason text on the screen is the draft v0 rule text "Recommended action resets credentials" from `lib/schemas/review-rules.ts`. The screen marks it "assumed for wireframe, not from computeReview()". Rule 1 (low confidence) cannot be checked because the eval label has no confidence.

## Files

- `app/concepts/page.tsx`: index page (questions, comparison table, links, missing fields).
- `app/concepts/a/page.tsx`, `b/page.tsx`, `c/page.tsx`, `c-v2/page.tsx`, `c-v2-1/page.tsx`, `c-v3/page.tsx`, `c-v3-1/page.tsx`: one route per concept. All render `concept-page.tsx`.
- `app/concepts/concept-page.tsx`: question-and-answer header, idea, card and screens of one concept.
- `app/concepts/concepts-content.ts`: design questions, concept answers, missing fields.
- `app/concepts/concept-a.tsx`, `concept-b.tsx`, `concept-c.tsx`, `concept-c2.tsx`, `concept-c21.tsx`, `concept-c3.tsx`, `concept-c31.tsx`: one file per concept.
- `app/concepts/concepts-frame.tsx`: shared frame, blocks and thumbnails.
- `app/concepts/concepts-data.ts`: loads the eval set and recorded answers, ranks the list.
- `app/concepts/concepts-v3-data.ts`: loads the C v3 wireframe data and sorts the list by severity.
- `data/wireframe/c-v3-extras.json`: fake linked alerts, context, counts and measures for C v3.
- `app/concepts/concepts.css`: plain CSS, prefixed `concepts-`.
- Prompts for this step: [`docs/prompts/2026-11-20-wireframe-concepts.md`](../docs/prompts/2026-11-20-wireframe-concepts.md); C v3: [`docs/prompts/2026-12-01-concept-c-v3.md`](../docs/prompts/2026-12-01-concept-c-v3.md); C v3.1: [`docs/prompts/2026-12-01-concept-c-v3-1.md`](../docs/prompts/2026-12-01-concept-c-v3-1.md).
