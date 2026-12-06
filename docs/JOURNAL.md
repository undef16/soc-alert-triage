### AI Sprint Log: SOC Alert Triage Journey

#### Day 1: Foundation & Infrastructure
* **Date:** Day 1 of 21-day Sprint (November 15, 2026)
* **Focus:** Setting up a professional engineering skeleton, establishing product boundaries, and deploying the first live frame.

**What we did step by step:**
1. **Repository Setup:** Created a clean public GitHub repository (`soc-alert-triage`), configured a Node `.gitignore` to protect environment secrets, and applied an MIT License.
2. **Product Guardrails (One-Pager):** Defined the target user (L1/L2 SOC Analyst), core JTBD (instant triage during alert floods), and strict out-of-scope boundaries to prevent scope creep.
3. **Architecture & Documentation:** Wrote foundational docs (`README.md`, `DECISIONS.md` for IBM Carbon choice, and `JOURNAL.md`).
4. **Environment Constraints & Fixes:** Handled Windows/PowerShell path specifics and resolved Git merge conflicts arising from initial remote templates using local-first overrides.
5. **Tech Stack & Deployment:** Initialized Next.js (App Router), installed IBM Carbon Design System (`@carbon/react`), and successfully deployed the working skeleton to Vercel for a Day-1 live link.

**Key Takeaway / Lesson:** 
* *Rule #0 enforced:* Fixing the repository structure and product constraints before touching any UI code establishes a solid, stress-free foundation.

---

#### Day 2: Data Contracts & Fallback Architecture
* **Date:** Day 2 of 21-day Sprint (November 16, 2026)
* **Focus:** Moving from infrastructure to logic. Defining what the AI agent actually returns and protecting the public demo from failing.

**What we are doing today:**
* *I started with planning what I'm going to do today.*
1. **Defining the Data Contract (JSON Schema / Zod):** Instead of designing screens, we map out the exact data structure the AI must return (severity badge, classification, plain-English reasoning, and actionable next steps).
2. **Claude API & Zero-Failure Fallbacks:** Designing the integration logic with built-in spending safety limits, plus a smart fallback mechanism that swaps in pre-verified JSON responses if the API ever rate-limits or goes down.

##### Set up the AI coding agent with rules, not reminders
**What:** Moved coding to Claude Code (run from the Claude app, Cursor used as editor) and gave it project rules in `CLAUDE.md` plus hard limits in `.claude/settings.json`.
**Why:** An agent that writes code in a public portfolio repo needs the same guardrails as a new team member: synthetic data only, no secrets, no commits on its own. Rules written as requests can be forgotten; tool settings cannot.
**How:**
1. Logged in with the Claude subscription. The API key for the app lives only in `.env.local`, because a key set as a system variable silently overrides the subscription.
2. Wrote `CLAUDE.md`: purpose, hard rules, stack, structure, AI layer rules, report format.
3. Blocked reading `.env.local`, `git commit` and `git push` in `.claude/settings.json`.
**Lesson:** Setting up the agent is design work: you define its role, limits and how it reports back, the same way you would onboard a person.
**AI note:** The first journal rule asked the agent to log every task. It produced noise, so the rule was changed to milestones only.

##### Defined the primary user and removed invented numbers
**What:** The primary user is the L1/L2 SOC analyst; the secondary user is the SOC manager. Success criteria no longer contain made-up time savings. See ADR-02.
**Why:** The analyst triages the alerts, so the screen is built for speed of decision. The manager sets review rules and must trust the system, which gives Phase 2 (trust) its story. Making the manager primary would turn the product into a dashboard instead of a triage tool. The earlier "5 minutes to 15 seconds" claim had no source, and an unsupported number in a portfolio project damages credibility more than having no number.
**How:**
1. Rewrote the User section of the one-pager.
2. Replaced the metrics with criteria the eval set can actually measure.
3. Recorded the decision as ADR-02.
**Lesson:** In an AI product, honest success criteria come from evals, not from estimates. A number appears only after the first measured run.

