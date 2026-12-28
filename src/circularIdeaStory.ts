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
