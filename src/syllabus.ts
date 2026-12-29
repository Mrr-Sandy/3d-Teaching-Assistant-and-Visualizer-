import { type Model, type Op, names } from './catalog'
export type Topic = {
  lessonId?: number
  unitOneTopic?: number
  unitOnePart?: "dma" | "linked"
  title: string
  model: Model
  subtopics: string[]
  op?: Op
  variant?: boolean
}
export type Course = { title: string; units: { title: string; topics: Topic[] }[] }
export const example = `Data Structures and Algorithms
Unit 1: Arrays, Searching, Sorting
Unit 2: Linked Lists, Stacks and Queues
Unit 3: Trees, Graphs`
const keys: [RegExp, Model, string, Op?][] = [
  [/\barrays?\b/i, 'Arrays', 'Arrays'],
  [/\bsearching\b|\b(linear|binary) search\b(?! trees?)/i, 'Arrays', 'Searching', 'search'],
  [/\bsorting\b|\b(bubble|insertion|selection) sort\b/i, 'Arrays', 'Sorting', 'bubble'],
  [/\blinked lists?\b/i, 'Linked lists', 'Linked lists'],
  [/\bstacks?\b/i, 'Stacks', 'Stacks'],
  [/\bqueues?\b/i, 'Queues', 'Queues'],
  [/\btrees?\b|\bBST\b/i, 'Trees', 'Trees'],
  [/\bgraphs?\b|\bBFS\b|\bDFS\b/i, 'Graphs', 'Graphs'],
]
const alias: Record<string, Op> = {
  BFS: 'bfs',
  DFS: 'dfs',
  'Linear search': 'search',
  'Binary search': 'binary',
  'Insertion sort': 'insertion',
  'Selection sort': 'selection',
  'Bubble sort': 'bubble',
}
export type Extractor = (text: string) => Course
export const extract: Extractor = (text) => {
  const parts = text.trim().split(/(?=\b(?:unit|module)\s*[-.:]?\s*(?:\d+|[IVX]+)\b)/gi)
  const header = /^(unit|module)\s*[-.:]?\s*(\d+|[IVX]+)\b/i
  let title = 'DSA'
  if (parts.length > 1 && !header.test(parts[0]))
    title =
      parts
        .shift()!
        .trim()
        .split('\n')[0]
        .replace(/^(subject|course)\s*[:-]\s*/i, '') || title
  else if (
    parts.length === 1 &&
    /\n/.test(text) &&
    !header.test(parts[0]) &&
    !keys.some(([re]) => re.test(parts[0].split('\n')[0]))
  ) {
    const lines = parts[0].split('\n')
    title = lines.shift()!.replace(/^(subject|course)\s*[:-]\s*/i, '')
    parts[0] = lines.join('\n')
  }
  const units: Course['units'] = []
  for (const part of parts) {
    const match = part.match(header),
      topics: Topic[] = []
    const fragments = part
      .replace(header, '')
      .split(/[,;\n•]|\s+and\s+(?=(?:stacks?|queues?|graphs?|trees?|arrays?|sorting|searching)\b)/i)
    for (const raw of fragments) {
      const frag = raw.replace(/^[\s.\d:–—)-]+/, '').trim()
      if (!frag) continue
      const hits = keys
        .filter(([re]) => re.test(frag))
        .sort(([a], [b]) => frag.search(a) - frag.search(b))
      const sub = /binary search trees?/i.test(frag)
        ? undefined
        : Object.keys(alias).find((x) => frag.toLowerCase().includes(x.toLowerCase()))
      for (const [re, model, label, op] of hits) {
        const found = topics.find((t) => t.title === label)
        const topic: Topic = found ?? {
          title: label,
          model,
          subtopics: [],
          op: sub && hits.length === 1 ? alias[sub] : op,
          variant: /doubly|binary search tree|BST/i.test(frag),
        }
        if (!found) topics.push(topic)
        if (found && /doubly|binary search tree|BST/i.test(frag)) found.variant = true
        const detail =
          hits.length === 1
            ? frag
                .replace(re, '')
                .replace(/^[\s:–—()-]+/, '')
                .trim()
            : ''
        const description =
          sub || (/^(binary search trees?|BST|doubly linked lists?)$/i.test(frag) ? frag : detail)
        if (description && !topic.subtopics.includes(description)) topic.subtopics.push(description)
      }
      if (!hits.length) {
        const last = topics.at(-1)
        if (
          last &&
          (raw.match(/^\s{2,}/) ||
            /^(travers|insert|delet|updat|push|pop|peek|enque|deque|inorder|preorder|postorder)/i.test(
              frag,
            ))
        )
          last.subtopics.push(frag)
        else topics.push({ title: frag, model: 'Notes', subtopics: [] })
      }
    }
    if (topics.length)
      units.push({
        title: match
          ? `${match[1].toLowerCase() === 'unit' ? 'Unit' : 'Module'} ${match[2].toUpperCase()}`
          : 'Unit 1',
        topics,
      })
  }
  if (!units.length) throw Error('No topics found. Add a unit and topic to the outline.')
  return { title, units }
}
export const basicUnitNames = [
  'Arrays, searching & sorting',
  'Linked lists, stacks & queues',
  'Trees & graphs',
  'Coming soon',
  'Coming soon',
]
const baseBasic = extract(example)
export const initial: Course = {
  title: 'Basic DSA',
  units: [
    ...baseBasic.units,
    { title: 'Unit 4', topics: [{ title: 'Coming soon', model: 'Notes', subtopics: [] }] },
    { title: 'Unit 5', topics: [{ title: 'Coming soon', model: 'Notes', subtopics: [] }] },
  ],
}
export function isBasicCourse(course: Course) {
  return (
    course.title === 'Basic DSA' ||
    (course.title === 'DSA' &&
      !!course.units[0]?.topics.some((t) => t.title === 'Arrays' && t.model === 'Arrays'))
  )
}
export function upgradeBasicCourse(course: Course): Course {
  if (!isBasicCourse(course)) return course
  const isLegacy = course.title === 'DSA'
  const needsUnits =
    course.units.length === 3 &&
    course.units[0]?.title === 'Unit 1' &&
    course.units[1]?.title === 'Unit 2' &&
    course.units[2]?.title === 'Unit 3'
  if (!isLegacy && !needsUnits) return course
  return {
    ...course,
    title: 'Basic DSA',
    units: needsUnits ? [...course.units, ...initial.units.slice(3)] : course.units,
  }
}
export const operationFrom = (s: string) =>
  alias[s] ||
  (Object.entries(names).find(([, n]) => n.toLowerCase() === s.toLowerCase())?.[0] as Op | undefined)
