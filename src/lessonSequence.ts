import type { SlideMeta } from './lessonPrimitives'

// Keep the HTML lesson indices stable for the editable examples and their step history.
export const VIDEO = -1
export const EXPLORE = -2
export function lessonSequence(original: SlideMeta[], explore = true) {
  const [idea, ...rest] = original.map((slide, id) => ({ ...slide, id }))
  return [
    { ...idea, n: 'Idea' },
    { n: 'Video', max: 0, id: VIDEO },
    ...(explore ? [{ n: 'Explore', max: 0, id: EXPLORE }] : []),
    ...rest,
  ]
}
