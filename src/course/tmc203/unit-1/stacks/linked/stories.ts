export const stackCompareChapters = [
  'Size',
  'Memory',
  'Empty check',
  'When to use',
  'Try it',
] as const

export type StackCompareBeat = {
  chapter: (typeof stackCompareChapters)[number]
  view: 'size' | 'memory' | 'empty' | 'when' | 'quiz'
  question: string
  text: string
}

export const stackCompareStory: StackCompareBeat[] = [
  {
    chapter: 'Size',
    view: 'size',
    question: 'How does size differ between Array and Linked list?',
    text: 'An array has a fixed size set by MAX. A linked list grows on demand whenever a new item arrives.',
  },
  {
    chapter: 'Memory',
    view: 'memory',
    question: 'How do they use memory differently?',
    text: 'An array stores only data. A linked list stores data plus one next address inside every node.',
  },
  {
    chapter: 'Empty check',
    view: 'empty',
    question: 'How do we check if each stack is empty?',
    text: 'In an array stack, empty means top equals minus 1. In a linked stack, empty means top equals NULL.',
  },
  {
    chapter: 'When to use',
    view: 'when',
    question: 'When should we choose Array vs Linked list?',
    text: 'Both run push and pop in O(1). Choose an array when you know the max size, and a linked list when size is unknown.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: unknown size stack?',
    text: 'Pause and try it yourself. If you do not know how many items will be pushed, which stack representation fits best?',
  },
]

export const stackCompareDuration = (beat: StackCompareBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))

export const stackLinkedProgramChapters = [
  'Empty pop()',
  'Push 10, 20, 30',
  'pop() → 30',
  'Push 40 & peek()',
  'Try it',
] as const

export type StackLinkedProgramBeat = {
  chapter: (typeof stackLinkedProgramChapters)[number]
  view: 'underflow' | 'pushes' | 'pop' | 'final' | 'quiz'
  question: string
  text: string
}

export const stackLinkedProgramStory: StackLinkedProgramBeat[] = [
  {
    chapter: 'Empty pop()',
    view: 'underflow',
    question: 'What happens when main calls pop() first?',
    text: 'At the start, top is NULL, so the linked stack is empty. pop() prints Underflow.',
  },
  {
    chapter: 'Push 10, 20, 30',
    view: 'pushes',
    question: 'How does the chain look after pushing 10, 20, and 30?',
    text: 'Each push adds a new node in front of top, so top points to 30, then 20, then 10.',
  },
  {
    chapter: 'pop() → 30',
    view: 'pop',
    question: 'What happens when pop() runs next?',
    text: 'pop() removes 30 from the front, frees that node, and moves top to 20, printing 30.',
  },
  {
    chapter: 'Push 40 & peek()',
    view: 'final',
    question: 'What do the final calls print?',
    text: 'peek() prints 20, then push(40) puts 40 at top and peek() prints 40. Final output is Underflow 30 20 40.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: what is at top at the end?',
    text: 'Pause and check the final linked stack. After push(40) runs, which node does top point to?',
  },
]

export const stackLinkedProgramDuration = (beat: StackLinkedProgramBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))

export const stackLinkedChapters = [
  'Scattered memory',
  'Store anywhere',
  'Next address',
  'Ends at NULL',
  'Linked list',
  'Try it',
] as const

export type StackLinkedBeat = {
  chapter: (typeof stackLinkedChapters)[number]
  view: 'gap' | 'anywhere' | 'link' | 'null' | 'def' | 'quiz'
  question: string
  text: string
}

