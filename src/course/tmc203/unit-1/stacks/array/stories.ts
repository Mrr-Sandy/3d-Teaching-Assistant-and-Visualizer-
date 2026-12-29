export const stackArrayChapters = [
  'One name',
  'Index 0..4',
  'Side by side',
  'Direct jump',
  'Fixed size',
  'Try it',
] as const

export type StackArrayBeat = {
  chapter: (typeof stackArrayChapters)[number]
  view: 'name' | 'index' | 'side' | 'jump' | 'fixed' | 'quiz'
  question: string
  text: string
}

export const stackArrayStory: StackArrayBeat[] = [
  {
    chapter: 'One name',
    view: 'name',
    question: 'What is an array?',
    text: 'An array stores many values of the same type together under one name, like five student marks inside a.',
  },
  {
    chapter: 'Index 0..4',
    view: 'index',
    question: 'How do we pick one box in the array?',
    text: 'Each box has a position number called its index. In C, indexing starts at 0, so a[0] is first and a[4] is last.',
  },
  {
    chapter: 'Side by side',
    view: 'side',
    question: 'How are array boxes kept in memory?',
    text: 'All boxes sit side by side in memory, so their addresses go up by the exact same step every time: 1000, 1004, 1008, 1012, 1016.',
  },
  {
    chapter: 'Direct jump',
    view: 'jump',
    question: 'Why is reading a[3] so fast?',
    text: 'Because boxes sit side by side, C calculates 1000 plus 3 times 4 equals 1012 and jumps straight to a[3] without checking earlier boxes.',
  },
  {
    chapter: 'Fixed size',
    view: 'fixed',
    question: 'What does linear and fixed mean?',
    text: 'An array is linear because its items sit in one straight line, and its size is fixed—you cannot snap on a sixth box later.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: why can C jump straight to a[3]?',
    text: 'Pause and try it yourself. What allows C to reach a[3] directly without walking through a[0], a[1], and a[2]?',
  },
]

export const stackArrayDuration = (beat: StackArrayBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))

export const stackConceptChapters = [
  'Plates',
  'LIFO',
  'One end (top)',
  'Push · Pop · Peek',
  'Overflow & Underflow',
  'Try it',
] as const

export type StackConceptBeat = {
  chapter: (typeof stackConceptChapters)[number]
  view: 'plates' | 'lifo' | 'top' | 'ops' | 'bounds' | 'quiz'
  question: string
  text: string
}

export const stackConceptStory: StackConceptBeat[] = [
  {
    chapter: 'Plates',
    view: 'plates',
    question: 'How does a stack work in real life?',
    text: 'Look at a pile of plates in a hostel mess. A clean plate is kept on top, and you also pick a plate from the top.',
  },
  {
    chapter: 'LIFO',
    view: 'lifo',
    question: 'Which plate comes out first?',
    text: 'The plate kept last is taken first. This rule is called LIFO: Last In, First Out.',
  },
  {
    chapter: 'One end (top)',
    view: 'top',
    question: 'Where can we add or remove items in a stack?',
    text: 'A stack is a linear list open at only one end, called the top. The bottom stays closed.',
  },
  {
    chapter: 'Push · Pop · Peek',
    view: 'ops',
    question: 'What are the three stack operations?',
    text: 'Push adds an item to the top, pop removes the top item, and peek only looks at the top item without removing it.',
  },
  {
    chapter: 'Overflow & Underflow',
    view: 'bounds',
    question: 'What are overflow and underflow?',
    text: 'Pushing onto a full stack causes overflow because there is no space. Popping from an empty stack causes underflow because nothing is inside.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: what does pop() return?',
    text: 'Pause and try it yourself. If you push 10, then 20, then 30 onto an empty stack, what does one pop remove?',
  },
]

export const stackConceptDuration = (beat: StackConceptBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))

export const stackProgramChapters = [
  'Empty pop()',
  'Fill 10..40',
  'push(50) Overflow',
  'pop() & peek()',
  'Try it',
] as const

export type StackProgramBeat = {
  chapter: (typeof stackProgramChapters)[number]
  view: 'underflow' | 'fill' | 'overflow' | 'poppeek' | 'quiz'
  question: string
  text: string
}

export const stackProgramStory: StackProgramBeat[] = [
  {
    chapter: 'Empty pop()',
    view: 'underflow',
    question: 'What happens when main calls pop() first?',
    text: 'At the start, top is minus 1, so the stack is empty. pop() prints Underflow and returns minus 1.',
  },
  {
    chapter: 'Fill 10..40',
    view: 'fill',
    question: 'What happens after pushing 10, 20, 30, and 40?',
    text: 'Four pushes fill slots 0 through 3. top moves up to 3, and the array of size 4 is now completely full.',
  },
  {
    chapter: 'push(50) Overflow',
    view: 'overflow',
    question: 'Why does push(50) fail?',
    text: 'top equals MAX minus 1, so there is no free slot left. push(50) prints Overflow and leaves the stack unchanged.',
  },
  {
    chapter: 'pop() & peek()',
    view: 'poppeek',
    question: 'What do the final pop() and peek() print?',
    text: 'pop() removes 40 from slot 3 and prints 40. Then peek() reads the new top at slot 2 and prints 30.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: what does peek() print at the end?',
    text: 'Pause and check the final stack state. After 40 is popped, what value does peek() print?',
  },
]

export const stackProgramDuration = (beat: StackProgramBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))

export const stackTimeCodeChapters = [
  'Push · O(1)',
  'Pop & Peek · O(1)',
  'Print all · O(n)',
  'Space · O(n) vs O(1)',
  'Try it',
] as const

export type StackTimeCodeBeat = {
  chapter: (typeof stackTimeCodeChapters)[number]
  view: 'push' | 'pop' | 'print' | 'space' | 'quiz'
  question: string
  text: string
}

export const stackTimeCodeStory: StackTimeCodeBeat[] = [
  {
    chapter: 'Push · O(1)',
    view: 'push',
    question: 'Why does Push take O(1) constant time?',
    text: 'Push has no loop. Whether the stack holds 4 items or 1000 items, it runs the same few lines once at top.',
  },
  {
    chapter: 'Pop & Peek · O(1)',
    view: 'pop',
    question: 'Why do Pop and Peek also take O(1) time?',
    text: 'Pop and Peek have no loop either. Each one only touches the single box at top, taking one constant step.',
  },
  {
    chapter: 'Print all · O(n)',
    view: 'print',
    question: 'Why does Print all take O(n) time?',
    text: 'Printing all items uses a loop that visits every box from 0 up to top, so n items take n steps.',
  },
  {
    chapter: 'Space · O(n) vs O(1)',
    view: 'space',
    question: 'What is the difference between Space and Extra space?',
    text: 'The array itself stores n boxes, so total space is O(n). Push does not create a new array, so extra space is O(1).',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: which stack operation takes O(n) time?',
    text: 'Pause and try it yourself. Which operation must visit every item in the stack instead of just top?',
  },
]

export const stackTimeCodeDuration = (beat: StackTimeCodeBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))
