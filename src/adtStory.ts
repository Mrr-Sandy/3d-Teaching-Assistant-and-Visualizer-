export function runStackContract(
  ops: readonly (readonly ['push', number] | readonly ['pop'] | readonly ['peek'])[],
) {
  const stack: number[] = []
  const outputs: (number | undefined)[] = []
  for (const op of ops) {
    if (op[0] === 'push') stack.push(op[1])
    else if (op[0] === 'pop') outputs.push(stack.pop())
    else outputs.push(stack[stack.length - 1])
  }
  return { stack, outputs }
}

export const adtSampleOps = [
  ['push', 10],
  ['push', 20],
  ['push', 30],
  ['peek'],
  ['pop'],
] as const

export const adtSampleResult = runStackContract(adtSampleOps)

export const adtChapters = ['Analogy', 'Meaning', 'Stack ADT', 'Build it', 'Try it'] as const

export type AdtBeat = {
  chapter: (typeof adtChapters)[number]
  view: 'atm' | 'meaning' | 'stack' | 'implementations' | 'quiz'
  question: string
  text: string
  code?: string
}

export const adtStory: AdtBeat[] = [
  {
    chapter: 'Analogy',
    view: 'atm',
    question: 'Do you need to see inside an ATM to use it?',
    text: 'At an ATM, you only use two buttons: Withdraw and Balance. The internal machine stays hidden, yet you can use it easily.',
  },
  {
    chapter: 'Meaning',
    view: 'meaning',
    question: 'What does an Abstract Data Type define?',
    text: 'An ADT specifies which operations are allowed, while hiding how the data is stored or executed inside.',
  },
  {
    chapter: 'Stack ADT',
    view: 'stack',
    question: 'What operations does the Stack ADT promise?',
    code: 'push(30); peek(); pop(); // → 30',
    text: 'A Stack ADT promises three operations: push adds to the top, peek reads the top, and pop removes the top item.',
  },
  {
    chapter: 'Build it',
    view: 'implementations',
    question: 'Array or linked list — does the caller care?',
    text: 'In C, we can build the Stack ADT with an array or a linked list. Both are data structures implementing the same plan.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Can pop() reveal the storage beneath?',
    text: 'You call push(10), push(20), and pop() and receive 20. Can you tell from pop() alone if an array or linked list was used?',
  },
]

export const adtDuration = (beat: AdtBeat) =>
  Math.max(5000, beat.text.split(/\s+/).length * 345 + 850)
