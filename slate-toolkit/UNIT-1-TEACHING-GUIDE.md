# Teaching Unit 1 on a shared board

Numbers below are syllabus IDs. Use the [topic map](../.agent-workflow/CURRENT.md) to find the corresponding classroom entries.

## Topics 1 through 7

Open each topic directly in Classroom at #/data-structure/unit-N/topic-N. Link the topic title once. Accept old /playground bookmarks and replace the URL without adding a history entry. Omit the separate reading page and 3D board switch. Default to plain paper. Dotted paper is a secondary option that carries through writing, playback and full screen. Keep imported sessions and annotations intact.

Use supplied HTML for each part. If the originals are unavailable, use the compiled lesson content for existing material and flag any gaps. Keep the first introduction under Idea and put Video second. Never play on entry. Use one centered scene with the same paper, handwriting, colors, step geometry and active C statements as the lesson. Ask for a prediction before revealing feedback. Retain the editable example, complete code and output where supplied. Finish with a changed input and an exit question. Run and report checks only when explicitly requested.

1. **Basic terminology** Keep a record distinct from a field. Follow one student ID through a seat swap.
2. **Pointers and dynamic memory** Keep addresses visible while values change. Contrast writing through a pointer with allocating more storage.
3. **Stack using array** Separate the index from the count. Push twice and pop once while following top.
4. **Stack using linked list** Make the order of pointer changes visible. Save next before freeing the final node.
5. **Infix, prefix and postfix** Distinguish pop order from operand order. Compare 82- with 28- in Solve postfix.
6. **Queue using array and linked list** Show both ends when the last element leaves. Enqueue again and compare representations.
7. **Circular queue** Separate wraparound from permission to write. Predict whether index 0 is available when rear is 3.


Use one row per lesson. Start on **Idea**. Advance through the explanation with **Next**. The next tab is **Video**. For a class vote before the example, select **Explore** directly on topics 9–13. These are suggested prompts, timings and decisions for an instructor, independent of any student accounts. No voting data is collected. A single selected answer on the display represents one choice.

## D-queue

Start with the three boxes on Idea. Ask which ends permit insertion and deletion. Reveal the definition, operations, restricted types and stack or queue comparison. Continue to Video and pause at Wrap. Use Numerical for the seven operations from the HTML and Program for the extra deletion. In Going back, press Next once and collect predictions before selecting a slot. Then reveal the formula and check it from both 0 and 3. Use Compare two calls and Count array accesses for optional checks after the cost explanations. Finish by asking how the last deletion differs from an ordinary removal.

## A five-minute demonstration for topics 9–13

1. **Recall, 30 seconds.** Ask the prerequisite question in the table. If the class cannot answer, draw two objects and one arrow before introducing the next operation.
2. **Predict, 45 seconds.** In **Explore**, choose the first case. Turn on **Teacher guide** before selecting an answer. Give students quiet thinking time, then ask for a simultaneous show of fingers for the options.
3. **Discuss, 60 seconds.** Ask pairs to defend competing predictions. Vote again, choose a proposed answer on the board and press **Reveal feedback**. Use **Reset vote** for another round. Avoid reading the teacher prompt aloud if it hints at the solution.
4. **Trace, 90 seconds.** Select the **Video** tab for the same case. Pause and use **Next line** or the timeline to isolate the decision below. Have students name the changed reference and one reference that stayed unchanged. The player groups some consecutive C statements into a single step. The addresses illustrate identity, not contiguous allocation.
5. **Transfer, 75 seconds.** Close the video. Choose **What if?**, replace the final command and run it from the same setup. Return to the prediction and use **Exit question** for independent reasoning before opening the answer. Use **Play** for a longer sequence.

| Topic and recall | Where to pause | If the class struggles | Change just one thing |
|---|---|---|---|
| 9 · Priority Queue. Who leaves a FIFO queue first? | D reaches C with equal priority. | Draw arrival order and service order separately. Circle the equality in the loop. Here smaller numbers win and ties are stable. | Try `insert D 0`. D goes before B. Ask why the loop was skipped. |
| 10 · Representation of Singly Linked Lists. What does next contain? | After the first link is reversed. | Trace the old head to NULL, then follow nxt to the unprocessed list. Read the addresses. | Try `find 30`. Follow the links to position three. |
| 11 · Two-way Header List. Does head store a data item? | Search reaches H after missing 2. | Name each data node, then read H's count separately. Compare with the linear header convention. | Try `value 10`. The remaining data item is 20 and the header count becomes one. |
| 12 · circular linked list. What ends a linear walk? | The second 7 appears. | Ask students to read the two addresses. Compare a repeated value with returning to the starting node. | Try `first`. The second 7 becomes first. Ask which address changed. |
| 13 · Doubly linked list. Can we return along next alone? | Before repairing the successor's prev. | Have two students walk the proposed links in opposite directions. Locate the skipped node. | Try `after 30 40`. There is no successor to repair at the tail. |

## Decisions for the next class

If students can predict only the familiar case, start with the changed command. If they know the output but cannot explain the decisive line, hide the diagram temporarily and ask them to draw it. If they agree too quickly, ask for a counterexample. Check the view from the back row, reach to the controls, voice clarity and pacing on the real board. Record observed difficulties without identifying students.

The discussion sequence draws on [Peer Instruction for Computer Science](https://peerinstruction4cs.com/instructor-cheat-sheet), [classroom research on instructor-mediated visualizations](https://pmc.ncbi.nlm.nih.gov/articles/PMC6302837/) and [IES guidance on worked examples and practice](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf#page=20). The timing is a starting suggestion for Slate and has not been tested in this class.