##### Schemas as the contract between model and product
**What:** Defined the Alert and TriageResult schemas in zod, with two triage shapes: what the model may produce, and the full stored result. Human review flags are computed in code from explicit rules. See ADR-03.
**Why:** A prototype trusts whatever the model returns. A product needs a checked contract, and the model must not decide when a human looks. Letting the model set its own review flag would make human oversight depend on the model's own confidence.
**How:**
1. One schema per shape, with TypeScript types inferred from it.
2. A model-output schema that drops unknown keys, so a harmless extra field does not trigger a fallback and distort evals.
3. A strict stored-result schema for saved results and recorded fallback files.
4. A pure `computeReview()` with its rules in a readable list a SOC manager can audit.
**Lesson:** Moving from prototype to product means moving decisions out of the prompt and into code that can be read, tested and audited. Strictness belongs where we control the data, tolerance where the model does.
**AI note:** The agent found a gap in my spec: the model should not return review fields at all, so it proposed a separate model-output schema. I corrected its default to make every schema strict, because a strict model schema would turn small model quirks into fallbacks and make evals measure the fallback instead of the model.

##### An eval set that defines what "correct" means
**What:** Rebuilt the eval set as 15 synthetic alerts with expected results: 5 clear threats, 4 clear false positives and 6 genuinely ambiguous cases, covering all six alert sources. A validation script checks every case against the schemas and the review rules.
**Why:** Without a ground truth, "the AI triages well" is a claim, not evidence. The old set compared free text and tested a download the alert data did not contain, so it measured wording instead of judgment.
**How:**
1. Graded on schema fields (severity, classification, action type, human review) and on which alert fields the evidence must cite, not on exact wording.
2. Every ambiguous case holds one benign and one suspicious signal, and the evidence must cite both.
3. `npm run validate:evals` checks the schema, that expected review flags match `computeReview()`, and that only documentation IPs and example.com domains are used.
**Lesson:** Writing evals is product design. Deciding what counts as a correct answer, and when the right answer is "I'm not sure, ask a human", shapes the product more than the prompt does.
**AI note:** The agent found two gaps in my spec: the review check needed a confidence value the expected results do not have, and running TypeScript without a new package meant changing import style across the code. I chose a dev-only tool instead, to keep the code conventional for the developer who will build from it. I also corrected its first draft: the "ambiguous" cases were clearly legitimate, one false positive was unrealistic for a security expert, and two actions contradicted the classification.
**Known limit:** Ambiguous alerts carry ready-made context flags (for example, whether the account is on a change ticket). Real alerts get this from enrichment, which is a product layer of its own. Triage quality depends on enrichment as much as on the model.

##### First live run: the AI knows when it does not know
**What:** Built the AI provider adapter (Claude with structured output, recorded fallbacks, Gemini-ready) and ran all 15 eval alerts live once. The results are recorded as fallback files. See ADR-07.
**Why:** The product must survive a model outage and a change of AI vendor, and the public demo must never call a paid API. On Vercel the app runs on recorded responses only.
**How:**
1. Providers return raw output; the pipeline validates it, computes review flags in code and attaches metadata.
2. Recorded fallbacks are captured from real pipeline runs, never written by hand.
3. Compared the 15 live answers with the eval set by hand.
**Result (one run, not yet a baseline):** classification matched in 14 of 15 cases, and all 6 ambiguous alerts were marked needs_investigation instead of guessed. Mismatches: the AI chose escalation over decisive action three times, missed a key evidence field in two false positives, and was off by one severity level in two ambiguous cases.
**Lesson:** The first live run already showed product questions, not only model errors: how much the AI may decide alone, and whether "close" deserves stronger evidence than "escalate". These are rules for the SOC manager to own, which is the core of Phase 2.
**AI note:** The first live call failed with an authentication error. The pipeline returned an honest error instead of a fake result, which proved the fallback design before any real fallback existed.

### Day 3: I drifted into engineering, stopped, and moved to my own design workflow
* **Date:** Day 3 of 21-day Sprint (November 17, 2026)
* **Focus:** Moving from engineering back to design. Stopping my drift into code and expert work, and choosing my own design skills workflow.

