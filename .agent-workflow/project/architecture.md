# Architecture
Vite builds React and TypeScript into a static bundle. App in src/main.tsx owns session state. src/session.ts validates JSON and initializes per-topic boards. src/algorithms.ts computes frames from catalog inputs. src/programs.ts, DryRun.tsx, Model.tsx, Lesson.tsx and Paper.tsx display them. Class notes and lesson marks belong to individual boards. DOM/SVG and native controls support local interaction. Browser tests start the production preview defined in playwright.config.ts.

## Five-unit curriculum

src/tmcCourse.ts registers stable lesson identifiers. The optional lessonId in syllabus.ts and session.ts connects a topic to a definition. src/courseCore.ts collects bounded input-driven snapshots. src/unitTwo.ts through src/unitFive.ts supply the algorithm and theory lessons. Check src/main.tsx for dedicated demo routes before following the shared src/course/tmc203/unit-1/UnitOneLesson.tsx and Playback path. Notes use the original board path, and the session schema upgrades a recognized legacy one-unit course. The static deployment and local data model are unchanged.

## Unit 1 source map

- [Registration](../../src/course/tmc203/unit-1/index.ts) expands syllabus topics into classroom entries. Use the entry position for a classroom URL and its unitOneTopic value for the simulator. Two split topics make these numbers different.
- [Unit 1](../../src/course/tmc203/unit-1/) groups the demos by topic. Stack and queue families own their operation parsers. Each scenes folder keeps its original animations and imports narration from its topic. The compiled board JSON and fonts live in board-data.
- [Reusable UI](../../src/shared/) contains the code renderer, slide controls and navigation, story controls and visuals. StoryControls delegates to VideoTransport. useDataPlayer still owns timing and narration.
- [Unit 1 shared logic](../../src/course/tmc203/unit-1/shared/) holds diagram data, list state, operations and SVG views shared across queues and lists. The existing lessonPrimitives export path keeps its stylesheet import and provides compatibility for other consumers.
