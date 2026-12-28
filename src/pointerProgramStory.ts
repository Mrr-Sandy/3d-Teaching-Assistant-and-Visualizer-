export const pointerProgramChapters = [
  'Setup',
  'Read & write *p',
  'Array jump',
  'Swap m & n',
  'Try it',
] as const

export type PointerProgramBeat = {
  chapter: (typeof pointerProgramChapters)[number]
  view: 'setup' | 'update' | 'array' | 'swap' | 'quiz'
  question: string
  text: string
}

export const pointerProgramStory: PointerProgramBeat[] = [
  {
    chapter: 'Setup',
    view: 'setup',
    question: 'What does main set up at the start?',
    text: 'main creates integers a equals 10, m equals 10, n equals 20, a four-item array b, and one pointer p.',
  },
  {
    chapter: 'Read & write *p',
    view: 'update',
    question: 'What do the first two prints output?',
    text: 'p points to a, prints 10, changes star p to 20, and prints a again as 20.',
  },
  {
    chapter: 'Array jump',
    view: 'array',
    question: 'What does moving p along array b print?',
    text: 'p starts at b, steps forward by one to 10, and star p plus 2 reads two slots ahead to print 20.',
  },
  {
    chapter: 'Swap m & n',
    view: 'swap',
    question: 'What does swap(&m, &n) print at the end?',
    text: 'Passing the addresses of m and n exchanges their values, so main prints 20 and 10 at the end.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: what is the full program output?',
    text: 'Pause and check the final two numbers printed after swap(&m, &n) runs.',
  },
]

export const pointerProgramDuration = (beat: PointerProgramBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))
