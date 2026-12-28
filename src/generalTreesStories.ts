export interface GeneralTreesBeat {
  id: string
  chapter: string
  question: string
  view: string
  text: string
  ms: number
}

export const gtIdeaChapters = [
  '1. Linear vs Tree',
  '2. Root & Edges',
  '3. Any children',
  '4. One path',
  'Try it',
] as const

export const gtIdeaStory: GeneralTreesBeat[] = [
  {
    id: 'linear',
    chapter: '1. Linear vs Tree',
    question: 'Why do we move from a line to a tree?',
    view: 'linear',
    ms: 4800,
    text: 'Arrays, stacks, queues, and linked lists join each item only to the next one. A tree lets one parent connect to many items below it, like folders inside a folder.',
  },
  {
    id: 'root',
    chapter: '2. Root & Edges',
    question: 'What are the root and edges?',
    view: 'root',
    ms: 5000,
    text: 'A tree has one top node called the root. Every other node has one edge above it, so n nodes always have n minus 1 edges.',
  },
  {
    id: 'children',
    chapter: '3. Any children',
    question: 'How many children can a general tree node have?',
    view: 'children',
    ms: 4800,
    text: 'In a general tree, a node can have any number of children: 0, 1, 2, 3, or more. Degree of a node is its number of children.',
  },
  {
    id: 'path',
    chapter: '4. One path',
    question: 'Why does a tree never have a closed loop?',
    view: 'path',
    ms: 5000,
    text: 'From the root, there is only one path to any node. Joining two branches creates a cycle, which is not a tree.',
  },
  {
    id: 'quiz',
    chapter: 'Try it',
    question: 'Quick check: how many edges does a tree with 7 nodes have?',
    view: 'quiz',
    ms: 5000,
    text: 'Test your understanding of general trees.',
  },
]

export const gtTimeChapters = [
  '1. level() loop',
  '2. 3h + 3 → O(h)',
  '3. Worst case O(n)',
  '4. Space O(n)',
  'Try it',
] as const

export const gtTimeStory: GeneralTreesBeat[] = [
  {
    id: 'loop',
    chapter: '1. level() loop',
    question: 'How many times does the level() while loop run?',
    view: 'loop',
    ms: 4800,
    text: 'Climbing from a node up to the root follows h parent links. The while loop runs h times plus one final check.',
  },
  {
    id: 'oh',
    chapter: '2. 3h + 3 → O(h)',
    question: 'How does 3h + 3 simplify to O(h)?',
    view: 'oh',
    ms: 5000,
    text: 'Adding all lines gives 3h plus 3 steps. Dropping the constant 3 and plus 3 leaves O of h.',
  },
  {
    id: 'worst',
    chapter: '3. Worst case O(n)',
    question: 'When does O(h) become O(n)?',
    view: 'worst',
    ms: 5000,
    text: 'In a straight-line tree where every node has one child, height h equals n minus 1, so level takes O of n.',
  },
  {
    id: 'space',
    chapter: '4. Space O(n)',
    question: 'How much space does the parent array take?',
    view: 'space',
    ms: 4800,
    text: 'The parent array stores n places for n nodes, so space is O of n, while extra variables i and l take O of 1.',
  },
  {
    id: 'quiz',
    chapter: 'Try it',
    question: 'Quick check: what is the worst-case time to find the level of a node?',
    view: 'quiz',
    ms: 5000,
    text: 'Test your understanding of tree time complexity.',
  },
]

export const gtProgChapters = [
  '1. Parent array',
  '2. degree(i)',
  '3. level(i)',
  '4. Output',
  'Try it',
] as const

export const gtProgStory: GeneralTreesBeat[] = [
  {
    id: 'parentArr',
    chapter: '1. Parent array',
    question: 'How does the program store the tree?',
    view: 'parentArr',
    ms: 4800,
    text: 'Each node stores its character in data[i] and its parent index in parent[i], with minus 1 for the root A.',
  },
  {
    id: 'degree',
    chapter: '2. degree(i)',
    question: 'How does degree(i) count children?',
    view: 'degree',
    ms: 4800,
    text: 'degree(i) scans parent[] and counts how many nodes have i as their parent. A has 3 children, B has 2, and leaves have 0.',
  },
  {
    id: 'level',
    chapter: '3. level(i)',
    question: 'How does level(i) and height() work?',
    view: 'level',
    ms: 4800,
    text: 'level(i) walks up parent links until minus 1. The largest level across all nodes gives the tree height, 2.',
  },
  {
    id: 'output',
    chapter: '4. Output',
    question: 'What does main() print?',
    view: 'output',
    ms: 4600,
    text: 'main loops over all 7 nodes, printing node:degree,level followed by height=2.',
  },
  {
    id: 'quiz',
    chapter: 'Try it',
    question: 'Quick check: in parent[], what value marks the root node?',
    view: 'quiz',
    ms: 5000,
    text: 'Test your understanding of the parent array representation.',
  },
]

export const gtDuration = (b: GeneralTreesBeat) => b.ms
