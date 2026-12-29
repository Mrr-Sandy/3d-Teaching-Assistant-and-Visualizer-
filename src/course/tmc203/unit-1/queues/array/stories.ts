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
