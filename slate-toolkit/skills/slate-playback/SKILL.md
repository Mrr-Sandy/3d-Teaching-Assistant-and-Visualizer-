---
name: slate-playback
description: Implement, debug or verify interactive Slate teaching videos and algorithm animations in the existing website. Covers trace-driven visuals, pause, seek, replay, bilingual narration, accessible controls, touch and regression checks.
---

# Build and verify the player

Run the checks in this skill only when the user explicitly requests verification.

For requested checks on C traces, verify the guard, selected branch, index, read or write and result against the displayed program. Check the middle of a timed movement and the same state after seeking. On classroom screens test real control targets, delayed feedback, changed operations and the active line with its caption. The current Slate course defers phone-specific work.

Use the shared src/motion components if available. For a missing example run `node src/motion/recipes.mjs time network` from the project root, substituting the relevant recipe (row, network, edge, focus or quiz). Reuse prior lookup results. Drive p with phase from the existing clock or useMotion for manual targets, never both. Preserve identity, midpoint, interruption and reverse seek.

Inspect the active host, its inputs, state ownership and tests. For Slate read [integration](references/integration.md). Respect the scope of a review, portable sample or production task. Avoid new runtime dependencies unless justified. Use actual source data and existing components. Retain syllabus names, storage keys, imports, drawings and navigation.

Decide if the input is an authored concept, a trace or a combination. Mark illustrative data clearly. Never display an invented search count, address layout, transition or code line as execution. Drive calculations, code, captions, labels and highlights from the same event. Preserve item IDs across equal values and reorders. Expose changed inputs only when the explanation can follow them.

For each step derive a visible pose from the previous state, next state and clamped progress. Keep the committed result independent of how many times it renders. Use one timeline. Stop on pause, cancel stale animation and speech on navigation, and define the behavior of replay, language switch, speed, end and input reset. Paused scene selection should immediately show an informative pose. Include focusable controls, a text equivalent and reduced motion. Preserve existing options unless a change is requested.

For a portable timed sequence see [cue example](assets/cues.json). When explicitly requested for authored plans, use `node scripts/check-cues.mjs path/to/cues.json` from this skill folder before implementation when the format fits. It checks structure and sequencing only. The live trace can use the project’s own types.

When requested, run the applicable [verification checks](references/verify.md) and report what actually ran, failures and residual limits. Keep browser simulation, real device speech, physical smartboard and classroom results separate.