export async function readOutline(file: File) {
  if (file.size > 15_000_000) throw Error('Please choose a file smaller than 15 MB.')
  let text = ''
  if (/\.pdf$/i.test(file.name)) {
    const pdf = await import('pdfjs-dist')
    pdf.GlobalWorkerOptions.workerSrc = (
      await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
    ).default
    const task = pdf.getDocument({ data: await file.arrayBuffer() })
    try {
      const doc = await task.promise
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i)
        text +=
          (await page.getTextContent()).items
            .map((v) => ('str' in v ? v.str + (v.hasEOL ? '\n' : ' ') : ''))
            .join('') + '\n'
      }
    } finally {
      await task.destroy()
    }
  } else if (/\.docx$/i.test(file.name)) {
    const { unzipSync, strFromU8 } = await import('fflate')
    const xml = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: (f) => f.name === 'word/document.xml' && f.originalSize < 20_000_000,
    })['word/document.xml']
    if (!xml) throw Error('Cannot read the Word document.')
    const doc = new DOMParser().parseFromString(strFromU8(xml), 'application/xml')
    text = Array.from(doc.getElementsByTagNameNS('*', 'p'), (p) => p.textContent).join('\n')
  } else text = await file.text()
  if (!text.trim()) throw Error('No selectable text found. Paste the outline instead.')
  return text
}
