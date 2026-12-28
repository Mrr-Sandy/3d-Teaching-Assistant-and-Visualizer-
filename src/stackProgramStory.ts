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
