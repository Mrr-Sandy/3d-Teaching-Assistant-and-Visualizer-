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
