# Historical verification records

These observations belong to different revisions. A result, request or next step quoted here applies only to its original session. Consult [CURRENT.md](../CURRENT.md) for live scope. Old generated artifacts have been removed.

## New entries

2026-12-29 · Classroom arrows, working tree based on 369f2cc. In the in-app browser, focused Lesson topic consumed Right on localhost before the change and on the existing Vercel Unit 1 topic 7 deployment. After the local change, Right advanced and Left restored the initial step. Controls collapsed and navigation worked on the queue lesson at 960×640 and 1920×1080 and in Slate full screen. Topic 1 in each of Units 2–5 enabled Back or Previous step on Right and disabled it again on Left. No standalone Chrome profile, physical projector or production deployment was tested with the new code.

Add a dated entry here only after a requested check. Include scope, revision, result, limits and follow-up. Do not treat earlier evidence as current authorization.

## Original repository audit

Historical snapshot of the initial repository. See [CURRENT.md](../CURRENT.md) for current scope. The working tree was clean at the time. Existing verification ran with project-local Node 24: npm test (15 passed), npm run build (passed), npm run test:browser (13 passed, live Vite preview).
| Capability | Classification | Evidence and integration risk |
|---|---|---|
| Single page lesson, course, unit and topic navigation | working | src/main.tsx manages board selection, timers, history and presentation. Numeric course indexes are also storage keys. Preserve them. |
| Interactive structures | needs modification | src/catalog.ts, algorithms.ts, programs.ts, Model.tsx and DryRun.tsx implement array/stack/queue/list/tree/graph frames, code tracking and vector projection. Queue compaction hides physical slot reuse. Existing lists lack header conventions. |
| Playback and inspector | working | src/Lesson.tsx steps, restarts, scrubs, changes speed and edits operation parameters. |
| Writing and class notes | working | src/Paper.tsx and tools.tsx handle pointer gestures, pen and selection. Avoid intercepting drawing gestures. |
| Files and persistence | working | src/Dialogs.tsx, syllabus.ts, files.ts and session.ts support local syllabus ingestion, PNG/PDF and portable JSON. Zod validates imported data. Generic parser reduces syllabus phrases to known model names. |
| Complete TMC 203 syllabus lessons | incomplete | Search of src and tests found related base operations but no course-specific curriculum, malloc/free, expression conversion or header-list lesson. |
| Classroom layout | needs modification | src/board.css has responsive breakpoints and touch-action rules. Presentation and fullscreen are separate. Existing compact controls are often below 48px. |
| Teacher/student use | working | Same board on either device without accounts. No remote student delivery or roles. |
| Database, network APIs and authentication | missing | Package manifest, Vite/Vercel configs and src contain only static browser app and local storage. No remote service needed for Unit 1. |
| Tests | working | tests/algorithms.test.ts, trace.test.ts, session.test.ts and board.spec.ts cover algorithms, sessions and live browser interactions. |
| Hardware validation | missing | Browser input simulation only. No board available. |

## Past tracker results

