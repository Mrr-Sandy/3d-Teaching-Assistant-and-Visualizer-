export interface QueueProgramBeat {
  id: string
  chapter: string
  question: string
  view: 'underflow' | 'fill' | 'deletes' | 'overflow' | 'output' | 'quiz'
  text: string
  ms: number
}

export const queueProgramChapters = [
  '1. Underflow',
  '2. Fill 10..40',
  '3. Two deletes',
  '4. insert(50)',
  '5. Output',
  'Try it',
] as const

export const queueProgramStory: QueueProgramBeat[] = [
  {
    id: 'underflow',
    chapter: '1. Underflow',
    question: 'What happens when main() calls del() first?',
    view: 'underflow',
    ms: 4600,
    text: 'At the start, front is minus 1 and rear is minus 1. Calling del on an empty queue prints Underflow.',
  },
  {
    id: 'fill',
    chapter: '2. Fill 10..40',
    question: 'How does the queue fill up?',
    view: 'fill',
    ms: 5000,
    text: 'insert 10, 20, 30, and 40 fill all four boxes. front becomes 0 and rear reaches MAX minus 1, which is 3.',
  },
  {
    id: 'deletes',
    chapter: '3. Two deletes',
    question: 'What do the next two del() calls print?',
    view: 'deletes',
    ms: 4800,
    text: 'Two deletes remove and print 10 then 20, moving front ahead to index 2.',
  },
  {
    id: 'overflow',
    chapter: '4. insert(50)',
    question: 'Why does insert(50) print Overflow?',
    view: 'overflow',
    ms: 5200,
    text: 'Even though boxes 0 and 1 are empty, rear is still 3. So insert 50 prints Overflow, and the last del prints 30.',
  },
  {
    id: 'output',
    chapter: '5. Output',
    question: 'What is the full console output?',
    view: 'output',
    ms: 4400,
    text: 'The program prints Underflow, 10, 20, Overflow, and 30.',
  },
  {
    id: 'quiz',
    chapter: 'Try it',
    question: 'Quick check: why did insert(50) fail after two deletes?',
    view: 'quiz',
    ms: 5000,
    text: 'Test your understanding of the Program trace.',
  },
]

export const queueProgramDuration = (b: QueueProgramBeat) => b.ms
