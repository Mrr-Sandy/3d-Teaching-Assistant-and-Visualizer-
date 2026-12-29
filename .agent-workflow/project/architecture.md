# Architecture
Vite builds React and TypeScript into a static bundle. App in src/main.tsx owns session state. src/session.ts validates JSON and initializes per-topic boards. src/algorithms.ts computes frames from catalog inputs. src/programs.ts, DryRun.tsx, Model.tsx, Lesson.tsx and Paper.tsx display them. Class notes and lesson marks belong to individual boards. DOM/SVG and native controls support local interaction. Browser tests start the production preview defined in playwright.config.ts.

## Five-unit curriculum

src/tmcCourse.ts registers stable lesson identifiers. The optional lessonId in syllabus.ts and session.ts connects a topic to a definition. src/courseCore.ts collects bounded input-driven snapshots. src/unitTwo.ts through src/unitFive.ts supply the algorithm and theory lessons. Check src/main.tsx for dedicated demo routes before following the shared UnitOneLesson.tsx and Playback path. Notes use the original board path, and the session schema upgrades a recognized legacy one-unit course. The static deployment and local data model are unchanged.
