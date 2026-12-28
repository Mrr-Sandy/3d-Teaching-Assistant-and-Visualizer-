export const stackTimeCodeChapters = [
  'Push · O(1)',
  'Pop & Peek · O(1)',
  'Print all · O(n)',
  'Space · O(n) vs O(1)',
  'Try it',
] as const

export type StackTimeCodeBeat = {
  chapter: (typeof stackTimeCodeChapters)[number]
  view: 'push' | 'pop' | 'print' | 'space' | 'quiz'
  question: string
  text: string
}

export const stackTimeCodeStory: StackTimeCodeBeat[] = [
  {
    chapter: 'Push · O(1)',
    view: 'push',
    question: 'Why does Push take O(1) constant time?',
    text: 'Push has no loop. Whether the stack holds 4 items or 1000 items, it runs the same few lines once at top.',
  },
  {
    chapter: 'Pop & Peek · O(1)',
    view: 'pop',
    question: 'Why do Pop and Peek also take O(1) time?',
    text: 'Pop and Peek have no loop either. Each one only touches the single box at top, taking one constant step.',
  },
  {
    chapter: 'Print all · O(n)',
    view: 'print',
    question: 'Why does Print all take O(n) time?',
    text: 'Printing all items uses a loop that visits every box from 0 up to top, so n items take n steps.',
  },
  {
    chapter: 'Space · O(n) vs O(1)',
    view: 'space',
    question: 'What is the difference between Space and Extra space?',
    text: 'The array itself stores n boxes, so total space is O(n). Push does not create a new array, so extra space is O(1).',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: which stack operation takes O(n) time?',
    text: 'Pause and try it yourself. Which operation must visit every item in the stack instead of just top?',
  },
]

export const stackTimeCodeDuration = (beat: StackTimeCodeBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))
