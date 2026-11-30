---
name: review
description: Review one concept or one existing product flow against the project's review criteria, and write one evidence-based card per direction with a proposed score per criterion. The designer decides. Use when asked to review, score or check a concept, a wireframe direction or an existing flow.
argument-hint: <target page, route or screenshots> <output file> [current-solution reference]
allowed-tools: Read Write Glob Grep
---

## Origin
- Type: own
- Inspired by: none (written from the designer's own blind review)
- Version: 0.2
- Tuned on: one project, one designer blind review and one expert session (2026-11)

# Review

Review one target against the project's review criteria. The target is either a concept the team built or a flow in a product someone else built. Every direction gets the same card.

The skill **proposes** a score per criterion, always tied to evidence on a named screen. It never decides. The card ends with an empty "Designer decision" field that the skill never fills.

## Input
- **Target:** a page path or route, or screenshots of an existing flow. One target per run. A second direction is a second run and a second card.
- **Criteria:** `core/review-criteria.md`. Read it at run time. Never copy the criteria into this skill or into memory between runs. If the file is missing, or a criterion needed for the card is marked `[MISSING]`, stop and ask.
- **Current-solution reference (optional):** the product as it works today, for the last criterion. Use only the reference you are given, and name the screens you used. If none is given, or it has no comparable screens, that criterion is "no evidence" and the card says why.
- **Output path** for the card. If none is given, ask for it. That is your one question.

## Stay blind
- Do not read the builder's summary of the target, other reviews, findings, expert notes or the designer's own review of it.
- Text on the page that describes the target (its idea, answers to design questions, trade-off, captions) is a **claim**, not evidence. Check every claim you rely on against what the screen itself shows. A claim with no matching screen is no evidence.
- Whoever built the target does not review it.

## How to see the screens
1. **Screenshots first.** They are the only way to judge visual weight, scan speed and how different two states look.
2. **Code if there are no screenshots.** Read what is rendered: the screen components, the data they show, and the styles that set emphasis and layout. Mark the card "seen from code".
3. When the card is "seen from code", every check that needs eyes on the screen gets **not judged**, with one line on why. Typical ones: whether something stands out, whether two states look different at a glance, whether text is cut off, whether a mark is easy to see. A criterion whose question depends on such a check cannot be green.
4. Never start a server or open a browser unless the user asks.

## Steps
1. **Read `core/`** and the criteria file.
2. **Make a screen inventory.** List every screen and state of the target with a short name you can cite (for example `S1: list, default`, `S4: after confirm`). Every piece of evidence on the card points to one of these names.
3. **Score each criterion** in the order of the criteria file: proposed score, what you saw and on which screen, what is missing.
4. **Run the general checks and the pending checks** (below). Each one feeds one or more criteria. A broken check can lower a score. It never raises one.
5. **Set the overall result** (see Scoring).
6. **Write questions for real users:** things only users can settle. Do not answer them yourself.
7. **Write the card** at the output path (see Card).
8. **Report** (see Report).

## Scoring
- The scale and the card rules come from the criteria file. The definitions below say how to apply them.
- **green:** every evidence item the criterion asks for is seen on a named screen.
- **yellow:** some evidence is seen and some is missing, weak, or not judged.
- **red:** a required evidence item is absent from every screen where it should be, or a screen shows the opposite of what the criterion asks.
- **no evidence:** nothing on any screen lets you judge the criterion.
- No evidence on a screen means it cannot be green. "Probably", "would" or "the caption says" is not evidence.
- **Overall result = the weakest criterion,** never the average. Order, weakest first: red, no evidence, yellow, green.
- Next to the overall result, list **every** criterion scored "no evidence", one line each, so none hides behind the weakest score.
- The last criterion in the criteria file ("what works today and should stay") is always on the card, even when it is "no evidence".

## General checks
Each check gets **holds**, **breaks** or **not judged**, the screen, and the criterion it feeds.

1. **Order is consistent.** The list's sort order, its column order and the detail's field order match. The sort key comes first. Detail-only fields may sit between the shared ones.
2. **No repeats.** A row does not repeat what the tab, lane or filter above it already says.
3. **Action sits with what it decides.** The buttons are inside the panel of the thing they decide, after what the user must read first. Not at the top of the screen, not apart from their subject.
4. **Every action shows its new state.** Each control (buttons, ticks, filters, sorts, switches, links that open something) has its after-state drawn. List the controls with no after-state.
5. **The record stays.** After an action, the panel still shows what was decided and what the user stated. Only the controls go.
6. **Done looks done.** A finished item shows its result with a clear mark or word, not only a greyed-out look.
7. **The list can be narrowed.** The user can filter by status and sort by the fields that matter for the order of work.
8. **Overview first, same structure everywhere.** A fast path shows a short overview with details on demand. Every detail screen uses the same structure. At least one example shows the details open.
9. **Honest click counts.** Count the clicks for each main task, from the screen where the user starts, not from the middle of the task. Opening a panel is not a review. A tick is a statement, not proof of a check. Say where a stated count is too low.
10. **Words that can be read two ways are flagged.** If a label, button or placement can mean two things (for example: what exactly a confirm button confirms), name both readings on the card.
11. **The reviewed version is named.** The card names the exact version and route. Earlier versions are still reachable.
12. **Links look like links.** A link is visibly distinct from plain text, in greyscale too.

## Checks from one expert session, pending confirmation
These come from one session only. They stay in this section until a second source (another expert or a user session) confirms or drops them. They use the same result format and scoring rule as the general checks: holds, breaks or not judged, with the screen and the criterion they feed. A broken check can lower a score, never raise one. Number them E1 to E6 on the card.

- **E1. Links between items.** Before the user opens an item, does the list show that items are related, for example several small items that together point to something serious? Feeds 1 and 3.
- **E2. More than one next step.** Does the screen offer several steps in priority order, or only one? Can the user add their own step? Feeds 4.
- **E3. Queue after a decision.** Do decided items leave the active list, or can the user hide them? Is that control easy to notice? If decided items stay in the active list, the check breaks. Feeds 1.
- **E4. List and detail together.** Is it clear at once which item is selected and that the detail shows it? Look for a highlighted row, the item's name in the detail header, and an empty state when nothing is selected. Feeds 1.
- **E5. Queue overview first.** Before the list, can the user see how many items there are per priority level? Feeds 1.
- **E6. Labels say who did what.** A label must not suggest that a person or the system already checked something when it did not. Feeds 2 and 4.

When the card is "seen from code", the visual parts of these checks are not judged: whether a control is easy to notice (E3) and whether the selection is clear at once (E4).

## Card
Write one Markdown file per target, in this order:

1. **Header:** target and version, route or source, date, how it was seen ("screenshots" or "seen from code"), skill version, criteria file and its status line, current-solution reference used (or "none").
2. **Screen inventory:** the short names from step 2.
3. **Criteria table:** criterion | proposed score | evidence (what, which screen) | missing.
4. **Overall result:** the weakest score and which criterion sets it, then one line per "no evidence" criterion.
5. **Checks table:** check | result | screen | feeds criterion | note. All general checks (1 to 12), then the pending checks (E1 to E6).
6. **Not judged:** every check or part of a criterion that could not be judged, and why.
7. **Claims not backed by a screen:** page text that says more than the screens show.
8. **Questions for real users.**
9. **Designer decision:** an empty field with the options accept / reject / redirect and a reason line. The skill never fills it.

## Report
End with: files changed, how to check, open questions, proposed commit message. Never edit the target. Do not commit or push.

## Rules
- Own words only. No text from third-party skills.
- This skill holds no facts about any product, domain, user group or design system. Those come from `core/` at run time.
- Do not invent numbers. A missing number is `[MISSING: ...]` or `TBD`.
- Short lines. One fact per cell. Cite the screen every time.
