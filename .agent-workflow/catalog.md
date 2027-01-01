# Change catalog

Use [CURRENT.md](CURRENT.md) for current routes and scope. Older file names below describe integration at the time of the change. Record new entries with a topic ID, affected files and the behavior that changed.

## Workflow

Separated topic records from [historical checks](history/verification.md), added a [topic template](TOPIC-TEMPLATE.md) and moved temporary outputs under the ignored artifacts directory.

## Unit 1 classroom

The classroom opens on Idea. Video follows in the normal section order. BasicTerminologyDemo.tsx handles the first topic. The later queue and list demos reuse UnitBoard.tsx for source material and ClassSlides.tsx for shared navigation. See [teaching choices](units/unit-01.md).

## Unit 1 foundation

| ID / date | Unit 1 feature | Type | Previous behavior | Teaching experience | Files / integration | Reason / alternative |
|---|---|---|---|---|---|---|
| U1-1 / 2026-12-24 | Basic Terminology | New | Generic notes | data item, field, record, key, structure and operation | src/unitOne.ts and UnitOneLesson.tsx through the subject selector | Existing general board lacked the syllabus-specific lesson. Reused its playback and per-topic storage. All seven videos use the approved voice in public/unit1-voice/1.json. |
| U1-2 / 2026-12-24 | Pointer and dynamic memory allocation | New | No memory model | allocation, dereference, free, allocation failure | src/unitOne.ts and UnitOneLesson.tsx through the subject selector | Existing general board lacked the syllabus-specific lesson. Reused its playback and per-topic storage. Recorded narration for 7 videos in `public/unit1-voice/2.json`. |
| U1-3 / 2026-12-24 | Array Representation of stack | New | Compact stack view | contiguous slots, top, push, pop | src/unitOne.ts and UnitOneLesson.tsx through the subject selector | Existing general board lacked the syllabus-specific lesson. Reused its playback and per-topic storage. Recorded narration for 4 videos in `public/unit1-voice/3.json`. |
| U1-4 / 2026-12-24 | Linked Representation of Stack | New | No pointer stack | top, next, push, pop | src/unitOne.ts and UnitOneLesson.tsx through the subject selector | Existing general board lacked the syllabus-specific lesson. Reused its playback and per-topic storage. Recorded narration for 5 videos in `public/unit1-voice/4.json`. |
| U1-5 / 2026-12-24 | Infix, Prefix and Postfix Expressions | New | No notation translator | notation, precedence, grouping, conversion | src/unitOne.ts and UnitOneLesson.tsx through the subject selector | Existing general board lacked the syllabus-specific lesson. Reused its playback and per-topic storage. Recorded narration for 5 videos in `public/unit1-voice/5.json`. |
| U1-6 / 2026-12-24 | Array and linked representation and of queues | New | Compacted queue | front, rear, enqueue, dequeue in both representations | src/unitOne.ts and UnitOneLesson.tsx through the subject selector | Existing general board lacked the syllabus-specific lesson. Reused its playback and per-topic storage. Recorded narration for 6 videos in `public/unit1-voice/6.json`. |
| U1-7 / 2026-12-24 | Circular queue | New | No physical wrap | wraparound, empty and full | src/unitOne.ts and UnitOneLesson.tsx through the subject selector | Existing general board lacked the syllabus-specific lesson. Reused its playback and per-topic storage. Recorded narration for 3 videos in `public/unit1-voice/7.json`. |
| U1-8 / 2026-12-24 | D-queue | New | Single-ended FIFO | insert and remove at both ends | src/unitOne.ts and UnitOneLesson.tsx through the subject selector | Existing general board lacked the syllabus-specific lesson. Reused its playback and per-topic storage. |
| U1-9 / 2026-12-24 | Priority Queue | New | No priority discipline | priority order and FIFO ties | src/unitOne.ts and UnitOneLesson.tsx through the subject selector | Existing general board lacked the syllabus-specific lesson. Reused its playback and per-topic storage. |
| U1-10 / 2026-12-24 | Representation of Singly Linked Lists | New | Generic list | head, next, NULL | src/unitOne.ts and UnitOneLesson.tsx through the subject selector | Existing general board lacked the syllabus-specific lesson. Reused its playback and per-topic storage. |
| U1-11 / 2026-12-24 | Two-way Header List | New | No header model | linear header and circular sentinel | src/unitOne.ts and UnitOneLesson.tsx through the subject selector | Existing general board lacked the syllabus-specific lesson. Reused its playback and per-topic storage. |
| U1-12 / 2026-12-24 | circular linked list | New | No return-to-head trace | return to head and empty ring | src/unitOne.ts and UnitOneLesson.tsx through the subject selector | Existing general board lacked the syllabus-specific lesson. Reused its playback and per-topic storage. |
| U1-13 / 2026-12-24 | Doubly linked list | New | Generic two-way layout | prev, next and reverse traversal | src/unitOne.ts and UnitOneLesson.tsx through the subject selector | Existing general board lacked the syllabus-specific lesson. Reused its playback and per-topic storage. |
| U1-14 / 2026-12-24 | Navigation and state | Modified | Generic subjects and notes | Built-in subject, per-topic source, variant and playback position | src/main.tsx, syllabus.ts, session.ts | Extend optional schema fields to retain compatibility |
| U1-15 / 2026-12-24 | Classroom controls | New and reused | Compact presentation controls | Lower controls, large type, touch builder and fullscreen | src/UnitOneLesson.tsx, unitOne.css, existing Lesson.tsx Playback | Preserve existing playback semantics and avoid keyboard dependency |

