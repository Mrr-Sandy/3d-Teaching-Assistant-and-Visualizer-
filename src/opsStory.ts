export interface OpsItem {
  id: string
  label: number
}

export const baseItems: readonly OpsItem[] = [
  { id: 'v7', label: 7 },
  { id: 'v3', label: 3 },
  { id: 'v9', label: 9 },
  { id: 'v5', label: 5 },
]

export function searchItems(items: readonly OpsItem[], target: number) {
  for (let i = 0; i < items.length; i++) {
    if (items[i].label === target) return i
  }
  return -1
}

export function insertItemAt(items: readonly OpsItem[], index: number, next: OpsItem) {
  const clamped = Math.max(0, Math.min(items.length, index))
  return [...items.slice(0, clamped), next, ...items.slice(clamped)]
}

export function deleteItemAt(items: readonly OpsItem[], index: number) {
  if (index < 0 || index >= items.length) return [...items]
  return [...items.slice(0, index), ...items.slice(index + 1)]
}

export function sortItems(items: readonly OpsItem[]) {
  return [...items].sort((a, b) => a.label - b.label)
}

export function mergeSorted(a: readonly number[], b: readonly number[]) {
  const out: number[] = []
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) out.push(a[i++])
    else out.push(b[j++])
  }
  while (i < a.length) out.push(a[i++])
  while (j < b.length) out.push(b[j++])
  return out
}

export const insertedItems = insertItemAt(baseItems, 2, { id: 'v8', label: 8 })
export const deletedItems = deleteItemAt(baseItems, 2)
export const sortedItems = sortItems(baseItems)
export const leftSorted = [3, 7] as const
export const rightSorted = [5, 9] as const
export const mergedResult = mergeSorted(leftSorted, rightSorted)

export const opsChapters = [
  'Traverse',
  'Search',
  'Insert',
  'Delete',
  'Sort',
  'Merge',
  'Try it',
] as const

export type OpsBeat = {
  chapter: (typeof opsChapters)[number]
  view: 'traverse' | 'search' | 'insert' | 'delete' | 'sort' | 'merge' | 'quiz'
  question: string
  text: string
}

export const opsStory: OpsBeat[] = [
  {
    chapter: 'Traverse',
    view: 'traverse',
    question: 'How do we visit every item once?',
    text: 'Traversing walks through the list from index 0 to index 3, visiting 7, 3, 9, and 5 in order without changing them.',
  },
  {
    chapter: 'Search',
    view: 'search',
    question: 'Where is 9 in the list?',
    text: 'Searching checks each slot until it finds 9 at index 2. Once the target matches, the search stops.',
  },
  {
    chapter: 'Insert',
    view: 'insert',
    question: 'How do we insert 8 at index 2?',
    text: 'To insert 8 without overwriting 9, items 9 and 5 shift one slot right first, opening index 2 for 8.',
  },
  {
    chapter: 'Delete',
    view: 'delete',
    question: 'What happens when we delete 9?',
    text: 'Removing 9 from index 2 leaves a gap, so 5 shifts left to keep the remaining items contiguous.',
  },
  {
    chapter: 'Sort',
    view: 'sort',
    question: 'How do we keep the marks in order?',
    text: 'Sorting rearranges the same items into ascending order: 3, 5, 7, and 9.',
  },
  {
    chapter: 'Merge',
    view: 'merge',
    question: 'How do we combine two sorted lists?',
    text: 'Merging compares the front of [3, 7] and [5, 9], picking the smaller value each step to form [3, 5, 7, 9].',
  },
  {
    chapter: 'Try it',
    view: 'quiz',
    question: 'What must happen before inserting 8 at index 2?',
    text: 'Think about [7, 3, 9, 5]. Choose what happens to 9 and 5 so no existing mark is lost.',
  },
]

export const opsDuration = (beat: OpsBeat) =>
  Math.max(5000, beat.text.split(/\s+/).length * 345 + 850)
