---
name: ux-rules
description: Build or implement screens from a product's written UX rules file, using only the components and tokens it allows, and log every gap and every place the rules were left. Use when asked to build, implement or port a screen or flow from a prototype or design, or when a brief says to follow a product rules file.
argument-hint: <brief or screen to build> [rules file] [dev log]
---

## Origin
- Type: own
- Inspired by: none
- Version: 0.1
- Tuned on: none yet (first run is the developer test)

# UX rules

Build a screen or a flow so that it follows the product's written UX rules. The rules file is the authority. Your own taste, your habits and the defaults of your tools are not.

## Input
- **Brief:** what to build, and any priorities or time limits. Read it fully.
- **Rules file:** the product rules. Default `docs/HANDOVER.md`. If the file is missing, stop and ask.
- **Dev log:** where gaps are recorded. Default `docs/handover/DEV-LOG.md`. If it does not exist, ask where to log.

## Before building
1. Read the whole rules file, then the brief. Do not skim: a rule that applies is often in a section you did not expect.
2. Write down, in a few lines, which rules apply to the work and which parts of the work the rules do not cover.
3. If the task starts from existing code, read what you plan to reuse before you decide to keep it.

## While building
- Use only the components and tokens the rules allow. If something is not on the list, it is not allowed until the rules say so.
- For every choice you make (a component, a size, a space, a color, a label, a state), be able to name the rules section behind it. If you cannot, treat it as a gap.
- Do not add dependencies without asking.
- Do not edit the rules file, and do not change anything the brief says to leave alone.
- Follow the order of priorities in the brief. Finish one slice before you start the next, unless the brief says otherwise.

## When the rules have no answer
This is the case when the rules say `[MISSING]` or simply do not cover the question.
1. Do not invent a value, a component or a pattern. A good guess is still a guess.
2. Write a row in the dev log, type `question`: what you needed, which section you looked in.
3. Ask the owner of the rules. Keep working on parts the gap does not touch.
4. When the answer comes, finish the log row with how it was resolved.
5. If the brief says not to wait, or no answer comes in reasonable time: make your best choice, change the row to type `deviation`, say what you chose and why, and continue.

## When you must leave the rules
Sometimes the rules cannot be followed (they clash with the brief, with each other, or with what the platform allows). Log a `deviation` before you do it: which rule, what you did instead, why. If something already built has to change because of a rule you found or a rule that was clarified, log `rework`.

## Reusing existing code
If the work starts from an existing implementation, record for each file or area whether you kept it, changed it or rewrote it, and why. If you answered a question from the code instead of from the rules, that is a gap in the rules: log it as a question.

## At the end
1. Go through the rules file section by section and check the work against it.
2. List every place where you left the rules, each with its rule, what you did and why. Each one must also be a row in the dev log.
3. List the open questions that nobody has answered.
4. Make sure the dev log is complete, including the hours or status lines the brief asks for.

Never close a gap by editing the rules to match your work. The owner decides what the rules say.
