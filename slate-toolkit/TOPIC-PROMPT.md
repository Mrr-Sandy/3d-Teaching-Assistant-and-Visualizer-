# Build or improve one Slate topic

Open each topic directly in Classroom at #/data-structure/unit-N/topic-N. Link the topic title once. Accept old /playground bookmarks and replace the URL without adding a history entry. Omit the separate reading page and 3D board switch. Default to plain paper. Dotted paper is a secondary option that carries through writing, playback and full screen. Keep imported sessions and annotations intact.

Use the original HTML for each part. Keep the first introduction under Idea and put Video second. Never play on entry. Use one centered scene with the same paper, handwriting, colors, step geometry and active C statements as the lesson. Ask for a prediction before revealing feedback. Retain the editable example, complete code and output where supplied. Finish with a changed input and an exit question. Record any skipped verification as pending.


Open each lesson on **Idea**, with the concept and its first diagram visible and speech and playback inactive. Follow the final idea step with **Video** in normal Next, Back and tab navigation. Never add a separate Watch video button or start on Explore. Keep the animated object centered horizontally and the scene centered vertically in the usable board. Place synchronized C lines, a short caption and transport near the object. Keep the full program, practice, teacher prompts and reference details in their own lesson sections.

Treat the supplied unit HTML as the teaching specification. Match the file by topic title and teach its actual content in the website. Carry over the original wording, diagrams, step order, prompts, examples, calculations, line-by-line C explanation, worked log, complexity derivation, full copyable program, expected output and exam questions. Keep corrections explicit. Add animation to the same explanation and use the same selected light board, handwriting, ink colors and code highlights for Video. No dark player backdrop. Preserve editable practice and changed inputs with the real simulator. Leave unrelated services, scripts and page controls out of the runtime.

Copy the request below into a new session with the repository attached. Change the unit and topic numbers. The rest of this file is the working prompt.

> Use slate-toolkit/TOPIC-PROMPT.md for Unit 1, Topic 9. Implement it and report the results.

For a sequence, supply the last topic as well. Handle one topic at a time and stop at the end of the authorized unit. Research, teaching design, implementation, testing and record keeping are defaults. Do not wait for a separate research request.

## Your brief

Approach the work with the practical judgment of an experienced university data structures lecturer, C lab instructor, learning researcher, interaction designer and senior frontend engineer. Use these roles as perspectives. Do not claim credentials, personal teaching experience or research results you cannot verify.

| Perspective | Decision to make before shipping |
|---|---|
| Lecturer managing a room with one shared screen | What is the single question I can put to everyone? Where should I pause, what would a split vote mean and what should I show next? |
| C lab mentor debugging a student's program | Which exact assignment, boundary or mistaken assumption produced the wrong state? Can the learner fix it and rerun a minimal example? |
| Beginner with limited working memory | Can I follow one object, read the current line and explain why the state changed with sound muted? |
| Advanced student | What counterexample breaks the shortcut? Which assumptions determine the complexity or correctness? |
| Learning researcher and critical reviewer | What is evidence, what is a hypothesis and what would establish transfer beyond memorizing this run? |
| Motion and accessibility designer | Which relationship needs movement? Can a viewer at the back follow the same change when motion is reduced? |
| Maintainer and test engineer | Where is the source of truth? Can a new input, interrupted seek, old session or slow device invalidate the demonstration? |

Think through competing explanations and risks, then summarize the chosen approach briefly. Reuse successful earlier techniques and revise weak ones. Preserve other lessons. The target is a student who can predict the next state, explain the decisive line in one sentence and solve a changed example independently.

### 1. Locate the real lesson

- Follow AGENTS.md and local instructions. Start with git status. Read the project overview, audit, tracker, current unit report, catalog, decisions and handover. Resolve the exact name and subtopics against syllabus/original.md and the course registration. Use the unit-local number. Preserve ambiguous wording and follow the workspace rule on ambiguity.
- State the verified topic and requested task. Trace the public URL through the host, default demo, classic board, inputs, persistence and tests. Open the actual lesson. Check for branches that use different engines or indexing conventions. Capture a baseline before changing anything.
- Inspect the closest previous topic, a related operation and the Topic 1 player. Try a normal input, an edge case and a paused jump. Record one move to keep, one observed weakness, and a better teaching decision with a reason. Reuse local skills and components after checking the active code. Do not assume old reports, screenshots or skill maps are current.

### 2. Research automatically for every topic

Search online by default even when the user only names a topic. Use the exact topic, synonyms, language and concrete failure symptoms. Investigate the teacher's problems as carefully as the learner's. Seek public classroom reports, instructor teaching notes, expert references and relevant education studies alongside community discussions. Inspect the original sources. Distinguish experimental findings from advice. Record direct links, important limitations and which choice each source influenced. Never invent a source or upload private work. Respect an explicit offline request. If browsing fails, document the gap and use the available evidence.