**What:** Days 1 to 3 built a solid base: repo, Claude Code setup, primary user, data schemas, AI adapter with recorded fallbacks, a 15-alert eval set and an eval runner. But I spent much of that time on work that is not mine: writing expected labels myself, debating when the AI should escalate or close, and reviewing script details. Before the first baseline run, I stopped.

**Why:** Two reasons.
1. Deciding when to escalate, close or require human review is security expertise. My role is to orchestrate the loop: security defines the rules, I turn them into a concept, analysts test it, and what we learn goes back to security.
2. The sprint goal was never to build an app by hand. It was to build my own AI-driven design workflow, as skills in Git, and use the SOC triage app as the object it works on.

**How:**
- Marked the expected labels and review rules as draft v0: an AI-assisted placeholder, pending expert review. The four open rule decisions became questions for a security reviewer from my network, with provisional defaults until then.
- Delegated all engineering to Claude Code. I read only results.
- Reframed the rest of the sprint around design skills: review, wireframe, critique and handover. Each runs in a loop: run, my feedback, fix the skill, run again. The eval report becomes the first input.

**Lesson:** AI makes it easy to slide into whatever layer is in front of you. Expert drafts and engineering can be delegated in hours. Designer time goes to decisions, the concept, the people in the loop and the process itself.

**AI note:** The AI advisor pulled me into the expert and engineering layers by framing those decisions as mine. I caught it by checking the work against the sprint's goal doc. Rule: check how AI frames my role against the goal, not only against the task.

### Day 4: The workflow is the product
* **Date:** Day 4 of 21-day Sprint (November 18, 2026)
* **Focus:** Rebuilding the workflow around two cores: professional judgment and handover. Writing requirements v0 and calibrating my wireframe skill on a simple case.

**What**
Rebuilt the sprint plan around two things I bring as a designer:
professional judgment and handover to developers. Everything else
(evals, wireframes, prototype) is orchestration around these two points.
New order: requirements, then 3+ wireframe concepts, then each concept
tested against real AI behavior from the eval, then a decision.
Then an interactive prototype and a handover to a real developer.

**Why**
After the baseline eval, the AI advisor started from the data and its own
conclusions: a table of alerts, then "scenarios" it had already labeled.
As a designer I could not use it. A raw eval table tells me nothing until
I see what it does to a screen. The plan also had four design skills of
equal weight, which says "many AI tools", not "better decisions".

**How**
- Requirements and eval labels are taken as given. They are simulated
  (draft v0) and I say so. The sprint proves the process, not security content.
- Wireframes and the prototype use existing skills and tools.
- One skill of my own: judgment-loop. It shows each concept with real AI
  answers in plain language. It does not judge. I judge, and my verdicts
  become rules in the skill.
- I do the first iteration by hand, then write the skill from it.
- Each iteration is measured: my corrections and time spent.
- Real people sit at the judgment points: a security reviewer and a SOC
  analyst. A real developer tests the handover.

**Lesson**
The design process sets the order. Data serves judgment, not the other way
around. A skill explains, the designer judges. Simulate what is not the
point, keep real people where judgment gets checked.

**AI note**
The AI advisor kept handing me its conclusions instead of the data.
It took four corrections to get back to a design order. Same pattern
as day 3: AI pulls you into whatever layer is in front of it.
Check its framing against the goal.

#### Calibrating the wireframe skill

**What**

The ready-made wireframe skill only works on Mac. I took the idea and
made my own small skill. Then I tested it on a simple case first: a dialog
to send an email. Not SOC yet.

- v0: the 3 concepts looked the same. Only the text was different.
  My rule: draw the whole screen, and concepts must look different
  even if you blur the text.
- v1: the screens broke and the AI did not notice. It cannot see what
  it draws. My rule: I send it a screenshot, it checks itself before
  showing me.
- v2: it worked. Three real concepts, different at a glance.

3 versions, 2 rounds of fixes, 10 rules from me.

