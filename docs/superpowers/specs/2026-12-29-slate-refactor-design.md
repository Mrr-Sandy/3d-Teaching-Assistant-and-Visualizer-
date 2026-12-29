# Slate refactor design and phased implementation plan

**Status**  Proposed for review, 29 December 2026. This document authorizes no implementation, deletion or verification. The selected direction is balanced consolidation and a hybrid folder structure.

## Success criteria

A teacher opening the same saved lesson, using the same input and actions, should see the same sequence of frames and hear the same narration. A developer should be able to change one control once and find each topic’s content in one folder. Measure progress by eliminated duplicate implementations and clear ownership. There is no target file count.

## Approaches

| Approach | Benefit | Cost |
| --- | --- | --- |
| Conservative moves only | Small diffs, simple review | Repeated logic and many scattered story modules survive |
| Balanced consolidation, selected | Shared controls and parsers, topic-owned content and scenes | Requires comparing behavior before replacing each variant |
| Aggressive per-topic bundles | Few files | Mixes simulation, UI and timing into large modules and makes targeted changes harder |

The hybrid layout keeps one application layer, reusable teaching tools and topic-local logic. A layout organized entirely by file type scatters lessons. A purely topic-based layout encourages copying controls. Keep existing React, TypeScript, Vite and test tooling. No new packages, alias system, state framework, build pipeline, router, database or session format.

## Destination map

Paths below are relative to src/. The names describe ownership. Create a folder only when it has a real consumer.

```text
main.tsx                              existing entry URL and mount
app/                                  App, HomePage, coursePages, Dialogs, LessonRouter
core/                                 files, session, syllabus, catalog, algorithms, programs, courseCore
shared/
  board/                              board tools, Paper, BoardArrows, boardNavigation, DemoControlsShutter
  lesson/                             Lesson, lessonSequence, nextTopic, tabs, footer, question and reference views
  video/                              ClassFilm, VideoStage, VideoTransport, VideoChapters, player hooks
  motion/                             existing motion package including preview and recipes
  visuals/                            reusable array cells, diagram and console primitives
  code/                               CodeBox, ProgramView, line lookup
  practice/                           TraceWorkshop and shared exercise UI
course/tmc203/
  course.ts                           current tmcCourse.ts registration and migrations
  unit-1/
    index.ts                          current unitOne.ts definitions
    board-data/                       existing JSON names, fonts and relative assets
    basic-terminology/                lesson, stories, scenes and local examples
    pointers/                         lesson, stories, scenes
    dynamic-memory/
    stacks/                           operations.ts, array/, linked/
    expressions/
    queues/                           operations.ts, array/, linked/, circular/, deque/, priority/
    linked-lists/                     shared/, singly/, doubly/, circular/, two-way-header/
  unit-2/                             index.ts, general-trees/, TopicDemo.tsx, topics.json
  unit-3/                             index.ts
  unit-4/                             index.ts
  unit-5/                             index.ts
  cheat-sheets/                       CheatSheetsBook
styles/                               global, board and shared lesson CSS
```

Keep tests at their current discovery depth, with reusable assertions under tests/helpers/. Keep public URLs, original teaching sources, ZIPs, scripts and workflow locations stable. Treat the earlier sources/ proposal as a possible future migration, outside this plan. Preserve unit-specific helpers next to their consumers. A shared component receives content and events through existing interfaces. Avoid introducing imports from shared code back into a particular lesson. Separate runtime imports from type-only imports and watch for cycles when moving session and course registration.

Use PascalCase for components, camelCase for functions, use-prefixed hooks and lower-case hyphenated folders. Keep exact syllabus titles and exported identifiers. Merge short static cues by topic in stories.ts with named exports. Keep simulation-heavy stories, independent timings and substantial scenes separate. Use a distinct temporary filename for case-only moves on Windows. Avoid unrelated formatting changes.

## Preservation contract

| Area | Invariant |
| --- | --- |
| Classroom | Identical routes, topic indices, section ordering, teacher actions, zoom, fullscreen, notes, undo, exports, grid and paper persistence |
| Lesson | Idea first with initial diagram visible and narration stopped. Next from final Idea goes to Video. Back, tabs, Explore, practice, feedback and next-topic behavior stay identical |
| Animation | Preserve component identity and keys, SVG viewBox and draw order, coordinates, transforms, easing, durations, cue boundaries, speed options, voice selection, speech cancellation, idle controls and pause/resume behavior |
| Appearance | Preserve DOM nesting, classes, CSS specificity and load order, fonts, ink, spacing, centering, highlights, captions and control positions. Keep the selected light paper throughout |
| Teaching | Preserve wording, input limits, error messages, simulator transitions, line indices, calculations, programs, expected output, prompts and exam content |
| Data | Preserve saved session schema, legacy upgrades, lesson IDs, board keys, imported sessions, original teaching files and existing edits |

If current behavior conflicts with a documented expectation, report the discrepancy separately and leave it out of the refactor. A shared replacement is eligible only when all its callers can retain their existing behavior.

## Execution rules