| Unit | Topic ID | Functional | Smartboard | Remaining work |
|---|---|---|---|---|
| 1 | 1.1 | Player tests passed, suite failures remain | Touch simulated | Baseline regression repair, physical board and classroom validation |
| 1 | 1.2 | Passed | Touch simulated | Physical board and classroom validation |
| 1 | 1.3 | Passed | Touch simulated | Physical board and classroom validation |
| 1 | 1.4 | Passed | Touch simulated | Physical board and classroom validation |
| 1 | 1.5 | Passed | Touch simulated | Physical board and classroom validation |
| 1 | 1.6 | Passed | Touch simulated | Physical board and classroom validation |
| 1 | 1.7 | Passed | Touch simulated | Physical board and classroom validation |
| 1 | 1.8 | HTML steps, video, D-queue and C passed. Suite issues open | Touch simulated at 4 sizes | Full suite failures, physical smartboard and classroom validation |
| 1 | 1.9 | HTML steps, video and C passed. Suite issues open | Touch simulated | Physical board and classroom validation |
| 1 | 1.10 | HTML steps, video and C passed. Suite issues open | Touch simulated | Physical board and classroom validation |
| 1 | 1.11 | HTML steps, video and C passed. Suite issues open | Touch simulated | Physical board and classroom validation |
| 1 | 1.12 | HTML steps, video and C passed. Suite issues open | Touch simulated | Physical board and classroom validation |
| 1 | 1.13 | HTML steps, video and C passed. Suite issues open | Touch simulated | Physical board and classroom validation |
| 2 | 2.1 | Passed | Touch simulated | Physical board and classroom validation |
| 2 | 2.2 | Passed | Touch simulated | Physical board and classroom validation |
| 2 | 2.3 | Passed | Touch simulated | Physical board and classroom validation |
| 2 | 2.4 | Passed | Touch simulated | Physical board and classroom validation |
| 2 | 2.5 | Passed | Touch simulated | Physical board and classroom validation |
| 2 | 2.6 | Passed | Touch simulated | Physical board and classroom validation |
| 2 | 2.7 | Passed | Touch simulated | Physical board and classroom validation |
| 2 | 2.8 | Passed | Touch simulated | Physical board and classroom validation |
| 2 | 2.9 | Passed | Touch simulated | Physical board and classroom validation |
| 2 | 2.10 | Passed | Touch simulated | Physical board and classroom validation |
| 2 | 2.11 | Passed | Touch simulated | Physical board and classroom validation |
| 2 | 2.12 | Passed | Touch simulated | Physical board and classroom validation |
| 2 | 2.13 | Passed | Touch simulated | Physical board and classroom validation |
| 2 | 2.14 | Passed | Touch simulated | Physical board and classroom validation |
| 3 | 3.1 | Passed | Touch simulated | Physical board and classroom validation |
| 3 | 3.2 | Passed | Touch simulated | Physical board and classroom validation |
| 3 | 3.3 | Passed | Touch simulated | Physical board and classroom validation |
| 3 | 3.4 | Passed | Touch simulated | Physical board and classroom validation |
| 3 | 3.5 | Passed | Touch simulated | Physical board and classroom validation |
| 3 | 3.6 | Passed | Touch simulated | Physical board and classroom validation |
| 3 | 3.7 | Passed | Touch simulated | Physical board and classroom validation |
| 3 | 3.8 | Passed | Touch simulated | Physical board and classroom validation |
| 3 | 3.9 | Passed | Touch simulated | Physical board and classroom validation |
| 4 | 4.1 | Passed | Touch simulated | Physical board and classroom validation |
| 4 | 4.2 | Passed | Touch simulated | Physical board and classroom validation |
| 4 | 4.3 | Passed | Touch simulated | Physical board and classroom validation |
| 4 | 4.4 | Passed | Touch simulated | Physical board and classroom validation |
| 4 | 4.5 | Passed | Touch simulated | Physical board and classroom validation |
| 4 | 4.6 | Passed | Touch simulated | Physical board and classroom validation |
| 4 | 4.7 | Passed | Touch simulated | Physical board and classroom validation |
| 4 | 4.8 | Passed | Touch simulated | Physical board and classroom validation |
| 4 | 4.9 | Passed | Touch simulated | Physical board and classroom validation |
| 4 | 4.10 | Passed | Touch simulated | Physical board and classroom validation |
| 4 | 4.11 | Passed | Touch simulated | Physical board and classroom validation |
| 4 | 4.12 | Passed | Touch simulated | Physical board and classroom validation |
| 4 | 4.13 | Passed | Touch simulated | Physical board and classroom validation |
| 5 | 5.1 | Passed | Touch simulated | Physical board and classroom validation |
| 5 | 5.2 | Passed | Touch simulated | Physical board and classroom validation |
| 5 | 5.3 | Passed | Touch simulated | Physical board and classroom validation |
| 5 | 5.4 | Passed | Touch simulated | Physical board and classroom validation |
| 5 | 5.5 | Passed | Touch simulated | Physical board and classroom validation |
| 5 | 5.6 | Passed | Touch simulated | Physical board and classroom validation |
| 5 | 5.7 | Passed | Touch simulated | Physical board and classroom validation |
| 5 | 5.8 | Passed | Touch simulated | Physical board and classroom validation |
| 5 | 5.9 | Passed | Touch simulated | Physical board and classroom validation |

## Historical revision notes

2026-12-28 - Basic Terminology player update implemented. Focused Chrome checks passed. Physical smartboard and classroom validation pending.

Basic Terminology video controls now fade after 2.5 seconds of idle playback to give the lesson more space. Chapters remain visible. Four focused Chrome tests passed including keyboard and simulated touch. Physical board verification pending.

Basic Terminology slide halves change tabs while video and interactive targets keep their controls. Playback defaults to 1.1x with 1.8 s idle timeout. Header picker styling uses progressive enhancement. Five Chrome checks passed including simulated Words/Types taps and Unit 2 selection. Hardware validation pending.

Unit 1 topics 2-13. Shared boardNavigation callback ref reuses each current footer action, preserving disabled boundaries and autoplay. Excludes interactive targets, selections, drags and scrolling. Build and 18 focused Chrome checks passed including both combined lesson parts and stack exercise. Physical touch and classroom checks pending.

Unit 1.8 · D-queue implemented. HTML, C, 1280 film fit, 1366 touch, held vote, midpoint, seek, invalid input and underflow passed. Physical board pending.

Unit 1.9 · Priority Queue implemented. Source steps, C, output and touch navigation checked in Chrome. Physical board pending.

Unit 1.10 · Representation of Singly Linked Lists implemented. Source steps, C, output and touch navigation checked in Chrome. Physical board pending.

Unit 1.11 · Two-way Header List implemented. Source steps, C, output and touch navigation checked in Chrome. Physical board pending.

Unit 1.12 · circular linked list implemented. Source steps, C, output and touch navigation checked in Chrome. Physical board pending.

Unit 1.13 · Doubly linked list implemented. Source steps, C, output and touch navigation checked in Chrome. Physical board pending.

## Unit 1 evidence by revision