![v0: three concepts that look the same, only the labels differ](/journal/day-04/test-concept-v0.jpg)
![v1: full screens, but the layout is broken and unreadable](/journal/day-04/test-concept-v1.jpg)
![v2: three concepts that differ at a glance](/journal/day-04/test-concept-v2.jpg)

**Lesson:** test a new skill on a simple case before the real one.
The AI does not see its own output, so the designer's eye is the check.

## Day 5: Wireframe concepts from requirements
* **Date:** Day 5 of 21-day Sprint (November 19, 2026)
* **Focus:** From requirements to concepts. Three wireframe concepts, drawn as if the AI were always right, and my first review as a product designer.

**What:** My wireframe skill made 3 concepts from REQUIREMENTS.md v0. Each concept has a list and detail screens for alert-006, alert-003 and alert-011. Each concept has its own page, with the design questions and its answers on top. Key prompts are saved in docs/prompts/.

- [Concept A: ranked queue](/concepts/a)
- [Concept B: lanes](/concepts/b)
- [Concept C: case file, one alert at a time](/concepts/c)

**Why:** Step 2 of the workflow. Draw the concepts as if the AI were always right, before we look at real AI behavior.

**How:** I reviewed the agent's plan before it built anything, then reviewed the 3 concepts as a product designer.

My corrections to the plan:
- The AI drew the real AI answer for alert-003. In this step the AI must be always right, so I asked for the expected label.
- The skill hid the AI reasoning behind grey bars. I asked to show the real text, cut to one line.
- I decided to save my key prompts in the repo. They show how I steer the agent.

My corrections to the concepts:
- The table sorts by review, then severity, then time, but the columns are in another order. I asked to put these columns side by side, in the same order.
- The concept says that opening the panel is a review. It is not. The real flow is two clicks: select, then confirm or reject.
- On the detail panel, "needs human review" is far from severity. I asked for the same order as in the table.
- Confirm and Reject are far from the review status they decide. I asked to put them next to it.
- After confirm or reject, the item status does not change. I asked to show the new state.
- The pop-up uses two columns. A pop-up must be top-down, so the eye can scan it.
- With many screens I forgot the design questions. I asked to show the questions and answers before each concept.
- B showed the split between quick confirm and review best. C was best overall. I picked C as the base and asked to add the B split as a switch on the list.
- All 3 concepts were on one page, so I could not link to one concept. I asked for one page per concept, with its own questions and answers on top.
- The concept titles were links, but they did not look like links. I asked to make them look clickable.

**Lesson:** Most of my corrections were one rule: what belongs together must sit together, in the same order. Sort order, column order, detail order. An action sits next to the status it changes. These are general rules, so they go into the skill, not only into one concept. Today the skill got the first one: one page per concept. The rest go in with concept C v2.

**AI note:** The agent described opening a panel as a review. It was not. The AI describes the flow it wants, not the flow it drew. Count the clicks. Also, the skill's self-check passed all its rules and found none of my corrections. It checks how the screen is drawn, not if the logic is right.

## Day 6: Framework and project split
* **Date:** Day 6 of 21-day Sprint (November 22, 2026)
* **Focus:** Splitting the repo into a reusable framework and the project, so the same process can work on the next product.

**What:** I split the repo into a reusable framework (`.claude/` and `framework/`) and the project (`core/`, `data/`, `concepts/`, `app/`, `docs/`, `memory/`). The framework has the workflow, quality gates, templates, a skills registry and a changelog. `core/` holds the project frame, with every gap marked `[MISSING]`.

**Why:** I want the same process to work on the next product: PRD in, validated prototype for handover out. That only works if nothing in the framework names this product, its users or its design system.

**How:** I wrote the rule "nothing in `.claude/` or `framework/` names the product" into CLAUDE.md. The agent filled `core/` only from what the repo already says. The wireframe skill now points to `core/design-system.md` instead of naming a design system. I added a rule that we never copy third-party skill text, only the idea (ADR-09).

My corrections today:
- The AI asked me to approve a plan before it changed anything. Its read-only audit found real conflicts. I decided each one.
- I looked at a public skills pack. The license allows internal use only. I decided we write our own skills and only take ideas, marked "inspired by".
- The AI said ADR-08 was not in git. I checked, and it was there. The AI had read a web summary, not the repo.
- The plan said "use critique as is". ADR-08 had already dropped it. I kept ADR-08.

