export interface QueueArrayBeat {
  id: string
  chapter: string
  question: string
  view: 'counter' | 'fifo' | 'ends' | 'ops' | 'types' | 'quiz'
  text: string
  ms: number
}

export const queueArrayChapters = [
  '1. Ticket line',
  '2. FIFO rule',
  '3. Front & Rear',
  '4. Enqueue/Dequeue',
  '5. 4 Types',
  'Try it',
] as const

export const queueArrayStory: QueueArrayBeat[] = [
  {
    id: 'counter',
    chapter: '1. Ticket line',
    question: 'What is a queue in real life?',
    view: 'counter',
    ms: 4600,
    text: 'Think of a ticket counter line. Each new person joins at the back, and the person at the very front gets served first.',
  },
  {
    id: 'fifo',
    chapter: '2. FIFO rule',
    question: 'What does FIFO mean?',
    view: 'fifo',
    ms: 4800,
    text: 'The person who arrives first also leaves first. That rule is called FIFO — First In, First Out.',
  },
  {
    id: 'ends',
    chapter: '3. Front & Rear',
    question: 'Which ends of a queue do we use?',
    view: 'ends',
    ms: 5200,
    text: 'A queue is a linear list with two active ends: we insert new items at the rear, and delete items from the front.',
  },
  {
    id: 'ops',
    chapter: '4. Enqueue/Dequeue',
    question: 'What are Enqueue and Dequeue?',
    view: 'ops',
    ms: 5000,
    text: 'Inserting at the rear is called enqueue, and deleting from the front is called dequeue.',
  },
  {
    id: 'types',
    chapter: '5. 4 Types',
    question: 'What are the four types of queues?',
    view: 'types',
    ms: 5200,
    text: 'There are four queue types: simple queue, circular queue, D-queue, and priority queue. We begin with the simple queue.',
  },
  {
    id: 'quiz',
    chapter: 'Try it',
    question: 'Quick check: in a queue, where do insert and delete happen?',
    view: 'quiz',
    ms: 5000,
    text: 'Test your understanding of queue ends and FIFO order.',
  },
]

export const queueArrayDuration = (b: QueueArrayBeat) => b.ms
