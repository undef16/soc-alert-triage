# Skill lessons

One entry per gap found in a skill. These are generalized into the framework at the end of the project.

## Entry format

```
### YYYY-MM-DD · <skill> v<version> · step <n>
- Compared: skill vs <designer blind review | user choice | user findings | developer question>
- Gap: what the skill missed or got wrong
- Fix: what changed in the skill
- Generalized lesson (no project facts): ...
```

### 2026-12-01 · review v0.2 · step 4
- Compared: skill vs the designer's feedback on the C v3 card (not a blind review)
- Gap: the run was done in the session that built the concept, and from code only. The skill has a rule that the builder does not review, but nothing enforced it. Every visual check came out "not judged", which the designer found not enough.
- Fix: none in the skill yet. The next run, on C v3.1, happens in a fresh session with screenshots of every frame.
- Generalized lesson (no project facts): a review is blind only if it runs in a context that never saw the build. Start it fresh, and require screenshots before visual checks, instead of accepting "not judged".

### 2026-12-01 · review v0.2 · step 3
- Compared: skill vs the designer's feedback on the C v3 card (not a blind review)
- Gap: some checks broke only because the designer chose the opposite on purpose (for example, a fixed sort order and a full detail on the fast path). The skill scored them as breaks and lowered criteria, so a deliberate decision looked like a defect.
- Fix: planned for v0.3, not applied. The skill reads a short list of designer decisions and marks such a result "conflicts with decision X" instead of red.
- Generalized lesson (no project facts): a review must tell a design defect apart from a deliberate trade-off. Give the reviewer the list of decisions, and report conflicts separately from scores.

## 2026-12-01 · review skill · from the C v3 run

Draft, from one session, for v0.3.

1. Run the review in a fresh session, never the one that built the concept.
2. Every review uses screenshots of all frames. Code alone is not enough for visual checks.
3. The skill reads a short list of designer decisions. A conflict with one is marked "conflicts with decision X", not red.
4. Candidate checks from findings the skill missed:
   - no cut text anywhere (titles, fields, recommendations)
   - every icon or glyph has a word next to it
   - every popup or "View more" has a next action
   - filters on one screen never contradict each other
