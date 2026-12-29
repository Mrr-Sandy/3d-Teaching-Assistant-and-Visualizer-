# Unit 2 teaching report

Keep ordered children for general trees and distinct child slots for binary trees. Traversal and MST examples use undirected edges. Shortest-path lessons use directed weighted edges.

| Source topic | Teaching experience | Starting input |
|---|---|---|
| General Trees | Each non-root node has one parent. Read each row as a parent and its ordered children. | `A A>B A>C B>D` |
| Operations | Attach a child or remove a leaf. Removing a parent requires handling its descendants first. | `A A>B A>C B>D` |
| Trees traversals | Predict when the parent is visited relative to its children or its depth. | `A A>B A>C B>D` |
| Binary Trees | Each parent has a left and a right slot. Children in this input fill the left slot first. | `A A>B A>C B>D` |
| Operations on binary trees | Insert children, remove leaves and inspect the resulting traversal. | `A A>B A>C B>D` |
| Conversion of a general tree to binary | Encode the first child as a left link and the next sibling as a right link. | `A A>B A>C B>D` |
| Huffman’s algorithm | Combine the two least frequent subtrees. Reading a root-to-leaf path yields a symbol code. | `5 9 12 13 16 45` |
| Applications of trees | Model a directory hierarchy. Preorder lists a folder before its contents; postorder visits contents before the folder. | `Campus Campus>Library Campus>Labs Labs>Systems` |
| Graphs- BFS, DFS | Explore undirected neighbors using a queue for BFS or a stack for DFS. | `A>B:4 A>C:1 C>B:2 B>D:1 C>D:5` |
| Minimum Spanning tree | Connect all vertices of an undirected graph with minimum total weight. Compare two greedy choices. | `A>B:4 A>C:1 C>B:2 B>D:1 C>D:5` |
| Kruskal’s Algorithm | Process undirected edges in ascending weight and join distinct components. | `A>B:4 A>C:1 C>B:2 B>D:1 C>D:5` |
| Prim’s Algorithm | Grow one connected tree by selecting the cheapest edge crossing its boundary. | `A>B:4 A>C:1 C>B:2 B>D:1 C>D:5` |
| Floyd-Warshall algorithm | For directed edges, allow one more intermediate vertex per matrix update. ∞ marks unreachable destinations. | `A>B:4 A>C:1 C>B:2 B>D:1 C>D:5` |
| Dijkstra’s Algorithm | For directed nonnegative edges, settle the closest unvisited vertex and relax its outgoing edges. | `A>B:4 A>C:1 C>B:2 B>D:1 C>D:5` |

## Integration

Implemented in src/unitTwo.ts. Each definition supplies explanation, complexity, input rules, examples, representation choices and a real state-producing execution. Course registration, session storage, touch input, classroom and notes use src/tmcCourse.ts, src/UnitOneLesson.tsx, src/main.tsx and src/session.ts. The existing lesson player supports reset, replay, forward/backward steps and speed selection. Teacher and student use the same local board.