Work from the actual working tree, including untracked components. Keep a path and ownership inventory for each batch. Avoid staging unrelated work, resetting files, cleaning directories or restoring missing originals. Separate mechanical path edits from behavior extraction. Keep each batch independently reversible with its own scoped diff. On a mismatch, stop migrating that consumer, undo only the refactor hunk or reconnect its prior implementation and preserve intervening user edits. Never replace the whole working tree with HEAD.

The phases below are ordered. Apply Phases 1–5 to shared code and Unit 1 first. Defer any named later-unit consumer, including GeneralTreesExplainerVideos and tree navigation, until its unit is authorized in Phase 6. Leave existing shared interfaces available to deferred consumers. Each exit condition describes the intended result. Runtime checks are opt-in under AGENTS.md. Without verification permission, use source review and label runtime parity unverified. If verification is requested, capture the baseline before Phase 1 and compare after each affected batch. Stop rollout on a new regression.

## Phase 0 — Establish the migration inventory

- Map live branches in main.tsx to topic IDs, session fields, component keys, direct links and active fallback views. Include the dedicated general-trees route and the generic Unit 2 route.
- Record existing edits and missing files. In particular, preserve the working copies of VideoTransport, ClassFilm, ClassSlides, listScenes, BoardArrows and nextTopic. Keep all 15 compiled Unit 1 lesson JSON files and both fonts. Do not regenerate from missing originals.
- Map imports, string paths, CSS URLs, preview commands, test fixtures and active documentation links. Inventory the actual DOM and control variants before designing props.

**Exit**  Each proposed move has a destination and known callers. Existing user changes are distinguishable from later edits.

## Phase 1 — Consolidate narrow duplicates

1. Extract the existing lessonPrimitives CodeBox unchanged into shared/code. Replace local copies in QueueArrayDemo, QueueLinkedDemo, CircularQueueDemo and ExpressionsDemo one at a time. Preserve brace reveal, indentation, placeholder widths, hot lines, annotations and final state.
2. Consolidate parseQOps, parseQLOps and parseCQOps in queues/operations.ts. Preserve separators, case handling, raw commands, order, validation and errors. Leave deque and priority queue independent.
3. Share the common stack parser with an explicit allowed operation set. Array accepts peek and linked rejects it. Retain existing step limits and error text.
4. Extract ArrayCell from the two DemoBox implementations in ArrayClassDemo and BubbleSortDemo. Preserve null versus zero, blank styling, color precedence, size and 2D/3D modes.

**Exit**  One code renderer for the five callers, one parser for the three queues and one shared array cell. No simulation algorithm moves in this phase.

## Phase 2 — Consolidate playback in small batches

- Start with PointerIdeaExplainerVideo and compare its controls against VideoTransport, including accessible names, slider values, replay, unavailable speech and paused seeking. Preserve the existing player instance, VideoStage and useVideoControls.
- Extract chapter buttons without adding wrappers. Keep chapter selection at the first matching cue and preserve playing state. Retain scene callbacks and keyboard filtering for focused inputs.
- Migrate the other 32 matching implementations by family. Review SlideExplainerVideo and GeneralTreesExplainerVideos separately. Keep their differences local if the shared control contract cannot express them simply.
- Leave ClassFilm, DequeVideo and TraceWorkshop working with their current transport. Extract a StoryPlayer wrapper only where lifecycle, markup and keyboard behavior agree. Avoid a second timer, speech owner or event listener.

**Exit**  Each migrated player has one transport and one owner for time and narration. Document any remaining custom control variants. Story text, duration functions and scene code stay unchanged.

## Phase 3 — Separate lesson controls from simulation

- Reuse lessonSequence, nextTopic and boardNavigation. Extract matching tab and footer markup from one pair of lessons first. Preserve VIDEO and EXPLORE sentinel values and original slide IDs.
- Compare autoplay effects in DynamicMemoryDemo, StackArrayDemo and StackLinkedDemo. Share timer setup and cleanup only for matching transitions. Retain per-slide state, speed, pause rules and end-of-run logic.
- Migrate queue, expression, pointer and tree navigation only where equivalent. Keep keyboard shortcuts scoped so an input or a scene cannot advance twice.

**Exit**  One action advances exactly one intended step. Returning to a slide preserves its prior position and edited input.

## Phase 4 — Share drawing primitives

- Compare PointerNum and PointerSwap memory drawings, then expression and queue cells, then the two stack program consoles. Reuse motion/parts and geometry before adding a component.
- Move only identical drawing math and markup. Pass existing coordinates, colors and labels through. Keep SVG IDs, stroke order, text baselines, animation clocks and scene-specific transforms unchanged.
- Keep specialized ring, tree and pointer artwork local when their geometry or transitions diverge.

**Exit**  Migrated scenes differ only in where common drawing code lives. No new wrappers or timing calculations.

## Phase 5 — Group Unit 1 by topic