Build, type check and diff check passed. The six unit1Board.spec.ts cases checked the six source lessons (52 original sections, 156 teaching states and 161 worked states including starting views). The exact website programs compiled with GCC C99 -Wall -Wextra -Werror and matched all six displayed token sequences. GCC required execution outside the sandbox due to a Windows DLL relocation error. At 1280×720 all settled cues in 21 presets fit vertically. Chrome touch and regression run 43 passed, 38 failed, identical failing names to the unchanged source run. All 40 focused checks passed. Unit run 113 passed and the existing default syllabus test failed. Simulated touch is distinct from physical board, narration quality and classroom validation, which remain open.

Production build passed. 34 focused Chrome checks passed including simulated touch, silent playback, code stepping, case changes and board taps. After compact laptop spacing changes, repeated 33 checks with the extended 720p cue test, omitting the long silent run. All passed. Separately swept the D-queue film and all 20 workshop cases at 1280×720 with zero vertical overflow on settled cues. Inspected laptop screenshots. Unit suite 113 passed, one existing default syllabus mismatch. Full browser suite 37 passed and 38 failed. Built the unchanged source from HEAD through a separate Vite build and reran the eight affected test files with the same working-tree tests. All 38 failing names matched. These figures supersede earlier baseline counts. Physical board, voice quality and classroom outcomes await teacher validation.

Production build passed. All five programs extracted from the Program tabs compiled with GCC C99, Wall, Wextra and Werror and produced the displayed tokens in order. Allocation guards protect the C programs. The browser trace assumes successful allocation. A fresh Chrome session reported English speech active on Topic 9 and inactive after close. Audio quality remains unassessed.

The final 20 focused Chrome checks passed, including all 20 cases, teacher reveal, changed and invalid input, seek, replay, close, 1080p and scaled 4K simulated touch and existing board taps. Inspected laptop screenshots at 1366×768. Full browser run recorded 34 passes and 35 failures with identical failing test names to the previous run. The focused checks were repeated on the final build after UI refinements. Unit tests recorded 113 passes and the same default syllabus mismatch. No unrelated test expectations changed. Full regression clearance, physical board reach, stylus, back-row readability, voice clarity and classroom effectiveness remain open.

### D-queue

- Production build passed. GCC compiled the exact displayed C99 program with warnings treated as errors. It printed Overflow followed by 20 2 5 on the next line. The standard compiler required running outside the sandbox after a DLL relocation error.
- tests/deque.test.ts passed all four checks including every sequence of up to seven operations against a reference list, duplicates, signed values, rejected calls, code mapping, movement and reverse geometry.
- tests/deque.spec.ts passed eight Chrome checks including pause during motion, direct seek, reverse, wrong and correct answers, malformed steps, manual restrictions, deleted −1, reduced motion and an uninterrupted silent run. The existing Topic 8 board tap test passed. Screens inspected at 390×844, 1366×768, 1920×1080 and 2560×1440 at 1.5 device scale. Small screens show active C lines during execution and allow the practice area to scroll. The full source remains under Program.
- Sandboxed Chrome exposed no English voices and correctly used captions. In a fresh local Chrome session three English voices were available. Speech activity started and stopped on close. No audible quality assessment.
- Before edits the unit suite passed 109 with 1 failure. After edits 113 passed with the same default syllabus mismatch. The original browser runner recorded all 54 outcomes before hanging during teardown. Its 19 passes and 35 failures were compared by test name with the final run using the same Playwright tests against a separately managed fresh Vite preview. The final result was 27 passes and the same 35 failures. Existing missing locators cover h1, Subject, Edit value at index 0, Example and older Data video and record controls. Full regression sign-off remains open.

### Teacher validation

Simulated touch only. Physical smartboard reach, back-row readability, stylus interaction, narration clarity, classroom pacing and independent student predictions remain to be evaluated.

### Basic Terminology and early course checks

Production build passed. Nine focused unit tests and twelve browser tests cover the Data player and motion, including offline examples, reversing a swap, repeated values, invalid graph references, keyboard, touch and reduced motion. Tested 390×844, 1366×768, 1920×1080 and 2560×1440 at 1.5×. Verified native Chrome speech activity, stop on close and interactive swap on the local preview. Full suite has 96 passing unit tests, one existing default-syllabus failure, 12 passing browser tests and 24 existing selector failures. Hardware and classroom checks remain open.

Production build and TypeScript passed. Four new unit checks and seven focused browser tests passed, including a real-time silent run, paused jumps, touch at 390×844, 1366×768, 1920×1080 and 2560×1440 at 1.5×, English-only voice selection, cancellation, stale callbacks, unavailable voice, keyboard and reduced motion. Separately checked installed Chrome speech start, next cue, pause, resume, mute and close on localhost. No audible quality rating or physical board trial.

Baseline before edits had 87 unit passes and one failure in session.test.ts expecting three default units instead of five. After edits 91 passed with the same failure. All 24 original browser tests failed before edits and repeated the same missing locators on regression (13 h1, 10 Subject, one Edit value at index 0). The full rerun included six new passing browser tests. The final focused run also covered the seventh test for direct entry and complete playback. Regression suite remains open. No change to unrelated navigation, persisted data or syllabus. Teacher to check audio, screen reach, stylus and actual learning outcomes.

