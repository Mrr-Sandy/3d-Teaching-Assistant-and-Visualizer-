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

export interface ExprTimeCodeBeat {
  id: string
  chapter: string
  question: string
  view: 'reading' | 'pops' | 'total' | 'solving' | 'space' | 'quiz'
  text: string
  ms: number
}

export const exprTimeCodeChapters = [
  '1. Reading',
  '2. All pops',
  '3. Total 2n',
  '4. Solving',
  '5. Space',
  'Try it',
] as const

export const exprTimeCodeStory: ExprTimeCodeBeat[] = [
  {
    id: 'reading',
    chapter: '1. Reading',
    question: 'Why is reading the expression O(n)?',
    view: 'reading',
    ms: 4800,
    text: 'One outer for loop scans all n signs from left to right. Each sign is visited once, so reading takes O of n time.',
  },
  {
    id: 'pops',
    chapter: '2. All pops',
    question: 'Why is the inner while loop NOT n × n?',
    view: 'pops',
    ms: 5400,
    text: 'Every operator enters the stack once and leaves at most once. Across the entire run, all pops combined are at most n — so pops take O of n, not n squared.',
  },
  {
    id: 'total',
    chapter: '3. Total 2n',
    question: 'How do reads and pops add up?',
    view: 'total',
    ms: 5400,
    text: 'n reads plus at most n pops equals 2n steps total. Dropping the constant 2 gives O of n overall — far smaller than n times n.',
  },
  {
    id: 'solving',
    chapter: '4. Solving',
    question: 'What is the time to solve a postfix expression?',
    view: 'solving',
    ms: 5200,
    text: 'Solving postfix uses one single loop. Each sign does the same tiny constant work — push a number, or pop two and push the answer — giving O of n.',
  },
  {
    id: 'space',
    chapter: '5. Space',
    question: 'How much extra space does the stack need?',
    view: 'space',
    ms: 5200,
    text: 'In the worst case, the stack holds up to n signs before popping them. That means extra space complexity is also O of n.',
  },
  {
    id: 'quiz',
    chapter: 'Try it',
    question: 'Quick check: why is infix-to-postfix O(n) despite the inner while loop?',
    view: 'quiz',
    ms: 5000,
    text: 'Test your understanding of why the nested while loop still runs in linear time.',
  },
]

export const exprTimeCodeDuration = (b: ExprTimeCodeBeat) => b.ms
