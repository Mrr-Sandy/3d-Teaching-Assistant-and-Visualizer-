export interface GtVideoBeat<V extends string = string> {
  chapter: string
  view: V
  question: string
  text: string
}

export const durationFor = (beat: { text: string }) =>
  Math.max(5400, beat.text.split(/\s+/).length * 360 + 1200)

/* ---------- 1. Words Video ---------- */
export const gtWordsVideoChapters = ['Root', 'Edges', 'Parent & child', 'Siblings', 'Degree', 'Leaf', 'Exit check'] as const
export type GtWordsView = 'root' | 'edges' | 'parentChild' | 'siblings' | 'degree' | 'leaf' | 'quiz'

export const gtWordsVideoStory: GtVideoBeat<GtWordsView>[] = [
  {
    chapter: 'Root',
    view: 'root',
    question: 'Which node is the root of this tree?',
    text: 'Root is the top node with no parent above it. Here node A sits at the very top, so A is the root.',
  },
  {
    chapter: 'Edges',
    view: 'edges',
    question: 'Why do 7 nodes always have exactly 6 edges?',
    text: 'Every node owns one edge right above it connecting it to its parent. Only the root has no edge above it, so 7 nodes have 6 edges.',
  },
  {
    chapter: 'Parent & child',
    view: 'parentChild',
    question: 'What is the parent-child relationship between A and B?',
    text: 'Node A sits directly above B, C, and D. So A is the parent, and B is a child of A. A child can also be a parent of nodes below it.',
  },
  {
    chapter: 'Siblings',
    view: 'siblings',
    question: 'Which nodes are true siblings?',
    text: 'Siblings must share the exact same parent. B, C, and D share parent A so they are siblings. E and G sit on the same row, but have different parents.',
  },
  {
    chapter: 'Degree',
    view: 'degree',
    question: 'How do we find the degree of each node?',
    text: 'Degree means the number of children directly below a node. Click any node to count its children: A has 3, B has 2, D has 1, and leaves have 0.',
  },
  {
    chapter: 'Leaf',
    view: 'leaf',
    question: 'Which nodes are the leaves of this tree?',
    text: 'A leaf is a node with zero children. Notice C on level 1 and E, F, and G on level 2 all have nothing below them, so all four are leaves.',
  },
  {
    chapter: 'Exit check',
    view: 'quiz',
    question: 'Exit check: Are E and G siblings?',
    text: 'Check their parents in the tree before answering.',
  },
]

/* ---------- 2. Level Video ---------- */
export const gtLevelVideoChapters = ['Level', 'Depth', 'Height', 'Tree height', 'Exam rule', 'Subtree', 'Exit check'] as const
export type GtLevelView = 'level' | 'depth' | 'nodeHeight' | 'treeHeight' | 'examRule' | 'subtree' | 'quiz'

export const gtLevelVideoStory: GtVideoBeat<GtLevelView>[] = [
  {
    chapter: 'Level',
    view: 'level',
    question: 'How are levels numbered downward from the root?',
    text: 'Level tells how far a node sits from the root. The root A is at level 0, its children B, C, and D are at level 1, and E, F, G are at level 2.',
  },
  {
    chapter: 'Depth',
    view: 'depth',
    question: 'How do we count the depth of node F?',
    text: 'Depth counts the edges above a node up to the root. Climbing from F through B to A crosses 2 edges, so depth of F is 2, matching its level.',
  },
  {
    chapter: 'Height',
    view: 'nodeHeight',
    question: 'How do we count the height of node B?',
    text: 'Height counts the edges on the longest path going down below a node. Below B there is 1 edge to E or F, so height of B is 1. Leaves have height 0.',
  },
  {
    chapter: 'Tree height',
    view: 'treeHeight',
    question: 'What is the height of the full tree?',
    text: 'Height of the tree equals the height of the root A. Comparing A to C (1 edge) against A to B to E (2 edges), the longest path has 2 edges, so height is 2.',
  },
  {
    chapter: 'Exam rule',
    view: 'examRule',
    question: 'Why should we state level 0 vs level 1 in exams?',
    text: 'Some textbooks start the root at level 1 instead of level 0, which shifts the number from 2 to 3. Always write "root is at level 0" at the start of an exam answer.',
  },
  {
    chapter: 'Subtree',
    view: 'subtree',
    question: 'What makes a subtree inside a larger tree?',
    text: 'Take any node and everything hanging below it. Here node B together with E and F forms a complete smaller subtree rooted at B.',
  },
  {
    chapter: 'Exit check',
    view: 'quiz',
    question: 'Exit check: What are the depth and height of node D?',
    text: 'Count the edge above D for depth, and the edge below D to G for height.',
  },
]

/* ---------- 3. Store It Video ---------- */
export const gtStoreVideoChapters = ['Place numbers', 'One parent', 'Children of A', 'E, F and G', 'Root -1', 'Predict', 'Exit check'] as const
export type GtStoreView = 'places' | 'oneParent' | 'childrenA' | 'nextLevel' | 'rootSentinel' | 'predict' | 'quiz'

