# Unit 4 teaching report

Use pointer-based BST and AVL nodes, an array heap and explicit bucket/probe tables. Show the tagged successor followed by a threaded traversal.

| Source topic | Teaching experience | Starting input |
|---|---|---|
| Advance Searching techniques | Compare keys to discard one search subtree at each step. Compare path length in an ordinary BST and an AVL tree. | `8 3 12 1 5 10 ?5 !8` |
| Search trees traversals | Inorder visits search-tree keys in sorted order. Compare preorder and postorder on the same shape. | `8 3 12 1 5 10 ?5 !8` |
| threaded binary search trees | Tag unused right links as successor threads. Walk inorder by following a thread or the leftmost node of the right subtree. | `8 3 12 1 5 10 ?5 !8` |
| Inserting, and deleting nodes in a binary search tree | Insert at a missing child. Delete a leaf, splice a single child, or replace a two-child node with its successor. | `8 3 12 1 5 10 ?5 !8` |
| Height balanced (AVL) tree, concept and construction | Maintain subtree heights. A balance factor outside −1…1 triggers a single or double rotation. | `30 10 20 40 50` |
| min heap and max heap | Store a complete binary tree in array order. Sift values to keep the chosen extreme at the root. | `4 8 2 7 pop` |
| Hashing Techniques | Map keys to addresses, then resolve collisions by chaining or probing. | `2 9 16 3 ?9 ?6` |
| Hash function | Compute h(k) = k mod m. Unequal keys can share a home address. | `2 9 16 3 ?9 ?6` |
| common hash functions | Compare division, decimal digit folding, and selecting the middle digit of the squared key. | `2 9 16 3 ?9 ?6` |
| Linear probing | On collision, advance one slot and wrap around. A complete cycle signals a full table. | `2 9 16 3 ?9 ?6` |
| Double hashing | Use h₂(k) = 1 + k mod 6 in a seven-slot table. The nonzero step visits every slot. | `2 9 16 3 ?9 ?6` |
| Bucket addressing | The computed bucket contains all keys assigned to that address. Search that bucket for the exact key. | `2 9 16 3 ?9 ?6` |
| rehashing | Above 75% occupancy allocate a larger table and recompute every home address. | `1 8 15 22 29 36 ?8` |

## Integration

Implemented in src/unitFour.ts. Each definition supplies explanation, complexity, input rules, examples, representation choices and a real state-producing execution. Course registration, session storage, touch input, classroom and notes use src/tmcCourse.ts, src/UnitOneLesson.tsx, src/main.tsx and src/session.ts. The existing lesson player supports reset, replay, forward/backward steps and speed selection. Teacher and student use the same local board.
