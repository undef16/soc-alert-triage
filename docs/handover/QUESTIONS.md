# Open questions to the product owner: triage production build

**Date asked**: 2026-12-04
**Spec**: `specs/001-triage-flow-build/spec.md`
**Rules**: `docs/HANDOVER.md` (draft v0) · **Process**: `docs/handover/BRIEF.md`
**Status**: Answered 2026-12-04 — see "Owner answers" below. Every question is also logged in `docs/handover/DEV-LOG.md`.

## Owner answers (2026-12-04)

> From here, please don't wait for me: build, and if something is missing, choose, log it as a deviation, and go on. Ask me only if you are really stuck.

| ID | Answer |
|---|---|
| Q1 | One class — `proto-origin` — in the panel and the modal. |
| Q2 | No icons in v0. Text marks only. |
| Q3 | Option (a): copy Carbon's value into `.proto-app`, comment the source, log each new token. |
| Q4 | Body role for everything in v0. A code role is a good idea for later, not now. |
| Q5 | White only. |
| Q6 | Load like the prototype. No loading state. |
| Q7 | Mirror the per-alert pattern at page level: error notification in the detail panel with the reason. No retry in v0. |
| Q8 | Recorded only in v0. Live labelling deferred, not decided. |

## How to answer

Reply to each question by its ID (Q1–Q8). One line per question is enough
("Q3: use option B"). If a question gets no quick answer, we do **not** wait:
we make our best choice, log it in the dev log as a `deviation`, and continue.
Nothing is invented silently — every guess is on record.

## Stopper map (summary)

"Stopper" here means: the build cannot proceed on that point without either
your answer or a logged deviation. Per BRIEF, a deviation never blocks us for
long — but the table below shows where each question bites, so you can see
the cost of leaving it open.

| ID | Question in short | Bites hardest at | Hard stopper? |
|---|---|---|---|
| Q1 | Single class for origin marks | Slice 1 (case file) + Slice 4 (modal) | No — shippable with a logged deviation (duplicate class) |
| Q2 | Icon rule | Any future icon need; v0 uses none | No |
| Q3 | `Stack` gaps beyond 3/5; spacing above `spacing-09` | Any new layout need in Slices 1–4 | Only if a new spacing need appears — then yes, that element waits |
| Q4 | Type roles beyond the six (e.g. code/monospace) | Case-file values that are code-like (IPs, identifiers) | Only if you want a distinct code style — otherwise no |
| Q5 | Any theme besides white, incl. dark | Whole screen | No for v0 (white is specified); yes if you want dark mode scoped in |
| Q6 | Loading state | Slice 1 (frame + list) | Yes, if the new screen loads data differently from the prototype; no, if it loads the same way (build-time, in-memory) |
| Q7 | Page-level error (alert data itself fails) | Slice 1 (robustness of the whole screen) | Closest thing to a true stopper: without an answer we ship a deviation error state |
| Q8 | Labelling a live (non-recorded) response | Slices 1–2, only if live data is ever shown | No for v0 (recorded responses only) |

---

## Q1 — One class for origin marks

**HANDOVER reference**: §1 "Origin marks" (`alert-detail.tsx`, `linked-alerts-modal.tsx`) — marked `[MISSING: one class for this. The panel uses proto-helper, the modal uses proto-origin.]`

**Context**: Any value that does not come from the alert or a recorded response
says where it came from: `[fake]`, `(payload)` or `(derived)`. Today the
detail panel styles these with one class and the modal with another, although
they mean the same thing.

**Exact question**: Which single class should the new screen use for origin
marks in both the panel and the modal — `proto-helper`, `proto-origin`, or a
new shared class name of your choice?

**Why it matters**: Two classes for one meaning invite drift: the next author
picks either one at random and the product ends up with two visually different
"same" labels.

**What is blocked**: Slice 1 (case file) and Slice 4 (modal) can be built with
a duplicated class, but that bakes the inconsistency into the new screen.

**If no answer**: We reuse the panel's class everywhere and log the deviation.

---

## Q2 — Icon rule

**HANDOVER reference**: §1 "Icons" — `[MISSING: an icon rule.]`

**Context**: v0 uses no icons; the ✓ and ✗ marks are text. The rules neither
allow nor forbid icons anywhere.

**Exact question**: Are icons allowed in the new screen at all? If yes, from
which set, in which places, and with what accessibility requirement
(e.g. always paired with text)? If no, confirm "no icons in v0".

**Why it matters**: Without a rule, any icon added later is a guess that the
security/design review may reject, causing rework.

**What is blocked**: Nothing in Slices 1–4 — v0 needs no icons. This question
only protects future work.

**If no answer**: No icons; text marks only. Logged as a deviation.

---

## Q3 — Spacing beyond the used tokens

**HANDOVER reference**: §4, last paragraph — `[MISSING: a rule for any other Stack gap, and for spacing tokens above spacing-09.]`

