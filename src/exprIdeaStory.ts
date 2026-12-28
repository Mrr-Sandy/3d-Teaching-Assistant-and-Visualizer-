export const exprIdeaChapters = [
  'Infix',
  'Prefix',
  'Postfix',
  'Infix problem',
  'Postfix speed',
  'Try it',
] as const

export type ExprIdeaBeat = {
  chapter: (typeof exprIdeaChapters)[number]
  view: 'infix' | 'prefix' | 'postfix' | 'hard' | 'fast' | 'quiz'
  question: string
  text: string
}

export const exprIdeaStory: ExprIdeaBeat[] = [
  {
    chapter: 'Infix',
    view: 'infix',
    question: 'What is Infix notation?',
    text: 'In infix, the operator sits between the two values, like A plus B. This is how we normally write in maths.',
  },
  {
    chapter: 'Prefix',
    view: 'prefix',
    question: 'What is Prefix notation?',
    text: 'In prefix, the operator moves before the values, like plus A B. It is also called Polish notation.',
  },
  {
    chapter: 'Postfix',
    view: 'postfix',
    question: 'What is Postfix notation?',
    text: 'In postfix, the operator sits after the values, like A B plus. It is also called reverse Polish notation.',
  },
  {
    chapter: 'Infix problem',
    view: 'hard',
    question: 'Why is Infix harder for a computer?',
    text: 'In A plus B times C, a computer cannot just read left to right. It must check brackets and operator priority first.',
  },
  {
    chapter: 'Postfix speed',
    view: 'fast',
    question: 'Why is Postfix so fast for a computer?',
    text: 'In postfix, operators are already in solving order. It needs no brackets and no priority rules—just one left-to-right pass.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: which notation is A B + ?',
    text: 'Pause and try it yourself. When the operator sits after both operands, what do we call that notation?',
  },
]

export const exprIdeaDuration = (beat: ExprIdeaBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))
