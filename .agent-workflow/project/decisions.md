# Decisions

## Classroom arrow focus

Keep keyboard navigation silent visually so the diagram stays unobstructed. The shared Unit 2 footer uses its existing Back and Next buttons without a redundant upcoming-section label.

Handle horizontal arrows in capture phase on the active board. Closed topic selectors and the Controls shutter can retain focus after navigation, so release them for board commands. Keep input editing, open pickers, dialogs and video cue controls local. Select the active footer independently of screen geometry and exclude the underlying simulator while a classroom demo is active.

## Unit 2 classroom films

Use local, bounded teaching traces for [2.8–2.14](../units/unit-02.md#classroom-films). The HTML programs and generic simulator differ in data, direction and traversal conventions. Preserve the simulator independently. Restore the source functions with their original worked inputs in Program. A variation recomputes its own film only. Use one Video tab with two film steps on Next and Back, and the existing story player for cue navigation. The player starts when the film mounts, leaving Idea idle. Each film ends with its question after the final explanation, with replay and a named link to the following film when available. No runtime HTML scripts or new dependencies.

## Shared design guide

Use [DESIGN.md](../../DESIGN.md) for shared design decisions. Fresh lessons use plain paper. Grid controls record an explicit paper choice so session restoration can distinguish it from older defaults. The separate blank board stays dotted.

## Workflow records

Use [CURRENT.md](../CURRENT.md) for live state. Keep past outcomes separate so an earlier test run or permission cannot be mistaken for a new one. Version the instructions and workflow documents alongside the code. Keep generated check output local.

## Recording and retention

Record the teaching rationale once per topic in its unit report. Keep shared engineering choices here. Store requested verification summaries separately from classroom plans. Keep generated files out of Git and preserve user files during cleanup.

## Unit 1 classroom decisions

Use [DESIGN.md](../../DESIGN.md) for navigation, controls and paper. The supplied originals are needed only to regenerate or compare the source material.

Unit 1 topics 8–13 · Use the actual HTML lesson data. Preserve paper, ink and type across playback. The source file names sort differently from the syllabus. Regenerate with node scripts/unit1-board.mjs only from the trusted originals under unit 1. Existing Playwright and local Chrome isolate the teaching definitions from the normal app. Generated assets include the two supplied Kalam weights and no executable HTML. No new packages or services. Interactive operation state still comes from the simulators. The five linked implementations retain allocation checks.

Unit 1, 1.8–1.13 · Preserve section IDs and use an ordered tab list. A separate launch button duplicated navigation. An embedded HTML page would duplicate the board and load unrelated scripts. Retain the local React lessons and use the HTML for content checks. Center the trace and display active statements below the diagram to keep the eye on the operation. No new dependencies.

D17 · 1.9–1.13. Reuse simulateLMachine snapshots and the existing useStoryPlayer clock for one operation per worked video. A teacher can hold setup fixed and change the last operation to test a claim. Avoid an independent simulation or prerecorded video that would drift from the code. Use inline SVG with stable node IDs, separate arrows, self-links and temporary nodes because NetworkMotion excludes self-links. Reuse React, ChoiceCheck, native browser speech and existing test tools. No new dependency or service. Feedback can be hidden for pair discussion. Store no individual votes.

D16 · 2026-12-28 · D-queue. Keep the default demo's four-slot C convention. The count-based classic board and its command syntax remain independent. Separate moving a marker from writing an item. Distinguish released slots from physically erased bytes. Use one trace with stable IDs for the fixed video and user-driven lessons. Keep the explanatory video independent of live edits. Reuse the existing parser, CodeBox, ChoiceCheck, story clock, browser speech, React and SVG. A small ringTravel helper supports both speech-timed and manual motion. No dependencies, external services, data migrations or new routes.

## Foundation decisions

| ID/date | Problem | Decision | Reason and alternatives | Impact |
|---|---|---|---|---|
| D01 / 2026-12-24 | Exact syllabus order | Add an opt-in course to the existing selector | Keyword import collapses distinct representations. Replacing the starter course would disturb existing boards. | Preserve course indices and the starter experience. |
| D02 / 2026-12-24 | Two-way header convention | Label and teach linear and circular headers | Teacher explicitly requested both. | Include both empty states and end links. |
| D03 / 2026-12-24 | Model links, slots and expression operands faithfully | Replay validated, bounded commands into snapshots of the running algorithm | Reusing the compact FIFO renderer would hide address and wrap behavior. Each frame owns its display values. | Each displayed instruction and state comes from the same operation. |
| D04 / 2026-12-24 | Keep notes and reopen lessons | Add optional topic marker and exercise fields to the existing validated session | A new database or separate application would duplicate the board lifecycle. | Legacy sessions retain their schema defaults. No dependencies or backend changes. |
| D05 / 2026-12-24 | Large-screen access | Put shared playback and topic navigation at the bottom. Add a tap-only command builder and fullscreen classroom view. | Typed command entry remains available for longer examples. | Keep touch controls within reach. |
| D06 / 2026-12-24 | Examples and limits | Use four-slot arrays, symbolic heap addresses, smaller number first for priority and FIFO ties. | Small deterministic examples expose boundaries and remain legible. | Classroom models and expression grammar are explained in each lesson. |

## Historical continuation decisions · 2026-12-24

**D07 · Unit 2.** Keep ordered children for general trees and distinct child slots for binary trees. Traversal and MST examples use undirected edges. Shortest-path lessons use directed weighted edges. Alternative considered: a generic notes-only lesson. The chosen implementation exposes the state that determines each result.

**D08 · Unit 3.** Use worked cost models for asymptotic theory. Reuse createSteps for the original three sorting algorithms and instrument partition and merge operations for the other two. Alternative considered: a generic notes-only lesson. The chosen implementation exposes the state that determines each result.

**D09 · Unit 4.** Use pointer-based BST and AVL nodes, an array heap and explicit bucket/probe tables. Show the tagged successor followed by a threaded traversal. Alternative considered: a generic notes-only lesson. The chosen implementation exposes the state that determines each result.

**D10 · Unit 5.** Use an in-memory record file, a two-slot primary area per ISAM range, unbalanced four-way nodes, degree-two B-trees and linked B+ leaves. These small capacities expose page transitions. Alternative considered: a generic notes-only lesson. The chosen implementation exposes the state that determines each result.

**D11 · Compatibility.** Recognize the original built-in one-unit course by its title and ordered topic markers before appending units. This preserves numeric board keys, imported sessions and the original course example. Replacing the saved course or starting a separate application would discard context.

## Rendering and motion

D13 · 2026-12-27 · Keep the Data study portable so teaching and visual choices can evolve before any production integration. Use stable IDs, a counted search and a separate known-index update to avoid implying instant lookup by name. Three focused skills share a short plan. The optional checker uses existing Node and the example runs in a browser without HyperFrames.

D14 · 2026-12-27 · Integrate only the Data tab as requested. Use React, CSS and inline SVG for responsive text, trace-based cue poses and native controls. Keep the worked register independent from the classic board inspector. Prefer English browser voices and retain captions if unavailable. Pause cancels the utterance and resumes narration from the current cue. Use settled poses on paused jumps. Keep the final question available until replay. No new runtime, storage or service.

D15 · 2026-12-27 · Use absolute progress for animation poses. The existing player supplies elapsed time and tap-driven controls use an interruptible hook. Keep domain operations and IDs in host state. Existing React, React DOM, Vite and TypeScript support the source and offline preview. No additional dependency. Keep larger examples outside the main application bundle. One short Node lookup avoids repeating library code in three skills.

2026-12-28 - Fit the existing artwork using ResizeObserver and keep native controls outside the transform. Reuse the story toggle and exclude interactive targets. No new dependencies.

2026-12-29 - Route classroom arrow keys through the active Back and Next buttons so keyboard and pointer navigation share step limits and topic transitions. Keep the existing simulator shortcuts where there is no lesson footer. Remove repetitive navigation prompts and the display recommendation to free board space.
2026-12-29 - Use a timed hold for consistent classroom stepping across keyboard settings. Show direction on the board, stop repeating before Next topic and use the notebook's own navigation inside cheat sheets.

2026-12-29 - Group Unit 1 by topic, keep short narration collections with their scenes and share only equivalent UI and operation handling. Keep clock ownership, drawing geometry, lesson IDs and compiled asset names stable. See the [source map](architecture.md#unit-1-source-map).

2026-12-30 - Use an independent team-activity Git history for advisory task metadata. The team CLI uses an isolated bare repository for status pushes and private local refs for recovery. Code pushes require a separate explicit instruction. Keep the existing verification history and use per-task handovers. See the [runbook](../collaboration/README.md).

2026-12-30 - Default to compact collaboration summaries, task-specific checks and locally indexed knowledge. Expand evidence for conflicts and unclear changes. Apply [managed retention](../ARTIFACTS.md#managed-retention) only to explicitly disposable outputs. Unregistered runs and recovery refs stay protected.

2027-01-01 - Reuse the Aditya per-topic JSON format for recorded Unit 1 story cues. Keep source recordings local and use [Slate Voiceover](../../.agents/skills/slate-voiceover/SKILL.md) to replace individual cues.

2027-01-02 - Compile Unit 2 topics 2.1–2.7 (`01-general-trees.html` through `07-huffman-algorithm.html` from `Aditya/data-structure-unit-2-topics.zip`) at build time into allowlisted React AST JSON (`src/course/tmc203/unit-2/board-data/01.json`–`07.json` + `circles.json`) paired with pure TypeScript C dry-run runners (`UnitTwoBoard.tsx`, `runners/part1.ts`–`part2.ts`). Topic 2.1 (`GeneralTreesDemo.tsx`, `lessonId` 200) opens on Aditya's `Idea` slide and pairs `Idea`, `Words`, `Level`, `Store it`, `Time: math`, and `Program` with Unit-1-style 3D explanatory videos (`GeneralTreesIdeaVideo.tsx` and `videos/*` via shared `TreeVideoShell` and `Tree3DPrimitives`), while preserving topics 2.8–2.14 (`UnitTwoTopicDemo.tsx` `LegacyUnitTwoTopicDemo`, `TeachingVideo.tsx`, `programs.json`, `unitTwoTopicsData.json`) with zero runtime HTML script execution or new npm dependencies.

2027-01-02 - Cache lesson recordings by unit and topic URL so General Trees and Basic Terminology can both use topic 1. The voice CLI defaults to Unit 1 and accepts --unit 2.

2027-01-02 - Operations uses flat-faced memory tiles, indexed pointer slots and stacked call frames on the existing board. Keep transport shared with General Trees. Review the first two films before extending the style.

2027-01-02 - The eight Operations videos after Recursion each use a distinct SVG teaching scene in OperationScenes.tsx. Keep the approved Idea and Recursion films and existing narration.
