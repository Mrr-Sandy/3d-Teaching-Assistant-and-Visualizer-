export const stackLinkedProgramChapters = [
  'Empty pop()',
  'Push 10, 20, 30',
  'pop() → 30',
  'Push 40 & peek()',
  'Try it',
] as const

export type StackLinkedProgramBeat = {
  chapter: (typeof stackLinkedProgramChapters)[number]
  view: 'underflow' | 'pushes' | 'pop' | 'final' | 'quiz'
  question: string
  text: string
}

export const stackLinkedProgramStory: StackLinkedProgramBeat[] = [
  {
    chapter: 'Empty pop()',
    view: 'underflow',
    question: 'What happens when main calls pop() first?',
    text: 'At the start, top is NULL, so the linked stack is empty. pop() prints Underflow.',
  },
  {
    chapter: 'Push 10, 20, 30',
    view: 'pushes',
    question: 'How does the chain look after pushing 10, 20, and 30?',
    text: 'Each push adds a new node in front of top, so top points to 30, then 20, then 10.',
  },
  {
    chapter: 'pop() → 30',
    view: 'pop',
    question: 'What happens when pop() runs next?',
    text: 'pop() removes 30 from the front, frees that node, and moves top to 20, printing 30.',
  },
  {
    chapter: 'Push 40 & peek()',
    view: 'final',
    question: 'What do the final calls print?',
    text: 'peek() prints 20, then push(40) puts 40 at top and peek() prints 40. Final output is Underflow 30 20 40.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: what is at top at the end?',
    text: 'Pause and check the final linked stack. After push(40) runs, which node does top point to?',
  },
]

export const stackLinkedProgramDuration = (beat: StackLinkedProgramBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))
