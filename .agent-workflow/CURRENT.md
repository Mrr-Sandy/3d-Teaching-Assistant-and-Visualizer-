# Current project state

Use this page for the current scope, progress and open work. Replace superseded details here when they change. Keep teaching evidence in unit reports and requested check results in [verification history](history/verification.md).

## Scope

- For collective work, use the [team guide](TEAM.md) and [independent handovers](handovers/README.md). Shared status lives on the separate team-activity branch. Code publication requires an explicit request.

- TMC 203 Data Structures runs under the course title **Advanced DSA**. All five units have lesson definitions. See [course registration](../src/tmcCourse.ts).
- The authorized video work covers **Unit 2, topics 2.8–2.14** through Dijkstra’s Algorithm. Each film starts automatically on entry and precedes its review question. See [the Unit 2 film notes](units/unit-02.md#classroom-films). Stop at the Unit 2 boundary.
- The [syllabus](syllabus/original.md) defines academic scope. [AGENTS.md](../AGENTS.md) governs the workflow and [DESIGN.md](../DESIGN.md) governs the interface. Historical notes do not grant permission to run checks or start another unit.

## Source layout

The [refactor plan](../docs/superpowers/specs/2026-12-29-slate-refactor-design.md) reached Phase 5. See the [architecture map](project/architecture.md). The targeted Unit 2 films use [UnitTwoTopicDemo](../src/UnitTwoTopicDemo.tsx) and [the film registry](../src/course/tmc203/unit-2/TeachingVideo.tsx). The broader Phase 6 refactor remains separate.

## Find the right lesson

The [tracker](syllabus/tracker.md) groups Unit 1 into 13 syllabus topics. The [Unit 1 definitions](../src/course/tmc203/unit-1/index.ts) expand them into 15 teaching entries and a separate cheat sheet. Match by title and confirm the entry in [main.tsx](../src/main.tsx). Keep the zero-based simulator identifiers stable.

| Tracker | Position in Unit 1 list | Lesson |
| --- | --- | --- |
| 1.1 | 1 | Basic Terminology |
| 1.2 | 2, 3 | Pointers, Dynamic Memory Allocation |
| 1.3–1.5 | 4–6 | Stack representations and expressions |
| 1.6 | 7, 8 | Array and linked queue representations |
| 1.7 | 9 | Circular queue |
| 1.8–1.9 | 10, 11 | D-queue, Priority Queue |
| 1.10–1.13 | 12–15 | Singly linked, two-way header, circular linked and doubly linked lists |
| Supplement | 16 | Data Structure cheat sheets |

Topic 1 opens in [BasicTerminologyDemo.tsx](../src/course/tmc203/unit-1/basic-terminology/BasicTerminologyDemo.tsx). The other lessons also use individual demo components. For 1.8–1.13, start with [UnitBoard.tsx](../src/course/tmc203/unit-1/UnitBoard.tsx). The local working tree also uses ClassSlides.tsx and ClassFilm.tsx. Confirm their availability in your checkout. If a number could mean either a syllabus topic or a list position and the title is unclear, ask before editing.

## Source files and verification

The root `unit 1/` HTML originals were removed from the local working tree. Check availability in your checkout. The compiled [lesson assets](../src/course/tmc203/unit-1/board-data/) remain. Regenerating with [unit1-board.mjs](../scripts/unit1-board.mjs) requires the trusted originals and Chrome. Match files by lesson title because file order differs from the syllabus.

Physical smartboard and classroom validation remain pending. Verification requires an explicit request. Consult [artifact handling](ARTIFACTS.md) only for that work.
