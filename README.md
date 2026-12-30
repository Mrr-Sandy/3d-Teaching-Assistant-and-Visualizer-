# Slate — 3D Teaching Assistant and Visualizer

Slate opens directly into an interactive DSA lesson. Step through a search, draw over the model, and keep a separate set of class notes underneath. Everything runs in the browser, including syllabus extraction.

See the [design guide](DESIGN.md) for the classroom interface and [current project state](.agent-workflow/CURRENT.md) for lesson coverage and handover notes.

## Run locally

For team setup, prompt-driven synchronization and publishing, see the [collaboration guide](.agent-workflow/TEAM.md).

Use Node.js 24.x and npm. No account, API key, database, or environment file is needed.

```sh
git clone https://github.com/Mrr-Sandy/3d-Teaching-Assistant-and-Visualizer-.git
cd 3d-Teaching-Assistant-and-Visualizer-
npm install
npm run dev
```

Open the URL printed by Vite, usually http://localhost:5173. Use the same origin each time to restore your boards. The browser treats localhost, 127.0.0.1, and different ports as separate storage locations.

## Teach a lesson

1. Start with **DSA → Unit 1 → Arrays**. The first visit opens the prototype's linear search example at index 2. Restart to compare from the beginning. The blue complexity sketch is a sample annotation that can be moved or deleted.
2. Choose an operation in **Visualization**. Use **Edit** for a comma-separated integer list, or clear the field for an empty structure. Drag a block onto the model to add a value. With Select, click a block to edit it or drag it across the row to reorder the starting values.
3. Set a target, value or index where applicable. Play, pause, step, restart, scrub the timeline, or change the speed from 0.25× to 3×. Open **Pseudocode** to follow the active line. The inspector explains the step and reports comparisons for searches and sorts.
4. Annotate the diagram with the pen, pencil, highlighter, text, shapes or arrows. Ink over the model pauses playback. Use **Apply result** on a mutation to make the final state the next starting state. This works even when the animation is paused.
5. Drag the divider to resize Class notes. Toggle visualization off to expand the writing surface. Collapse the inspector for more space. Present hides the navigation and inspector. Fullscreen is a separate control.

### Board controls

- **Select** picks blocks and annotations. Drag a selected mark's corner to resize. Use the contextual toolbar to duplicate, remove, edit supported labels and values, or rotate dropped 3D blocks.
- **Move** drags objects or moves the background. **Hand** pans even when starting over an object. Each surface has its own zoom and reset controls. The wheel zooms around the cursor.
- Drag empty space in 3D with Select to rotate. Orbit also allows dragging on a block to change the view. Rotation is bounded so the front labels stay legible. Switch to 2D for flat rectangles.
- Drop an element in Class notes for a separate teaching object. Dropping a whole structure onto the model opens its data editor. A click inserts the element at a default position or opens the relevant editor.
- The eraser removes entire strokes or objects. Settings can clear model annotations or both surfaces. Undo restores cleared work. The grid button toggles the dots.
- Space plays or pauses. Left and right arrows step. Delete removes the selection. Ctrl/Cmd+D duplicates, Ctrl/Cmd+Z undoes, and Ctrl/Cmd+Shift+Z redoes. Escape exits presentation or clears selection.

## Models and algorithms

| Topic | Operations | Display limit |
| --- | --- | --- |
| Arrays, searching, sorting | Creation, traversal, insertion, deletion, update, linear and binary search, bubble, selection and insertion sort | 10 values |
| Stacks | Push, pop, peek, top pointer, overflow and underflow | 6 values |
| Queues | Enqueue, dequeue, peek, front and rear pointers, overflow and underflow | 10 values |
| Linked lists | Singly or doubly linked, create, insert, delete and traverse nodes | 8 nodes |
| Trees | Complete binary tree from level order, BST from insertion order, inorder, preorder, postorder and level order | 15 unique values |
| Graphs | Edit undirected connections, choose a start index, run BFS or DFS | 8 unique values |

Inputs are integers from −999 through 999. Enter graph edges by **node value**, e.g. `1-2, 1-3, 2-4`. A graph traversal follows incident edges in input order and visits the component reachable from the chosen start. Tree and graph indices refer to the input list.