- Split lessonPrimitives by ownership. Move generic reference views to shared/lesson and code views to shared/code. Place list state, clone, traversal, parser and diagram helpers in linked-lists/shared when only list lessons consume them. Keep helpers used by priority queues or other families at their nearest common level.
- Move one topic family at a time in syllabus order. Keep array and linked stack simulations separate. Keep circular wraparound, deque ends, queue priority and list pointer updates in their current algorithms.
- Pilot story consolidation with pointers. Preserve named exports, cue order and independent duration functions. Avoid bundling unrelated simulations or creating a file per constant. Keep dataStory exports available to RecordExercise, SlideExplainerVideo, player utilities and tests.
- Move board data and fonts together. Update the output path in scripts/unit1-board.mjs, JSON imports and CSS font references in the same batch. Leave the script’s original source convention intact.

**Exit**  Each Unit 1 topic is discoverable by folder. Preserve all 15 teaching entries, their mapping to 13 syllabus topics and the separate cheat sheet. Stop at the unit boundary for approval before further unit-specific work.

## Phase 6 — Move shared infrastructure and remaining course modules

- Move existing reusable modules into shared and core in dependency order. Update imports, test paths and active documentation in the same batch. Keep the motion package intact and update slate-toolkit/build-preview.mjs, tests/motion.test.ts, preview HTML and any recipe or CLI references together.
- At each authorized unit boundary, move the corresponding unit definition and topic files without rewriting content. Keep UnitTwoTopicDemo paired with its JSON. Retain both dedicated and fallback routes.
- Move the commands helper consumed by unitFour and unitFive to a common course module only when both consumers are in scope. Preserve insert, find and delete syntax. Keep session migration and registration order unchanged.

**Exit**  All authorized paths resolve consistently across the application, scripts, tests and preview. No changes to public asset URLs or curriculum identifiers.

## Phase 7 — Simplify application entry

- Move the existing App body intact first. Keep the original main.tsx entry, providers, root mount, initialization order and global CSS imports.
- Extract route selection in small groups. Preserve branch precedence, feature flags, component keys, board state ownership and fallback rendering. Keep components mounted across the same transitions as before.
- Leave persistence, import/export, teacher controls and drawing state in their existing owner unless moving them is necessary for the boundary. Avoid new application state abstractions.

**Exit**  Every original route has a corresponding branch. No change to session serialization, board lifecycle or course upgrade behavior.

## Phase 8 — Organize styles, tests and documentation

- Relocate styles without rewriting selectors. Retain ordered imports and relative URLs. Split board.css, basicTerminologyDemo.css and dataVideo.css only at contiguous boundaries where cascade order can be preserved. Keep scoped overrides with their current owners.
- Share identical chapter and narration assertions in tests/helpers. Keep each test’s thresholds, algorithm expectations and discovery paths. Preserve package scripts and Playwright configuration.
- Refresh live links in DESIGN.md, active workflow references, README and toolkit guidance where paths changed. Keep historical records intact. Record architectural decisions when implemented.

**Exit**  No styling or test expectation changes are mixed with relocation. Active instructions point to the new paths.

## Phase 9 — Review remaining duplication and close

- Reconcile original and destination inventories. Remove temporary internal re-exports only after all consumers have moved and no public contract depends on them.
- List TreeOperationsDemo and UnitTwoHtmlDemo as unresolved usage candidates. Check external links, fallback paths and tooling before proposing any removal. Preserve public/unit2, public/cheat-sheets.html, Aditya originals, archives and toolkit copies. No deletion or asset generation in this plan.
- Report consolidated implementations, remaining exceptions, affected paths, unverified behavior and any deferred unit work. Avoid claiming a performance improvement without measurements.

**Exit**  Reviewable path map, preserved teaching resources and explicit outstanding risks.

## Optional verification matrix

Run only the checks explicitly requested. Use the same browser, fonts, viewport, paper, zoom and deterministic inputs before and after. Use a disposable session and keep user data untouched. Follow .agent-workflow/ARTIFACTS.md for per-run output and record results only in .agent-workflow/history/verification.md.

| Change | Comparison | Existing starting points |
| --- | --- | --- |
| Assembly and imports | TypeScript and Vite build, test discovery, production preview | npm run build, npm test, npm run test:browser after build |
| Parsers and simulation | Empty and invalid input, limits, zero, negatives, overflow, underflow, wraparound, peek, changed values, frame order and highlighted C lines | algorithms, deque, trace, workshop and linkedEvidence tests |
| Playback | First, middle and last cues, pause, seek, replay, speed, narration unavailable, chapter jumps, focus and keyboard controls | videoStage, dataVideo, classFilms and motion tests |
| Visual parity | Same paused cue and intermediate animation time at 1366×768 and a projector-sized viewport, plain and dotted paper, fullscreen, caption, ink, SVG position and code highlights | board, unit1Board, motion and lesson screenshots |
| Navigation and data | Idea → Video → next section and back, direct entry, imported legacy session, saved annotations, board switching, export and reopen | ideaFirst, boardNavigation, courseMigration, session and coursePages tests |

Existing suites are starting points. Add targeted comparisons where coverage is missing during authorized implementation. Review every unexplained difference against the baseline. Never update expected results merely to accept a changed appearance or behavior. Physical smartboard use remains unverified unless actually exercised.
