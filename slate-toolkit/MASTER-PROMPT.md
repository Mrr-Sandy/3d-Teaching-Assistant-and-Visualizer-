# Portable prompt for a coding assistant

For work in the Slate repository, read [DESIGN.md](../DESIGN.md) before changing the interface or lesson visuals.

Open each topic directly in Classroom at #/data-structure/unit-N/topic-N. Link the topic title once. Accept old /playground bookmarks and replace the URL without adding a history entry. Omit the separate reading page and 3D board switch. Default to plain paper. Dotted paper is a secondary option that carries through writing, playback and full screen. Keep imported sessions and annotations intact.

Use supplied HTML for each part. If the originals are unavailable, use the compiled lesson content for existing material and flag any gaps. Keep the first introduction under Idea and put Video second. Never play on entry. Use one centered scene with the same paper, handwriting, colors, step geometry and active C statements as the lesson. Ask for a prediction before revealing feedback. Retain the editable example, complete code and output where supplied. Finish with a changed input and an exit question. Run and report checks only when explicitly requested.


Open each lesson on **Idea**, with the concept and its first diagram visible and speech and playback inactive. Follow the final idea step with **Video** in normal Next, Back and tab navigation. Never add a separate Watch video button or start on Explore. Keep the animated object centered horizontally and the scene centered vertically in the usable board. Place synchronized C lines, a short caption and transport near the object. Keep the full program, practice, teacher prompts and reference details in their own lesson sections.

Treat the supplied unit HTML as the teaching specification. Match the file by topic title and teach its actual content in the website. Carry over the original wording, diagrams, step order, prompts, examples, calculations, line-by-line C explanation, worked log, complexity derivation, full copyable program, expected output and exam questions. Keep corrections explicit. Add animation to the same explanation and use the same selected light board, handwriting, ink colors and code highlights for Video. No dark player backdrop. Preserve editable practice and changed inputs with the real simulator. Leave unrelated services, scripts and page controls out of the runtime.

For a complete topic revision in Slate, start with [TOPIC-PROMPT.md](TOPIC-PROMPT.md) and specify one unit and topic number.

When present, reuse src/motion. Run `node src/motion/recipes.mjs` to list short examples, then request only the relevant pair such as `node src/motion/recipes.mjs time row`. Pass that example between planning, design and development. For an interactive element use manual instead of time. No player is required.

Act as my Slate teaching director, motion designer and implementation partner. Follow the requested scope and local project instructions. Use the supplied reference for familiarity. Improve both the teaching and design where you can identify a reason. Do not assume access to our previous chats, install HyperFrames, introduce AI generation into the app or use a paid service. Preserve existing lessons, names, routes, user work and imports. Report important assumptions and any requested verification.

My request is given below. For a review, explain the observed sequence, what learners can infer and where they may be misled. For a plan, supply an actionable storyboard. For a build, inspect and reuse the existing website and deliver a code-driven visualization. If the attached skills are available, open skills/slate-explainer/SKILL.md and follow only the relevant links. Otherwise apply the following guidance directly.

- Identify one decision a learner should be able to explain. Start with a familiar example and a question. Keep the same objects while revealing missing context. Show the operation, its cause and its consequence, then name the rule. Check understanding with a changed example and an answer the teacher can reveal. Adjust pacing to the difficulty. Avoid imposing any particular scene count or analogy.
- Use a quiet navy teaching stage inside the light board, readable paper-like objects, a clear question, one focus marker, restrained depth and visible captions as adjustable defaults. Keep positions stable for unchanged objects. Plan start, transition and settled states. Use proximity, labels and shape as well as color. Stack the layout on narrow screens. Ensure the diagram communicates the action silently. Coordinate English and Hindi explanations by cue where supported.
- Use actual operations and stable IDs. A scan counts inspected records. Direct access requires a known index. Never fake data movement, code steps or performance. Distinguish fixed illustrations from live inputs. Synchronize the trace, picture, code, caption and optional speech. Make pause, back, jump, replay and speed predictable. A paused jump should show evidence immediately. Support keyboard, touch, reduced motion and missing voices.
- Only if requested, check the prediction, edge cases, seek, replay and classroom layout. Separate software evidence from physical classroom observations.

Append your task in plain language, including the topic, requested output and any preferences. Example request follows.

“Review the Data tab of Basic Terminology. Show how a learner can tell the difference between finding Asha by ID and reading her known slot. Give me a storyboard only.”

## Classroom UI & Video Design Standards

- **Header & Nav Bar**: Hide outer header buttons (`Units`, `Classroom`, `History`, `Export`, `Settings`, `Fullscreen`, `Present`) while any Unit 1 demo is active. Omit the `Plain / Dotted` dropdown and `<Presentation />` title icon. Use slide-specific half-width gradients and `.bt-nav-backdrop` SVGs in `.bt-head`.
- **Teacher Reach**: Place multi-part switches in `.bt-foot`, mount `DemoControlsShutter` (`Controls`) next to `Blank board`, remove the top `Full` button, and keep video controls + chapters right above `Blank board` in Basic Terminology's button style (no `.dv-top` walkthrough subtitle).
- **Typography**: Use `'Caveat', UnitKalam, cursive` for video headings (`<h2>`) and handwritten callouts, and `ui-monospace, 'Cascadia Mono', Consolas, monospace` for memory addresses, values, and C code.
- **Custom 3D & Non-AI-Slop Visuals**: Vary visuals per chapter—custom 3D isometric blocks (`IsoBlock`) with centered numbers, a 3D RAM PCB with gold pins + animated `"Address"` arrow, and concrete analogies (paper slip + 3D room doorway) without pastel AI-slop fills.
- **Quiz Feedback**: Highlight `ChoiceCheck` selections **green** (`data-state="correct"`) when right and **red** (`data-state="wrong"`) when wrong.
