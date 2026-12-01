# Review card: Concept C v3, case file with severity bar

| | |
|---|---|
| Target and version | Concept C v3 |
| Route | `/concepts/c-v3` (screens in `app/concepts/concept-c3.tsx`) |
| Date | 2026-12-01 |
| How it was seen | Seen from code. No screenshots. |
| Skill | review v0.2 |
| Criteria file | `core/review-criteria.md`, "Draft v0, chosen by the designer from 10 AI-assisted candidates. Pending expert check on 24.11." |
| Current-solution reference | None |
| Blindness | **Not fully blind.** The reviewer built C v3 in the same session and had read its prompt and plan before this run. That breaks the skill rule "Whoever built the target does not review it". For this run, the prompt file, earlier reviews and findings were not read. Do not compare this card with fully blind runs as equal. |

## Screen inventory

| Name | Screen |
|---|---|
| S1 | List, All segment, no selection. Detail empty state "Select an alert" |
| S2 | List, All segment, severity Low filter on, alert-006 selected. No tick. Accept and Reject enabled, Modify disabled |
| S3 | List, Needs review segment, alert-011 selected. Tick not set, all three actions disabled, Other measures collapsed |
| S4 | Same as S3, expanded. Other measures open, custom action typed, tick set, all three actions enabled |
| S5 | Same as S3, with the linked-alerts modal open (dimmed screen, table, Close) |
| S6 | After Accept on alert-011. Done segment, check mark on the row, decision record in the panel |
| S7 | After Reject on alert-003. Done segment, X on alert-003, check on alert-011, decision record in the panel |

## Criteria

| Criterion | Proposed score | Evidence (what, which screen) | Missing |
|---|---|---|---|
| 1. Priority at a glance | red | Severity is first on every row (S1 to S7). The list is sorted by severity, then oldest (code, all screens). A severity bar with counts sits above the list (S1 to S7). Link marks show related alerts before opening (S1, S3) | Classification (real / false / unclear) is on no row, on any screen. The order has no visible sort label. Rows in All give no reason why an alert is on top beyond severity |
| 2. Uncertainty is visible | yellow | "Needs review" is its own segment (S3). The detail shows the status tag "Needs review" or "Ready to confirm" (S2, S3). Only review alerts have the tick (S3 vs S2). `review_reasons` is shown in Recommendations (S2 to S7) | In the All segment (S1, S2), rows don't show which alerts need review. Both status tags use the same strong style (code), so whether they look different is not judged |
| 3. Verdict cites its evidence | yellow | Evidence fields (field = value, why) sit in "What happened", right under the verdict tags and before the decision, on the same screen with no click (S2, S3, S4, S6, S7). alert-003 shows its cited fields `failed_attempts` and `source_ip` (S7) | alert-003's "why" text is a placeholder (S7). Each line is cut to one line with "...", and the panel hides overflow (code). Whether the fields fit and can be read is not judged |
| 4. Next step is clear, human confirms | yellow | "Recommended: action · detail" (S2 to S7). Accept, Modify and Reject each have a caption (S2 to S4). The tick gates all actions on review alerts (S3 vs S4). Nothing changes until a button is clicked (S6, S7) | The action is shown as a code token (`escalate`, `reset_credentials`). alert-003's detail is a placeholder (S7). "Approves" doesn't say whether the action then runs or who runs it (check 10) |
| 5. When the AI is wrong | red | Override paths exist: Modify with a custom action (S4), and Reject (S7) | Reject records no reason (S7: result, rejected action, statement, by). There is no path to change severity or classification on any screen. The Modify record is not drawn |
| 6. What works today and should stay | no evidence | None | No current-solution reference was given |

## Overall result

**red.** Set by criterion 1 (no classification on any row) and criterion 5 (no reason recorded for an override).

No evidence:
- 6. What works today and should stay: no current-solution reference was given.

## Checks

