export const idea = [
  {
    chapter: 'Node',
    view: 'Node',
    question: 'What does one node store?',
    text: 'Look inside node A. It stores a letter, a child count of two, and three pointer slots. The first two point to B and C.',
  },
  {
    chapter: 'Search',
    view: 'Search',
    question: 'How does search reach E?',
    text: 'Search for E. Check A, then B, then D. D has no children. Go back to B and try E. Search returns its address.',
  },
  {
    chapter: 'Insert',
    view: 'Insert',
    question: 'Where does F attach?',
    text: 'Insert F below C. First find C. Its first child slot is free, so attach F there and increase the child count to one.',
  },
  {
    chapter: 'Delete',
    view: 'Delete',
    question: 'Can B be removed safely?',
    text: 'Can we delete B directly? Its children would lose their links. This program removes only leaves. Delete D instead, then shift E into the empty slot.',
  },
  {
    chapter: 'Measure',
    view: 'Measure',
    question: 'Five nodes, but how tall?',
    text: 'Count one for each remaining node. A, B, E, C and F make five. The longest path has two edges, so the height is two.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Remove F. Which nodes are leaves now?',
    text: 'Suppose we now remove F. Which nodes can the program delete directly? Choose a leaf and explain why.',
  },
]

export const recursion = [
  {
    chapter: 'Subtree',
    view: 'Subtree',
    question: 'Can a branch be a tree?',
    text: 'Cover A and C. B, D and E form a smaller tree. Inside this subtree, B is the root.',
  },
  {
    chapter: 'Call B',
    view: 'Call B',
    question: 'What happens to A when B starts?',
    text: 'Search for E. A does not match, so it calls search on B. The first call waits, keeping its own place.',
  },
  {
    chapter: 'Call D',
    view: 'Call D',
    question: 'Which node is root right now?',
    text: 'B checks its first child, D. Three calls are now on the stack. Each call has its own root.',
  },
  {
    chapter: 'Return',
    view: 'Return',
    question: 'Where does a failed search return?',
    text: 'D is a leaf and does not match. There are no children to try. D returns null. Which call resumes?',
  },
  {
    chapter: 'Match',
    view: 'Match',
    question: 'Why do we try E next?',
    text: 'B resumes, moves to its second child, and calls search on E. The letter matches, so this call returns the address of E.',
  },
  {
    chapter: 'Unwind',
    view: 'Unwind',
    question: 'How does the answer reach A?',
    text: 'B passes the same address back to A. A returns it to the caller. We never need to visit C.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Search for C. Which node is checked after E?',
    text: 'Change the target. If we search for C instead, which node do we check just after E?',
  },
]

export const search = [
  {
    chapter: 'Compare A',
    view: 'search',
    question: 'Compare A in Search?',
    text: 'Search starts at root A. Compare its value with E. They differ, so inspect children from left to right.',
    stage: 0,
  },
  {
    chapter: 'Explore B',
    view: 'search',
    question: 'Explore B in Search?',
    text: 'Enter B and compare again. The first child is D. D has no children and cannot match E.',
    stage: 1,
  },
  {
    chapter: 'Backtrack',
    view: 'search',
    question: 'Backtrack in Search?',
    text: 'The call for D returns null to B. B is still waiting and now advances to its next child.',
    stage: 2,
  },
  {
    chapter: 'Find E',
    view: 'search',
    question: 'Find E in Search?',
    text: 'The next child is E. Return its address through B to A. The right subtree under C is skipped.',
    stage: 3,
  },
  {
    chapter: 'Change target',
    view: 'search',
    question: 'Change target in Search?',
    text: 'Predict the changed input. Searching for C visits A, B, D, E, then C. Which call resumes after E returns null?',
    stage: 4,
  },
  {
    chapter: 'Exit check',
    view: 'quiz',
    question: 'What changes with a new input?',
    text: 'Pause and predict before checking the changed tree.',
    stage: 0,
  },
]

