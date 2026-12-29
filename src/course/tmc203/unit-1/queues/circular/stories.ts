export interface CircularIdeaBeat {
  id: string
  chapter: string
  question: string
  view: 'why' | 'clock' | 'mod' | 'fullEmpty' | 'quiz'
  text: string
  ms: number
}

export const circularIdeaChapters = [
  '1. Why circular',
  '2. Clock wrap',
  '3. % Modulo',
  '4. Full vs Empty',
  'Try it',
] as const

export const circularIdeaStory: CircularIdeaBeat[] = [
  {
    id: 'why',
    chapter: '1. Why circular',
    question: 'Why do we need a circular queue?',
    view: 'why',
    ms: 4800,
    text: 'In a simple queue, empty boxes at the start stay wasted. A circular queue connects the end back to the start so every free slot can be reused.',
  },
  {
    id: 'clock',
    chapter: '2. Clock wrap',
    question: 'How does wrapping work?',
    view: 'clock',
    ms: 5000,
    text: 'Just like 1 follows 12 on a clock, box 0 follows the last box. We keep the same array and only change how rear and front move.',
  },
  {
    id: 'mod',
    chapter: '3. % Modulo',
    question: 'How does the % operator wrap rear back to 0?',
    view: 'mod',
    ms: 5200,
    text: 'Percent gives the remainder. When rear is 3 and MAX is 4, 3 plus 1 mod 4 equals 0, so rear jumps straight back to box 0.',
  },
  {
    id: 'fullEmpty',
    chapter: '4. Full vs Empty',
    question: 'How do we tell Full from Empty?',
    view: 'fullEmpty',
    ms: 5200,
    text: 'The queue is full when the next step of rear equals front. It is empty when front is minus 1.',
  },
  {
    id: 'quiz',
    chapter: 'Try it',
    question: 'Quick check: if rear = 3 and MAX = 4, what is (rear + 1) % MAX?',
    view: 'quiz',
    ms: 5000,
    text: 'Test your understanding of circular wrap-around.',
  },
]

export const circularIdeaDuration = (b: CircularIdeaBeat) => b.ms

export interface CircularProgramBeat {
  id: string
  chapter: string
  question: string
  view: 'fill' | 'deletes' | 'wrap' | 'overflow' | 'output' | 'quiz'
  text: string
  ms: number
}

export const circularProgramChapters = [
  '1. Fill 10..40',
  '2. Two deletes',
  '3. Wrap 50, 60',
  '4. 70 & count',
  '5. Output',
  'Try it',
] as const

export const circularProgramStory: CircularProgramBeat[] = [
  {
    id: 'fill',
    chapter: '1. Fill 10..40',
    question: 'What happens in the first four inserts?',
    view: 'fill',
    ms: 4800,
    text: 'insert 10, 20, 30, and 40 fill all four ring slots. front is 0 and rear is 3.',
  },
  {
    id: 'deletes',
    chapter: '2. Two deletes',
    question: 'What do the two del() calls do?',
    view: 'deletes',
    ms: 4800,
    text: 'Two deletes print 10 then 20, and advance front to slot 2 — freeing slots 0 and 1.',
  },
  {
    id: 'wrap',
    chapter: '3. Wrap 50, 60',
    question: 'Where do insert(50) and insert(60) go?',
    view: 'wrap',
    ms: 5200,
    text: 'Unlike a simple queue, rear wraps around using modulo: 50 lands in slot 0 and 60 lands in slot 1.',
  },
  {
    id: 'overflow',
    chapter: '4. 70 & count',
    question: 'Why does 70 trigger Overflow, and why is count 3?',
    view: 'overflow',
    ms: 5200,
    text: 'With rear at 1 and front at 2, the ring is full, so 70 prints Overflow. Then del prints 30, leaving 3 items: 40, 50, and 60.',
  },
  {
    id: 'output',
    chapter: '5. Output',
    question: 'What does main() print in total?',
    view: 'output',
    ms: 4400,
    text: 'The console prints 10, 20, Overflow, 30, and the final count 3.',
  },
  {
    id: 'quiz',
    chapter: 'Try it',
    question: 'Quick check: after deleting 30, why are 3 items left?',
    view: 'quiz',
    ms: 5000,
    text: 'Test your understanding of the Circular Queue program trace.',
  },
]

export const circularProgramDuration = (b: CircularProgramBeat) => b.ms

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
