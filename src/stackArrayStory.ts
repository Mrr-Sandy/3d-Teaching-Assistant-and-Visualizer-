export const stackArrayChapters = [
  'One name',
  'Index 0..4',
  'Side by side',
  'Direct jump',
  'Fixed size',
  'Try it',
] as const

export type StackArrayBeat = {
  chapter: (typeof stackArrayChapters)[number]
  view: 'name' | 'index' | 'side' | 'jump' | 'fixed' | 'quiz'
  question: string
  text: string
}

export const stackArrayStory: StackArrayBeat[] = [
  {
    chapter: 'One name',
    view: 'name',
    question: 'What is an array?',
    text: 'An array stores many values of the same type together under one name, like five student marks inside a.',
  },
  {
    chapter: 'Index 0..4',
    view: 'index',
    question: 'How do we pick one box in the array?',
    text: 'Each box has a position number called its index. In C, indexing starts at 0, so a[0] is first and a[4] is last.',
  },
  {
    chapter: 'Side by side',
    view: 'side',
    question: 'How are array boxes kept in memory?',
    text: 'All boxes sit side by side in memory, so their addresses go up by the exact same step every time: 1000, 1004, 1008, 1012, 1016.',
  },
  {
    chapter: 'Direct jump',
    view: 'jump',
    question: 'Why is reading a[3] so fast?',
    text: 'Because boxes sit side by side, C calculates 1000 plus 3 times 4 equals 1012 and jumps straight to a[3] without checking earlier boxes.',
  },
  {
    chapter: 'Fixed size',
    view: 'fixed',
    question: 'What does linear and fixed mean?',
    text: 'An array is linear because its items sit in one straight line, and its size is fixed—you cannot snap on a sixth box later.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: why can C jump straight to a[3]?',
    text: 'Pause and try it yourself. What allows C to reach a[3] directly without walking through a[0], a[1], and a[2]?',
  },
]

export const stackArrayDuration = (beat: StackArrayBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))