**Lesson:** A prototype becomes a product process when the reusable part and the project part have a clear border, and when gaps are written down instead of filled with guesses.

**AI note:** Before the merge I asked the agent for a read-only audit. It found the design-system name inside the skill, a review criteria path that did not match, and a gate that said 2 directions while the skill made 3. I decided each one. The fixes are in framework/CHANGELOG.md.

## Day 7: The input changes from a new idea to an existing product
* **Date:** Day 7 of 21-day Sprint (November 23, 2026)
* **Focus:** Changing the input from a new idea to an existing product, and choosing my review criteria.

**What:** I changed what the framework starts from and what it ends with. It now starts by reading an existing product layer by layer (step 0) and ends with a UX rules skill (step 7) instead of a handover package. Recorded as ADR-10.

**Why:** A set of skills is technique, not expertise. Every designer says "idea, concepts, validation". In a real company you never start from zero. The design lead's value is to read the product the team already built, let them experience real alternatives, and package the UX rules so any developer and their AI agent can build a new screen without waiting for a designer.

**How:** The skills stay, they are the method. The SOC app becomes the training ground where they were tuned. The proof moves from a full prototype validation (gate 6, now reduced on purpose) to a developer test: a developer builds a new screen with the UX rules skill and their own agent, and I log where they get stuck.

**Lesson:** Speed with AI is not the story. The story is the quality of decisions, and whether others can build in one UX without me.

**AI note:** I asked the agent to list every place that still described the old step 7, not to fix them. The list showed that the change touched gates, the skills registry, the README and older ADRs. A rename in one file is never only one file.

## Day 8: Concept C v2 and my first blind review
* **Date:** Day 8 of 21-day Sprint (November 24, 2026)
* **Focus:** Building concept C v2 and testing my review criteria on it in a blind review.

**What:** The wireframe skill built concept C v2. It has a list with two lanes, Quick confirm and Needs review, and a detail panel for alert-006, alert-003 and alert-011, with the states after Confirm and Reject. The skill got the rules from my day 5 corrections. I reviewed C v2 blind with my review criteria. My corrections are in C v2.1, which replaces C v2 on the same page. The wireframe skill is now 0.4. Key prompts are saved in docs/prompts/.

- [All concepts](/concepts)
- [Concept C v2: case file with lanes, as reviewed](/concepts/c-v2)
- [Concept C v2.1: after my review](/concepts/c-v2-1)

**Why:** Direction C was picked on day 5. Now the expert check only tests C v2, it does not pick a direction. Before an expert sees it, I want my own review, and later the review skill's review of the same version, so I can compare them.

**How:** I reviewed the agent's plan before it built anything, then reviewed C v2 without reading the agent's summary. The agent did not review its own work.

My corrections to the plan:
- My rule "action next to its status" did not say where. The agent moved the buttons to the top. I made the rule clear: the action and its status form one block, after what the user must read.

My corrections to C v2:
- The list showed the lane name on every row. The tab already says it. I asked to remove it.
- The list is sorted by criticality, so criticality goes first, in the list and in the detail.
- Confirm and Reject decide the recommended action, so they sit inside its panel.
- A done item was greyed out. I asked for a clear icon instead: a check mark or an X.
- I could not filter or sort a lane. I asked for a quick filter (not reviewed, confirmed, rejected) and a sort by criticality or time.
- Quick confirm showed all the details at once. I asked for an overview first. What goes in it is a question for the analyst.
- After Confirm or Reject, the panel lost the tick and the decision. Only a mark on the row was left. I asked to keep the record in the panel: the action, the tick and the result. Only the buttons go.
- View more details" was only on one screen, so the idea was not clear. I asked for the same structure on every screen and one example with the details open.
- The agent replaced C v2 with C v2.1 and the history was gone. I asked to keep every version on its own page.

Questions for the SOC analyst: what belongs in the Quick confirm overview, is a "needs review" label in the list useful, and is Undo needed after Confirm or Reject.