Baseline 15 unit and 13 browser checks. Final 33 unit and 15 browser checks passed, TypeScript and Vite production build passed. Automated checks cover teaching sequences, invalid commands, duplicate values, allocator guards, stack/queue boundaries, priority ties, expression equivalence, traversal boundaries, navigation, notes, saved state and playback. Chromium touch checks visited each topic, used next and restart, and exercised the command builder. Classroom control bounds checked at 1920×1080 CSS pixels at 1× and 2560×1440 CSS pixels at 1.5× (3840×2160 device pixels). Physical board and classroom readability remain pending. Students and teachers access the same interface.

Inspected the existing five-scene loop and browser controls. Observed a clipped phone view and a nearly empty paused jump. The demo uses a time-derived search counter. These production issues remain open. A standalone fixed example in slate-toolkit/examples/data.html demonstrates a different treatment with English and Hindi captions and no audio. Chromium tests covered step/back, replay, speed, chapter jumps, keyboard seek, reduced motion, quiz outcomes, narrow screens, 1080p and scaled 4K touch simulation. No application changes or production regression run. Voice and physical classroom validation remain open.

2026-12-28 - Basic Terminology, Data through Time. Build passed. videoStage.spec.ts passed at 390x844, 1280x720 and 1366x768 with emulated touch and mouse. Unit suite 109 passed, default syllabus test failed. Full browser suite and physical checks pending.

Basic Terminology video controls now fade after 2.5 seconds of idle playback to give the lesson more space. Chapters remain visible. Four focused Chrome tests passed including keyboard and simulated touch. Physical board verification pending.

Basic Terminology slide halves change tabs while video and interactive targets keep their controls. Playback defaults to 1.1x with 1.8 s idle timeout. Header picker styling uses progressive enhancement. Five Chrome checks passed including simulated Words/Types taps and Unit 2 selection. Hardware validation pending.

Unit 1 topics 2-13. Shared boardNavigation callback ref reuses each current footer action, preserving disabled boundaries and autoplay. Excludes interactive targets, selections, drags and scrolling. Build and 18 focused Chrome checks passed including both combined lesson parts and stack exercise. Physical touch and classroom checks pending.

### Linked lesson revisions

1.9 Priority Queue · Contrast ordinary FIFO with stable priority by tracing D after C on equality. Explore uses existing algorithm frames, guided prediction, replay, teacher prompts and transfer questions. Chrome touch scenario check passed. Physical and classroom verification pending.

1.10 Representation of Singly Linked Lists · Pin addresses during reversal and highlight the saved successor. Contrast deleting the head with bypassing a middle node. Explore uses existing algorithm frames, guided prediction, replay, teacher prompts and transfer questions. Chrome touch scenario check passed. Physical and classroom verification pending.

1.11 Two-way Header List · Separate H and its count from data, including when the search key equals the count. Compare self-links with the linear alternative in the existing board. Explore uses existing algorithm frames, guided prediction, replay, teacher prompts and transfer questions. Chrome touch scenario check passed. Physical and classroom verification pending.

1.12 circular linked list · Compare node addresses on two equal values. Separate visiting each node from checking for a return to the first address. Explore uses existing algorithm frames, guided prediction, replay, teacher prompts and transfer questions. Chrome touch scenario check passed. Physical and classroom verification pending.

1.13 Doubly linked list · Show both directions after insertion, head deletion, middle deletion and a return walk. Separate search cost from rewiring cost. Explore uses existing algorithm frames, guided prediction, replay, teacher prompts and transfer questions. Chrome touch scenario check passed. Physical and classroom verification pending.

HTML, C, 1280 film fit, 1366 touch, held vote, midpoint, seek, invalid input and underflow passed. Physical smartboard and classroom validation pending.

Source steps, C, output and touch navigation checked in Chrome. Physical smartboard and classroom validation pending.

Source steps, C, output and touch navigation checked in Chrome. Physical smartboard and classroom validation pending.

Source steps, C, output and touch navigation checked in Chrome. Physical smartboard and classroom validation pending.

Source steps, C, output and touch navigation checked in Chrome. Physical smartboard and classroom validation pending.

Source steps, C, output and touch navigation checked in Chrome. Physical smartboard and classroom validation pending.

The simulator assumes successful allocation for the worked inputs. Program explicitly identifies the allocation guard added to the supplied linked C examples. Contact sheets were inspected at 1366 × 768. Teacher validation remains open for room legibility, pacing and physical touch.

### Recorded verification for the 1.8–1.13 revision

- The production build and 114 automated tests passed. Vite warns about large chunks. No new package or external runtime service was added.
- Chrome with touch emulation passed 32 targeted checks across the six routes, plus five linked structure checks in linkedEvidence.spec.ts. The seven navigation and deque motion checks were repeated after settling paused cue zero. These include the Next and Back round trip through Video and direct tab navigation. Laptop checks used 1280 and 1366 widths, with projection checks at 1920 and 2560. This was a scoped browser run.
- Read the Program text from all six rendered pages. MinGW GCC compiled each using C11 with -Wall -Wextra. The six runs matched the displayed outputs after whitespace normalization.
- Physical smartboard and classroom testing remain pending. That pass ended at syllabus topic 1.13.

## Unit 2

