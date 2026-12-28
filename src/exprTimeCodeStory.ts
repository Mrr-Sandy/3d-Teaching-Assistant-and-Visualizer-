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