**Lesson:** A rule that does not say where is read in two ways. My rule "action next to its status" was right, but I had to fix it twice. The second time was in my own review, not in the agent's plan. I only saw the real place when I looked at the screen: the buttons belong to the thing they decide.

**AI note:** The agent followed my rule word for word and moved the buttons to the top. It did what I wrote, not what I meant. It also flagged the conflict between the new rule and the old skill rule by itself, before building.

## Day 9 First expert test of concept C v2.1
* **Date:** Day 9 of 21-day Sprint (November 26, 2026)
* **Focus:** First expert test of concept C v2.1, and turning the findings into decisions.

**What:** I showed concept [C v2.1](/concepts/c-v2-1) to a security expert in a 20 minute call. The screens were static images, and he described what he would do on each one. He gave ten findings. I put them in a table, each with three possible solutions, and chose 8 to take and 2 to drop.

**Why:** The review skill needs a real expert to compare against. His findings are the first reference for calibrating it. This is one person, so the findings are a signal, not validation.

**How:** I recorded the call and the AI summarized the transcript. I asked for the problems and several possible solutions for each, then reviewed them myself. The AI also mapped each finding to my review criteria, and I still need to check this mapping. By that mapping, four findings were not covered by any criterion: labels and names, links between alerts, the state of the queue after a decision, and how the list and the detail work together. I also decided to replace the two tabs with one row of segments (All, Ready to confirm, Needs review, Done), as an idea to test.

**Lesson:** Review criteria that I wrote before meeting an expert missed whole areas of what he cared about. Calibrating the skill only on my own judgment would have kept those gaps. The expert findings show where the criteria must grow, and they stay a draft until a second session confirms them.

**AI note:** The advisor said the review skill v0.1 was ready to run. It was not in the repo. I found it when I asked where my criteria were, and I also found the criteria file in the wrong folder. Rule: before a step that uses a skill, check that the skill is in the repo.

## Day 10: Review skill, two iterations
* **Date:** Day 10 of 21-day Sprint (November 30, 2026)
* **Focus:** Writing the review skill from my own blind review and tuning it on what the expert found.

**What:** I wrote the review skill 0.1 and ran it blind on [C v2.1](/concepts/c-v2-1). Then I compared its card with the expert's findings and made skill 0.2. Both cards are in docs/reviews/.

**Why:** Step 4 needs a skill that reviews a concept the way I do, so the next designer does not start from zero. The expert session gave me something to check it against.

**How:** Skill 0.1 came from my review criteria and my Day 8 corrections, written as general checks with no product facts. It read only the concept, not my review and not the expert notes. It found the expert's points on missing evidence and on Reject, and it raised the autopilot question about the tick. It missed whole themes: links between items, more than one next step, the queue after a decision, and how the list and the detail work together. In 0.2 I added six checks from the expert session in their own section, marked "pending confirmation". All six break on C v2.1. The criterion scores did not move.

I also decided how the skill works: it proposes a score tied to what it saw on a named screen. The decision stays with me, in a field the skill never fills.

**Lesson:** A skill built only from my own review repeats my blind spots. The expert's themes go in a separate section, so I can see what came from me and what came from one session. A broken check and a lower score are not the same thing yet. I will decide that when a second source confirms the checks.

**AI note:** The advisor pulled me toward side work: a layer map of another product and more detail on mapping the findings. I stopped it. My process is concept, then prototype, then handover. Its new plan also had no prototype step. Rule: check the AI's plan against the steps of my process, not only against the task list.

## Day 11: From expert findings to a Carbon prototype
* **Date:**  Day 11 of 21-day Sprint (December 1, 2026)
* **Focus:** Concept C v3 and C v3.1, a skill review run, and the first working prototype on Carbon.

**What:** I closed ADR-06: Carbon is the only styling system for the prototype and the handover. I built concept C v3 from the decisions I took after the expert session ([C v3](/concepts/c-v3)), did my own blind review, ran the review skill v0.2 on it, and built C v3.1 from my review ([C v3.1](/concepts/c-v3-1)). Then I turned C v3.1 into a working prototype on Carbon ([prototype](/prototype)). All concepts: [/concepts](/concepts).

