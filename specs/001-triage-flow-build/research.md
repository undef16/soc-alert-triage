# Research: Triage Flow Production Build

**Branch**: `001-triage-flow-build` | **Date**: 2026-12-04 | **Spec**: `specs/001-triage-flow-build/spec.md`

Phase 0 output. Every choice below resolves a HANDOVER `[MISSING]` or an uncovered behavior using only: owner answers (`docs/handover/QUESTIONS.md` Q1–Q8), the blanket rule (choose + log deviation + go on), and the HANDOVER-wins tie-break. No external research was needed — Carbon docs are referenced by URL only where the builder must verify at build time.

## R1 — "AI ready" derivation (HANDOVER never defines it)

- **Decision**: An alert is AI-ready iff a recorded response exists for it in `data/fallback/<id>.json`. `initialDraft` pre-selects Accept for AI-ready alerts, nothing otherwise; the tick always starts unticked.
- **Rationale**: The only observable signal in a recorded-only build (Q8) is response presence. HANDOVER §2 ties defaults to "AI ready" and §7 ties the error state to "no recorded response" — presence/absence is the single consistent reading of both.
- **Alternatives**: (a) Read a readiness flag from data — rejected: no such field exists in `eval-set.json` or fallback files. (b) Treat all alerts as AI-ready — rejected: makes the HANDOVER §7 error state dead code with no derivation rule.
- **Deviation note**: All 15 fallback files are present, so every alert is AI-ready on current data and the no-response state cannot trigger — it must still be implemented (spec FR for slice 1), and the builder verifies it with a temporarily removed/renamed fallback file (see `quickstart.md`), restoring the file afterwards.

## R2 — Needs-review / Done tab state is in-memory only

- **Decision**: Minimal local client state, no schema change: `{ selectedId: string | null, tab: 'needs-review' | 'done', severityFilter: Severity | null, sort: 'severity' | 'newest' | 'oldest', decisions: Record<alertId, DecisionRecord>, drafts: Record<alertId, Draft> }`. An alert is Done iff a `DecisionRecord` exists for it. Full entity shapes in `data-model.md`.
- **Rationale**: `lib/schemas/` has no status/tab field and BRIEF forbids changing draft-v0 labels/rules; state resets on reload like the prototype. Keeping queue state in the client preserves schema purity.
- **Alternatives**: (a) Add a `status` field to the Alert schema — rejected: mutates the single source of truth and the draft-v0 labels BRIEF freezes. (b) Derive Done from `needs_human_review` — rejected: that flag is a review-routing rule from `review-rules.ts`, not a decision record.

## R3 — Failure-reason string source unspecified

- **Decision**: Detail `InlineNotification` subtitle uses the recorded `reason` when present, else the literal `"unknown reason"` — exactly the HANDOVER §7 wording (`"No recorded response"` title + reason or `"unknown reason"`).
- **Rationale**: Copies the only error text HANDOVER specifies; no invented copy. Same pattern mirrors to the page-level error (Q7): notification in the detail panel with the load-failure reason, no retry in v0.
- **Alternatives**: Inventing friendlier copy ("we couldn't load…") — rejected: HANDOVER §7 fixes the title and the ux-rules skill forbids inventing values.

## R4 — Linked-table columns undefined

- **Decision**: Columns derived from the linked-entry fields in `data/wireframe/c-v3-extras.json`: id / source / time / title / reason (link reason). Alerts without entries use the §7 placeholder `"No linked alerts."`; all other alerts use the §7 placeholders for missing extras parts.
- **Rationale**: The entry objects carry exactly these five fields; showing all five loses no information and the link reason is the modal's "why linked" content (HANDOVER §3 modal body order: why linked → table → decide form).
- **Alternatives**: Showing only id + title — rejected: drops the reason-for-linking, which is the modal's stated purpose. Adding columns not in the data — rejected: invention.

## R5 — HANDOVER wins over spec.md on severity colors

- **Decision**: Exact mapping — Critical `red`, High `magenta`, Medium `purple`, Low `blue` (`Tag`, `size="sm"` in list, default in detail header). Status/result tags per HANDOVER §1: "AI ready" `teal`, "Needs review" `high-contrast`, Accepted/Modified `green` + ✓, Rejected `warm-gray` + ✗, No-response `outline`, recorded-response `cool-gray`. Marks are `aria-hidden` text; the word always shows (color never the only signal).
- **Rationale**: Spec.md paraphrases HANDOVER lossily ("Magenta-like high/medium/low tiers"); HANDOVER §1 + `triage-state.ts` `SEVERITY_TAG`/`RESULT_TAG` are exact. Plan states the tie-break explicitly so the builder never guesses.
- **Alternatives**: Following spec.md wording — rejected: ambiguous tag types would fail the side-by-side match gate.

## R6 — Route styling pattern (per-route Carbon CSS + white Theme)

