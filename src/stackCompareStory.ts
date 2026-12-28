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
