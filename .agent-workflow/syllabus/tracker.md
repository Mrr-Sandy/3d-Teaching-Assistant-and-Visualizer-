# Coverage matrix

Match the syllabus ID to the title using [CURRENT.md](../CURRENT.md). Implementation describes lesson availability. Confirm the live component in src/main.tsx before editing. [Earlier results](../history/verification.md) are separate.

| Unit | Topic ID | Exact topic name | Subtopics | Learning objective | Teaching format | Implementation |
|---|---|---|---|---|---|---|
| 1 | 1.1 | Basic Terminology | data item, field, record, key, structure and operation | Distinguish data item, field, record, key, structure and operation | Worked record and English Data explainer | Implemented All seven videos use the approved voice in public/unit1-voice/1.json. |
| 1 | 1.2 | Pointer and dynamic memory allocation | allocation, dereference, free, allocation failure | Trace allocation, dereference, free, allocation failure | Interactive trace | Implemented Recorded narration for 7 videos in `public/unit1-voice/2.json`. |
| 1 | 1.3 | Array Representation of stack | contiguous slots, top, push, pop | Trace contiguous slots, top, push, pop | Interactive trace | Implemented Recorded narration for 4 videos in `public/unit1-voice/3.json`. |
| 1 | 1.4 | Linked Representation of Stack | top, next, push, pop | Trace top, next, push, pop | Interactive trace | Implemented Recorded narration for 5 videos in `public/unit1-voice/4.json`. |
| 1 | 1.5 | Infix, Prefix and Postfix Expressions | notation, precedence, grouping, conversion | Translate notation, precedence, grouping, conversion | Interactive trace | Implemented Recorded narration for 5 videos in `public/unit1-voice/5.json`. |
| 1 | 1.6 | Array and linked representation and of queues | front, rear, enqueue, dequeue in both representations | Compare front, rear, enqueue, dequeue in both representations | Interactive trace | Implemented Recorded narration for 6 videos in `public/unit1-voice/6.json`. |
| 1 | 1.7 | Circular queue | wraparound, empty and full | Trace wraparound, empty and full | Interactive trace | Implemented Recorded narration for 3 videos in `public/unit1-voice/7.json`. |
| 1 | 1.8 | D-queue | both ends, restrictions, wrap, boundaries, costs | Predict the affected slot, order and return value | HTML lesson, voiced board videos (`Video 1–4`), dry-run paper tables (`Change question`), Time & Program | Revised (Aditya 10 -> 8) |
| 1 | 1.9 | Priority Queue | priority order and FIFO ties | Predict priority order and FIFO ties | HTML lesson, voiced board videos (`Video 1–5`), dry-run paper tables (`Change question`), Time & Program | Revised (Aditya 11 -> 9) |
| 1 | 1.10 | Representation of Singly Linked Lists | head, next, NULL | Trace head, next, NULL | HTML lesson, voiced board videos (`Video 1–6`), dry-run paper tables (`Change question`), Time & Program | Revised (Aditya 12 -> 10) |
| 1 | 1.11 | Two-way Header List | linear header and circular sentinel | Compare linear header and circular sentinel | HTML lesson, voiced board videos (`Video 1–4`), dry-run paper tables (`Change question`), Time & Program | Revised (Aditya 15 -> 11) |
| 1 | 1.12 | circular linked list | return to head and empty ring | Trace return to head and empty ring | HTML lesson, voiced board videos (`Video 1–4`), dry-run paper tables (`Change question`), Time & Program | Revised (Aditya 13 -> 12) |
| 1 | 1.13 | Doubly linked list | prev, next and reverse traversal | Trace prev, next and reverse traversal | HTML lesson, voiced board videos (`Video 1–4`), dry-run paper tables (`Change question`), Time & Program | Revised (Aditya 14 -> 13) |
| 2 | 2.1 | General Trees | Preorder | Each non-root node has one parent. Read each row as a parent and its ordered children. | Editable execution trace | Implemented |
| 2 | 2.2 | Operations | Preorder | Attach a child or remove a leaf. Removing a parent requires handling its descendants first. | Editable execution trace | Implemented |
| 2 | 2.3 | Trees traversals | Preorder / Postorder / Level order | Predict when the parent is visited relative to its children or its depth. | Editable execution trace | Implemented |
| 2 | 2.4 | Binary Trees | Inorder / Preorder / Postorder | Each parent has a left and a right slot. Children in this input fill the left slot first. | Editable execution trace | Implemented |
| 2 | 2.5 | Operations on binary trees | Level order / Inorder | Insert children, remove leaves and inspect the resulting traversal. | Editable execution trace | Implemented |
| 2 | 2.6 | Conversion of a general tree to binary | Child / sibling | Encode the first child as a left link and the next sibling as a right link. | Editable execution trace | Implemented |
| 2 | 2.7 | Huffman’s algorithm | Frequency merging and prefix codes | Combine the two least frequent subtrees. Reading a root-to-leaf path yields a symbol code. | Editable execution trace | Implemented |
| 2 | 2.8 | Applications of trees | Preorder / Postorder | Model a directory hierarchy. Preorder lists a folder before its contents; postorder visits contents before the folder. | Editable execution trace + two classroom videos (Search path / Expression tree) | Implemented |
| 2 | 2.9 | Graphs- BFS, DFS | BFS / DFS | Explore undirected neighbors using a queue for BFS or a stack for DFS. | Editable execution trace + two classroom videos (Queue / Recursive calls) | Implemented |
| 2 | 2.10 | Minimum Spanning tree | Kruskal / Prim | Connect all vertices of an undirected graph with minimum total weight. Compare two greedy choices. | Editable execution trace + two classroom videos (Road budget / All three trees) | Implemented |
| 2 | 2.11 | Kruskal’s Algorithm | Kruskal | Process undirected edges in ascending weight and join distinct components. | Editable execution trace + two classroom videos (Groups / Bubble sort) | Implemented |
| 2 | 2.12 | Prim’s Algorithm | Prim | Grow one connected tree by selecting the cheapest edge crossing its boundary. | Editable execution trace + two classroom videos (Crossing costs / Change start) | Implemented |
| 2 | 2.13 | Floyd-Warshall algorithm | Floyd–Warshall | For directed edges, allow one more intermediate vertex per matrix update. ∞ marks unreachable destinations. | Editable execution trace + two classroom videos (One cell / All pairs) | Implemented |
| 2 | 2.14 | Dijkstra’s Algorithm | Dijkstra | For directed nonnegative edges, settle the closest unvisited vertex and relax its outgoing edges. | Editable execution trace + two classroom videos (Settling / Fare comparison) | Implemented |
| 3 | 3.1 | Growth of function | Functions | Compare how constant, linear, linearithmic and quadratic work change as n doubles. | Worked cost model | Implemented |
| 3 | 3.2 | -‘Big-Oh’, Theta, Omega notation | Bounds | O gives an eventual upper bound, Ω a lower bound, and Θ both. For n ≥ 1, 2 ≤ 2n gives the upper bound 3n+2 ≤ 5n. | Worked cost model | Implemented |
| 3 | 3.3 | Complexity of algorithm | Count iterations | Count the body executions in a triangular nested loop. Summing the first n integers explains its quadratic growth. | Worked cost model | Implemented |
| 3 | 3.4 | Notation of algorithm complexity | Bounds | Drop constant factors and lower-order terms when describing asymptotic growth. The same linear function also has a loose O(n²) bound. | Worked cost model | Implemented |
| 3 | 3.5 | Bubble sort | bubble | Swap adjacent out-of-order values. Each pass settles a large value at the end. | Editable execution trace | Implemented |
| 3 | 3.6 | Insertion sort | insertion | Shift larger sorted elements right and insert the current key in the gap. | Editable execution trace | Implemented |
| 3 | 3.7 | Selection sort | selection | Find the smallest remaining value and place it at the unsorted boundary. | Editable execution trace | Implemented |
| 3 | 3.8 | Quick sort | Quick | Partition around the final value and recursively sort the two sides. | Editable execution trace | Implemented |
| 3 | 3.9 | Merge sort | Merge | Recursively split and merge sorted halves. Taking the left value on ties preserves order. | Editable execution trace | Implemented |
| 4 | 4.1 | Advance Searching techniques | BST / AVL | Compare keys to discard one search subtree at each step. Compare path length in an ordinary BST and an AVL tree. | Editable execution trace | Implemented |
| 4 | 4.2 | Search trees traversals | Inorder / Preorder / Postorder | Inorder visits search-tree keys in sorted order. Compare preorder and postorder on the same shape. | Editable execution trace | Implemented |
| 4 | 4.3 | threaded binary search trees | Threaded | Tag unused right links as successor threads. Walk inorder by following a thread or the leftmost node of the right subtree. | Editable execution trace | Implemented |
| 4 | 4.4 | Inserting, and deleting nodes in a binary search tree | BST | Insert at a missing child. Delete a leaf, splice a single child, or replace a two-child node with its successor. | Editable execution trace | Implemented |
| 4 | 4.5 | Height balanced (AVL) tree, concept and construction | AVL | Maintain subtree heights. A balance factor outside −1…1 triggers a single or double rotation. | Editable execution trace | Implemented |
| 4 | 4.6 | min heap and max heap | Min heap / Max heap | Store a complete binary tree in array order. Sift values to keep the chosen extreme at the root. | Editable execution trace | Implemented |
| 4 | 4.7 | Hashing Techniques | Chaining / Linear probing / Double hashing | Map keys to addresses, then resolve collisions by chaining or probing. | Editable execution trace | Implemented |
| 4 | 4.8 | Hash function | Division | Compute h(k) = k mod m. Unequal keys can share a home address. | Editable execution trace | Implemented |
| 4 | 4.9 | common hash functions | Division / Folding / Mid-square | Compare division, decimal digit folding, and selecting the middle digit of the squared key. | Editable execution trace | Implemented |
| 4 | 4.10 | Linear probing | Linear probing | On collision, advance one slot and wrap around. A complete cycle signals a full table. | Editable execution trace | Implemented |
| 4 | 4.11 | Double hashing | Double hashing | Use h₂(k) = 1 + k mod 6 in a seven-slot table. The nonzero step visits every slot. | Editable execution trace | Implemented |
| 4 | 4.12 | Bucket addressing | Chaining | The computed bucket contains all keys assigned to that address. Search that bucket for the exact key. | Editable execution trace | Implemented |
| 4 | 4.13 | rehashing | Rehash | Above 75% occupancy allocate a larger table and recompute every home address. | Editable execution trace | Implemented |
| 5 | 5.1 | Concept of record | Indexed | Each record has a unique key and a value field. The record address identifies its storage location. | Editable execution trace | Implemented |
| 5 | 5.2 | Create, update, and delete | Indexed | Create assigns a slot, update replaces the value at that slot, and delete removes the record and its index entry. | Editable execution trace | Implemented |
| 5 | 5.3 | File design considerations | Sequential / Indexed | Choose the key, record size and access method for the workload. Run the same queries by scanning or by consulting an index. | Editable execution trace | Implemented |
| 5 | 5.4 | Sequential, Relative, Indexed and Random-access Mode | Sequential / Relative / Indexed / Random access | Compare a scan, fixed-length relative address, dense key directory and seven-slot hashed access. Random access probes on collision. | Editable execution trace | Implemented |
| 5 | 5.5 | Absolute, relative, and indexed sequential files (ISAM) | Absolute / Relative / ISAM | Absolute keys name slots. Relative record r starts at 100 + (r−1)×16. ISAM uses a sparse range directory, two primary slots per range and overflow pages. | Editable execution trace | Implemented |
| 5 | 5.6 | Binary search trees as indexes | BST index | Follow key comparisons in the index to reach a record slot. Deleting a record refreshes this small teaching index. | Editable execution trace | Implemented |
| 5 | 5.7 | M-way search tree: insertion, deletion | M-way | Each page stores up to three ordered keys and four child ranges. Fill a leaf or descend. Deletion can replace an internal key from a neighboring subtree. | Editable execution trace | Implemented |
| 5 | 5.8 | B-Trees-searching, insertion, deletion | B-tree | Minimum degree two gives one to three keys per non-root page. Split before insertion; borrow or merge before descending for deletion. | Editable execution trace | Implemented |
| 5 | 5.9 | B+ tree | B+ tree | Internal keys route searches. All data keys live in leaf pages. Splitting a leaf copies a separator upward and maintains a linked chain for ordered scans. | Editable execution trace | Implemented |
