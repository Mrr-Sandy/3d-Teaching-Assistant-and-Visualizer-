export const typesChapters = [
  'Primitive',
  'Non-primitive',
  'Linear',
  'Non-linear',
  'Static vs Dynamic',
  'Try it',
] as const

export type TypesBeat = {
  chapter: (typeof typesChapters)[number]
  view: 'primitive' | 'non-primitive' | 'linear' | 'non-linear' | 'memory' | 'quiz'
  question: string
  text: string
  code?: string
}

export const primitiveTypes = ['int', 'char', 'float', 'pointer'] as const
export const linearTypes = ['array', 'stack', 'queue', 'linked list'] as const
export const nonLinearTypes = ['tree', 'graph'] as const
export const sampleMarks = [72, 91, 64] as const

export function classifyStructure(name: string): 'primitive' | 'linear' | 'non-linear' {
  if ((primitiveTypes as readonly string[]).includes(name)) return 'primitive'
  if ((linearTypes as readonly string[]).includes(name)) return 'linear'
  return 'non-linear'
}

export const typesStory: TypesBeat[] = [
  {
    chapter: 'Primitive',
    view: 'primitive',
    question: 'Does C already give us this type?',
    code: 'int mark = 91;',
    text: 'Primitive types like int, char, float, and pointer come built into C. One variable holds one single value.',
  },
  {
    chapter: 'Non-primitive',
    view: 'non-primitive',
    question: 'How do we store many values together?',
    code: 'int marks[3] = {72, 91, 64};',
    text: 'Non-primitive structures are built by joining primitive types. One structure can organize many values at once.',
  },
  {
    chapter: 'Linear',
    view: 'linear',
    question: 'What makes a structure linear?',
    text: 'In linear structures like arrays, stacks, queues, and linked lists, items follow one after another in a single sequence.',
  },
  {
    chapter: 'Non-linear',
    view: 'non-linear',
    question: 'What if one item connects to many?',
    text: 'In non-linear structures like trees and graphs, one item can branch to several items instead of sitting in one line.',
  },
  {
    chapter: 'Static vs Dynamic',
    view: 'memory',
    question: 'Can the structure grow while running?',
    text: 'An array has a fixed size, so it is static. A linked list allocates new nodes as needed, so it is dynamic.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Which structure grows as students arrive?',
    text: 'You do not know how many students will join today. Choose the non-primitive structure that grows dynamically at runtime.',
  },
]

export const typesDuration = (beat: TypesBeat) =>
  Math.max(5000, beat.text.split(/\s+/).length * 345 + 850)