Ran tests/unitTwo.test.ts. Rooted-tree validation, preserved right-child identity after deletion, child/sibling conversion, single-symbol Huffman codes, disconnected MSTs, negative cycles and directed distances. Browser tests in tests/course.spec.ts navigated each topic, stepped and restarted its example on a touch-enabled context at 1920×1080 and at 2560×1440 CSS pixels with 1.5× scaling. For the final topic of each unit the tests also exercised alternate input, reload, validation and classroom footer sizes. Final production build passed. Overall 86 unit and 23 browser tests passed. Physical reach, stylus hardware and back-row readability await a classroom trial.

## Unit 3

Ran tests/unitThree.test.ts. Closed-form and counted triangular work, invalid sizes, duplicates, negative values, empty and singleton arrays, and ascending results for all five sorts. Browser tests in tests/course.spec.ts navigated each topic, stepped and restarted its example on a touch-enabled context at 1920×1080 and at 2560×1440 CSS pixels with 1.5× scaling. For the final topic of each unit the tests also exercised alternate input, reload, validation and classroom footer sizes. Final production build passed. Overall 86 unit and 23 browser tests passed. Physical reach, stylus hardware and back-row readability await a classroom trial.

## Unit 4

Ran tests/unitFour.test.ts. Single and double AVL rotations, BST successor deletion, threaded traversal, heap extraction direction, collisions, full tables and lookup after resizing. Browser tests in tests/course.spec.ts navigated each topic, stepped and restarted its example on a touch-enabled context at 1920×1080 and at 2560×1440 CSS pixels with 1.5× scaling. For the final topic of each unit the tests also exercised alternate input, reload, validation and classroom footer sizes. Final production build passed. Overall 86 unit and 23 browser tests passed. Physical reach, stylus hardware and back-row readability await a classroom trial.

## Unit 5

Ran tests/unitFive.test.ts. Colliding records, update and deletion across access modes, ISAM overflow, multiway membership, root collapse, B+ separator repair and linked-leaf range scans. Browser tests in tests/course.spec.ts navigated each topic, stepped and restarted its example on a touch-enabled context at 1920×1080 and at 2560×1440 CSS pixels with 1.5× scaling. For the final topic of each unit the tests also exercised alternate input, reload, validation and classroom footer sizes. Final production build passed. Overall 86 unit and 23 browser tests passed. Physical reach, stylus hardware and back-row readability await a classroom trial.

## Legacy change records

| ID / date | Unit 1 feature | Tests / result | Open issues |
|---|---|---|---|
| U1-1 / 2026-12-24 | Basic Terminology | tests/unitOne.test.ts, unitOne.spec.ts passed | Physical teaching trial pending |
| U1-2 / 2026-12-24 | Pointer and dynamic memory allocation | tests/unitOne.test.ts, unitOne.spec.ts passed | Physical teaching trial pending |
| U1-3 / 2026-12-24 | Array Representation of stack | tests/unitOne.test.ts, unitOne.spec.ts passed | Physical teaching trial pending |
| U1-4 / 2026-12-24 | Linked Representation of Stack | tests/unitOne.test.ts, unitOne.spec.ts passed | Physical teaching trial pending |
| U1-5 / 2026-12-24 | Infix, Prefix and Postfix Expressions | tests/unitOne.test.ts, unitOne.spec.ts passed | Physical teaching trial pending |
| U1-6 / 2026-12-24 | Array and linked representation and of queues | tests/unitOne.test.ts, unitOne.spec.ts passed | Physical teaching trial pending |
| U1-7 / 2026-12-24 | Circular queue | tests/unitOne.test.ts, unitOne.spec.ts passed | Physical teaching trial pending |
| U1-8 / 2026-12-24 | D-queue | tests/unitOne.test.ts, unitOne.spec.ts passed | Physical teaching trial pending |
| U1-9 / 2026-12-24 | Priority Queue | tests/unitOne.test.ts, unitOne.spec.ts passed | Physical teaching trial pending |
| U1-10 / 2026-12-24 | Representation of Singly Linked Lists | tests/unitOne.test.ts, unitOne.spec.ts passed | Physical teaching trial pending |
| U1-11 / 2026-12-24 | Two-way Header List | tests/unitOne.test.ts, unitOne.spec.ts passed | Physical teaching trial pending |
| U1-12 / 2026-12-24 | circular linked list | tests/unitOne.test.ts, unitOne.spec.ts passed | Physical teaching trial pending |
| U1-13 / 2026-12-24 | Doubly linked list | tests/unitOne.test.ts, unitOne.spec.ts passed | Physical teaching trial pending |
| U1-14 / 2026-12-24 | Navigation and state | Session and browser suites passed | Physical use pending |
| U1-15 / 2026-12-24 | Classroom controls | Browser touch at two display configurations passed | Teacher to assess actual viewing distance |