**Context**: Only `Stack gap={3}` / `gap={5}` and tokens up to `spacing-07`
are used in v0. The generic rule ("copy Carbon's value into `.proto-app`
and comment the source") exists, but there is no confirmation it applies to
gaps and tokens v0 never used.

**Exact question**: If the new screen needs a `Stack` gap other than 3 or 5,
or a spacing token above `spacing-09`, should we (a) apply the existing
copy-Carbon's-value rule and proceed, or (b) stop and ask per case?

**Why it matters**: Slices 1–4 are planned to fit existing tokens, but any new
layout need (e.g. modal spacing, denser rows) hits this gap immediately.

**What is blocked**: Only the specific element that needs the missing token —
everything else proceeds.

**If no answer**: Option (a): follow the copy-value rule, comment the source,
log each added token as a deviation.

---

## Q4 — Type roles beyond the six

**HANDOVER reference**: §5, last line — `[MISSING: type roles beyond these six, for example a code or monospace role.]`

**Context**: Six text roles are defined (panel title, section heading,
sub-heading, body, field label, helper). Alert data contains code-like values
(IP addresses, identifiers, payloads) with no assigned role.

**Exact question**: Should code-like values get their own type role (e.g. a
monospace role mapped to a Carbon type token), or should they stay in the
body role? If a new role: which Carbon token does it map to?

**Why it matters**: IP addresses and identifiers in a proportional font are
harder to scan and copy correctly — a daily annoyance for a triage analyst.

**What is blocked**: Nothing structurally; the case file renders either way.
What is at stake is readability of Slice 1.

**If no answer**: Body role for everything; no new role invented. Logged as a
deviation.

---

## Q5 — Theme

**HANDOVER reference**: §6 — `[MISSING: any other theme, including dark.]`

**Context**: v0 specifies the white theme only, set once on `Theme`.

**Exact question**: Is white the only theme for the new screen in v0?
Confirm "white only", or scope which additional theme (e.g. dark) is wanted
and whether it is in scope for this build or later.

**Why it matters**: A second theme doubles the visual verification surface
(side-by-side match against the prototype per built slice).

**What is blocked**: Nothing in v0 if the answer is "white only". If dark mode
is wanted now, it becomes a scope question that reshapes all four slices.

**If no answer**: White only. Logged as a deviation.

---

## Q6 — Loading state

**HANDOVER reference**: §7 "Gaps" — `[MISSING: loading state. Data is loaded on the server at build time, so the prototype has none.]`

**Context**: The prototype never loads: data is in place at build time. If the
new screen loads the same way, it needs no loading state either. If it fetches
anything at runtime, a state is missing from the rules.

**Exact question**: Will the new screen load data exactly like the prototype
(build-time/fake data in memory — no loading state needed), or is there any
runtime loading? If runtime loading exists: what skeleton/spinner pattern and
which component should we use?

**Why it matters**: This is the only question that can change Slice 1's frame:
a loading path needs a designed state, not an afterthought.

**What is blocked**: If loading matches the prototype — nothing. If there is
runtime loading — the list/panel loading presentation waits for your answer
(or a logged deviation).

**If no answer**: We assume prototype-like loading (no loading state) and log
the deviation.

---

## Q7 — Page-level error

**HANDOVER reference**: §7 "Gaps" — `[MISSING: page-level error, for example when the alert data itself fails to load. Only the per-alert error exists.]`

**Context**: The rules define exactly one error: "No recorded response" per
alert (outline tag in the row + error notification in the detail). There is no
rule for the whole dataset failing — the screen's equivalent of a 500.

**Exact question**: What should the new screen show if the alert data itself
cannot be loaded? Please specify: layout (full-panel message? which panel?),
text, and whether any retry/secondary action exists. If you prefer, authorize
us to mirror the per-alert error pattern at page level and we will do that.

**Why it matters**: This is the closest thing to a true stopper in the list.
An unhandled total failure is the one state a reviewer will always probe, and
inventing it ourselves means inventing product behavior in an error path.

**What is blocked**: Slice 1 ships either way, but its failure path is either
your design or our logged deviation — there is no third option.

**If no answer**: Full-detail-panel message mirroring the per-alert pattern
(typed heading + reason, no invented data), logged as a deviation.

---

## Q8 — Labelling a live (non-recorded) response

**HANDOVER reference**: §7 "Gaps" — `[MISSING: how a live (non-recorded) response is labelled. The label is written for recorded responses only and does not read meta.source.]`

**Context**: Every result shown in v0 carries the "Recorded response
(fallback)" tag. The rules say nothing about labelling a live response, and
the label does not read the response's source field.

**Exact question**: For v0 (fake data only), confirm that every response shown
is labelled as recorded — i.e. this question is deferred, not decided. If any
live response can appear in this build: what exact label text and tag type
should it carry, and should the label start reading `meta.source`?

**Why it matters**: Mislabeling a live suggestion as recorded (or vice versa)
directly affects analyst trust — the one thing the secondary user (SOC manager)
is evaluating.

**What is blocked**: Nothing in v0 if all data stays recorded. If live data
enters scope, Slices 1–2 wait for this label.

**If no answer**: Recorded-only labelling; any live-looking data is treated as
out of scope and flagged, not relabelled. Logged as a deviation.
