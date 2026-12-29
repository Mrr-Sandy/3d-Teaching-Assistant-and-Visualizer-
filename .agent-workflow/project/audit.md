# Integration risks

Consult this page when a change crosses component boundaries. For historical test evidence use [verification history](../history/verification.md).

| Area | Preserve | Where to inspect |
| --- | --- | --- |
| Navigation | Stable numeric course and topic IDs, legacy links and the split between syllabus and displayed topics | src/main.tsx, src/course/tmc203/unit-1/index.ts, src/tmcCourse.ts |
| Saved work | Imported sessions, board keys and annotations | src/session.ts, src/syllabus.ts, src/Paper.tsx |
| Simulation | Input-driven frames and agreement between C, the diagram and caption | Active demo and unit simulator, src/algorithms.ts |
| Interaction | Separate drawing, selection, scrolling and navigation gestures | src/Paper.tsx, src/boardNavigation.ts |
| Classroom | Legibility, teacher reach and a consistent light board | [Design guide](../../DESIGN.md) |
| Source generation | Original HTML availability and title mapping | [Current state](../CURRENT.md), scripts/unit1-board.mjs |