| ID | Topic | Verification |
|---|---|---|
| U2-1 | General Trees | unitTwo.test.ts and course.spec.ts passed |
| U2-2 | Operations | unitTwo.test.ts and course.spec.ts passed |
| U2-3 | Trees traversals | unitTwo.test.ts and course.spec.ts passed |
| U2-4 | Binary Trees | unitTwo.test.ts and course.spec.ts passed |
| U2-5 | Operations on binary trees | unitTwo.test.ts and course.spec.ts passed |
| U2-6 | Conversion of a general tree to binary | unitTwo.test.ts and course.spec.ts passed |
| U2-7 | Huffman’s algorithm | unitTwo.test.ts and course.spec.ts passed |
| U2-8 | Applications of trees | unitTwo.test.ts and course.spec.ts passed |
| U2-9 | Graphs- BFS, DFS | unitTwo.test.ts and course.spec.ts passed |
| U2-10 | Minimum Spanning tree | unitTwo.test.ts and course.spec.ts passed |
| U2-11 | Kruskal’s Algorithm | unitTwo.test.ts and course.spec.ts passed |
| U2-12 | Prim’s Algorithm | unitTwo.test.ts and course.spec.ts passed |
| U2-13 | Floyd-Warshall algorithm | unitTwo.test.ts and course.spec.ts passed |
| U2-14 | Dijkstra’s Algorithm | unitTwo.test.ts and course.spec.ts passed |
| U3-1 | Growth of function | unitThree.test.ts and course.spec.ts passed |
| U3-2 | -‘Big-Oh’, Theta, Omega notation | unitThree.test.ts and course.spec.ts passed |
| U3-3 | Complexity of algorithm | unitThree.test.ts and course.spec.ts passed |
| U3-4 | Notation of algorithm complexity | unitThree.test.ts and course.spec.ts passed |
| U3-5 | Bubble sort | unitThree.test.ts and course.spec.ts passed |
| U3-6 | Insertion sort | unitThree.test.ts and course.spec.ts passed |
| U3-7 | Selection sort | unitThree.test.ts and course.spec.ts passed |
| U3-8 | Quick sort | unitThree.test.ts and course.spec.ts passed |
| U3-9 | Merge sort | unitThree.test.ts and course.spec.ts passed |
| U4-1 | Advance Searching techniques | unitFour.test.ts and course.spec.ts passed |
| U4-2 | Search trees traversals | unitFour.test.ts and course.spec.ts passed |
| U4-3 | threaded binary search trees | unitFour.test.ts and course.spec.ts passed |
| U4-4 | Inserting, and deleting nodes in a binary search tree | unitFour.test.ts and course.spec.ts passed |
| U4-5 | Height balanced (AVL) tree, concept and construction | unitFour.test.ts and course.spec.ts passed |
| U4-6 | min heap and max heap | unitFour.test.ts and course.spec.ts passed |
| U4-7 | Hashing Techniques | unitFour.test.ts and course.spec.ts passed |
| U4-8 | Hash function | unitFour.test.ts and course.spec.ts passed |
| U4-9 | common hash functions | unitFour.test.ts and course.spec.ts passed |
| U4-10 | Linear probing | unitFour.test.ts and course.spec.ts passed |
| U4-11 | Double hashing | unitFour.test.ts and course.spec.ts passed |
| U4-12 | Bucket addressing | unitFour.test.ts and course.spec.ts passed |
| U4-13 | rehashing | unitFour.test.ts and course.spec.ts passed |
| U5-1 | Concept of record | unitFive.test.ts and course.spec.ts passed |
| U5-2 | Create, update, and delete | unitFive.test.ts and course.spec.ts passed |
| U5-3 | File design considerations | unitFive.test.ts and course.spec.ts passed |
| U5-4 | Sequential, Relative, Indexed and Random-access Mode | unitFive.test.ts and course.spec.ts passed |
| U5-5 | Absolute, relative, and indexed sequential files (ISAM) | unitFive.test.ts and course.spec.ts passed |
| U5-6 | Binary search trees as indexes | unitFive.test.ts and course.spec.ts passed |
| U5-7 | M-way search tree: insertion, deletion | unitFive.test.ts and course.spec.ts passed |
| U5-8 | B-Trees-searching, insertion, deletion | unitFive.test.ts and course.spec.ts passed |
| U5-9 | B+ tree | unitFive.test.ts and course.spec.ts passed |

### Earlier implementation and verification notes

C10 · Unit 1 topics 8–13. scripts/unit1-board.mjs compiles the supplied lessons into src/unit1Board/. UnitBoard.tsx displays their teaching steps and diagrams. The video and workshop use the same light board. Tests in tests/unit1Board.spec.ts compare the teaching steps, calculations, C and output.

C09 · Unit 1, topics 1.8–1.13. lessonSequence.ts places Video after Idea and preserves original example IDs. The centered player uses active C lines. Explore retains the chosen case. See tests/ideaFirst.spec.ts and the Unit 1 report.

C08 · Topics 1.9–1.13. PriorityQueueDemo, SinglyLinkedDemo, TwoWayHeaderDemo, CircularLinkedDemo and DoublyLinkedDemo add Explore using TraceWorkshop.tsx and traceWorkshop.css. Each topic has four scenarios with synchronized C, prediction feedback, teacher controls, one-command variation and a transfer question. tests/workshop.spec.ts exercises all cases, invalid and changed operations, scaled classroom screens and keyboard controls. The portable prompt, skills and teacher guide ship in slate-toolkit.zip.

