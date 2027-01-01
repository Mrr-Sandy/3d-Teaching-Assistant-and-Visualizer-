# Unit 1

## Unit 1 classroom update

Use the syllabus IDs in [CURRENT.md](../CURRENT.md). HTML numbers identify the original teaching sources. The compiled content remains available. See [historical results](../history/verification.md) only for earlier evidence.

Topic 1 (HTML 01) - Keep a record distinct from a field. Follow one student ID through a seat swap. [Teaching background](https://www.cl.cam.ac.uk/teaching/2425/Databases/djg-materials/databases_2425_1to8-A.pdf#page=5)

Topic 2 (HTML 02, 03) - Keep addresses visible while values change. Contrast writing through a pointer with allocating more storage. [Teaching background](https://learningcenter.unt.edu/files/pointers_c_-_transcript.pdf#page=1)

Topic 3 (HTML 04) - Separate the index from the count. Push twice and pop once while following top. [Teaching background](https://books.matthewmcpartland.com/School/%283rd%20Edition%29%20Frank%20M.%20Carrano-Data%20Structures%20and%20Abstractions%20with%20Java-Prentice%20Hall%20%282011%29.pdf#page=161)

Topic 4 (HTML 05) - Make the order of pointer changes visible. Save next before freeing the final node. [Teaching background](https://coem.ac.in/pdf/e_resources/dip_comp/lab_manual/co_3k/313301_DATA_STRUCTURE_USING_C.pdf#page=130)

Topic 5 (HTML 06) - Distinguish pop order from operand order. Compare 82- with 28- in Solve postfix. [Teaching background](https://www.srividyaengg.ac.in/coursematerial/CSE/104332.pdf#page=1)

Topic 6 (HTML 07, 08) - Show both ends when the last element leaves. Enqueue again and compare representations. [Teaching background](https://www.youtube.com/watch?v=PGWZUgzDMYI)

Topic 7 (HTML 09) - Separate wraparound from permission to write. Predict whether index 0 is available when rear is 3. [Teaching background](https://web.eecs.utk.edu/~bvanderz/teaching/cs140Fa09/notes/Queues/)

## HTML teaching sequence and board theme · 1.8–1.13

- 1.8 restores the six-part comparison, restricted modes, stack and FIFO, 16 numerical steps, backward ring explanation, five code rows and seven math views. Ask for the slot on Going back after one tap, before revealing the formula. Extra interactive costs are available under the two cost sections.
- 1.9 keeps the original tie explanation, Ways and grouped deletion. Video retains the extra step for freeing the node.
- 1.10 restores the exact In memory diagram sequence inside Idea. Reveal addresses before following next.
- 1.11 shows the header, circular empty case and Types. Ask whether the count is data.
- 1.12 prints and advances together in the HTML example. Video separates the return check to expose the stopping condition.
- 1.13 restores the comparisons of changed links in insert and delete. Verify the opposite direction with Both ways.

The evidence table and linked teaching notes below inform these questions. All default worked states come from live simulation with original explanations. Changed inputs use the simulator's own commentary. The five allocation-based demos keep null checks. The themed video is an additional explanation, separate from the step-by-step source lesson.

## Predictions and references

A direct launch displaced the conceptual explanation in the teaching sequence. D-queue also had a duplicate entry button. Retain the HTML lesson sections and insert a normal Video tab after Idea. In 1.10 the In memory heading and table remain in Idea. Use the opening explanation to ask for a prediction. For a delayed vote select Explore and enable Teacher guide before choosing. Use Video for the same case, What if? for one change and Exit question for transfer. In D-queue vote aloud before selecting the slot, change the permitted end in Play and finish with the final removal.

| Topic and local HTML | Prediction and teacher check | Reference |
|---|---|---|
| 1.8 · 10-d-queue | Contrast rear insertion with front moving from 0 to 3. Leave the slot fixed through the write. Numerical stops after seven commands. The program and film delete again. | [Washington circular array lecture](https://courses.cs.washington.edu/courses/cse332/22au/lectures/Lecture02/Lecture02.pdf#page=6) |
| 1.9 · 11-priority-queue | Ask if D can pass C. Explain our explicit FIFO tie policy before changing rank. | [Priority queue implementation notes](https://docs.python.org/3/library/heapq.html#priority-queue-implementation-notes) |
| 1.10 · 12-singly-linked-list | Ask which address would be lost. Follow the saved successor while reversing the link. | [Bharathidasan University notes](https://www.bdu.ac.in/cde/SLM-REVISED-OLD/BCA/TEXT/Data%20Structures%20and%20Algorithms%20in%20C%2B%2B.pdf#page=133) |
| 1.11 · 15-two-way-header-list | Contrast header count with a matching data value. Identify H before tracing deletion. | [Sentinel examples](https://devopediaorg.github.io/linked-list-data-structure) |
| 1.12 · 13-circular-linked-list | Ask where a NULL test would stop. Track the starting address across two equal values. | [Cornell linked data lecture](https://courses.cs.cornell.edu/courses/cs2110/2026sp/lectures/lec13/) |
| 1.13 · 14-doubly-linked-list | Ask whether a forward walk proves both links. Test the changed connection by walking back. | [RPI common list mistakes](https://www.cs.rpi.edu/academics/courses/spring20/csci1200/lectures/11_doubly_linked_lists_implementation.pdf#page=3) |

These sources inform the teaching checks alongside the learner discussions below. The predicted errors are hypotheses. Source examples can use different indices and sentinel conventions. The website retains the original teaching sections and interactive engines. The reference HTML scripts and external services are excluded.

## Teacher-led discussion

For an instructor with a single screen, a hidden answer and a second prediction allow students to compare reasoning before seeing feedback. The board holds a single choice in component state. It is not a polling service. [Peer Instruction for CS](https://peerinstruction4cs.com/instructor-cheat-sheet) informed the discussion routine. [Research on instructor-mediated visualization](https://pmc.ncbi.nlm.nih.gov/articles/PMC6302837/) informed the decision to combine animation with active questioning. [IES guidance](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf#page=20) informed the change from a worked example to an independent attempt. These are design inputs. Learning gains have not been measured in this classroom.

## 1.8 D-queue

The live class demo in src/main.tsx uses unitOneTopic 7. The older opening stepped through a definition beside three stationary values. A single insertion frame moved the marker and wrote the value together. Deletion could also hide the difference between saving a value and returning it. Topic 1 supplied the cue clock and accessible playback patterns. The neighboring circular queue supplied the context for wrapping.

### Learner questions and teaching choices

| Evidence | Prediction to test | Visible evidence |
|---|---|---|
| [Reddit discussion about deque and dequeue](https://www.reddit.com/r/csMajors/comments/1072g5f) | Is deque a removal command? | Say “deck”, distinguish the noun and the action, then let the student use both ends. |
| [Question about equal indices](https://stackoverflow.com/questions/2925589/what-happens-when-front-rear-in-circular-queue) | Does equality mean empty? | End the video on one item at slot 0. Reveal both indices becoming −1 only after an answer. Explain why front 1 and rear 0 would mean full here. |
| [Circular queue after removing and inserting](https://stackoverflow.com/questions/65294967/insert-and-delete-element-on-circular-queue) and [Open Data Structures §2.4](https://opendatastructures.org/ods-java.pdf#page=53) | Does 5 go in slot 2 or push 10 out of slot 0? | Hold the fixed array above the logical order, move front to 3 and then write 5. Show the C remainder calculation. The reference uses a count and allows resizing. Our fixed array reports overflow. |
| [Study of active learning with program visualization](https://pmc.ncbi.nlm.nih.gov/articles/PMC6302837/) | Can a learner transfer a rule to another boundary? | Ask before revealing the wrap. Give targeted feedback on the final deletion and let learners create a different run. |

Public examples suggest useful questions. They do not measure how many students have each difficulty or the effectiveness of this particular lesson.

### Implementation

The video has 27 cues in five chapters. Idea, Numerical, Play and Going back share trace snapshots. The video runs a fixed example independently of classroom input. Play supports input restriction at the rear and output restriction at the front, line review, replay and reset. Numerical accepts up to 12 commands with signed integer values from −999 to 999. The C sample reports underflow separately because −1 can also be valid data. Time views compare the successful branch with the full guard and count actual array reads and writes in a variable-length run. Program and Exam remain available.

## 1.1 Basic Terminology

All seven videos use the approved voice in public/unit1-voice/1.json.

The Data slide shows an interactive register after three Next actions. Select a student, swap twice and check the index, ID and mark. Exercise state is local to the mounted example. The Data video now uses shared primitives and the same reduced-motion preference.

Basic terminology uses a worked collection of student records to make field, key, index and operation observable. The remaining lessons execute input-driven memory, expression, slot or linked-node operations. Frames show instruction, outcome and current storage. The linear and circular header variants include an explicit H node in empty and populated states.

## Syllabus coverage

See the [coverage matrix](../syllabus/tracker.md) for all 13 syllabus titles and subtopics.

## Linked structures and priority

1.9 Priority Queue · Contrast ordinary FIFO with stable priority by tracing D after C on equality. Explore uses existing algorithm frames, guided prediction, replay, teacher prompts and transfer questions.
[Learner question](https://www.reddit.com/r/learnprogramming/comments/dks440) · [Tie discussion](https://stackoverflow.com/questions/6344102/dequeue-a-priority-queue) · [Implementation notes](https://docs.python.org/3/library/heapq.html#priority-queue-implementation-notes). FIFO on ties is an explicit policy here.

1.10 Representation of Singly Linked Lists · Pin addresses during reversal and highlight the saved successor. Contrast deleting the head with bypassing a middle node. Explore uses existing algorithm frames, guided prediction, replay, teacher prompts and transfer questions.
[Reversal discussion](https://www.reddit.com/r/learnprogramming/comments/j3ood5) · [Stanford linked list notes](https://cs.stanford.edu/people/eroberts/courses/cs106b/handouts/29-LinkedLists.pdf).

1.11 Two-way Header List · Separate H and its count from data, including when the search key equals the count. Compare self-links with the linear alternative in the existing board. Explore uses existing algorithm frames, guided prediction, replay, teacher prompts and transfer questions.
[Header confusion](https://stackoverflow.com/questions/20598720/a-linked-list-with-header) · [OpenDSA](https://opendsa.org/OpenDSA/StandaloneModules/20260527014048/html/ListLinked.html).

1.12 circular linked list · Compare node addresses on two equal values. Separate visiting each node from checking for a return to the first address. Explore uses existing algorithm frames, guided prediction, replay, teacher prompts and transfer questions.
[Traversal failure](https://www.reddit.com/r/cprogramming/comments/wwee1y) · [UCF lecture](https://www.cs.ucf.edu/courses/cop3502/fall2011/Lectures/Lec10_LinkedListVariations.pdf#page=6).

1.13 Doubly linked list · Show both directions after insertion, head deletion, middle deletion and a return walk. Separate search cost from rewiring cost. Explore uses existing algorithm frames, guided prediction, replay, teacher prompts and transfer questions.
[Backward traversal failure](https://stackoverflow.com/questions/14285776/crash-traversing-back-doubly-linked-list) · [Open Data Structures](https://opendatastructures.org/ods-cpp/3_2_Doubly_Linked_List.html).

## Worked teaching choices

Unit 1.8 · **D-queue** Students can mistake the next rear slot for the slot before front. Hold the vote at zero, then follow 0 → 3 before writing 5. Change the restricted end and ask how the last deletion signals empty. HTML 10 uses seven calls in Numerical and eight in Program. Teaching reference [UTK circular array notes](https://web.eecs.utk.edu/~bvanderz/teaching/cs140Fa09/notes/Queues/)

Unit 1.9 · **Priority Queue** Use HTML 11 and contrast rank with arrival order. Trace C before D on equality, change D to Z at −2, then ask what strict comparison would change. Teacher guide holds the vote without marking it wrong. Teaching reference [Colby priority queue lecture](https://cs.colby.edu/courses/S19/cs231/LectureNotes/Topic09_PriorityQueues.pdf)

Unit 1.10 · **Representation of Singly Linked Lists** Use HTML 12. After the first reversal a student following head can lose the suffix. Keep nodes fixed and print prev, cur and nxt addresses as the link turns. Compare a new head with a bypass and ask which address becomes head. Teaching reference [Stanford common pointer mistakes](https://web.stanford.edu/class/archive/cs/cs106b/cs106b.1136/handouts/250S%20CS106B%20Midterm%202%20Solutions.pdf#page=2)

Unit 1.11 · **Two-way Header List** HTML 15 uses one circular header. A student may count H as data. Compare deleting the value 2 with H holding count 2. Separate next and prev strokes, then trace both self-links after the last deletion. Contrast a linear header at exit. Teaching reference [Swarthmore text on sentinel roles](https://www.cs.swarthmore.edu/courses/CS35/S24/book/Chapter03.pdf#page=21)

Unit 1.12 · **circular linked list** HTML 13. A repeated 7 can invite an early stop, while waiting for NULL never terminates a nonempty lap. Show t beside last→next at each visit, change the operation and explain why a single node prints once. Teaching reference [Montana State circular list traversal](https://www.cs.montana.edu/pearsall/classes/fall2024/132/lectures/slides/16-CircularLinkedLists.pdf#page=10)

Unit 1.13 · **Doubly linked list** HTML 14. A forward walk can hide a missing prev assignment. Trace 10 → 15 → 20 both ways. Compare head removal with the added tail case, then ask which link stays NULL after appending. Teaching reference [RPI list implementation mistakes](https://www.cs.rpi.edu/academics/courses/spring15/csci1200/lectures/11_doubly_linked_lists.pdf#page=3)

## Unit 1.8–1.13 reference study and teaching decisions

| Observed reference | What the opening lets the class do |
| --- | --- |
| 1.1 Basic Terminology | See names and marks separately before relating them as records. Recorded narration for 7 videos in `public/unit1-voice/1.json`. |
| 1.2 Pointers | Read a value inside a box and its address below. Separate memory allocation from pointer syntax. Recorded narration for 7 videos in `public/unit1-voice/2.json`. |
| 1.3 Array stack | Begin with familiar marks in adjacent slots before introducing top. Recorded narration for 4 videos in `public/unit1-voice/3.json`. |
| 1.4 Linked stack | Use scattered free blocks to motivate a node and link. Recorded narration for 5 videos in `public/unit1-voice/4.json`. |
| 1.5 Expressions | Locate the coloured operator relative to the same two operands before conversion. Recorded narration for 5 videos in `public/unit1-voice/5.json`. |
| 1.6 Queue | Relate a ticket line to the two named ends, then compare storage choices. Recorded narration for 6 videos in `public/unit1-voice/6.json`. |
| 1.7 Circular queue | Show the wasted slot problem before wrapping the index. Recorded narration for 3 videos in `public/unit1-voice/7.json`. |
| 2.1 General Trees | Contrast the familiar linear chain with branching relationships. |

Established across the references are a familiar starting example, a legible diagram beside the explanation, selective ink and teacher-paced navigation. The amount revealed at entry varies. The earlier array and pointer openings hold back detail while the queue explains several rules together. The interpretation guiding this pass was to preserve each source reveal, then animate the change most likely to confuse the class. A ring is specific to wrap or return, and a value alone cannot identify a node. The visible Video tab follows the workspace instruction even where older references embed the film within a slide.

The simulator assumes successful allocation for the worked inputs. Program explicitly identifies the allocation guard added to the supplied linked C examples.

## Aditya voiced whiteboard lessons · 1.8–1.13

Topics `1.8`–`1.13` now compile from `Aditya/` into `board-data/{8..13}.json` and `public/unit1-voice/{8..13}.json` in exact syllabus order (`10-d-queue -> 8`, `11-priority-queue -> 9`, `12-singly-linked-list -> 10`, `15-two-way-header-list -> 11`, `13-circular-linked-list -> 12`, `14-doubly-linked-list -> 13`). Each topic opens on `Idea` with playback and voice inactive, interleaves `Video 1..N` (`FilmBoard` with pen-tip SVG animation, `ask: 1` pauses, and MP3 voiceover) in exact slide order, renders `paperSlide` dry-run tables with `Change question` (`AskModal` wired to the live C simulator) and `duoSlide` (`Time`), and displays the updated `Program` and expected output via `ProgramView`.
