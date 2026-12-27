export type ComplexityKind = 'O(1)' | 'O(n)' | 'O(n²)'

export function countSteps(kind: ComplexityKind, n: number): number {
  if (kind === 'O(1)') return 1
  if (kind === 'O(n)') return n
  return n * n
}

export const sampleSizes = [5, 100] as const

export const timeChapters = ['O(1)', 'O(n)', 'O(n²)', 'Cases', 'Try it'] as const

export type TimeBeat = {
  chapter: (typeof timeChapters)[number]
  view: 'constant' | 'linear' | 'quadratic' | 'cases' | 'quiz'
  question: string
  text: string
  code?: string
}

export const timeStory: TimeBeat[] = [
  {
    chapter: 'O(1)',
    view: 'constant',
    question: 'What happens when there is no loop?',
    code: 'return marks[0];',
    text: 'With no loop, the code runs 1 step for n = 5 and still 1 step for n = 100. We write this constant time as O(1).',
  },
  {
    chapter: 'O(n)',
    view: 'linear',
    question: 'How does one loop grow with n?',
    code: 'for (i = 0; i < n; i++) print(marks[i]);',
    text: 'One loop runs 5 steps for n = 5 and 100 steps for n = 100. Steps grow directly with n, which is O(n).',
  },
  {
    chapter: 'O(n²)',
    view: 'quadratic',
    question: 'What happens with a loop inside a loop?',
    code: 'for (i = 0; i < n; i++) for (j = 0; j < n; j++) ...',
    text: 'A nested loop runs 25 steps for n = 5, and jumps to 10,000 steps for n = 100. We write this as O(n²).',
  },
  {
    chapter: 'Cases',
    view: 'cases',
    question: 'Why do best, average, and worst cases differ?',
    text: 'Searching a list takes 1 check in the best case (first item), around half in the average case, and n checks in the worst case.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Does running faster change the step count?',
    text: 'Suppose an O(n) loop runs on a 2x faster computer. Does the number of steps it executes for n = 100 change?',
  },
]

export const timeDuration = (beat: TimeBeat) =>
  Math.max(5000, beat.text.split(/\s+/).length * 345 + 850)