Search public discussions, including Reddit, Stack Overflow and course forums where available. Search for the topic plus a concrete symptom such as “why does my index become negative?” Look for plausible wrong predictions and failed traces. Verify technical behavior against a reliable text, specification or reference implementation and the actual code. Check how their conventions differ. Link the sources in the unit report. Paraphrase and avoid identifying students. Anecdotes generate hypotheses about confusion. They cannot establish prevalence or prove that our lesson works. If sources are unavailable, distinguish inferred difficulties from observed ones.

Write a short plan before coding. Use this table for the highest-impact misunderstandings.

| Evidence or observed defect | Expected wrong answer | Smallest example that distinguishes it | Action the student can take | Visible proof and automated check |
|---|---|---|---|---|

Compare at least two plausible teaching approaches on correctness, clarity, teacher effort, accessibility and implementation risk. For example, compare a fixed demonstration with a manipulable counterexample. Choose the smallest design that makes the disputed step observable. Flag what could confuse students, including misleading motion and examples that accidentally make two different rules look identical.

### Classroom plan

1. **Retrieve.** Ask one prerequisite question from the previous topic. If the class struggles, demonstrate the smallest missing step before proceeding.
2. **Predict.** Present a small, ambiguous-looking case with a precise rule. Let every learner decide privately. Offer immediate explanatory feedback for independent study and a teacher-controlled reveal for group discussion.
3. **Discuss.** Ask pairs to justify opposite predictions, then ask again. A split response calls for replay of the decisive line. A confident wrong answer calls for a counterexample. A correct answer without reasoning calls for a changed input.
4. **Trace.** Pause at the invariant or the first surprising state. Prompt the class to trace a named object or variable. Keep the diagram, code and one short explanation visible together. Give the teacher a useful next action for each likely error.
5. **Vary.** Change one parameter while keeping the starting state fixed. Let a student operate the board. Move from a complete worked example to partial guidance and then an independent attempt.
6. **Check transfer.** End with a new boundary case and a revealable reason. Ask the teacher to revisit it briefly next class. Keep private records of observed evidence separate from design intentions. Do not record student identities or imply a single shared choice is a classroom poll.

Use [Peer Instruction for CS](https://peerinstruction4cs.com/instructor-cheat-sheet) for discussion logistics, [the classroom visualization study](https://pmc.ncbi.nlm.nih.gov/articles/PMC6302837/) for instructor-mediated use, and [the IES practice guide](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf#page=20) for alternating worked examples with practice. Find subject-specific evidence each time.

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

- Verify a fresh topic has no player, narration or Watch video button. Tap through Idea to Video, seek, close, return to the explanation and check the next original lesson section. At 1280×720 and board sizes check the actual diagram center, visible captions, active code and reach to controls. Compare each reveal, code explanation and calculation with the supplied HTML. Compile the displayed C and compare its output. For Unit 1 topics 1–13, scripts/unit1-board.mjs extracts the supplied lesson data and embedded handwriting fonts from the local unit 1 folder. Rebuild only from the trusted course originals. Verify the compiled lessons with tests/unit1Board.spec.ts, then test edited examples separately.

- Test the model against hand-checked examples and an independent reference where practical. Test boundaries, bad input, repeated values, code branches, return values, no-op states and costs. Compile and run displayed C when possible.
- Run the repository build and unit and browser suites against the fresh output. Compare failures by name against baseline. Exercise direct navigation, active controls, editing, reset, interrupted motion, paused reverse seek, end and replay. Check caption-only use and narration failure. Verify no double action from board taps.
- Prioritize laptops, classroom projectors, 1080p touch and scaled 4K. Defer phone-specific design and testing until requested. Inspect screenshots and test the actual targets, including mid-motion, reverse and paused jumps. Check the active instruction, caption and controls together. Protect existing work and keep regression checks intact.
- Update tracker, catalog, decisions, unit report and handover. Record implementation, functional evidence, simulated touch and teacher validation separately. Disclose unresolved failures and assumptions. Stop after the requested topic and respect unit boundaries.

## Worked example of the brief

Unit 1, Topic 8 maps to **D-queue**. For this four-slot C example, put 10 and 20 at slots 0 and 1. Ask where 5 goes on insertFront. Slot 2 is tempting because it follows rear. Show front wrapping from 0 to 3 before writing 5. Keep 10 and 20 fixed. Read 5, 10, 20 in that order. Change the question to deleting the only remaining item. Equal valid indices identify one item here. Both −1 identify empty. A different representation may use a count. Re-derive the rule for the next topic.
