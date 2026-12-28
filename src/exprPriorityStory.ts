export const exprPriorityChapters = [
  'Brackets ( )',
  'Power ^',
  '* / %',
  '+ -',
  'Try it',
] as const

export type ExprPriorityBeat = {
  chapter: (typeof exprPriorityChapters)[number]
  view: 'brackets' | 'power' | 'muldiv' | 'addsub' | 'quiz'
  question: string
  text: string
}

export const exprPriorityStory: ExprPriorityBeat[] = [
  {
    chapter: 'Brackets ( )',
    view: 'brackets',
    question: 'What is solved before everything else?',
    text: 'Brackets always come first. When brackets are nested, we solve the innermost bracket first.',
  },
  {
    chapter: 'Power ^',
    view: 'power',
    question: 'Which operator has the highest priority?',
    text: 'Power has priority 3, the highest. If two powers appear together like 2 power 3 power 2, solve from right to left.',
  },
  {
    chapter: '* / %',
    view: 'muldiv',
    question: 'What comes next at priority 2?',
    text: 'Multiply, divide, and modulus share priority 2. When two appear together, solve from left to right.',
  },
  {
    chapter: '+ -',
    view: 'addsub',
    question: 'Which operators have the lowest priority?',
    text: 'Plus and minus have priority 1, the lowest. If two appear together, solve from left to right.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: how do we solve 2 ^ 3 ^ 2 ?',
    text: 'Pause and try it yourself. Since power goes from right to left, which part of 2 power 3 power 2 is solved first?',
  },
]

export const exprPriorityDuration = (beat: ExprPriorityBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))
