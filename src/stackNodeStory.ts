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
