# Changelog

## v0.1 (2026-11-22)
- Created the framework boundary: `.claude/` and `framework/` hold only reusable parts; project facts live in `core/`, data, outputs and `memory/`.
- Added the PRD to handover workflow with designer and user gates.
- Added user validation modes set by a project risk profile.
- Added quality gates, core templates, review criteria template, skill header and skills registry.

## v0.2 (2026-11-22)
- Wireframe skill 0.2: each concept gets its own page with its own questions-and-answers header, and the index page holds the comparison table and the links. Pattern labels take their names from `core/design-system.md` instead of a named design system. Examples are neutral.
- Skill header and registry: type is `own` or `external`. The `adapted` type is removed. Third-party skill text is never copied into the repo. The registry has an "inspired by" column and a status column.
- Renamed the review rubric to review criteria (`templates/review-criteria.md`, `core/review-criteria.md`).
- Core rule softened: read all of `core/`, and stop only if the task needs something marked `[MISSING]`.
- `quality/gates.md`: gate minimum is 2 directions, the wireframe skill makes 3 by default.

## v0.3 (2026-11-23)
- Workflow: added step 0, read the existing product (layer map of 1-2 areas). Step 7 is now the UX rules skill, done when a developer builds a new screen with it and the findings are logged. File name unchanged.
- Review criteria must judge both new concepts and existing flows (ADR-10).

## v0.4 (2026-11-24)
- Wireframe skill 0.3: new rules for column order, detail field order, action and status as one block, state after every action, honest click counts, one-column overlays and links that look like links. Full-size exception for after-action states (max 2 per concept). A revision of a concept gets its own page and is exempt from the 3-concept minimum and the blur test against its base.

## v0.5 (2026-11-24)
- Wireframe skill 0.4: action buttons sit inside the panel of the thing they decide (replaces the action-and-status block rule). New rules: a done item shows its result with an icon and is not greyed out, no repeated tab or filter text in rows, overview first in a fast lane. One exception to greyscale: a result mark may be a text glyph. Detail field order: shared fields keep their relative order, detail-only fields may sit between them. After an action the panel keeps the record (what was decided and what the user stated), only the buttons go. A revision never replaces the earlier version: each version keeps its own page and the index lists them all. Overview and details use the same structure on every screen, with one extra frame showing the details open (the frame limit allows it). The fast-lane rule is folded into this one.

## v0.6 (2026-11-26)
- Fix: swapped `core/review-criteria.md` and `templates/review-criteria.md` back. The filled criteria were in the template and the empty template was in core.
- Review criteria template rewritten to match the filled format: status field, labels, used-in line, criterion cards (Why chosen, Use case, Question, Evidence, Source, Risk), a mandatory last criterion "What works today and should stay", Scale and Rules. The old table and review output format (pass / revise / reject) are removed.

## v0.7 (2026-11-30)
- Review skill 0.1 (step 4A), status active. Reviews one concept or one existing flow against `core/review-criteria.md`, read at run time. One card per direction: per criterion a proposed score (green / yellow / red / no evidence), the evidence with the screen it is on, and what is missing. No evidence on a screen cannot be green. Overall result is the weakest criterion (red < no evidence < yellow < green), and every "no evidence" criterion is listed next to it. The last criterion, "what works today and should stay", is always on the card. Twelve general checks from the designer's first blind review: consistent sort, column and detail order; no repeats of tab or filter text; action inside the panel it decides; an after-state for every control; the record stays after an action; done looks done; the list can be filtered and sorted; overview first with the same structure everywhere; honest click counts; words with two readings are flagged; the reviewed version is named; links look like links. The skill runs blind: page text about the target is a claim, not evidence. "Seen from code" marks every visual check as not judged. The card ends with an empty "Designer decision" field that the skill never fills. The registry sentence "does not judge" is unchanged until the designer writes the ADR note.

## v0.8 (2026-12-01)
- Review skill 0.2: new section "Checks from one expert session, pending confirmation" with six checks (E1 to E6): links between items, more than one next step, queue after a decision, list and detail together, queue overview first, labels say who did what. They stay pending until a second source (another expert or a user session) confirms or drops them. When seen from code, their visual parts are not judged. The card's checks table now covers both sections.

## v0.9 (2026-12-02)
- New skill `ux-rules` 0.1 (step 7, status active). Builds or implements a screen from the product's written UX rules file (default `docs/HANDOVER.md`), using only the components and tokens it allows. When the rules have no answer it logs a question in the dev log and asks, and if no answer comes in time it makes its best choice and logs a deviation. It never edits the rules file. When work starts from existing code it records what was kept, changed or rewritten. At the end it lists every place the rules were left. Replaces the planned "handover" row in the registry.
- Workflow step 7: done when a developer implemented the prototype with the skill and the findings are logged. A new screen is an optional second phase.
