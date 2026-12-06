# Implementation Plan: Triage Flow Production Build

**Branch**: `001-triage-flow-build` | **Date**: 2026-12-04 | **Spec**: `specs/001-triage-flow-build/spec.md`

**Input**: Feature specification from `specs/001-triage-flow-build/spec.md`

**Authority stack**: `docs/HANDOVER.md` (build rules, wins all ties) → `docs/handover/BRIEF.md` (slices, done criteria) → `docs/handover/QUESTIONS.md` (owner answers Q1–Q8, blanket deviation rule) → `docs/handover/DEV-LOG.md` (timebox: half day ~4h, Must slices 1–2 first) → `.claude/skills/ux-rules/SKILL.md` (hard constraints).

## Summary

Build the SOC alert-triage screen as production code in a greenfield route `app/triage/` (folder exists, empty), reproducing the archived prototype's flow and UX from `docs/HANDOVER.md` alone — never from `prototype.zip`. Work proceeds by BRIEF priority: slice 1 (frame + queue + case file) and slice 2 (decision) are Must and come first; slice 3 (filter + sort) and slice 4 (linked-alerts modal) follow only if the half-day timebox allows. Data is fake and in-memory only: 15 alerts from `data/alerts/eval-set.json`, recorded responses from `data/fallback/alert-001…015.json`, fake extras from `data/wireframe/c-v3-extras.json`. No backend, no live AI calls, no new packages, no secrets. Every HANDOVER gap is resolved by an owner answer (Q1–Q8) or a pre-authorized logged deviation — the builder never invents silently and never blocks waiting.

## Technical Context

No NEEDS CLARIFICATION remains — every item below is resolved by the checked-in context listed above.

**Language/Version**: TypeScript strict (repo `tsconfig`), React 19.3.0, Next.js 16.4.6 App Router. Next 16 has breaking API changes: check `node_modules/next/dist/docs/` before using any Next API (per `AGENTS.md`).

**Primary Dependencies**: `@carbon/react` ^1.120.0, `@carbon/styles` ^1.120.0, `zod` (schema validation). No new npm packages without asking the owner first (BRIEF rule; repo CLAUDE.md rule 4).

**Storage**: None. Build-time fake data loaded on the server + in-memory client state only, reset on reload (matches prototype). No backend, no live AI calls, no `.env` files.

**Testing**: No test script in `package.json` (`dev` / `build` / `start` / `lint` only). Verification is `npm run build` + `npm run lint` plus the manual `quickstart.md` walkthrough (side-by-side match per built slice). No invented metrics; unevaluated numbers stay `TBD after eval run`.

**Target Platform**: Desktop only, single light theme (white). No small-width behavior specified (HANDOVER §3 "Desktop only in v0"); no dark theme (Q5: white only).

**Project Type**: Web application — single new App Router route (`app/triage/`) inside the existing Next.js repo. No external interfaces: the screen reads local fake data and keeps decisions in memory.

**Performance Goals**: None specified; prototype-scale page (15 alerts, build-time data). No optimization work planned.

**Constraints**:
- Carbon-only styling (ADR-06): no Tailwind, no inline styles, no hex colors, no custom fonts/sizes in new code.
- AI layer rules (repo CLAUDE.md): UI calls only the adapter interface, never a provider SDK; this build reads recorded responses only (`AI_PROVIDER`-equivalent behavior is out of scope — Q8 recorded-only).
- Human in control: every recommended action requires tick + click; the AI only suggests.
- Synthetic data only (documentation IPs, `example.com`); never touch `prototype.zip` (no restore/unzip/read) or `docs/HANDOVER.md` (byte-identical after work).
- `ux-rules` skill: only HANDOVER-allowed components/tokens; every choice cites a HANDOVER section; gaps logged as question/deviation rows, never invented silently.

