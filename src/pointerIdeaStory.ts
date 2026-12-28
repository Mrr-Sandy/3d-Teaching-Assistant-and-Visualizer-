export const pointerIdeaChapters = [
  'Memory boxes',
  'Normal variable',
  'Pointer',
  'Analogy',
  'Operators',
  'Try it',
] as const

export type PointerIdeaBeat = {
  chapter: (typeof pointerIdeaChapters)[number]
  view: 'boxes' | 'variable' | 'pointer' | 'analogy' | 'operators' | 'quiz'
  question: string
  text: string
}

export const pointerIdeaStory: PointerIdeaBeat[] = [
  {
    chapter: 'Memory boxes',
    view: 'boxes',
    question: 'How does computer memory look?',
    text: 'Computer memory is like a long row of boxes. Every box has its own unique number, and that number is called its address.',
  },
  {
    chapter: 'Normal variable',
    view: 'variable',
    question: 'What does a normal variable store?',
    text: 'When we write int a = 10, C picks a free box, say number 2000, and keeps 10 inside it. So a normal variable stores a value.',
  },
  {
    chapter: 'Pointer',
    view: 'pointer',
    question: 'What does a pointer store instead?',
    text: 'A pointer is a variable that stores the address of another variable. Here p is at 3000 and stores 2000, so p takes us to a.',
  },
  {
    chapter: 'Analogy',
    view: 'analogy',
    question: 'How can we picture this in real life?',
    text: 'It is like a room number written on a slip of paper. The paper is not the room itself, but reading it helps you reach the room.',
  },
  {
    chapter: 'Operators',
    view: 'operators',
    question: 'Which two signs connect a variable and a pointer?',
    text: 'We use two operators: ampersand gives the address of a variable, and star goes to the address stored inside a pointer to read its value.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: if p holds 2000, what is *p?',
    text: 'Pause and try it yourself. If a holds 10 at address 2000 and p stores 2000, what does star p give you?',
  },
]

export const pointerIdeaDuration = (beat: PointerIdeaBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 430))