## Units 2–5

src/tmcCourse.ts registers the lesson definitions. Module names below are relative to src/.

| ID | Topic | Module | New behavior |
|---|---|---|---|
| U2-1 | General Trees | GeneralTreesDemo.tsx + UnitTwoBoard.tsx + videos/* | Fresh Aditya `01-general-trees.html` AST board (13 slides) plus 6 Unit-1-style 3D explanatory videos inserted after `Idea`, `Words`, `Level`, `Store it`, `Time: math`, and `Program`. Recorded narration for all six videos (40 cues) in `public/unit2-voice/1.json`. |
| U2-2 | Operations | UnitTwoTopicDemo.tsx + UnitTwoBoard.tsx | Aditya `02-operations-on-trees.html` AST board, See it/Try it, Search/Insert/Delete/Count/Height C dry runs, Play sandbox, Time: code, Derive, Time: math, Program, Exam. All ten Operations videos have recorded narration with 62 cues in `public/unit2-voice/2.json`. |
| U2-3 | Trees traversals | UnitTwoTopicDemo.tsx + UnitTwoBoard.tsx | Aditya `03-tree-traversals.html` AST board, See it/Try it, Preorder/Postorder/Level order C dry runs, Compare table, Play sandbox, Time, Program, Exam. |
| U2-4 | Binary Trees | UnitTwoTopicDemo.tsx + UnitTwoBoard.tsx | Aditya `04-binary-trees.html` AST board, Types/Formulas/2i+1, See it/Try it, Array/Go up/Linked C dry runs, Compare table, Play sandbox, Time, Program, Exam. |
| U2-5 | Operations on binary trees | UnitTwoTopicDemo.tsx + UnitTwoBoard.tsx | Aditya `05-operations-on-binary-trees.html` AST board, See it/Try it, Preorder/Inorder/Postorder/Insert/Delete/Height/Build C dry runs, Play sandbox, Time, Program, Exam. |
| U2-6 | Conversion of a general tree to binary | UnitTwoTopicDemo.tsx + UnitTwoBoard.tsx | Aditya `06-general-tree-to-binary-tree.html` AST board, See it/Try it, Convert C dry run, Check table, Play sandbox, Time, Program, Exam. |
| U2-7 | Huffman’s algorithm | UnitTwoTopicDemo.tsx + UnitTwoBoard.tsx | Aditya `07-huffman-algorithm.html` AST board, See it/Try it, Build/Codes C dry runs, Bits saved table, Play sandbox, Time, Program, Exam. |
| U2-8 | Applications of trees | unitTwo.ts + [films](../src/course/tmc203/unit-2/trees.ts) | Model a directory hierarchy. Preorder lists a folder before its contents; postorder visits contents before the folder. Video · Search path / Expression tree. |
| U2-9 | Graphs- BFS, DFS | unitTwo.ts + [films](../src/course/tmc203/unit-2/traversal.ts) | Explore undirected neighbors using a queue for BFS or a stack for DFS. Video · Queue / Recursive calls. |
| U2-10 | Minimum Spanning tree | unitTwo.ts + [films](../src/course/tmc203/unit-2/spanning.ts) | Connect all vertices of an undirected graph with minimum total weight. Compare two greedy choices. Video · Road budget / All three trees. |
| U2-11 | Kruskal’s Algorithm | unitTwo.ts + [films](../src/course/tmc203/unit-2/kruskal.ts) | Process undirected edges in ascending weight and join distinct components. Video · Groups / Bubble sort. |
| U2-12 | Prim’s Algorithm | unitTwo.ts + [films](../src/course/tmc203/unit-2/prim.ts) | Grow one connected tree by selecting the cheapest edge crossing its boundary. Video · Crossing costs / Change start. |
| U2-13 | Floyd-Warshall algorithm | unitTwo.ts + [films](../src/course/tmc203/unit-2/floyd.ts) | For directed edges, allow one more intermediate vertex per matrix update. ∞ marks unreachable destinations. Video · One cell / All pairs. |
| U2-14 | Dijkstra’s Algorithm | unitTwo.ts + [films](../src/course/tmc203/unit-2/dijkstra.ts) | For directed nonnegative edges, settle the closest unvisited vertex and relax its outgoing edges. Video · Settling / Fare comparison. |
| U3-1 | Growth of function | unitThree.ts | Compare how constant, linear, linearithmic and quadratic work change as n doubles. |
| U3-2 | -‘Big-Oh’, Theta, Omega notation | unitThree.ts | O gives an eventual upper bound, Ω a lower bound, and Θ both. For n ≥ 1, 2 ≤ 2n gives the upper bound 3n+2 ≤ 5n. |
| U3-3 | Complexity of algorithm | unitThree.ts | Count the body executions in a triangular nested loop. Summing the first n integers explains its quadratic growth. |
| U3-4 | Notation of algorithm complexity | unitThree.ts | Drop constant factors and lower-order terms when describing asymptotic growth. The same linear function also has a loose O(n²) bound. |
| U3-5 | Bubble sort | unitThree.ts | Swap adjacent out-of-order values. Each pass settles a large value at the end. |
| U3-6 | Insertion sort | unitThree.ts | Shift larger sorted elements right and insert the current key in the gap. |
| U3-7 | Selection sort | unitThree.ts | Find the smallest remaining value and place it at the unsorted boundary. |
| U3-8 | Quick sort | unitThree.ts | Partition around the final value and recursively sort the two sides. |
| U3-9 | Merge sort | unitThree.ts | Recursively split and merge sorted halves. Taking the left value on ties preserves order. |
| U4-1 | Advance Searching techniques | unitFour.ts | Compare keys to discard one search subtree at each step. Compare path length in an ordinary BST and an AVL tree. |
| U4-2 | Search trees traversals | unitFour.ts | Inorder visits search-tree keys in sorted order. Compare preorder and postorder on the same shape. |
| U4-3 | threaded binary search trees | unitFour.ts | Tag unused right links as successor threads. Walk inorder by following a thread or the leftmost node of the right subtree. |
| U4-4 | Inserting, and deleting nodes in a binary search tree | unitFour.ts | Insert at a missing child. Delete a leaf, splice a single child, or replace a two-child node with its successor. |
| U4-5 | Height balanced (AVL) tree, concept and construction | unitFour.ts | Maintain subtree heights. A balance factor outside −1…1 triggers a single or double rotation. |
| U4-6 | min heap and max heap | unitFour.ts | Store a complete binary tree in array order. Sift values to keep the chosen extreme at the root. |
| U4-7 | Hashing Techniques | unitFour.ts | Map keys to addresses, then resolve collisions by chaining or probing. |
| U4-8 | Hash function | unitFour.ts | Compute h(k) = k mod m. Unequal keys can share a home address. |
| U4-9 | common hash functions | unitFour.ts | Compare division, decimal digit folding, and selecting the middle digit of the squared key. |
| U4-10 | Linear probing | unitFour.ts | On collision, advance one slot and wrap around. A complete cycle signals a full table. |
| U4-11 | Double hashing | unitFour.ts | Use h₂(k) = 1 + k mod 6 in a seven-slot table. The nonzero step visits every slot. |
| U4-12 | Bucket addressing | unitFour.ts | The computed bucket contains all keys assigned to that address. Search that bucket for the exact key. |
| U4-13 | rehashing | unitFour.ts | Above 75% occupancy allocate a larger table and recompute every home address. |
| U5-1 | Concept of record | unitFive.ts | Each record has a unique key and a value field. The record address identifies its storage location. |
| U5-2 | Create, update, and delete | unitFive.ts | Create assigns a slot, update replaces the value at that slot, and delete removes the record and its index entry. |
| U5-3 | File design considerations | unitFive.ts | Choose the key, record size and access method for the workload. Run the same queries by scanning or by consulting an index. |
| U5-4 | Sequential, Relative, Indexed and Random-access Mode | unitFive.ts | Compare a scan, fixed-length relative address, dense key directory and seven-slot hashed access. Random access probes on collision. |
| U5-5 | Absolute, relative, and indexed sequential files (ISAM) | unitFive.ts | Absolute keys name slots. Relative record r starts at 100 + (r−1)×16. ISAM uses a sparse range directory, two primary slots per range and overflow pages. |
| U5-6 | Binary search trees as indexes | unitFive.ts | Follow key comparisons in the index to reach a record slot. Deleting a record refreshes this small teaching index. |
| U5-7 | M-way search tree: insertion, deletion | unitFive.ts | Each page stores up to three ordered keys and four child ranges. Fill a leaf or descend. Deletion can replace an internal key from a neighboring subtree. |
| U5-8 | B-Trees-searching, insertion, deletion | unitFive.ts | Minimum degree two gives one to three keys per non-root page. Split before insertion; borrow or merge before descending for deletion. |
| U5-9 | B+ tree | unitFive.ts | Internal keys route searches. All data keys live in leaf pages. Splitting a leaf copies a separator upward and maintains a linked chain for ordered scans. |
