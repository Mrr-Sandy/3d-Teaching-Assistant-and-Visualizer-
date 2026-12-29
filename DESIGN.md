# Slate design guide

Use this guide when changing the TMC 203 website, classroom or lesson player. The board is the main teaching surface. A learner should be able to follow the same object from a teacher's first question through a worked example and a changed input.

## Where to start

| Surface | Implementation | What to preserve |
| --- | --- | --- |
| Home | [homePage.css](src/homePage.css) | Light header, grouped navigation and a quiet background around the content |
| Course and units | [coursePages.tsx](src/coursePages.tsx), [board.css](src/board.css) | Course hierarchy, topic titles and direct links to lessons |
| Classroom | [main.tsx](src/main.tsx), [DemoControlsShutter.tsx](src/DemoControlsShutter.tsx) | Writing space, annotations, paper choice and reachable teacher controls |
| Lesson | [basicTerminologyDemo.css](src/basicTerminologyDemo.css), [unit1Board.css](src/course/tmc203/unit-1/unit1Board.css) | Section tabs, source diagrams and teacher-paced reveals |
| Video | [dataVideo.css](src/dataVideo.css), plus classFilm.css and VideoTransport.tsx where available | Centered scene, caption, synchronized C and accessible controls |
| Practice | [traceWorkshop.css](src/traceWorkshop.css) | Editable inputs, visible state changes and a repeatable trace |

Use the shared styles first. Check the active component and its scoped overrides before changing a global rule. Follow the [current routing notes](.agent-workflow/CURRENT.md) to find the live lesson.

## Paper and ink

Start a fresh classroom on plain light paper. Let the teacher switch on the dotted grid and remember an explicit choice. Keep the selected paper across slides, writing, Video and full screen. The separate blank board and course introductions have their own dotted surfaces. Use the existing grid control instead of adding a second selector beside the title.

| Role | CSS variable or selector | Current value |
| --- | --- | --- |
| Paper and surrounding wall | `--paper`, `--wall` | `#fdfefe`, `#d5dedb` |
| Main and secondary text | `--ink`, `--sub` | `#1d2740`, `#566173` |
| Dividers | `--rule` | `#c4cecc` |
| Active blue and its pale fill | `--orange`, `--warm` | `#1a5cbf`, `#dbe8fb` |
| Highlighted statement | `--hot` | `#fff3c4` |
| Correct answer or output | `--grn` | `#14754a` |
| Error or incorrect answer | `--red` | `#cf2f2a` globally, `#c62823` within `.dq` |
| Optional grid | `.dotted` | `#b5c2bf` dots every 22px |

The shared blue variable has the historical name `--orange`. Unit 1 uses `--blu` for the same blue. Reuse the token available in the current scope. Pair color with a label, arrow, changed value or feedback text so a projector with poor contrast still conveys the meaning.

## Typography and spacing

- Use Inter Variable for controls, prose and captions. The shared UI starts at 14px with 1.45 line height. Classroom text scales separately.
- Use Caveat for handwritten headings and diagram labels. Preserve UnitKalam where the imported lesson uses it. Keep C, addresses and aligned values in a monospace face such as Consolas.
- In the current Unit 1 film styles, headings scale from 30 to 40px, captions from 17 to 24px and active C lines from 16 to 21px. Keep the caption short and centered within 48em.
- The home bar is 68px high with 24px side padding. Shared buttons start at 36px square with 7px corners, 8px gaps and 19px Lucide icons. Preserve larger classroom targets where provided.
- Use the existing 2px blue focus outline with 2px offset. Keep button labels accessible, expose toggle state and disable unavailable actions at the ends of a sequence.
- Use the shared ProgramCode view for full programs. Keep the heading, copy action, output and corrections visible together. Fit the source to the remaining board height in top-to-bottom columns without scrolling.

## Classroom sequence

1. Open the topic directly on **Idea** with the concept and first diagram visible. Keep speech and playback idle. Show one linked topic title and keep unrelated site actions out of the lesson header.
2. Ask for a prediction. Let the teacher reveal the consequence. Preserve the source order, examples, diagrams and explicit corrections.
3. Follow the final Idea step with **Video** through Next, Back and the section tabs. Back from the start of Video returns to the final Idea step. In Unit 2 topics 8–14, start playback automatically on entering Video or selecting a film. Follow each film with its review question and offer the next film by name. Omit a separate Watch video button.
4. Keep the full program, copyable C, output, worked log, complexity, teacher prompts and exam material in their own sections where supplied. In practice, run the real simulator on edited inputs. Finish with a changed example and an exit question.

## Motion and controls

Use Left Arrow for Back and Right Arrow for Next across all units. Respect focused inputs, playback controls and dialogs. Omit generic reminders to tap Next and display-resolution recommendations. Keep instructional captions. In UnitTwoTopicDemo keep Back and Next without a section preview beside them.

Collapse Controls when entering or leaving Slate full screen. Return focus from the collapsed panel to its Controls button. A horizontal arrow also dismisses an expanded Controls panel and steps the board. Closed header selectors release horizontal arrows to the lesson. Preserve native keys for open lists, editable fields and timelines. Choose the active lesson controls independently of viewport size.

Center the animated object horizontally and the scene vertically in the space left after the header, tabs and controls. Keep the same light paper and ink through playback. Place the short caption and relevant C statements close to the object. A conceptual diagram can stand alone when no C statement is executing.

Keep unchanged objects stable. For example, when a linked list contains two equal values, move the pointer to the next node and retain both node identities. Update the pointer, active line and caption on the same cue. Use the same state when stepping backward or seeking.

Use the existing transport for play, pause, replay, cue steps, timeline, narration and speed. Keep the teacher's Controls and Blank board actions within reach. Support keyboard use, visible focus, reduced motion and silent teaching. Let the learner see feedback after a choice or teacher reveal.

## Applying changes

Prioritize laptops, projectors and smartboards. Design for the usable height at 1280 and 1366px widths, then larger projection layouts. Keep the object, current line and controls visible together. Defer phone-specific work.

For lesson work, follow [the topic prompt](slate-toolkit/TOPIC-PROMPT.md). When a shared design decision changes, update this guide and the implementation together. Record the reason in the workflow decisions. Run lesson checks only when explicitly requested.
Keep the board free of navigation pop-ups for single presses and held arrows. Holding an arrow for 400 ms repeats steps every 145 ms. Release stops movement. Require a fresh press to advance to another topic.