| Check | Result | Screen | Feeds criterion | Note |
|---|---|---|---|---|
| 1. Order is consistent | breaks | S2 to S7 | 1 | The list sorts by severity, and rows start with severity. The detail starts with the header `id: title`, then severity. The sort key is not first in the detail |
| 2. No repeats | breaks | S2 | 1 | With the Low filter on, every row still says "Low" |
| 3. Action sits with what it decides | holds | S2 to S4 | 4 | The buttons are in the Recommendations block, after the evidence, context and linked alerts |
| 4. Every action shows its new state | breaks | S1 to S7 | 4, 5 | Drawn: severity filter (S2), row select (S2), Needs review and Done segments (S3, S6), tick (S4), Show other measures (S4), custom action (S4), View all (S5), Accept (S6), Reject (S7). No after-state: Modify, the Ready to confirm segment, Hide other measures, Close in the modal |
| 5. The record stays | holds | S6, S7 | 4, 5 | Result, action, the tick as set and "By [placeholder]" replace the controls. The evidence stays above |
| 6. Done looks done | holds | S6, S7 | 2 | A check or X on the row, and the status word Accepted or Rejected in the detail. Whether the marks are easy to see is not judged |
| 7. The list can be narrowed | breaks | S1 to S7 | 1 | You can filter by status (segments) and by severity (bar). There is no sort control, and no way to filter by classification |
| 8. Overview first, same structure everywhere | breaks | S2 to S7 | 1, 3 | Every detail has the same five sections. The fast path (S2, alert-006) still shows the full detail. There is no short overview with details on demand, and no frame with details open, because nothing is collapsed except Other measures |
| 9. Honest click counts | breaks | S1, S2, S3 | 4 | S2 says "2 clicks: select, Accept", but S2 already has the Low filter on. From S1: Low, select, Accept = 3. S3 says 3 clicks, but from S1: Needs review, select, tick, Accept = 4. The tick is shown as a "statement" (S3), which is honest |
| 10. Words with two readings are flagged | breaks | S2 to S7 | 4, 5 | "Accept": accept the verdict, or approve the action? "Approves": does the action run, or is the approval only recorded? "Reject": reject the action, or call the alert a false positive? Reject also moves the alert to Done, so it can read as "dismiss". "Ready to confirm": already checked, or no review rule fired? |
| 11. The reviewed version is named | holds | All | none | C v3 at `/concepts/c-v3`. C v2.1 is still reachable at `/concepts/c-v2-1` (route in code) |
| 12. Links look like links | holds | S3, S4 | none | "View all" and "Show other measures" are underlined and bold (CSS) |
| E1. Links between items | holds | S1, S3 | 1, 3 | The link mark `↔ n` is on rows before opening. Linked alerts are not rows in the list. Whether the mark is easy to see is not judged |
| E2. More than one next step | holds | S4 | 4 | Recommended step, Other measures and a custom action field. The measures are not labelled as being in priority order. The page marks them `[fake]` |
| E3. Queue after a decision | holds | S6, S7 | 1 | Decided alerts leave Ready to confirm and Needs review and go to Done. The default All segment (S1) keeps them, with marks. The user can hide them with a segment. Whether that control is easy to notice is not judged |
| E4. List and detail together | holds | S1 to S7 | 1 | Selected row has a dark border, grey fill and bold text (CSS). The detail header shows `id: title`. Empty state "Select an alert" (S1). Whether it's clear at once is not judged |
| E5. Queue overview first | holds | S1 to S7 | 1 | The severity bar with counts per level sits above the list |
| E6. Labels say who did what | breaks | S2 | 2, 4 | "Ready to confirm" can suggest the system already checked the alert, when it only means no review rule fired. "I reviewed the evidence" is tagged "statement" (S3), and the record says "(as set)" (S6, S7), which holds |

## Not judged

- **Visual weight:** whether the "Needs review" and "Ready to confirm" tags look different. Both are strong tags in code. Seen from code.
- **Fit:** whether the five detail sections fit the 16:10 frame without being clipped, especially S4 (other measures open), and with the pattern labels shown. The panel hides overflow. Seen from code.
- **Text cut off:** whether evidence "why" lines and button captions are cut with "...". Seen from code.
- **Mark visibility:** whether the check, X and `↔ n` marks are easy to see (checks 6, E1). Seen from code.
- **Selection at once:** whether the selected row is clear at once (E4). Seen from code.
- **Segments:** whether the status segments are easy to notice as a way to hide decided alerts (E3). Seen from code.

## Claims not backed by a screen

- **"A check for Accepted or Modified"** (answer to design question 3): no screen shows a Modified alert.
- **"A Modify record looks the same, with Modified and the custom action"** (S6 caption): not drawn.
- **"Ready to confirm: 2 clicks (select, Accept)"** (answer to design question 1, S2 caption): S2 starts with the filter already on. From S1 it's 3 clicks (check 9).
- **"1 click to open, 1 to close"** (S5 caption): the state after Close is not drawn.
- **"Severity, then oldest, in every segment"** (answer to design question 2): the code applies it, but no screen shows the Ready to confirm segment.

## Questions for real users

1. To pick the next alert, do you need the classification (real / false / unclear) on the row, or is severity enough?
2. When you click "Accept", do you read it as accepting the verdict, the action, or both? Do you expect the action to run?
3. When you reject a recommendation, do you need to record why? Where should the alert go next?
4. Do you change which alert you open first when a row shows linked alerts?
5. Do you read "Ready to confirm" as "someone already checked this"?
6. For a low-severity alert with no review needed, is the full five-section detail too much before Accept?
7. Should your default view show every alert including the done ones (All), or only open ones?
8. If you think the severity or classification is wrong, how do you want to change it?

## Designer decision

- Decision: accept / reject / redirect: 
- Reason: 
