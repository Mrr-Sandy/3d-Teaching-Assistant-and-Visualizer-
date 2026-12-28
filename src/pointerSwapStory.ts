export const pointerSwapChapters = [
  'm & n',
  'Send &m, &n',
  'Save in t',
  '*x = *y',
  '*y = t',
  'Swapped!',
  'Try it',
] as const

export type PointerSwapBeat = {
  chapter: (typeof pointerSwapChapters)[number]
  view: string
  stepIdx: number | 'quiz'
  question: string
  text: string
}

export const pointerSwapStory: PointerSwapBeat[] = [
  {
    chapter: 'm & n',
    view: 'step0',
    stepIdx: 0,
    question: 'What do we have in main before calling swap?',
    text: 'We have two variables in main: m holds 10 at address 2000, and n holds 20 at address 2004.',
  },
  {
    chapter: 'Send &m, &n',
    view: 'step1',
    stepIdx: 1,
    question: 'What does swap(&m, &n) pass to the function?',
    text: 'Instead of copying 10 and 20, we send their addresses. Pointer x gets 2000 and points to m; y gets 2004 and points to n.',
  },
  {
    chapter: 'Save in t',
    view: 'step2',
    stepIdx: 2,
    question: 'Why do we write int t = *x first?',
    text: 'Before overwriting m, we save its value 10 into a temporary variable t so it is not lost.',
  },
  {
    chapter: '*x = *y',
    view: 'step3',
    stepIdx: 3,
    question: 'What happens when *x = *y runs?',
    text: 'Star y reads 20 from n, and star x writes 20 directly into m at address 2000.',
  },
  {
    chapter: '*y = t',
    view: 'step4',
    stepIdx: 4,
    question: 'What happens when *y = t runs?',
    text: 'Now we copy the saved 10 from t into the box at 2004, so n becomes 10.',
  },
  {
    chapter: 'Swapped!',
    view: 'step5',
    stepIdx: 5,
    question: 'What does main print after swap finishes?',
    text: 'main prints 20 and 10. Because swap used pointers, it changed the real m and n in main.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    stepIdx: 'quiz',
    question: 'Quick check: what if we passed values instead of addresses?',
    text: 'Pause and try it yourself. If we wrote swap(m, n) without ampersand, what would m and n be in main?',
  },
]

export const pointerSwapDuration = (beat: PointerSwapBeat) =>
  beat.stepIdx === 'quiz' ? 6400 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))