- **Decision**: `app/triage/layout.tsx` imports Carbon's ready CSS + `triage.css` and wraps in `<Theme theme="white" className="triage-app">`, mirroring the archived prototype's `layout.tsx` pattern (root `app/layout.tsx` loads no global CSS). New layout needs get new token-based classes in `triage.css`; spacing/type copies carry source comments (`@carbon/layout`, `@carbon/type`).
- **Rationale**: HANDOVER §§3–6 require the full-width app frame, token-only styling, and the `.proto-app`-equivalent token scope. Q3 authorizes copying missing Carbon values with comments; Q5 fixes white only.
- **Alternatives**: Global CSS import in root layout — rejected: contradicts the existing root pattern and risks leaking app styles into site pages.

## R7 — Build-time load, no loading state (Q6)

- **Decision**: `page.tsx` loads alerts + recorded responses + fake extras at build/request time on the server and passes them down; no skeleton, spinner, or loading branch.
- **Rationale**: Owner answer Q6: "Load like the prototype. No loading state." Data is checked-in fake data; there is no runtime fetch to be pending on.
- **Alternatives**: Adding a defensive loading skeleton — rejected: an unspecced state the side-by-side gate cannot verify.

## R8 — Page-level error mirrors per-alert pattern (Q7)

- **Decision**: If the alert dataset itself fails to load, show an error notification in the detail panel with the reason, no retry in v0 — the per-alert HANDOVER §7 pattern lifted to page level. Queue shows the empty-list text; nothing invented.
- **Rationale**: Owner answer Q7 verbatim. Reuses the one approved error pattern instead of inventing product behavior in the error path.
- **Alternatives**: Full-page error boundary with retry button — rejected: retry is explicitly out of v0.

## R9 — Recorded-only labelling (Q8)

- **Decision**: Every shown result carries `Tag type="cool-gray"` `"Recorded response (fallback)"`; footer reads `"Prototype. Recorded AI responses only."` The label does not read `meta.source`; live labelling is deferred, not decided.
- **Rationale**: Owner answer Q8. Mislabeling affects analyst trust (the SOC manager's evaluation criterion), so the conservative recorded-only label stands until specified otherwise.
- **Alternatives**: Reading `meta.source` to vary the label — rejected: HANDOVER §7 notes the label is written for recorded responses only.

## R10 — Single origin-mark class (Q1)

- **Decision**: One class — `proto-origin` — in panel and modal (renamed to the `triage.css` equivalent, e.g. `.triage-origin`), carrying helper-text-01 styling for `[fake]` / `(payload)` / `(derived)` marks.
- **Rationale**: Owner answer Q1 resolves the HANDOVER §1 `[MISSING: one class]` gap; unifies the panel/modal drift.
- **Alternatives**: Keeping both classes — rejected: bakes the inconsistency into the new screen.

## R11 — No icons (Q2), body role for code-like values (Q4)

- **Decision**: No icons anywhere in v0; ✓/✗ stay text marks. IPs, identifiers, and payload values use the body role (`body-01`); no monospace/code role is introduced.
- **Rationale**: Owner answers Q2/Q4. Readability trade-off accepted for v0; code role deferred to later.
- **Alternatives**: Carbon icons with text pairing / a new code role — rejected: both need rules that do not exist yet.

## R12 — Token extension rule (Q3)

- **Decision**: If the build needs a `Stack` gap other than 3/5 or a spacing token at/above the unused range, copy Carbon's value into the `.triage-app` block, comment the source (`@carbon/layout`), and log each added token as a deviation. Same for the four fragile Carbon-internal overrides if re-needed (row wrapping, selected-row state, sort-menu anchoring, tag margin — HANDOVER "Allowed overrides", all fragile on upgrade).
- **Rationale**: Owner answer Q3 option (a). Keeps layout unblocked without silent invention.
- **Alternatives**: Stop-and-ask per token — rejected by the owner (blanket build-on rule).

## R13 — No contracts, no packages, no env, no hooks

- **Decision**: Skip `contracts/` (internal UI screen on fake in-memory data — reason recorded in `plan.md`). No new npm packages; no `.env` files (only `.env.example` may ever be read); `.specify/extensions.yml` does not exist so all extension hooks are skipped silently. Constitution is an unfilled template imposing no constraints.
- **Rationale**: Each "skip" traces to a checked fact (BRIEF rules, repo CLAUDE.md rules 2–4, missing-file checks), not to judgment. Stating them prevents the builder from re-investigating.
- **Alternatives**: None considered — these are repo-level hard rules, not choices.

## Verification references (for the builder)

- Carbon component semantics: https://carbondesignsystem.com (HANDOVER header). Verify `ComposedModal` (not `Modal`) for the kind-changing footer button, `Dropdown type="inline"`, `DismissibleTag` selected-filter behavior.
- Next.js 16.4.6 breaking changes: `node_modules/next/dist/docs/` before writing `layout.tsx` / `page.tsx` (per `AGENTS.md`).
- Post-upgrade fragility re-check list: the four Carbon-internal selectors + copied spacing/type token values vs `@carbon/layout` / `@carbon/type` (HANDOVER §§4–5, §8).