export const insert = [
  {
    chapter: 'Find parent',
    view: 'insert',
    question: 'Find parent in Insert?',
    text: 'To insert F below C, search for parent C first. Keep the existing tree in place while the search runs.',
    stage: 0,
  },
  {
    chapter: 'Allocate',
    view: 'insert',
    question: 'Allocate in Insert?',
    text: 'Allocate a new node F. Set its child count to zero and leave its child slots empty.',
    stage: 1,
  },
  {
    chapter: 'Attach',
    view: 'insert',
    question: 'Attach in Insert?',
    text: 'The first child slot of C is free. Store the address of F in that slot to connect the nodes.',
    stage: 2,
  },
  {
    chapter: 'Update count',
    view: 'insert',
    question: 'Update count in Insert?',
    text: 'Increase the child count of C from zero to one. The new pointer now belongs to the tree.',
    stage: 3,
  },
  {
    chapter: 'Full parent',
    view: 'insert',
    question: 'Full parent in Insert?',
    text: 'Change the parent to a node whose three child slots are full. Predict whether insertion succeeds.',
    stage: 4,
  },
  {
    chapter: 'Exit check',
    view: 'quiz',
    question: 'What changes with a new input?',
    text: 'Pause and predict before checking the changed tree.',
    stage: 0,
  },
]

export const remove = [
  {
    chapter: 'Unsafe choice',
    view: 'delete',
    question: 'Unsafe choice in Delete?',
    text: 'B has children D and E. Removing B directly would lose the links to both descendants.',
    stage: 0,
  },
  {
    chapter: 'Choose leaf',
    view: 'delete',
    question: 'Choose leaf in Delete?',
    text: 'Select D instead. D is a leaf because its child count is zero.',
    stage: 1,
  },
  {
    chapter: 'Free D',
    view: 'delete',
    question: 'Free D in Delete?',
    text: 'Free D and clear its old place. B still owns E in the next child slot.',
    stage: 2,
  },
  {
    chapter: 'Shift E',
    view: 'delete',
    question: 'Shift E in Delete?',
    text: 'Shift E one slot left and decrease B child count. There is no gap in its active child array.',
    stage: 3,
  },
  {
    chapter: 'New tree',
    view: 'delete',
    question: 'New tree in Delete?',
    text: 'Count the remaining nodes. A, B, C and E remain. Which node can now be removed directly?',
    stage: 4,
  },
  {
    chapter: 'Exit check',
    view: 'quiz',
    question: 'What changes with a new input?',
    text: 'Pause and predict before checking the changed tree.',
    stage: 0,
  },
]

export const count = [
  {
    chapter: 'Leaf D',
    view: 'count',
    question: 'Leaf D in Count?',
    text: 'Each leaf contributes one. D returns one to its parent B.',
    stage: 0,
  },
  {
    chapter: 'Leaf E',
    view: 'count',
    question: 'Leaf E in Count?',
    text: 'E also returns one. B now holds its own one plus one from D and one from E.',
    stage: 1,
  },
  {
    chapter: 'Return B',
    view: 'count',
    question: 'Return B in Count?',
    text: 'B returns three to A. A must still process its other child C.',
    stage: 2,
  },
  {
    chapter: 'Leaf C',
    view: 'count',
    question: 'Leaf C in Count?',
    text: 'C has no children, so it returns one to A.',
    stage: 3,
  },
  {
    chapter: 'Return A',
    view: 'count',
    question: 'Return A in Count?',
    text: 'A adds its own one, B result three and C result one. Count is five. Predict the count after deleting leaf D.',
    stage: 4,
  },
  {
    chapter: 'Exit check',
    view: 'quiz',
    question: 'What changes with a new input?',
    text: 'Pause and predict before checking the changed tree.',
    stage: 0,
  },
]

export const height = [
  {
    chapter: 'Leaf D',
    view: 'height',
    question: 'Leaf D in Height?',
    text: 'D has no children, so its height is zero edges.',
    stage: 0,
  },
  {
    chapter: 'Leaf E',
    view: 'height',
    question: 'Leaf E in Height?',
    text: 'E is also a leaf and returns height zero.',
    stage: 1,
  },
  {
    chapter: 'Compare B',
    view: 'height',
    question: 'Compare B in Height?',
    text: 'B takes the larger child height and adds one edge. Its height is one.',
    stage: 2,
  },
  {
    chapter: 'Leaf C',
    view: 'height',
    question: 'Leaf C in Height?',
    text: 'C returns zero. A compares one from B against zero from C.',
    stage: 3,
  },
  {
    chapter: 'Compare A',
    view: 'height',
    question: 'Compare A in Height?',
    text: 'A adds one to the maximum, giving height two. Predict the height if B loses D.',
    stage: 4,
  },
  {
    chapter: 'Exit check',
    view: 'quiz',
    question: 'What changes with a new input?',
    text: 'Pause and predict before checking the changed tree.',
    stage: 0,
  },
]

