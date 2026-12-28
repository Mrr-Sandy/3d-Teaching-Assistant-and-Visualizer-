export const pointerNumChapters = [
  'int a = 10',
  'int *p',
  'p = &a',
  'Read *p',
  '*p = 20',
  'Print a',
  'Try it',
] as const

export type PointerNumBeat = {
  chapter: (typeof pointerNumChapters)[number]
  view: string
  stepIdx: number | 'quiz'
  question: string
  text: string
}

export const pointerNumStory: PointerNumBeat[] = [
  {
    chapter: 'int a = 10',
    view: 'step0',
    stepIdx: 0,
    question: 'What does int a = 10 create in memory?',
    text: 'C makes a box named a at address 2000 and stores 10 inside it.',
  },
  {
    chapter: 'int *p',
    view: 'step1',
    stepIdx: 1,
    question: 'What does int *p declare?',
    text: 'p is also a box, say at address 3000, but star tells C that p will store an address.',
  },
  {
    chapter: 'p = &a',
    view: 'step2',
    stepIdx: 2,
    question: 'What happens when we run p = &a?',
    text: 'Ampersand a gives 2000, so p stores 2000 and points straight to a.',
  },
  {
    chapter: 'Read *p',
    view: 'step3',
    stepIdx: 3,
    question: 'What does printf("%d ", *p) print?',
    text: 'Star p follows the address 2000 stored in p, reads 10 from box a, and prints 10.',
  },
  {
    chapter: '*p = 20',
    view: 'step4',
    stepIdx: 4,
    question: 'What changes when we write *p = 20?',
    text: 'Because p holds 2000, star p = 20 goes to box 2000 and changes its value from 10 to 20.',
  },
  {
    chapter: 'Print a',
    view: 'step5',
    stepIdx: 5,
    question: 'What does printf("%d ", a) print now?',
    text: 'It prints 20, because a and star p refer to the exact same box at 2000.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    stepIdx: 'quiz',
    question: 'Quick check: after *p = 20, what is a?',
    text: 'Pause and try it yourself. If p points to a and we run star p equals 20, what does a print?',
  },
]

export const pointerNumDuration = (beat: PointerNumBeat) =>
  beat.stepIdx === 'quiz' ? 6200 : Math.max(4400, Math.round(beat.text.split(/\s+/).length * 420))