**Scale/Scope**: 1 route, ~6–8 new files under `app/triage/`, 15 fake alerts, 4 slices (2 Must). Timebox half day (~4h): Must slices 1–2 first.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` is an unfilled template (all `[PRINCIPLE_N_NAME]` placeholders, no ratified content). Finding: **it imposes no additional constraints** on this feature. No principle to check against, no test-first mandate in force, no complexity gate triggered.

Post-design re-check: nothing in `research.md` / `data-model.md` / `quickstart.md` introduces a library, CLI surface, versioned contract, or cross-service dependency, so there is nothing that a future filled-in constitution would retroactively flag at plan level. No violations; Complexity Tracking stays empty.

Additional gates for this feature (from BRIEF + repo rules, enforced at build time):
- G1: No edit to `app/prototype/`, `prototype.zip`, or `docs/HANDOVER.md` (verify via `git status` — only `app/triage/` + dev-log + spec artifacts change).
- G2: `npm run build` passes. G3: `npm run lint` passes.
- G4: Every deviation in this plan is logged by the builder in `docs/handover/DEV-LOG.md` with HANDOVER section + resolution.
- G5: Side-by-side match vs the prototype per built slice, or a logged deviation per difference.

## Project Structure

### Documentation (this feature)

```text
specs/001-triage-flow-build/
├── plan.md              # This file (/speckit-plan output)
├── research.md          # Phase 0 output (Decision/Rationale/Alternatives per choice)
├── data-model.md        # Phase 1 output (entities incl. in-memory Draft, DecisionRecord, TabState)
├── quickstart.md        # Phase 1 output (runnable validation per slice)
├── checklists/          # Existing: requirements.md (untouched)
└── tasks.md             # Phase 2 output (NOT created by /speckit-plan)
```

`contracts/` is intentionally skipped: this feature has no external interfaces — it is an internal UI screen reading local fake data with in-memory state. There is no API surface, no provider SDK call from UI code (recorded responses only, Q8), and no cross-component contract beyond the shared `triage-state.ts`-equivalent rules module, which is internal source code, not a contract. Stating this here satisfies the template's contracts slot with a reason instead of an empty directory.

### Source Code (repository root)

Single-project layout (template Option 1). The delivered plan uses only this structure; Options 2–3 do not apply (no backend/frontend split, no mobile).

```text
app/triage/                 # NEW — greenfield route (folder exists, empty)
├── layout.tsx              # Per-route Carbon CSS import + Theme white (follows root pattern: no global CSS in app/layout.tsx)
├── page.tsx                # Server side: build-time load of alerts + recorded responses + fake extras
├── triage-app.tsx          # Frame: header, queue tabs, panels, footer, client state
├── alert-list.tsx          # Severity filter, sort toolbar, queue rows
├── alert-detail.tsx        # Case file (detail panel), decision record, empty + error states
├── action-controls.tsx     # Action form (Accept/Reject/Modify) + apply button + KIND map
├── linked-alerts-modal.tsx # Linked-alerts ComposedModal (slice 4 only)
├── triage-state.ts         # Shared rules: choices, sort, tag types, apply gate, computeReview use
└── triage.css              # Layout/tokens/type roles; only var(--cds-*) + HANDOVER-allowed overrides

lib/schemas/                # UNTOUCHED — single source of truth (Alert, TriageResult, review-rules.ts)
lib/ai/                     # UNTOUCHED — adapter not called by this build (recorded-only, Q8)
data/alerts/eval-set.json   # READ-ONLY — 15 cases alert-001…015
data/fallback/              # READ-ONLY — alert-001…015.json, all present, meta.source "fallback"
data/wireframe/c-v3-extras.json  # READ-ONLY — linked entries (5 alerts) + detail entries (3 alerts)
```

No home-page link to `/triage` is added in this plan (no rule covers it; adding site chrome risks the HANDOVER §3 "no site header / no page container" rule — builder decision: skip, log as deviation if the walkthrough needs an entry point, since `npm run dev` + direct `/triage` URL suffices).

### Build order (BRIEF slices, Must first)

1. Slice 1 — frame, queue tabs, case-file sections in HANDOVER §3 order, empty/error states (incl. the unreachable-on-current-data "No recorded response" state).
2. Slice 2 — decision form, apply gate, decision record, Needs review→Done transition.
3. Slice 3 — severity filter + sort (filter clears on tab switch, sort stays).
4. Slice 4 — linked-alerts modal (own `idPrefix`, single primary action in modal footer).

Each slice is independently verifiable via `quickstart.md`. Stop at the timebox; any stop point is valid per BRIEF.

## Complexity Tracking

No constitution violations (constitution is an unfilled template — see Constitution Check). Table intentionally empty.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| — | — | — |

## Deviation choices baked into this plan

Owner pre-authorized (QUESTIONS.md blanket rule: choose + log deviation + go on). The builder MUST log each as a `deviation` row in `docs/handover/DEV-LOG.md`. Full Decision/Rationale/Alternatives in `research.md`; entity shapes in `data-model.md`.

1. **"AI ready" derivation** — HANDOVER never defines it. Choice: an alert is AI-ready iff a recorded response exists for it. (Unreachable gap on current data: all 15 fallbacks present, so every alert is AI-ready and the no-response state cannot trigger — implement it anyway per FR.)
2. **Tab state is in-memory only** — no schema field exists. Choice: minimal local shape `{ selectedId: string | null, tab: 'needs-review' | 'done', severityFilter: Severity | null, sort: 'severity' | 'newest' | 'oldest', decisions: Record<alertId, DecisionRecord>, drafts: Record<alertId, Draft> }`.
3. **Failure-reason string source** — unspecified. Choice: use `reason` when present, else the literal `"unknown reason"` (matches HANDOVER §7 wording).
4. **Linked-table columns** — undefined. Choice: columns derived from entry fields — id / source / time / title / reason — marked as deviation.
5. **HANDOVER wins over spec.md on severity colors** — spec.md paraphrases lossily; exact mapping is Critical `red`, High `magenta`, Medium `purple`, Low `blue` (HANDOVER §1 / `triage-state.ts` `SEVERITY_TAG`).
6. **Q1–Q8 applied**: single `proto-origin` class (panel + modal); no icons, text marks only; copy-Carbon-value + source comment + log per new token; body role for all values (no code role); white theme only; build-time load, no loading state; page-level error mirrors per-alert pattern (detail-panel notification + reason, no retry); recorded-only labelling.
7. **No `.specify/extensions.yml` exists** — all extension hooks skipped silently (nothing to run).

## Open questions / blockers

None that block the build. Q1–Q8 are answered; the remaining gaps above are pre-authorized deviation choices. Per the blanket rule, the builder asks the owner only if truly stuck (closest candidate: Q7 page-level error can only be exercised by simulating a data-load failure, since real failure is impossible with checked-in fake data — covered in `quickstart.md` as an optional simulation, not a blocker).
