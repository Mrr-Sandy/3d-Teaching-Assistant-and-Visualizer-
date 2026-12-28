export interface ExprProgram2Beat {
  id: string
  chapter: string
  question: string
  view: 'stack' | 'post' | 'order' | 'pre' | 'output' | 'quiz'
  text: string
  ms: number
}

export const exprProgram2Chapters = [
  '1. Stack & ALU',
  '2. evalPost()',
  '3. Pop order',
  '4. evalPre()',
  '5. Output',
  'Try it',
] as const

export const exprProgram2Story: ExprProgram2Beat[] = [
  {
    id: 'stack',
    chapter: '1. Stack & ALU',
    question: 'What does Program 2 store on the stack?',
    view: 'stack',
    ms: 4600,
    text: 'Program 2 uses an integer stack st of size 50 to hold numbers, and a helper apply that computes a operator b.',
  },
  {
    id: 'post',
    chapter: '2. evalPost()',
    question: 'How does evalPost("532*+4-") reach 7?',
    view: 'post',
    ms: 5600,
    text: 'Scanning left to right, digits push onto the stack. Star multiplies 3 and 2 to get 6, plus adds 5 and 6 to get 11, and minus subtracts 4 to leave 7.',
  },
  {
    id: 'order',
    chapter: '3. Pop order',
    question: 'Why does pop order flip between postfix and prefix?',
    view: 'order',
    ms: 5400,
    text: 'In postfix, the second popped value is a and the first is b. In prefix, scanning from the right means the first popped value is a and the second is b.',
  },
  {
    id: 'pre',
    chapter: '4. evalPre()',
    question: 'How does evalPre("-+5*324") also give 7?',
    view: 'pre',
    ms: 5200,
    text: 'Reading right to left pushes 4, 2, and 3, multiplies 3 by 2 to get 6, adds 5 and 6 for 11, and subtracts 4 to return 7.',
  },
  {
    id: 'output',
    chapter: '5. Output',
    question: 'What does main() print?',
    view: 'output',
    ms: 4400,
    text: 'Both evalPost and evalPre evaluate the same math, so main prints 7 and 7.',
  },
  {
    id: 'quiz',
    chapter: 'Try it',
    question: 'Quick check: in evalPost, if you pop 4 then 11 for "-", what is computed?',
    view: 'quiz',
    ms: 5000,
    text: 'Test the postfix pop order rule.',
  },
]

export const exprProgram2Duration = (b: ExprProgram2Beat) => b.ms
