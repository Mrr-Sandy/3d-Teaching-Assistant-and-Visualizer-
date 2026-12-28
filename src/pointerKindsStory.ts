export const pointerKindsChapters = [
  'NULL',
  'Wild',
  'Dangling',
  'Void',
  'Double',
  'Try it',
] as const

export type PointerKindsBeat = {
  chapter: (typeof pointerKindsChapters)[number]
  view: 'null' | 'wild' | 'dangling' | 'void' | 'double' | 'quiz'
  question: string
  text: string
}

export const pointerKindsStory: PointerKindsBeat[] = [
  {
    chapter: 'NULL',
    view: 'null',
    question: 'What is a NULL pointer?',
    text: 'A NULL pointer points to nothing at all. Setting an unused pointer to NULL makes it safe to check before using it.',
  },
  {
    chapter: 'Wild',
    view: 'wild',
    question: 'Why is a wild pointer dangerous?',
    text: 'A wild pointer was never given an address, so it may point anywhere in memory by accident.',
  },
  {
    chapter: 'Dangling',
    view: 'dangling',
    question: 'What is a dangling pointer?',
    text: 'A dangling pointer still keeps an old address even after that memory has been freed and is gone.',
  },
  {
    chapter: 'Void',
    view: 'void',
    question: 'What makes a void pointer special?',
    text: 'A void pointer is a universal pointer that can hold the address of any type, as long as we cast it before reading.',
  },
  {
    chapter: 'Double',
    view: 'double',
    question: 'What is a double pointer?',
    text: 'A double pointer stores the address of another pointer, creating a two-step chain from q to p to the value.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: which pointer is safe when empty?',
    text: 'Pause and try it yourself. When a pointer has nothing to point to, which value makes it safe to check?',
  },
]

export const pointerKindsDuration = (beat: PointerKindsBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))
