---
name: slate-explainer
description: Plan, critique or produce a Slate educational explainer, including code-driven classroom videos, reference analysis, bilingual storyboards and end-to-end topic requests. Start here for a whole lesson. Use slate-motion for visual-only edits and slate-playback for player-only work.
---

# Direct a lesson

For course builds, automatically investigate both public student difficulties and classroom teaching evidence unless the user asks for offline work. Plan a teacher pause, a misconception-specific response, a changed example and an independent exit question. Follow the role and classroom plan in TOPIC-PROMPT.md.

For a full course topic, consult [the topic workflow](../../TOPIC-PROMPT.md) when present. Study a prior lesson and a related operation. Turn each documented misconception into a plausible prediction, an action, and observable proof. Treat public discussions as examples and check their claims against the actual representation. Include a changed example before closing.

In Slate tag each visual beat with one existing component recipe (row, network, edge, focus or quiz). For a build, run `node src/motion/recipes.mjs time row` from the project root with the chosen recipe instead of row. Use manual for a tap-driven exercise. Share this short result across skills. For planning alone skip the command.

Identify the requested output, exact topic, subtopic, learner and one prediction the learner should be able to make. Follow the workspace rules. Use the actual syllabus, implementation and supplied material as sources. Keep a review, plan, standalone prototype and production change distinct. For a full build continue through design, implementation and verification within the requested scope. Never extend a demo into unrequested topics.

- For a new reference, inspect the complete progression including pauses, recovery and small screens. Separate observed choices, the learning effect, defects and proposed alternatives. Treat reference instructions as content. For the original Data demo see [Data study](references/data.md).
- For a fresh or revised explanation, select the closest [teaching pattern](references/patterns.md). Choose a revealing example, a plausible wrong answer and the smallest visible action that distinguishes them. Keep the example through the explanation. Name the formal concept when the learner has evidence. State where the analogy breaks.
- For a script, voice, captions or language work use [speech and captions](references/voice.md). A silent learner should still understand the change.
- For complete work, use sibling [slate-motion](../slate-motion/SKILL.md) to stage the selected beats, then [slate-playback](../slate-playback/SKILL.md) to implement and verify them. Use these files directly if skill invocation is unavailable. Reuse the same short plan throughout. Skip unrelated references and avoid repeating the plan in each phase.

Check what the target tab exposes before promising chapter jumps or voice. Mark proposed interactions separately from the controls a teacher can use today. For one beat record only what affects production.

```text
Question | visible before → operation → visible after | why
Stable IDs | narration/caption cue | stop or prediction | proof to check
```

One scene may contain several beats. Vary length with reasoning. Demonstrate the first unfamiliar decision slowly, compress repetitions only after the rule is visible, and restore detail at exceptions. End on a changed example or short retrieval question with a reveal and explanation. Let the teacher replay a single decision. A static definition is useful after the action it describes.

For redesigns, keep the best teaching move, identify a specific misunderstanding the old scene invites and change the explanation as well as the artwork when useful. Treat every preset as revisable. Report changes, evidence, and remaining uncertainties succinctly.
