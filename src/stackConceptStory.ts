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
