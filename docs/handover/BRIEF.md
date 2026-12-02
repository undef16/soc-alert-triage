# Brief: implement the prototype

Draft v0, AI-assisted, pending security expert review.

## Task

Build the triage flow from `/prototype` as you would for production, with the same flow and UX. Fork the repo, work in a branch of your fork, and open a pull request when you stop. The code and the dev log come back in that PR. Use your own AI agent. The product rules are in `docs/HANDOVER.md`. This tests how easy it is to take a design prototype to development. It does not test you. Every question, deviation and rework goes in `docs/handover/DEV-LOG.md`.

You get:
- Repo: https://github.com/yurimo-del/soc-alert-triage
- Live prototype: https://soc-alert-triage.vercel.app/prototype
- This brief, `docs/HANDOVER.md`, `docs/handover/DEV-LOG.md` and `.claude/skills/ux-rules/SKILL.md`

## What you may reuse

You may reuse prototype code (`app/prototype/`). Log what you kept, changed or rewrote, and why, in the dev log section "Prototype code". If you answer a question by reading the prototype code instead of `docs/HANDOVER.md`, log it as a question.

Put your build in its own route and folder, for example `/triage`. Do not edit `app/prototype/` or `docs/HANDOVER.md`: the prototype stays as the thing to compare against, and gaps in the rules are logged, not fixed quietly.

## Data and rules

- Fake data only, no real backend and no AI calls. Use the same data the prototype reads (`data/`). State may stay in memory.
- Labels and review rules are draft v0, pending security review. Do not add, change or interpret them.
- Use only the components and tokens `docs/HANDOVER.md` allows.
- When the rules have no answer (`[MISSING]` or not covered), do not invent one. Stop, write it in the dev log and ask the project owner.
- If the project owner does not answer quickly, do not wait. Make your best choice, log it as a deviation, and continue.
- No new npm packages without asking first. No secrets and no `.env` files.

## Priorities

These are priorities, not a build order. You decide how to build. Each slice should be complete on its own.

| # | Priority | Slice |
|---|---|---|
| 1 | Must | The frame, the alert list and the case file: select an alert and see its details |
| 2 | Must | The decision: action, the review tick, Apply, the decision record, and the alert moves to Done |
| 3 | Should | Severity filter and sort |
| 4 | Could | The linked alerts popup |

## Timebox

Before you start, write in the dev log how many hours you have. Work by priority and stop when the time is over. Any stop point is a valid result. Our rough guess is one working day for all four slices. It is a guess, not a target.

## Agent setup

- **Claude Code:** the `ux-rules` skill (`.claude/skills/ux-rules/SKILL.md`) loads by itself. Type `/ux-rules` to be sure. The repo's `CLAUDE.md` also applies: the agent proposes a commit message and you commit.
- **Another agent:** tell it to read `docs/HANDOVER.md` and `.claude/skills/ux-rules/SKILL.md` first and follow the skill.

## Done means

1. The slices you built work on fake data.
2. They match `/prototype` side by side.
3. `npm run build` and `npm run lint` pass.
4. The dev log is filled in: hours, slice status, every question, deviation and rework, and the "Prototype code" section. Your final report lists every place you left the rules.
5. The work is in a branch of your fork, and you opened a pull request when you stopped.
