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
