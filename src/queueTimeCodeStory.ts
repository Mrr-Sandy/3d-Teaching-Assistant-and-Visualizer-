export interface QueueTimeCodeBeat {
  id: string
  chapter: string
  question: string
  view: 'insert' | 'delete' | 'print' | 'space' | 'quiz'
  text: string
  ms: number
}

export const queueTimeCodeChapters = [
  '1. Insert O(1)',
  '2. Delete O(1)',
  '3. Print O(n)',
  '4. Space',
  'Try it',
] as const

export const queueTimeCodeStory: QueueTimeCodeBeat[] = [
  {
    id: 'insert',
    chapter: '1. Insert O(1)',
    question: 'Why is insert() O(1)?',
    view: 'insert',
    ms: 4800,
    text: 'Insert has no loop. It checks rear, adds 1 to rear, and writes q of rear — the same few steps every time, so O of 1.',
  },
  {
    id: 'delete',
    chapter: '2. Delete O(1)',
    question: 'Why is delete() also O(1)?',
    view: 'delete',
    ms: 4800,
    text: 'Delete has no loop either. It reads q of front and moves front forward by 1 — constant O of 1 work.',
  },
  {
    id: 'print',
    chapter: '3. Print O(n)',
    question: 'Why does printing all items take O(n)?',
    view: 'print',
    ms: 4800,
    text: 'Printing all items requires one loop from front to rear, visiting up to n items — so it takes O of n time.',
  },
  {
    id: 'space',
    chapter: '4. Space',
    question: 'What is the space complexity?',
    view: 'space',
    ms: 5000,
    text: 'The array itself holds n boxes, which is O of n space. Each insert or delete uses no new array, so extra space is O of 1.',
  },
  {
    id: 'quiz',
    chapter: 'Try it',
    question: 'Quick check: what is the time of insert() and delete() in an array queue?',
    view: 'quiz',
    ms: 5000,
    text: 'Test your understanding of array queue time and space complexity.',
  },
]

export const queueTimeCodeDuration = (b: QueueTimeCodeBeat) => b.ms
