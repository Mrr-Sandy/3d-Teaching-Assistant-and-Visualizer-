export interface AlgoItem {
  id: string
  label: number
}

export const algoInput: readonly AlgoItem[] = [
  { id: 'a7', label: 7 },
  { id: 'a3', label: 3 },
  { id: 'a9', label: 9 },
  { id: 'a5', label: 5 },
]

export interface MaxStep {
  index: number
  value: number
  bestIndex: number
  bestValue: number
  updated: boolean
}

export function traceBiggest(items: readonly AlgoItem[]): MaxStep[] {
  if (items.length === 0) return []
  let bestIndex = 0
  let bestValue = items[0].label
  const steps: MaxStep[] = [
    { index: 0, value: items[0].label, bestIndex, bestValue, updated: true },
  ]
  for (let i = 1; i < items.length; i++) {
    const val = items[i].label
    const updated = val > bestValue
    if (updated) {
      bestIndex = i
      bestValue = val
    }
    steps.push({ index: i, value: val, bestIndex, bestValue, updated })
  }
  return steps
}

export const biggestTrace = traceBiggest(algoInput)

export const algoChapters = [
  'Idea',
  'Example',
  'Input & Output',
  'Definite & Finite',
  'Effective',
  'Try it',
] as const

export type AlgoBeat = {
  chapter: (typeof algoChapters)[number]
  view: 'pipeline' | 'trace' | 'io' | 'rules' | 'effective' | 'quiz'
  question: string
  text: string
  code?: string
}

export const algoStory: AlgoBeat[] = [
  {
    chapter: 'Idea',
    view: 'pipeline',
    question: 'What is an algorithm before we write code?',
    text: 'An algorithm is a clear step-by-step plan from input to output. We design the steps first, then write the C program.',
  },
  {
    chapter: 'Example',
    view: 'trace',
    question: 'How do we find the biggest number?',
    code: 'if (a[i] > biggest) biggest = a[i];',
    text: 'Start with 7 as biggest. Compare 3, 9, and 5 in turn. When 9 is larger than 7, update biggest to 9.',
  },
  {
    chapter: 'Input & Output',
    view: 'io',
    question: 'What goes in and what comes out?',
    text: 'A valid algorithm takes zero or more inputs, like [7, 3, 9, 5], and must produce at least one result, here 9.',
  },
  {
    chapter: 'Definite & Finite',
    view: 'rules',
    question: 'Why must steps be exact and stop?',
    text: 'Definiteness means each step has one exact meaning. Finiteness means the steps stop after checking all 4 items.',
  },
  {
    chapter: 'Effective',
    view: 'effective',
    question: 'Can you trace every step by hand?',
    code: '9 > 7 → true, keep 9',
    text: 'Effectiveness means every operation is basic enough to carry out with just pen and paper.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Which instruction breaks Definiteness?',
    text: 'Every algorithm step must have one exact meaning. Choose the instruction that is too vague to execute.',
  },
]

export const algoDuration = (beat: AlgoBeat) =>
  Math.max(5000, beat.text.split(/\s+/).length * 345 + 850)
