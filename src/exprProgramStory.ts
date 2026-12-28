export interface ExprProgramBeat {
  id: string
  chapter: string
  question: string
  view: 'setup' | 'prec' | 'postfix' | 'prefix' | 'output' | 'quiz'
  text: string
  ms: number
}

export const exprProgramChapters = [
  '1. Setup',
  '2. prec()',
  '3. postfix()',
  '4. prefix()',
  '5. Output',
  'Try it',
] as const

export const exprProgramStory: ExprProgramBeat[] = [
  {
    id: 'setup',
    chapter: '1. Setup',
    question: 'What does Program 1 set up in memory?',
    view: 'setup',
    ms: 4600,
    text: 'Program 1 declares a character stack st of size 50, sets top to minus 1, and prepares an output string out.',
  },
  {
    id: 'prec',
    chapter: '2. prec()',
    question: 'How does prec() rank operators?',
    view: 'prec',
    ms: 4800,
    text: 'The helper prec returns 3 for power, 2 for multiply divide and modulo, and 1 for plus and minus.',
  },
  {
    id: 'postfix',
    chapter: '3. postfix()',
    question: 'How does postfix() convert A+B*(C^D-E)?',
    view: 'postfix',
    ms: 5600,
    text: 'Letters go straight to out. Operators wait on the 3D stack until higher or equal priority signs pop, producing A B C D power E minus star plus.',
  },
  {
    id: 'prefix',
    chapter: '4. prefix()',
    question: 'How does prefix() convert (A+B)*C-D?',
    view: 'prefix',
    ms: 5400,
    text: 'prefix scans from the right end, treats closing brackets as openers, and reverses the collected string at the end to get minus star plus A B C D.',
  },
  {
    id: 'output',
    chapter: '5. Output',
    question: 'What does main() print at the end?',
    view: 'output',
    ms: 4600,
    text: 'main calls postfix then prefix and prints both results side by side on the console.',
  },
  {
    id: 'quiz',
    chapter: 'Try it',
    question: 'Quick check: why does prefix() reverse the output string at the end?',
    view: 'quiz',
    ms: 5000,
    text: 'Test your understanding of how Program 1 builds the prefix string.',
  },
]

export const exprProgramDuration = (b: ExprProgramBeat) => b.ms
