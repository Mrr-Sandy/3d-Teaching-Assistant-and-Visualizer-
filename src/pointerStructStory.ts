export const pointerStructChapters = [
  'Structure',
  'Pointer vs Struct',
  'Pointer to Struct',
  'Two parts',
  'Chain',
  'Try it',
] as const

export type PointerStructBeat = {
  chapter: (typeof pointerStructChapters)[number]
  view: 'struct' | 'compare' | 'pointer' | 'parts' | 'chain' | 'quiz'
  question: string
  text: string
}

export const pointerStructStory: PointerStructBeat[] = [
  {
    chapter: 'Structure',
    view: 'struct',
    question: 'What is a structure?',
    text: 'A structure keeps different values together inside one divided box. Here one box holds a number and an address side by side.',
  },
  {
    chapter: 'Pointer vs Struct',
    view: 'compare',
    question: 'How is a pointer different from a structure?',
    text: 'A pointer only stores one address to point somewhere else. A structure groups multiple values together inside one box.',
  },
  {
    chapter: 'Pointer to Struct',
    view: 'pointer',
    question: 'How does a pointer connect to a structure?',
    text: 'Pointer p stores 2000, the address of the whole structure box, so p takes us straight to that box.',
  },
  {
    chapter: 'Two parts',
    view: 'parts',
    question: 'What do the two parts inside the structure hold?',
    text: 'The first part holds the data value 10, and the second part holds 3120, the address of another structure box.',
  },
  {
    chapter: 'Chain',
    view: 'chain',
    question: 'How do structure boxes link together?',
    text: 'Because the second part holds an address, one structure box points to the next one. This is how a linked list is made.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Quick check: structure vs pointer?',
    text: 'Pause and try it yourself. Which one groups different values together in one box, instead of only storing an address?',
  },
]

export const pointerStructDuration = (beat: PointerStructBeat) =>
  beat.view === 'quiz' ? 6200 : Math.max(4600, Math.round(beat.text.split(/\s+/).length * 420))
