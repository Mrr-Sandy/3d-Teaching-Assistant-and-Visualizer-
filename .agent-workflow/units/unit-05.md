# Unit 5 teaching report

Use an in-memory record file, a two-slot primary area per ISAM range, unbalanced four-way nodes, degree-two B-trees and linked B+ leaves. These small capacities expose page transitions.

| Source topic | Teaching experience | Starting input |
|---|---|---|
| Concept of record | Each record has a unique key and a value field. The record address identifies its storage location. | `11=A 12=B 13=C ?13 ~12=D !11 ?11` |
| Create, update, and delete | Create assigns a slot, update replaces the value at that slot, and delete removes the record and its index entry. | `11=A 12=B 13=C ?13 ~12=D !11 ?11` |
| File design considerations | Choose the key, record size and access method for the workload. Run the same queries by scanning or by consulting an index. | `11=A 12=B 13=C ?13 ~12=D !11 ?11` |
| Sequential, Relative, Indexed and Random-access Mode | Compare a scan, fixed-length relative address, dense key directory and seven-slot hashed access. Random access probes on collision. | `11=A 12=B 13=C ?13 ~12=D !11 ?11` |
| Absolute, relative, and indexed sequential files (ISAM) | Absolute keys name slots. Relative record r starts at 100 + (r−1)×16. ISAM uses a sparse range directory, two primary slots per range and overflow pages. | `11=A 12=B 13=C ?13 ~12=D !11 ?11` |
| Binary search trees as indexes | Follow key comparisons in the index to reach a record slot. Deleting a record refreshes this small teaching index. | `11=A 12=B 13=C ?13 ~12=D !11 ?11` |
| M-way search tree: insertion, deletion | Each page stores up to three ordered keys and four child ranges. Fill a leaf or descend. Deletion can replace an internal key from a neighboring subtree. | `8 4 12 2 6 10 14 1 ?6 !8` |
| B-Trees-searching, insertion, deletion | Minimum degree two gives one to three keys per non-root page. Split before insertion; borrow or merge before descending for deletion. | `8 4 12 2 6 10 14 1 ?6 !8` |
| B+ tree | Internal keys route searches. All data keys live in leaf pages. Splitting a leaf copies a separator upward and maintains a linked chain for ordered scans. | `8 4 12 2 6 10 14 1 ?6 !8 ?4..12` |

## Integration

Implemented in src/unitFive.ts. Each definition supplies explanation, complexity, input rules, examples, representation choices and a real state-producing execution. Course registration, session storage, touch input, classroom and notes use src/tmcCourse.ts, src/UnitOneLesson.tsx, src/main.tsx and src/session.ts. The existing lesson player supports reset, replay, forward/backward steps and speed selection. Teacher and student use the same local board.
