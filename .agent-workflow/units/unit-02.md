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
| Applications of trees | Model a directory hierarchy. Preorder lists a folder before its contents; postorder visits contents before the folder. [Video notes](#film-8) · Search path / Expression tree. | `Campus Campus>Library Campus>Labs Labs>Systems` |
| Graphs- BFS, DFS | Explore undirected neighbors using a queue for BFS or a stack for DFS. [Video notes](#film-9) · Queue / Recursive calls. | `A>B:4 A>C:1 C>B:2 B>D:1 C>D:5` |
| Minimum Spanning tree | Connect all vertices of an undirected graph with minimum total weight. Compare two greedy choices. [Video notes](#film-10) · Road budget / All three trees. | `A>B:4 A>C:1 C>B:2 B>D:1 C>D:5` |
| Kruskal’s Algorithm | Process undirected edges in ascending weight and join distinct components. [Video notes](#film-11) · Groups / Bubble sort. | `A>B:4 A>C:1 C>B:2 B>D:1 C>D:5` |
| Prim’s Algorithm | Grow one connected tree by selecting the cheapest edge crossing its boundary. [Video notes](#film-12) · Crossing costs / Change start. | `A>B:4 A>C:1 C>B:2 B>D:1 C>D:5` |
| Floyd-Warshall algorithm | For directed edges, allow one more intermediate vertex per matrix update. ∞ marks unreachable destinations. [Video notes](#film-13) · One cell / All pairs. | `A>B:4 A>C:1 C>B:2 B>D:1 C>D:5` |
| Dijkstra’s Algorithm | For directed nonnegative edges, settle the closest unvisited vertex and relax its outgoing edges. [Video notes](#film-14) · Settling / Fare comparison. | `A>B:4 A>C:1 C>B:2 B>D:1 C>D:5` |

## Integration

The starting inputs above describe the separate simulator in src/unitTwo.ts. The classroom route in src/main.tsx loads [UnitTwoTopicDemo](../../src/UnitTwoTopicDemo.tsx). The following film inputs follow the original classroom examples.

## Classroom films

Routes are #/data-structure/unit-2/topic-N, N = 8 through 14, IDs 207–213. [TeachingVideo](../../src/course/tmc203/unit-2/TeachingVideo.tsx) supplies two films per Video tab, a review question after each film and a named Next video action when another film remains, independent feedback or a teacher reveal, shared transport and a changed input with a revealable exit reason. The full [C examples](../../src/course/tmc203/unit-2/programs.json) restore the declarations and helpers missing from the main-only extracts. Program retains the original inputs. Use the linked HTML below for the original worked logs, calculations and other reference material.

Keep any teacher prediction in Idea. Entering Video, selecting a film or applying a valid input starts playback automatically with narration enabled. The final result precedes the review question. A changed run ends with the transfer question. A generic graph thumbnail could not show which edge the C program inspected. A static before/after pair would be easy to project but would obscure the decisive operation. The local traces keep identities fixed and combine the event with readable text and step controls. Ask for a prerequisite first. In a split discussion replay the disputed line. If the class agrees without a reason, ask for the variant before revealing the exit explanation. Errors below are hypotheses. Forum discussions illustrate questions, textbooks supply conventions, and neither measures this class.

### Film 8

**[Applications of trees](../../public/unit2/08-applications-of-trees.html) · [Scenes](../../src/course/tmc203/unit-2/trees.ts).** Recall left and right child order. Compare looking for 10 in 8, 4, 12, 2, 6, 10, 14 with following 8 → 12 → 10. A search ordering justifies pruning. An arbitrary tree need not be faster. Try 11 for a missing child. The second film builds 34+52-* with a stack, attaches the right operand first and returns 21. Change 2 to 8 for −21. Repeated addition would hide operand reversal. Contrast [postorder notation](https://www.cs.sjsu.edu/~shaverdian/TreesThirdClass.pdf#page=16) with the [inverse construction question](https://stackoverflow.com/questions/16381548/construct-binary-tree-of-pre-order-post-order-and-in-order-expression). Pause on the right assignment.

### Film 9

**[Graphs- BFS, DFS](../../public/unit2/09-graphs-bfs-dfs.html) · [Scenes](../../src/course/tmc203/unit-2/traversal.ts).** Recall queue removal and recursive return. B can lead to D while C is waiting. Predict the third print. Use a shared adjacency matrix, show marks separately from output and preserve alphabetic scans. BFS prints ABCDEF, DFS ABDEFC. Start from B to expose the suspended call. [Traversal reference](https://opendsa.cs.vt.edu/ODSA/Books/DSAF23slides/html/Graphs.html) and [stack-order discussion](https://stackoverflow.com/questions/14668530/non-recursive-dfs-implementation) motivate showing actual recursive returns instead of assuming every stack traversal has the same order.

### Film 10

**[Minimum Spanning tree](../../public/unit2/10-minimum-spanning-tree.html) · [Scenes](../../src/course/tmc203/unit-2/spanning.ts).** Recall connectedness. Three edges can form a triangle and strand D. Compare 12 and 7, then enumerate the ten triples. The supplied checkTree validates a single triple. AB AC BC returns −1. The small triangle at AC = 2 admits two minima of 3. Ask whether the customer buys the whole network or pays for one journey. [MST reference](https://algs4.cs.princeton.edu/43mst/index.php) and [objective confusion](https://stackoverflow.com/questions/55603435/confused-about-dijkstras-shortest-path-and-mst) motivate separate eligibility and price decisions.

### Film 11

**[Kruskal’s Algorithm](../../public/unit2/11-kruskal-algorithm.html) · [Scenes](../../src/course/tmc203/unit-2/kruskal.ts).** Recall the rejected triangle. Pause at AC after BC and AB. Compare numeric component labels before the merge. BC AB BD DE cost 13. Change AC to 1 and watch stable ties reject AB. A second film counts 21 comparisons of whole records. [C implementation discussion](https://stackoverflow.com/questions/56420662/kruskals-algorithm-in-c-and-what-it-does) and [Princeton](https://algs4.cs.princeton.edu/43mst/index.php) motivate separating the supplied bubble sort and relabeling costs from optimized implementations. Use connected input as assumed by the C loop.

### Film 12

**[Prim’s Algorithm](../../public/unit2/12-prim-algorithm.html) · [Scenes](../../src/course/tmc203/unit-2/prim.ts).** Recall one endpoint must be in the growing tree. Starting at A excludes cheap BC. Follow the parent replacement and distinguish an offer from a purchase. AB BC BD DE cost 13. Try AC = 1. In the second film power E first, then B, to distinguish first purchase from final cost. [Cut rule](https://algs4.cs.princeton.edu/43mst/index.php) and [Prim versus Dijkstra](https://stackoverflow.com/questions/14144279/difference-between-prims-and-dijkstras-algorithms/14144365) inform the single-edge price caption. The code uses a positive-weight matrix and scans all vertices.

### Film 13

**[Floyd-Warshall algorithm](../../public/unit2/13-floyd-warshall-algorithm.html) · [Scenes](../../src/course/tmc203/unit-2/floyd.ts).** Recall row origin and column destination. Compare direct 11 with 4 + 2. Try 5 or 6 to expose a failed strict comparison. Reinitialize for the full ordered middle loop. C → B becomes 7 via A. Rows finish at 0 4 6 / 5 0 2 / 3 7 0. Compute all 27 comparisons, display the distinct-endpoint cases. [Intermediate-vertex question](https://stackoverflow.com/questions/63385915/why-does-floyd-warshalls-algorithm-succeed) and [path recurrence](https://opendsa.cs.vt.edu/OpenDSA/Books/CS3notes/html/Graphs.html) motivate separating a single illustration from execution order. Infinity corresponds to 999 in this bounded example.

### Film 14

**[Dijkstra’s Algorithm](../../public/unit2/14-dijkstra-algorithm.html) · [Scenes](../../src/course/tmc203/unit-2/dijkstra.ts).** Recall the difference between an edge and a journey. The HTML uses undirected roads, unlike the directed simulator. Pause before settling B. Via C it improves from 4 to 3. Final distances 0, 3, 1, 8, 11. Try BC = 5 to retain the earlier parent of D at equal cost. Compare the last edge with the full fare in the second film. [Trace study](https://research.aalto.fi/en/publications/investigating-students-misconceptions-of-dijkstras-algorithm-expl/) models a subset of errors. [Destination question](https://stackoverflow.com/questions/52839961/java-dijkstra-s-shortest-path-how-to-figure-out-final-destination/52840601) motivates following parents. Preserve the source's positive weights and zero-as-absent convention.