export const stackLinkedStory: StackLinkedBeat[] = [
  {
    chapter: 'Scattered memory',
    view: 'gap',
    question: 'When does an array fail to fit in memory?',
    text: 'An array needs all its boxes side by side. But free memory may be split into small pieces at different places, so a big array cannot fit.',
  },
  {
    chapter: 'Store anywhere',
    view: 'anywhere',
    question: 'How does a linked list use scattered memory?',
    text: 'Instead of waiting for one big block, we store each item wherever a free slot is available, at addresses like 2000, 3400, and 1480.',
  },
  {
    chapter: 'Next address',
    view: 'link',
    question: 'How do we find the next item if they are not side by side?',
    text: 'Each item stores the address of the next item. So 2000 keeps 3400, and 3400 keeps 1480, guiding us from one box to the next.',
  },
  {
    chapter: 'Ends at NULL',
    view: 'null',
    question: 'How do we know where the list ends?',
    text: 'The last item has no next box, so it stores NULL. When we reach NULL, we know the list is over.',
  },
  {
    chapter: 'Linked list',
    view: 'def',
    question: 'What is a linked list?',
    text: 'A linked list is a linear list of nodes, where each node stores data and the address of the next node.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: why store the next address?',
    text: 'Pause and try it yourself. Why does every node in a linked list carry the address of the next node?',
  },
]

export const stackLinkedDuration = (beat: StackLinkedBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))

export const stackLinkedTimeChapters = [
  'Push · O(1)',
  'Pop · O(1)',
  'Print all · O(n)',
  'Space · O(n) vs O(1)',
  'Try it',
] as const

export type StackLinkedTimeBeat = {
  chapter: (typeof stackLinkedTimeChapters)[number]
  view: 'push' | 'pop' | 'print' | 'space' | 'quiz'
  question: string
  text: string
}

export const stackLinkedTimeStory: StackLinkedTimeBeat[] = [
  {
    chapter: 'Push · O(1)',
    view: 'push',
    question: 'Why does linked Push take O(1) time?',
    text: 'Push allocates one node and changes two addresses at top. There is no loop, so it always takes O(1) time.',
  },
  {
    chapter: 'Pop · O(1)',
    view: 'pop',
    question: 'Why does linked Pop also take O(1) time?',
    text: 'Pop moves top to top next and frees the old first node. Again there is no loop, so Pop is O(1).',
  },
  {
    chapter: 'Print all · O(n)',
    view: 'print',
    question: 'Why does Print all take O(n) time?',
    text: 'To print all values, a loop follows next from node to node until NULL, visiting all n nodes.',
  },
  {
    chapter: 'Space · O(n) vs O(1)',
    view: 'space',
    question: 'How much space does a linked stack use?',
    text: 'n nodes take O(n) total space, with an extra pointer inside each node. One push uses only O(1) extra space.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: how many nodes does linked Push touch?',
    text: 'Pause and try it yourself. When pushing onto a 100-node linked stack, how many nodes does Push update?',
  },
]

export const stackLinkedTimeDuration = (beat: StackLinkedTimeBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))

export const stackNodeChapters = [
  'Two parts',
  'On demand (malloc)',
  'top pointer',
  'Push & Pop at top',
  'Try it',
] as const

export type StackNodeBeat = {
  chapter: (typeof stackNodeChapters)[number]
  view: 'parts' | 'malloc' | 'top' | 'firstnode' | 'quiz'
  question: string
  text: string
}

export const stackNodeStory: StackNodeBeat[] = [
  {
    chapter: 'Two parts',
    view: 'parts',
    question: 'What two parts sit inside one node?',
    text: 'A node has two parts: data stores the value like 30, and next stores the address of the next node like 3120.',
  },
  {
    chapter: 'On demand (malloc)',
    view: 'malloc',
    question: 'When are nodes created in memory?',
    text: 'We do not make all nodes at the start. Whenever a new item arrives, malloc allocates memory for just one new node.',
  },
  {
    chapter: 'top pointer',
    view: 'top',
    question: 'How does the stack remember where the first node is?',
    text: 'For a stack, pointer top stores the address of the first node. From top, we can reach every node in the chain.',
  },
  {
    chapter: 'Push & Pop at top',
    view: 'firstnode',
    question: 'Why do we push and pop at the first node?',
    text: 'Because top already has the first node address, pushing or popping there is instant. Going to the last node would walk the whole list every time.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: why push and pop at top?',
    text: 'Pause and try it yourself. Why is the top pointer kept at the first node instead of the last node?',
  },
]

export const stackNodeDuration = (beat: StackNodeBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))
