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
