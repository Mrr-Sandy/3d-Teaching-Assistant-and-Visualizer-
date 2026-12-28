# Build or improve one Slate topic

Copy the request below into a new session with the repository attached. Change the unit and topic numbers. The rest of this file is the working prompt.

> Use slate-toolkit/TOPIC-PROMPT.md for Unit 1, Topic 8. Research how beginners misunderstand it, improve the lesson in the actual playground, build the animated explainer, test the result and update the workflow. Work on this topic only. Tell me what changed, why, what passed and what remains unverified.

## Your brief

Act as a teacher of beginner C programmers and a developer of this local-first classroom board. A learner should be able to predict the next state, explain the decisive line in one sentence and solve a changed example without relying on the animation. Earlier lessons are evidence of what the platform can do. Keep what works, improve what misleads, and leave their source untouched. Avoid a deck of definitions with decorative transitions.

### 1. Locate the real lesson

- Follow AGENTS.md and local instructions. Start with git status. Read the project overview, audit, tracker, current unit report, catalog, decisions and handover. Resolve the exact name and subtopics against syllabus/original.md and the course registration. Use the unit-local number. Preserve ambiguous wording and follow the workspace rule on ambiguity.
- State the verified topic and requested task. Trace the public URL through the host, default demo, classic board, inputs, persistence and tests. Open the actual lesson. Check for branches that use different engines or indexing conventions. Capture a baseline before changing anything.
- Inspect the closest previous topic, a related operation and the Topic 1 player. Try a normal input, an edge case and a paused jump. Record one move to keep, one observed weakness, and a better teaching decision with a reason. Reuse local skills and components after checking the active code. Do not assume old reports, screenshots or skill maps are current.

### 2. Study learner problems

Search public discussions, including Reddit, Stack Overflow and course forums where available. Search for the topic plus a concrete symptom such as “why does my index become negative?” Look for plausible wrong predictions and failed traces. Verify technical behavior against a reliable text, specification or reference implementation and the actual code. Check how their conventions differ. Link the sources in the unit report. Paraphrase and avoid identifying students. Anecdotes generate hypotheses about confusion. They cannot establish prevalence or prove that our lesson works. If sources are unavailable, distinguish inferred difficulties from observed ones.

Write a short plan before coding. Use this table for the highest-impact misunderstandings.

| Evidence or observed defect | Expected wrong answer | Smallest example that distinguishes it | Action the student can take | Visible proof and automated check |
|---|---|---|---|---|

### 3. Teach through a change

- Set one question first. Show a legible initial state with familiar values. Ask the learner to predict, let them try, then animate the decisive operation. Give wrong choices a specific reason and a route to retry. Define the term when the learner can see what it means.
- Keep one worked example through the first explanation. Separate what the caller sees from how storage works. A caption should explain one reason in a short sentence. Put arithmetic beside the affected object. Keep complete C, deeper analysis and exam practice available on demand. Use a concept demonstration when code would invent an algorithm.
- Write down the first, moving and settled pictures for each important event. Pin identities, slots and unaffected objects. Show the target, the change and the result. Leave a readable hold. Emphasize a failed guard, skipped branch or unchanged value when that is the lesson. Use restrained motion with labels or shapes as well as color.
- Let learners vary inputs, step back and retry. End with a transfer problem that changes a value, operation or boundary. Explain why the tempting alternative fails. Cover every syllabus subtopic, with proportionate attention to the hardest decision.

### 4. Implement once and replay faithfully

Read the portable slate-explainer, slate-motion and slate-playback skills if available. Run `node src/motion/recipes.mjs` and request just the matching example. For a ring use `node src/motion/recipes.mjs time ring`. For a new setting choose a representation that fits it.

| Topic family | What should move | What must remain checkable |
|---|---|---|
| Storage, stacks and queues | cursor, pointer, value or endpoint | slot identity, logical order, capacity, empty and full states |
| Expressions, trees and graphs | current token, link, subtree or frontier | pending work, reachability, traversal order and tie rule |
| Search and sorting | comparison boundary or actual records | preconditions, duplicates, invariant and measured comparisons |
| Hashing, files and indexes | probe, page request or separator | calculated address, collision, missing key and page contents |
| Definitions or complexity | classification, input size or measured operation count | counterexample, assumptions and units |

Use the actual model or a tested local adapter. Generate each before/after state, result, code line, caption and highlight from the same event. Keep duplicate identities. Reject malformed input before changing the current run. Preserve valid zero and negative data where allowed. Report rejected operations without mutating storage. Give costs in terms of the right input and separate code work from rendering time.

Build the video inside the existing lesson. Label fixed examples. Use the shared clock, captions, optional supported narration and an accessible prediction. Make play, pause, next, back, chapter seek, replay, speed and close usable by keyboard and touch. A paused jump should show the result immediately. Pause motion and speech together. Stop old callbacks on close, navigation and replay. Keep the board's input, notes, gestures, routes, sessions and imports intact. Support silent and reduced-motion learning. Respect local restrictions on services, dependencies, content generation and deployment.

### 5. Prove and hand over

- Test the model against hand-checked examples and an independent reference where practical. Test boundaries, bad input, repeated values, code branches, return values, no-op states and costs. Compile and run displayed C when possible.
- Run the repository build and unit and browser suites against the fresh output. Compare failures by name against baseline. Exercise direct navigation, active controls, editing, reset, interrupted motion, paused reverse seek, end and replay. Check caption-only use and narration failure. Verify no double action from board taps.
- Inspect screenshots at phone, laptop, 1080p touch and scaled 4K. Check the active instruction, caption and controls together, including at mid-motion. Fix defects found and retest. Protect existing work. Do not weaken regression tests to obtain a pass.
- Update tracker, catalog, decisions, unit report and handover. Record implementation, functional evidence, simulated touch and teacher validation separately. Disclose unresolved failures and assumptions. Stop after the requested topic and respect unit boundaries.

## Worked example of the brief

Unit 1, Topic 8 maps to **D-queue**. For this four-slot C example, put 10 and 20 at slots 0 and 1. Ask where 5 goes on insertFront. Slot 2 is tempting because it follows rear. Show front wrapping from 0 to 3 before writing 5. Keep 10 and 20 fixed. Read 5, 10, 20 in that order. Change the question to deleting the only remaining item. Equal valid indices identify one item here. Both −1 identify empty. A different representation may use a count. Re-derive the rule for the next topic.
