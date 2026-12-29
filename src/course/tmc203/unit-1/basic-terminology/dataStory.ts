export interface Student {
  id: string
  name: string
  mark: number
}

export const register: readonly Student[] = [
  { id: 'S1', name: 'Ravi', mark: 72 },
  { id: 'S2', name: 'Asha', mark: 91 },
  { id: 'S3', name: 'Kabir', mark: 64 },
]

export function scan(rows: readonly Student[], target: string) {
  const steps = []
  for (const [index, row] of rows.entries()) {
    const match = row.id === target
    steps.push({ index, match, checks: index + 1, row })
    if (match) break
  }
  return steps
}

export function correct(rows: readonly Student[], index: number, id: string, mark: number) {
  if (!Number.isInteger(index) || rows[index]?.id !== id)
    throw Error('Find the student again before updating.')
  if (!Number.isInteger(mark) || mark < 0 || mark > 100) throw Error('Use a whole mark from 0 to 100.')
  return rows.map((row, i) => (i === index ? { ...row, mark } : row))
}

export const target = register[1]
export const checks = scan(register, target.id)
export const slot = checks[checks.length - 1].index
export const updated = correct(register, slot, target.id, 95)
export const arrivals = ['A', 'B', 'C']
const queue = [...arrivals],
  stack = [...arrivals]
export const firstOut = queue.shift()
export const lastOut = stack.pop()

export const chapters = ['Data', 'Context', 'Search', 'Update', 'Structures', 'Try it'] as const
export type Beat = {
  chapter: (typeof chapters)[number]
  view:
    | 'marks'
    | 'names'
    | 'key'
    | 'scale'
    | 'scan'
    | 'locate'
    | 'edit'
    | 'predict'
    | 'remove'
    | 'tree'
    | 'quiz'
  question: string
  text: string
  code?: string
  check?: ReturnType<typeof scan>[number]
}

export const story: Beat[] = [
  {
    chapter: 'Data',
    view: 'marks',
    question: 'Who scored 91?',
    text: 'A teacher wrote three marks. These values are data. Can you tell who scored 91 from the numbers alone?',
  },
  {
    chapter: 'Context',
    view: 'names',
    question: 'What did the names change?',
    text: 'Follow the line from 91 to Asha. The marks stayed the same. With context, the data gives us information.',
  },
  {
    chapter: 'Context',
    view: 'key',
    question: 'What if two students share a name?',
    text: 'Each row is a record. Its fields describe one student. A unique student ID is a key, even when names or marks repeat.',
  },
  {
    chapter: 'Search',
    view: 'scale',
    question: 'How would you find S2 in 5,000 papers?',
    text: 'In an unsorted pile without an index, we may need to check all 5,000 records. Let’s try the search with just three.',
  },
  ...checks.map((check): Beat => ({
    chapter: 'Search',
    view: 'scan',
    check,
    question: 'Where is Asha’s record?',
    code: 'strcmp(students[' + check.index + '].id, "' + target.id + '") == 0',
    text: check.match
      ? 'The second ID matches. We started counting positions at zero, so ' +
        check.row.name +
        ' is at index ' +
        check.index +
        '. Remember that position.'
      : 'Start at index ' +
        check.index +
        '. ' +
        check.row.name +
        ' has ID ' +
        check.row.id +
        '. We need ' +
        target.id +
        ', so move to the next record.',
  })),
  {
    chapter: 'Update',
    view: 'locate',
    question: 'Do we need to search again?',
    text: 'The teacher corrects Asha’s mark to 95. We know her index and the rows have stayed in place. Which field should change?',
    code: 'students[' + slot + '].marks',
  },
  {
    chapter: 'Update',
    view: 'edit',
    question: 'Change one field. Keep the same student.',
    text:
      'Go straight to index ' +
      slot +
      '. Only the mark changes from ' +
      target.mark +
      ' to ' +
      updated[slot].mark +
      '. If records move, check the position again.',
    code: 'students[' + slot + '].marks = ' + updated[slot].mark + ';',
  },
  {
    chapter: 'Structures',
    view: 'predict',
    question: 'Same arrivals. Who leaves first?',
    text: 'A data structure organizes data for the operations we need. A, B and C arrive in order. Predict who leaves each structure first.',
  },
  {
    chapter: 'Structures',
    view: 'remove',
    question: 'The rule changes the result',
    text:
      'A queue serves ' +
      firstOut +
      ', the first arrival. A stack removes ' +
      lastOut +
      ', the last arrival. The same inputs give different results.',
  },
  {
    chapter: 'Structures',
    view: 'tree',
    question: 'How do we show who belongs where?',
    text: 'A tree connects a parent to its children. Follow the branches from the college to each department and its courses.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Which structure fits Undo?',
    text: 'You drew a circle, then a star. Undo should remove the star first. Choose the structure that takes the newest item first.',
  },
]
export const duration = (beat: Beat) => Math.max(5000, beat.text.split(/\s+/).length * 345 + 850)
export { phase } from '../../../../motion/geometry'
