export interface QueueProblemBeat {
  id: string
  chapter: string
  question: string
  view: 'frontMoves' | 'overflow' | 'shift' | 'circular' | 'quiz'
  text: string
  ms: number
}

export const queueProblemChapters = [
  '1. Front moves',
  '2. False overflow',
  '3. Shift O(n)',
  '4. Circular O(1)',
  'Try it',
] as const

export const queueProblemStory: QueueProblemBeat[] = [
  {
    id: 'frontMoves',
    chapter: '1. Front moves',
    question: 'What happens to the front slots after deletes?',
    view: 'frontMoves',
    ms: 4800,
    text: 'Every delete moves front one box ahead. After deleting 10 and 20, front sits at index 2, leaving boxes 0 and 1 empty.',
  },
  {
    id: 'overflow',
    chapter: '2. False overflow',
    question: 'Why does insert say Overflow when space is free?',
    view: 'overflow',
    ms: 5200,
    text: 'rear is already at the last box, index 3. So inserting 50 triggers Overflow even though boxes 0 and 1 are completely empty.',
  },
  {
    id: 'shift',
    chapter: '3. Shift O(n)',
    question: 'Why is shifting elements left slow?',
    view: 'shift',
    ms: 4800,
    text: 'We could shift every remaining item left after each delete, but shifting needs a loop and takes O of n time.',
  },
  {
    id: 'circular',
    chapter: '4. Circular O(1)',
    question: 'How does a circular queue solve this in O(1)?',
    view: 'circular',
    ms: 5200,
    text: 'Instead of stopping at the last box, rear wraps around back to box 0. That reuses empty space in constant O of 1 time.',
  },
  {
    id: 'quiz',
    chapter: 'Try it',
    question: 'Quick check: why does a simple array queue waste front space?',
    view: 'quiz',
    ms: 5000,
    text: 'Test your understanding of false overflow and the circular queue fix.',
  },
]

export const queueProblemDuration = (b: QueueProblemBeat) => b.ms
