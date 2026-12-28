export interface CircularTimeCodeBeat {
  id: string
  chapter: string
  question: string
  view: 'insert' | 'delete' | 'print' | 'space' | 'quiz'
  text: string
  ms: number
}

export const circularTimeCodeChapters = [
  '1. Insert O(1)',
  '2. Delete O(1)',
  '3. Print O(n)',
  '4. Space',
  'Try it',
] as const

export const circularTimeCodeStory: CircularTimeCodeBeat[] = [
  {
    id: 'insert',
    chapter: '1. Insert O(1)',
    question: 'Why is circular insert() O(1)?',
    view: 'insert',
    ms: 4800,
    text: 'Insert has no loop. It computes one percent operation to move rear and writes q of rear in constant O of 1 time.',
  },
  {
    id: 'delete',
    chapter: '2. Delete O(1)',
    question: 'Why is circular del() also O(1)?',
    view: 'delete',
    ms: 4800,
    text: 'Delete has no loop either. It reads q of front and advances front by one percent step — O of 1 time.',
  },
  {
    id: 'print',
    chapter: '3. Print O(n)',
    question: 'Why does printing all items take O(n)?',
    view: 'print',
    ms: 4800,
    text: 'Printing all items walks around the ring once from front to rear, visiting up to n items — O of n time.',
  },
  {
    id: 'space',
    chapter: '4. Space',
    question: 'What is the space vs extra space?',
    view: 'space',
    ms: 5000,
    text: 'The ring array has n boxes, so space is O of n. Since no items are shifted and no new array is made, extra space is O of 1.',
  },
  {
    id: 'quiz',
    chapter: 'Try it',
    question: 'Quick check: does wrapping around with % make insert() slower than O(1)?',
    view: 'quiz',
    ms: 5000,
    text: 'Test your understanding of circular queue complexity.',
  },
]

export const circularTimeCodeDuration = (b: CircularTimeCodeBeat) => b.ms