**Why:** The goal of the sprint is the path from an AI prototype to a product. The wireframe gave me the flow. The prototype shows the same flow on a real design system, so a developer can take it.

**How:** The agent made a plan first for the concepts, and I changed it before each build. The first prototype build took about 50 minutes. Then I did several short fix rounds by looking at the screen. My corrections:
- The AI put the evidence facts into Context. I moved them to What happened, because what happened and what is around it are two different things.
- The AI made the severity counts change with the status segment. I asked for a fixed shift summary, because the expert wanted to see the whole night at once.
- The AI gave me three filters on top of each other. I kept two tabs, Needs review and Done, and severity under them.
- Titles and texts were cut. I asked to show everything, with View more for long parts.
- Three action buttons looked like three separate decisions. I made one dropdown with an explanation for each option.
- The link icon told me nothing. I asked for plain words.
- I read the severity filter as radio buttons, but it was a toggle: with nothing on, the list shows all severities. I kept this model to test it.
- The mockup did not show what happens to the alert in the list after Apply. I asked for that moment as its own frame.
- The first prototype used Carbon components but kept the wireframe layout: no spacing, no type scale, no panels. I asked for a visual pass with Carbon's own layout and type system.
- After that pass, Carbon's styles still did not work. I asked the agent to find the cause first, not to add more styling on top.
- In the wireframe, View more opened the panel full screen. I meant it as an example, not the rule. In the prototype it expands in place, and the list stays visible.
- The selected severity was hard to see. I asked for a clear selected state on the filter tags.
- The list header repeated the tab and looked like a button. I replaced it with a count and a sort control. I took sort back after I saw the real prototype.
- I put Reject before Modify in the action list: first the two clear answers, then the custom one.
- One Apply button for every action hid what I was about to do. Now the button says the action, and Reject is red.

**Lesson:** The skill reviewed the code, not the screen. Most of my findings were visual, and the skill did not see them. It also marked my own decisions as problems, because it did not know them. It did find one real regression: the detail panel no longer started with severity. These lessons are a draft from one run, in memory/skill-lessons.md. A second lesson: "use Carbon" is not enough for the agent. Without layout, spacing and type rules, it builds a wireframe with Carbon parts. The handover must say this clearly.

**AI note:** The skill stopped itself: its own rule says the builder does not review. I chose a fresh agent with no context, but the agent ran the review in the same session. The card says it is not blind, so it does not count as equal to a blind run.

## Day 12: From prototype to handover
* **Date:** Day 12 of 21-day Sprint (December 2, 2026)
* **Focus:** A shared header and page width for the site, and the handover file for the prototype.

**What:** I finished the new home page on Carbon with three ways in: [prototype](/prototype), [concepts](/concepts) and the journal. One shared header now sits on the home page, the journal and the concepts. Then I wrote docs/HANDOVER.md. It is the file a developer and their AI agent use to build a new screen in the same UX as the prototype. It has a component map (UI element to Carbon component), action rules, layout, spacing, type, color and states. I also updated the design system notes in core/, because they still said the styling decision was open. I also prepared the package for the developer test in docs/handover/: a brief, a dev log template, and the first version of the ux-rules skill. The developer implements my prototype with their own AI agent. Building a new screen with the skill is phase B, later, if the developer has time.

**Why:** The prototype is only a product path if someone else can build on it. On Day 11 I learned that "use Carbon" is not enough for an agent. The handover has to name our exact choices. I separated two questions. Phase A: can a developer take my prototype to production? Phase B: can developers build new screens in the same UX without a designer? The package is the same, only the brief changes.