export const gtStoreVideoStory: GtVideoBeat<GtStoreView>[] = [
  {
    chapter: 'Place numbers',
    view: 'places',
    question: 'How can C store a tree without drawing lines?',
    text: 'C stores numbers, not pictures. So we number every node in order in name[]: A is 0, B is 1, C is 2, D is 3, E is 4, F is 5, and G is 6.',
  },
  {
    chapter: 'One parent',
    view: 'oneParent',
    question: 'Why do we store the parent instead of all children?',
    text: 'A node can have many children, which makes array sizes uneven. But every node has only one parent, so storing one integer per node in parent[] is enough.',
  },
  {
    chapter: 'Children of A',
    view: 'childrenA',
    question: 'What number goes inside parent[] for B, C, and D?',
    text: 'B, C, and D are right below A, and A sits at place 0. So we write 0 in parent[1], parent[2], and parent[3].',
  },
  {
    chapter: 'E, F and G',
    view: 'nextLevel',
    question: 'How do E, F, and G record their parents?',
    text: 'E and F hang below B at place 1, so parent[4] and parent[5] store 1. G hangs below D at place 3, so parent[6] stores 3.',
  },
  {
    chapter: 'Root -1',
    view: 'rootSentinel',
    question: 'Why does parent[0] store -1 for the root A?',
    text: 'The root A has no parent above it. Valid array slots start at 0, so -1 cannot be a real slot and cleanly signals "this node is the root, stop here."',
  },
  {
    chapter: 'Predict',
    view: 'predict',
    question: 'Predict: What happens if parent[0] stored 0 instead of -1?',
    text: 'Make a prediction first. If parent[0] were 0, findLevel would climb from 0 back to 0 forever.',
  },
  {
    chapter: 'Exit check',
    view: 'quiz',
    question: 'Exit check: If C gets a new child H at place 7, what is parent[7]?',
    text: 'Look up C’s place number in name[] to find the parent index for H.',
  },
]

/* ---------- 4. Time Video ---------- */
export const gtTimeVideoChapters = ['Main work', 'O(h) time', 'Worst tree', 'Recurrence', 'Master theorem', 'Exit check'] as const
export type GtTimeView = 'mainWork' | 'heightBound' | 'worstLine' | 'recurrence' | 'master' | 'quiz'

export const gtTimeVideoStory: GtVideoBeat<GtTimeView>[] = [
  {
    chapter: 'Main work',
    view: 'mainWork',
    question: 'Why is moving up to parent[node] the main work in findLevel?',
    text: 'Starting at E, findLevel repeats node = parent[node] until reaching -1. Going from E to B takes 1 step, B to A takes 1 step, and A stops: 2 steps total.',
  },
  {
    chapter: 'O(h) time',
    view: 'heightBound',
    question: 'Why does climbing to the root take O(h) time?',
    text: 'Each edge climbed is 1 step. The longest path from any leaf up to the root has h edges, where h is the height. So findLevel takes at most h steps, which is O(h).',
  },
  {
    chapter: 'Worst tree',
    view: 'worstLine',
    question: 'When can height h become as large as n?',
    text: 'Watch the tree stretch into one straight vertical line A to B to C to D. With 4 nodes in a straight line, starting at D visits all 4 nodes.',
  },
  {
    chapter: 'Recurrence',
    view: 'recurrence',
    question: 'How does T(n) = T(n - 1) + 1 add up step by step?',
    text: 'Finishing one node leaves n - 1 nodes above it: T(4) = T(3) + 1, then T(2) + 2, then T(1) + 3. Putting T(1) = 1 back up gives T(4) = 4, and T(n) = n.',
  },
  {
    chapter: 'Master theorem',
    view: 'master',
    question: 'How does the Master Theorem confirm O(n) time and space?',
    text: 'Comparing T(n) = 1·T(n - 1) + n^0 gives a = 1, b = 1, and p = 0. Since a = 1, time is O(n^(p+1)) = O(n). The parent array also uses n slots, so space is O(n).',
  },
  {
    chapter: 'Exit check',
    view: 'quiz',
    question: 'Exit check: Why is findLevel O(n) in the worst case?',
    text: 'Think about the shape that forces findLevel to visit almost every node.',
  },
]

/* ---------- 5. Program Video ---------- */
export const gtProgramVideoChapters = ['Setup', 'findDegree', 'findLevel', 'main loop', 'Output', 'Exit check'] as const
export type GtProgramView = 'setup' | 'degree' | 'level' | 'mainLoop' | 'inspect' | 'quiz'

export const gtProgramVideoStory: GtVideoBeat<GtProgramView>[] = [
  {
    chapter: 'Setup',
    view: 'setup',
    question: 'How do name[] and parent[] work together in C?',
    text: 'The full program keeps node letters in name[] and each node’s parent slot in parent[]. With total = 7, places 0 through 6 hold the whole tree.',
  },
  {
    chapter: 'findDegree',
    view: 'degree',
    question: 'How does findDegree(1) count the children of B?',
    text: 'findDegree scans place = 0 to 6 checking parent[place] == 1. Only E (place 4) and F (place 5) store 1, so degree starts at 0 and returns 2.',
  },
  {
    chapter: 'findLevel',
    view: 'level',
    question: 'How does findLevel(4) find the level of E?',
    text: 'Starting at node = 4 (E), parent[4] is 1 so we jump to 1 (B) with level = 1. parent[1] is 0 so we jump to 0 (A) with level = 2. parent[0] is -1, so we return 2.',
  },
  {
    chapter: 'main loop',
    view: 'mainLoop',
    question: 'What does the for-loop in main() print for each node?',
    text: 'main loops node from 0 to 6. At each step it prints the letter name[node], a colon, findDegree(node), a comma, and findLevel(node).',
  },
  {
    chapter: 'Output',
    view: 'inspect',
    question: 'Inspect any node’s live degree, level, and output token',
    text: 'Click any letter A through G to verify its degree, its upward parent path, and its exact output in A:3,0 B:2,1 C:0,1 D:1,1 E:0,2 F:0,2 G:0,2.',
  },
  {
    chapter: 'Exit check',
    view: 'quiz',
    question: 'Exit check: What exact token does main() print when node = 3 (D)?',
    text: 'Count D’s children for degree and edges above D for level.',
  },
]