export const timeCode = [
  {
    chapter: 'Search',
    view: 'timeCode',
    question: 'Search in Time: code?',
    text: 'Search may inspect every node before reporting failure. Its work grows with the node count n.',
    stage: 0,
  },
  {
    chapter: 'Insert',
    view: 'timeCode',
    question: 'Insert in Time: code?',
    text: 'Insert first searches for a parent. Creating and attaching one node takes constant work after that search.',
    stage: 1,
  },
  {
    chapter: 'Delete',
    view: 'timeCode',
    question: 'Delete in Time: code?',
    text: 'Deleting a named leaf may search through the tree. Shifting child slots costs at most the fixed capacity of three.',
    stage: 2,
  },
  {
    chapter: 'Count',
    view: 'timeCode',
    question: 'Count in Time: code?',
    text: 'Count visits every node once and combines one result from every child. Total work grows linearly with n.',
    stage: 3,
  },
  {
    chapter: 'Height',
    view: 'timeCode',
    question: 'Height in Time: code?',
    text: 'Height visits every node and compares child heights. The call stack can grow to the tree height h.',
    stage: 4,
  },
  {
    chapter: 'Exit check',
    view: 'quiz',
    question: 'What changes with a new input?',
    text: 'Pause and predict before checking the changed tree.',
    stage: 0,
  },
]

export const timeMath = [
  {
    chapter: 'One node',
    view: 'timeMath',
    question: 'One node in Time: math?',
    text: 'At a leaf the recurrence has one constant operation. Call that T of one.',
    stage: 0,
  },
  {
    chapter: 'Child totals',
    view: 'timeMath',
    question: 'Child totals in Time: math?',
    text: 'At a parent, add the work of each child subtree plus a constant amount for this node.',
    stage: 1,
  },
  {
    chapter: 'Linear work',
    view: 'timeMath',
    question: 'Linear work in Time: math?',
    text: 'Across disjoint subtrees every node contributes once, so total work is big O of n.',
    stage: 2,
  },
  {
    chapter: 'Stack depth',
    view: 'timeMath',
    question: 'Stack depth in Time: math?',
    text: 'Recursive calls wait along one root to leaf path. Extra stack space is big O of h.',
    stage: 3,
  },
  {
    chapter: 'Exit check',
    view: 'timeMath',
    question: 'Exit check in Time: math?',
    text: 'For a chain shaped tree h can approach n. For a shallow tree the stack is shorter. Which shape uses more stack?',
    stage: 4,
  },
  {
    chapter: 'Exit check',
    view: 'quiz',
    question: 'What changes with a new input?',
    text: 'Pause and predict before checking the changed tree.',
    stage: 0,
  },
]

export const program = [
  {
    chapter: 'Create A',
    view: 'program',
    question: 'How does the program begin?',
    text: 'Create root A. Its data is A and its child count starts at zero.',
    stage: 0,
  },
  {
    chapter: 'Insert B and C',
    view: 'program',
    question: 'Insert B and C in Program?',
    text: 'Insert B and C under A. Each call searches for A, attaches a new node and updates the child count.',
    stage: 1,
  },
  {
    chapter: 'Insert D and E',
    view: 'program',
    question: 'Insert D and E in Program?',
    text: 'Insert D and E under B. B now has two children while C remains a leaf.',
    stage: 2,
  },
  {
    chapter: 'Search and count',
    view: 'program',
    question: 'Search and count in Program?',
    text: 'Search for E returns its address, so print one. Count the five nodes and print five.',
    stage: 3,
  },
  {
    chapter: 'Delete D',
    view: 'program',
    question: 'Delete D in Program?',
    text: 'Delete leaf D and shift E left in B child array. Print one for success and four for the remaining node count.',
    stage: 4,
  },
  {
    chapter: 'Final result',
    view: 'program',
    question: 'Final result in Program?',
    text: 'Find the longest path from A through B to E. Its height is two. Complete output is one, five, one, four, two.',
    stage: 5,
  },
  {
    chapter: 'Exit check',
    view: 'quiz',
    question: 'What changes with a new input?',
    text: 'Pause and predict before checking the changed tree.',
    stage: 0,
  },
]