C07 · 2026-12-28 · 1.8 D-queue. DequeDemo.tsx now uses dequeTrace.ts, DequeVisual.tsx, DequeVideo.tsx and deque.css. The class demo retains all eight tabs, the editable question, board navigation and 3D board entry. A shared trace drives the C code, array, order, saved value, costs and example video. src/motion exposes ringTravel and a ring recipe. tests/deque.test.ts and tests/deque.spec.ts cover the revision. See unit-01.md for evidence and limitations. The versioned slate-toolkit/TOPIC-PROMPT.md, three portable skills and rebuilt slate-toolkit.zip are reusable outside the private workflow.

C06 · 2026-12-27 · Basic Terminology, Data. src/motion exports shared React and SVG components. RecordExercise.tsx reuses the existing Block renderer for an interactive swap. SlideExplainerVideo.tsx and useDataPlayer.ts consume shared motion, annotation, choice and reduced-motion helpers. tests/motion.test.ts and tests/motion.spec.ts cover identity, geometry, gallery and user controls. Updated all three skills and the portable toolkit.

C05 · 2026-12-27 · Basic Terminology, Data. Updated BasicTerminologyDemo.tsx and SlideExplainerVideo.tsx with a direct entry and English-only narration. Added dataStory.ts, useDataPlayer.ts, dataVideo.css and focused tests. Replaced timed counts and fixed canvas geometry with computed events and responsive poses. More detail in D14 and unit-01.md. Added interactive element guidance to slate-motion and refreshed the toolkit archive. No new dependencies.

F01 · 2026-12-24 · Foundation · new. AGENTS.md, .agent-workflow/ and .gitignore provide private continuity, source transcription, coverage and audit. The checkout previously had no workflow records. Keeping these files private follows the requested collaboration model. Alternative considered: shared repository documentation. Verification: baseline 15 unit / 13 browser passed and production bundle built.

C02 · Modified src/main.tsx, UnitOneLesson.tsx, syllabus.ts and session.ts. src/courseCore.ts and tmcCourse.ts register lessons and adapt live snapshots to existing playback. Legacy course upgrade appends units to a recognized Unit 1 course. courseMigration.test.ts verifies board identity, saved position, idempotence and unrelated courses. No new dependency.

C03 · Data Structure course redesign. Added subject and unit directories, topic reading pages and a dedicated playground per topic in src/coursePages.tsx and TopicReading.tsx. Reused Paper, Library, Rail, Block, Playback, the inspector layout, split notes and presentation controls in main.tsx and UnitOneLesson.tsx. CourseDiagram.tsx and NetworkDiagram.tsx render execution data; the course engine supplies graph weights and topology. Course exports use the visible topic title. Direct block editing and reordering apply to the initial record and sorting datasets. Renamed the built-in subject and migrated both deployed saved-course shapes in tmcCourse.ts. Tests include direct URLs, navigation history, persistence, pen marks, dataset manipulation, legacy naming, touch and existing DSA regressions.

2026-12-28 - Shared VideoStage handles tap and click for all seven Basic Terminology videos. dataVideo.css reserves space for controls and chapters.

Basic Terminology video controls now fade after 2.5 seconds of idle playback to give the lesson more space. Chapters remain visible. Four focused Chrome tests passed including keyboard and simulated touch. Physical board verification pending.

Basic Terminology slide halves change tabs while video and interactive targets keep their controls. Playback defaults to 1.1x with 1.8 s idle timeout. Header picker styling uses progressive enhancement. Five Chrome checks passed including simulated Words/Types taps and Unit 2 selection. Hardware validation pending.

Unit 1 topics 2-13. Shared boardNavigation callback ref reuses each current footer action, preserving disabled boundaries and autoplay. Excludes interactive targets, selections, drags and scrolling. Build and 18 focused Chrome checks passed including both combined lesson parts and stack exercise. Physical touch and classroom checks pending.
2026-12-29 - Working tree, all five units. Headless Chrome at 564x679 using a local in-memory Vite build passed Right then Left against visible controls and direction cues on 61/61 routes including the notebook after initialization. Held keys repeated both ways and stopped on release on 1/1, 1/16, 2/6, 3/1, 4/1 and 5/1. No matching reminders or display notice in src or public. TypeScript no-emit passed. Keyboard emulation only, no hardware check.

## 2026-12-29 — Shared controls and Unit 1 refactor, Phases 0–5

Working tree based on 04583fe, including existing uncommitted edits. [Plan](../../docs/superpowers/specs/2026-12-29-slate-refactor-design.md). Run directory `artifacts/20261229-204314-855/` under .agent-workflow. Production builds, headless Chrome and simulated input on Windows. Each phase used the prior verified build as its starting point and the original build for image comparisons.

| Phase | Build | Node tests | Core Chrome captures, exact matches |
| --- | --- | --- | --- |
| 0, original working tree | Passed | 114 passed, 2 failed | 45 references |
| 1, renderer and parsers | Passed | Same 114 passed, 2 failed. Both new parser tests passed separately | 45/45 |
| 2, video controls | Passed | 116 passed, 2 failed | 45/45 |
| 3, tabs and autoplay | Passed | 116 passed, 2 failed | 45/45 |
| 4, memory drawings and console | Passed | 116 passed, 2 failed | 45/45 |
| 5, file moves and shared lesson code | Passed | 116 passed, 2 failed | 45/45 |

