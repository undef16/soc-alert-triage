# Quickstart: Triage Flow Production Build

**Branch**: `001-triage-flow-build` | **Date**: 2026-12-04 | **Spec**: `specs/001-triage-flow-build/spec.md`

Runnable validation for the builder, slice by slice. Follows BRIEF done criteria + repo gates (`npm run build`, `npm run lint`). No test script exists in this repo — this walkthrough is the verification.

## Prerequisites

- `npm install` state is sane; Node runs the repo's Next 16.4.6 toolchain.
- Data files present and untouched: `data/alerts/eval-set.json` (15 cases), `data/fallback/alert-001…015.json` (all 15), `data/wireframe/c-v3-extras.json`.
- `prototype.zip` stays archived — never restore, unzip, or read it. Side-by-side comparison (see bottom) is against HANDOVER rules and the live prototype URL from `docs/handover/BRIEF.md`, not against reconstructed prototype code.

## 1. Start the screen

```powershell
npm run dev
```

Open `http://localhost:3000/triage` (direct URL — no home-page link is added in this plan). Expect: full-width app frame (Carbon `Header`, fixed queue + detail panels scrolling independently, quiet footer line), "Needs review N" / "Done M" tabs with counts, Needs-review list shown, detail panel prompting to select an alert.

## 2. Slice 1 — queue + case file

1. Confirm tab counts: Needs review 15, Done 0 on first load (all 15 fallbacks present → all AI-ready).
2. Select several alerts, including one with linked extras (001, 003, 010, 011, or 012) and one without. Each case file must appear in HANDOVER §3 order: header (severity tag, `ID: title`, time, status + recorded-response tags) → alert details → what happened → context → linked alerts → recommendations, each section with divider + heading, header divider stronger.
3. Check origin marks: every non-source value carries `[fake]`, `(payload)`, or `(derived)` in the single `proto-origin`-equivalent class, panel and modal alike.
4. **No-response state (unreachable on current data — simulate)**: temporarily move one fallback file aside (e.g. rename `data/fallback/alert-007.json` to `*.bak`), reload, confirm that alert's row shows the `outline` "No recorded response" tag sorted last and its detail shows the error `InlineNotification` with the reason (or "unknown reason") instead of an invented result. **Restore the file immediately afterwards** and reload to green.
5. **Page-level error (Q7 simulation, optional)**: with server stopped, temporarily point the data load at a missing path (or rename `data/alerts/eval-set.json` briefly) and confirm the detail panel shows the mirrored error notification with the reason, no retry. Restore immediately.

## 3. Slice 2 — decision (Must: Accept / Modify / Reject)

1. Open an AI-ready alert: Accept is pre-chosen, tick unticked, button reads "Accept" (primary).
2. **Blocked cases** (each must keep Apply disabled, with no invented error): unticked box; — for a Modify choice, empty custom text; — for a simulated no-response alert, no action chosen (button reads "Apply", primary, disabled).
3. Decide three alerts three ways: Accept; Modify with custom text (tertiary button); Reject (danger button). After each Apply: the alert leaves Needs review at once, stays selected, the form is replaced by the decision record (result tag + ✓/✗, "Moved to Done" while on Needs-review, approved/rejected action, tick confirmation, time), and queue counts update.
4. Revisit a decided alert: decision record shows instead of the form; no second decision is possible (including via the modal).

## 4. Slice 3 — filter + sort (Should)

1. Pick a severity filter: only that severity shows, filter shows selected state with a clear path (DismissibleTag X + ghost "Clear filter"), visible count reflects the active tab.
2. Switch tabs: filter clears, sort order stays.
3. Cycle sort Severity / Newest first / Oldest first in each tab + filter combo: Severity = highest first then oldest first, response-less (simulated) last; newest/oldest order by time.

## 5. Slice 4 — linked-alerts modal (Could)

1. From an alert with linked alerts: "View all" opens the large `ComposedModal` — body order link-reason → table (id/source/time/title/reason) → "Decide \<id\>" form without its own apply button; footer Cancel (secondary) + action-named apply only.
2. With the modal open, the panel's apply sits under the overlay — exactly one usable primary action (the modal's).
3. Decide from inside the modal, then cancel-path: open from another alert and Cancel with no state change. For a decided alert, the modal shows the record and no footer apply.
4. Alerts without linked entries: section shows the `"No linked alerts."` placeholder; modal still opens correctly or is not offered per the builder's HANDOVER-grounded choice (log either way).

## 6. Gates

```powershell
npm run build
npm run lint
```

Both must pass. Then `git status`: only `app/triage/` + `docs/handover/DEV-LOG.md` (+ this spec folder) may change — `app/prototype/`, `prototype.zip`, and `docs/HANDOVER.md` byte-identical.

## 7. Side-by-side vs `/prototype` note

`/prototype` is archived to `prototype.zip` in this branch, so there is no local route to diff against. Compare per built slice against (a) `docs/HANDOVER.md` section by section (components, order, labels, tag types, spacing/type roles, states) and (b) the live prototype URL in `docs/handover/BRIEF.md` where reachable. Every visual, textual, or ordering difference is either fixed or logged as a dev-log deviation with its HANDOVER section — an unexplained difference fails SC-004.