**How:** The agent read only the prototype code and wrote every rule with a file reference. Where the code has no rule, the file says [MISSING] and does not guess. These gaps are useful: if the developer trips on one, it goes into the log. My corrections:
- The agent put back a header I had removed on the concepts page. I kept the header and made the page width match it, so the edges line up.
- I asked the agent to check the page widths. It built a browser test I did not ask for. It was too much, but it found the real cause, not just the symptom. Next time I say how to check.
- The AI mixed my site layout with my product layout. The site pages have a fixed width. The product stays full width with its own header.
- The prototype had no rule for small screens. I decided: desktop only in v0.
- When a popup is open, two Apply buttons are on screen. I decided the popup owns the main action while it is open.
- The AI suggested a new screen for the test, but it was close to my Done tab. The developer would just copy it.
- I stopped and asked what we are really testing. Handing over my prototype and building new screens without me are two different things. I chose to test the handover first.
- The developer has little time. I gave priorities, not a build order: must, should, could, and a timebox. Any stop point is a valid result.
- The developer cannot push to my repo and may wait for my answers. I asked for a fork and a pull request, and if I do not answer fast, make a choice and log it.

**Lesson:** Site rules and product rules are different things. If I do not separate them, the agent mixes them, and a developer would squeeze a new product screen into a website column. The second lesson: the handover comes from the code, not from what we remember about the build. The brief I gave the agent had one wrong detail, and reading the code caught it. My value is not the code. A developer's agent writes code in hours. My value is the decisions, in a form that development can follow without guessing. The test checks if this is true: few questions mean the package works.

**AI note:** The agent listed where the code differs from my brief before it wrote anything, and asked me to decide. This is the behavior I want from the handover step: show the gap, do not fix it quietly. The agent added one strong rule by itself: if the developer answers a question from the prototype code and not from the handover, it counts as a question. This shows where the handover failed, even if nobody asks.

## Day 13: The handover test
* **Date:** Day 13 of 21-day Sprint (December 4, 2026)
* **Focus:** A developer builds the triage flow from my handover package, and I compare it with my prototype.

**What:** I sent the package to a developer: the brief, docs/HANDOVER.md, the dev log and the ux-rules skill. The developer built all four slices with their own AI agent: the frame and case file, the decision, the filter and sort, and the linked alerts popup. The results are in docs/handover/results/: the dev log and the questions the agent asked. Then I compared the build with my [prototype](/prototype) side by side.

**Why:** This is phase A of the test. Can a developer take my design prototype to development with only my package?

**How:** The developer's own work took about 15 minutes. The agent worked about 91 minutes, most of it on checks. The developer did not read my prototype code at all and built everything from the handover file. My corrections:
- The agent asked all eight open gaps before writing any code. I answered them in one message and said: don't wait for me, choose, log it, go on.
- The developer used his own process, spec-driven, with his own tools. I did not ask for this, and it is fine. My package has to work with any process.
- The developer removed my prototype from his branch, and the brief said not to. I don't merge the branch. It is a test result, not code for my repo.
- I wanted a live link to compare. The developer said: clone and run it, this is how normal development works. He was right, for one test a deploy is too much.
- I thought all fonts were bigger in the build. My browser was zoomed in. At 100% the type and sizes are the same.

What I found when I compared:
1. The look came through almost 1:1: components, colors, titles, the whole style. Only the list rows have a bit more padding.
2. The behavior did not. "AI ready" lost its meaning: in the build every alert is AI ready, because the rule lived only in my code, not in the handover.
3. Where the handover was silent, the developer made reasonable guesses: full dates instead of time, a "0 linked" line on every row, the whole recommendation in the decision record instead of three short fields.
4. Where the handover was wrong, the developer followed it exactly. My prototype closes the popup after Accept. The handover said the popup stays and shows the record, so the build does that. A wrong rule is worse than a missing one.

**Lesson:** The handover file was enough to build the look without my code. It was not enough to build the behavior. A handover must describe not only how the product looks, but how it behaves: states, rules for showing and hiding, what happens after each action. The second lesson is about my own package: the skill said "stop and ask", the brief said "don't wait". One package, two rules, and the agent followed the stricter one.

**AI note:** The agent made good product choices where my rules were silent. Without an AI answer, it offered only Reject, because Accept would approve a recommendation that does not exist. It also found that my alert list does not work with the keyboard. That gap came from my prototype, not from the developer.