In linear search, lavender means visited, orange means current and green indicates a match. Binary search operates on a sorted copy. Its complexity label excludes that preparation step. Memory labels illustrate four-byte integers starting at `0x1000`. These addresses are examples. Complexity describes the taught operation, excluding the renderer and its saved frames. Queue operations model moving front and rear pointers. The display compacts the remaining values for readability.

## Import a syllabus

Choose **Syllabus** and paste an outline or select a text-based PDF, DOCX, TXT or Markdown file up to 15 MB. Preview the detected units, edit the subject name, then add the course.

```text
Data Structures and Algorithms
Unit I: Arrays, traversal, insertion, deletion
Unit II: Searching, linear search, binary search, Sorting, bubble sort
Unit III: Linked lists, Stacks, Queues
Unit IV: Trees, Graphs, BFS, DFS
```

The keyword parser recognizes Unit and Module headings, Roman or numeric identifiers, and common DSA terms. Subtopics appear in Settings for the active topic. Unrecognized topics open a notes board. Use distinct headings and separate topics with commas or newlines. Scanned PDFs need OCR elsewhere. Complex tables and unusual outlines may need editing in the preview text. PDF.js and its worker are bundled locally. DOCX extraction reads the document XML.

## Save and share

- Every course, unit and topic combination has its own board, data, view, ink and current step. Slate auto-saves the current session in localStorage. Reload restores a paused board. Undo history lasts for the open page and retains up to 65 changes per topic.
- **Export** captures the visible board as PNG or a one-page image PDF. Pan or zoom to frame the content before exporting. The toolbar and inspector are excluded.
- **Export teaching session** saves all courses and boards in a versioned JSON file. Import validates the file and asks before replacing the local session. Export a backup first, especially on shared classroom computers.
- Data stays in the current browser profile. Clearing site data, private browsing, or a storage quota can prevent restoration. Export JSON if the save warning appears. There is no cloud sync or multi-user collaboration.

## Architecture

The first Git commit preserves the original JavaScript prototype. The current app keeps its step-based playback, layered workspace and teaching examples in React and TypeScript.

| Module | Responsibility |
| --- | --- |
| `src/main.tsx` | Workspace, course navigation, keyboard controls, playback timer, history and session lifecycle |
| `src/catalog.ts`, `src/algorithms.ts` | Model catalog, validation, operation metadata, pseudocode, complexity and deterministic frame generation |
| `src/Model.tsx` | Three.js BoxGeometry, mesh transformations, orthographic camera, visible-face projection and vector rendering, plus 2D mode |
| `src/Paper.tsx`, `src/tools.tsx` | Independent SVG writing surfaces, pointer gestures, transforms, vector ink, custom element art and object editing |
| `src/Lesson.tsx`, `src/Dialogs.tsx`, `src/board.css` | Inspector, playback controls, editors and responsive layout |
| `src/syllabus.ts` | Local file readers, keyword extractor and course model |
| `src/session.ts`, `src/files.ts` | Zod session validation, board defaults and portable exports |

For another subject, add topic mappings, a model and its operations, frame generation, and a renderer as needed. The board and playback components consume snapshots without owning the algorithms. To add an AI-based extractor later, adapt its output to the Course type and validate it before preview. The current parser requires no network service.

## Verify and build

```sh
npm ci
npm test
npm run build
npx playwright install chromium
npm run test:browser
npm run preview
```

Playwright starts a separate preview server on port 4181 and tests the production bundle. To use an installed Chrome instead of downloading Chromium, set `SLATE_BROWSER=chrome` in the test environment. In PowerShell use `$env:SLATE_BROWSER = 'chrome'` before running the browser suite.

Unit tests cover algorithms, input boundaries, syllabus parsing and session validation. Browser tests cover pointer input including simulated touch and pen, drag and drop, annotation history, camera controls, playback, restoration, file handling, exports and responsive layouts. They fail on uncaught page errors or console errors. Test on the intended smart board before a live class, especially for stylus drivers and palm rejection.

## Vercel

The repository root is the Vite project. `vercel.json` sets the build command to `npm run build` and output directory to `dist`. Use Node 24.x and the committed npm lockfile. The site is static and needs no secrets or backend. This repository configuration does not initiate a deployment.
