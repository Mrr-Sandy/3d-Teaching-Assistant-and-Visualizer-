export interface StudentRecord {
  roll: number
  name: string
  fullName: string
  marks: number
}

export const registerRecords: readonly StudentRecord[] = [
  { roll: 1, name: 'Ravi', fullName: 'Ravi Sharma', marks: 72 },
  { roll: 2, name: 'Asha', fullName: 'Asha Verma', marks: 91 },
  { roll: 3, name: 'Kabir', fullName: 'Kabir Rao', marks: 64 },
]

export const duplicateRegister: readonly StudentRecord[] = [
  ...registerRecords,
  { roll: 4, name: 'Asha', fullName: 'Asha Nair', marks: 85 },
]

export function findByField(
  rows: readonly StudentRecord[],
  field: 'roll' | 'name' | 'marks',
  value: number | string,
) {
  return rows.filter((row) => row[field] === value)
}

export const wordsChapters = ['Item', 'Field', 'Record', 'File', 'Key', 'Try it'] as const

export type WordsBeat = {
  chapter: (typeof wordsChapters)[number]
  view: 'item' | 'split' | 'field' | 'record' | 'file' | 'duplicate' | 'quiz'
  question: string
  text: string
}

export const wordsStory: WordsBeat[] = [
  {
    chapter: 'Item',
    view: 'item',
    question: 'What is a single value in this table?',
    text: 'This register stores the marks of three students. Any single value inside it, like 91, is called a data item.',
  },
  {
    chapter: 'Item',
    view: 'split',
    question: 'Which value can we divide into smaller parts?',
    text: '91 cannot be split into smaller fields, so it is an elementary item. A full name like Asha Verma splits into first and last name, so it is a group item.',
  },
  {
    chapter: 'Field',
    view: 'field',
    question: 'What does one vertical column represent?',
    text: 'Every value in the Marks column describes the same property for each student. One column of a table is a field, or attribute.',
  },
  {
    chapter: 'Record',
    view: 'record',
    question: 'What does one horizontal row hold?',
    text: 'Row 2 keeps Roll 2, Asha, and 91 together. One complete row is a record, and the student it describes is the entity.',
  },
  {
    chapter: 'File',
    view: 'file',
    question: 'What do all the records make together?',
    text: 'When we collect all student records in one table, the entire collection is called a file.',
  },
  {
    chapter: 'Key',
    view: 'duplicate',
    question: 'Two students are named Asha. Who is Roll 2?',
    text: 'Searching by Name matches both Roll 2 and Roll 4. Roll numbers never repeat, so Roll finds one exact record. That unique field is the primary key.',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'Which field is a primary key?',
    text: 'Two students can share a name or score the same marks. Choose the field that always identifies one exact record.',
  },
]

export const wordsDuration = (beat: WordsBeat) =>
  Math.max(5000, beat.text.split(/\s+/).length * 345 + 850)