- The production build retained the existing chunk size warning. The two failing replay tests use the displayed index to address 14 simulator examples for 16 classroom entries. Doubly linked list and Data Structure cheat sheets pass undefined to trace. No expected values were relaxed.
- Both complete Playwright runs had 14 passes and 78 failures in 92 cases. The failure names and first reported error and locator signatures matched. The baseline used port 4181 and the final preview used 4183. Vite preview processes needed explicit shutdown after test execution. Examples include a home page assertion expecting Linear search, outdated Unit 1 route indices and an old timeline label. A diagnostic rerun of 18 copies with corrected routes still failed on obsolete timeline selectors and ambiguous Next selectors. The initial cross-process preview attempt timed out, so the diagnostic used an isolated local server. Original tests were retained.
- At 1366×768 with a controlled clock and reduced motion, the core captures cover all 15 lesson openings, numerical examples and selected video cues. Additional chapter checks matched exactly for 56/70 after Phase 3, 54/70 after Phase 4 and 48/70 after Phase 5. The final 22 differences were small edge shading changes, at most 106 pixels per frame and 4/255 per channel. Autoplay and navigation matched exactly for 12/20 at Phase 3 and 20/20 at Phase 5. Earlier differences reached 6/255 per channel.
- Final targeted checks passed at all 35 video entry points at 1920×1080, including touch, chapters, replay, pause, speed, voice unavailable and keyboard timeline boundaries. Routes 10–15 passed Idea and Video checks at 1366×768. Routes 11–15 accepted changed input and rejected invalid operations in Explore. All 15 moved JSON files parsed, both fonts had WOFF2 headers and all six narration collections matched the 27 original modules after joining.
- Full browser suites ran at the start and end. Intermediate phases used targeted Chrome checks. No physical smartboard, classroom use, audible speech quality or exhaustive frame-by-frame comparison. Existing failures limit coverage.

## 2026-12-30 — Collaborative workflow, working tree based on 6b3ee95

Run 20261230-121022-037 under the ignored artifacts directory. Windows, Git 2.51.2 and Node 26.13.0. The project's preferred Node 24 runtime was not tested. Both application builds passed with the existing chunk-size warning. Before and after, 116 unit tests passed and two failed in the existing replay cases for Doubly linked list and Data Structure cheat sheets. No classroom source or UI changes. Browser regression tests were not rerun.

Disposable local Git remotes restricted to file transport, each with three clones. The sandbox initially blocked Git for Windows shell startup. The first unrestricted run exposed a concurrent metadata push retry bug. After correcting the check for a changed remote tip, six workflow tests passed and the separate simultaneous code push test passed. Covered metadata isolation, overlapping tasks, concurrent updates, staged and unstaged layers, untracked and deleted files, rename and edit integration, divergent history, conflicts and reviewed text resolution, local-only feature branches, ignored file collision, offline remote, interrupted operation detection, knowledge lookup and cleanup preview. Tests supplied reviewed resolutions explicitly. Human judgment and all possible semantic conflicts cannot be proven by these tests.

Checked 50 local documentation links and Git whitespace. Live metadata rollout used only team-activity. Read back active c471758 then confirmed done c2f2c39 on origin. The independent root contained one task JSON. Remote main remained 6b3ee95. No application or workflow code was pushed. Other developers' machines, remote deployment settings and permissions were not tested.

## 2026-12-30 — Collaboration publication checks

Run 20261230-122546-944 against base 6b3ee95 on Windows with Node 24.22.3. All seven disposable collaboration tests passed. A separate fresh clone of a local-only mirror completed setup, team lookup, sync and active/done updates with a clean checkout. Checked 59 local links and formatting. TypeScript and Vite production build passed with the existing size warning. Application tests retained 116 passes and the two known Unit 1 replay failures. No application or dependency changes. No browser rerun for this workflow-only publication. GitHub access on teammates' machines remains untested.

## 2026-12-30 — Workflow efficiency and managed retention

Run 20261230-125318-159 based on 2d24887. Node 24.22.3, Windows. All 11 tests passed in a disconnected clone with local-only fixture remotes before copying 12 files and comparing hashes. Covered concurrent status and code updates, local layers, recovery and reviewed conflict handling, cache invalidation, knowledge refresh, adaptive check choice, retention windows, protected content, and junctions. The first sandboxed junction setup was denied. The isolated rerun with Windows junction permission passed. The test lab was removed after comparison. Three-task output measured 1,268 bytes full versus 439 compact. This measures tool output only. Checked 16 local workflow links, whitespace, live compact lookup, remote inspection and metadata completion. No legacy cleanup or application changes. No application build or browser run for this workflow-only task.

### 2027-01-02 General Trees voice playback, working tree on 6fcc03c

Removed extra JSX closing braces from all six video components. TypeScript passed. Playwright with local headless Chrome on Vite opened the Unit 2 topic 1 playground silently on Idea. All six video tabs played their expected first clip with one active audio element and paused and resumed. All 40 MP3 cues decoded with durations within 1 ms of metadata and counts matching timelines. Mute, unmute and 2x speed passed on Video 1. No full real-time playthrough or physical speaker check.
