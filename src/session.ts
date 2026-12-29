import { definition, hasCombinedTopics, upgradeCourse } from './tmcCourse'
import { z } from 'zod'
import { linePosition } from './algorithms'
import { initial, upgradeBasicCourse, type Topic } from './syllabus'
import { capacity, modes, models, names, type Op } from './catalog'

const n = z.number(),
  integer = z.int().min(-999).max(999),
  id = z.int().nonnegative()
const op = z.enum(Object.keys(names) as [Op, ...Op[]])
const model = z.enum(models)
const course = z.object({
  title: z.string(),
  units: z
    .array(
      z.object({
        title: z.string(),
        topics: z
          .array(
            z
              .object({
                title: z.string(),
                model,
                lessonId: z
                  .int()
                  .nonnegative()
                  .refine((id) => !!definition(id))
                  .optional(),
                unitOnePart: z.enum(['dma', 'linked']).optional(),
                unitOneTopic: z.int().min(0).max(13).optional(),
                subtopics: z.string().array(),
                op: op.optional(),
                variant: z.boolean().optional(),
              })
              .refine((t) => !t.op || modes[t.model].some((o) => o === t.op)),
          )
          .min(1),
      }),
    )
    .min(1),
})
const point = z.tuple([n, n])
const mark = z.object({
  layer: z.enum(['scene', 'pad']),
  type: z.string(),
  color: z.string().regex(/^#[\da-f]{6}$/i),
  size: n.positive(),
  x: n,
  y: n,
  w: n.positive(),
  h: n.positive(),
  pts: point.array().min(2).optional(),
  text: z.string().optional(),
  angle: n.optional(),
})
export type Mark = z.infer<typeof mark>
export type Layer = Mark['layer']
export type Point = [number, number]
const view = z.object({ zoom: n.min(0.25).max(4), x: n, y: n })
const board = z
  .object({
    exercise: z
      .object({ source: z.string().max(400), variant: z.string().max(32), step: id })
      .optional(),
    a: integer.array(),
    op,
    model,
    value: integer,
    target: integer,
    index: id,
    variant: z.boolean(),
    edges: z.array(z.tuple([id, id])),
    marks: mark.array(),
    pos: id,
    angle: n.min(-0.94).max(0.94),
    tilt: n.min(-0.78).max(0.78),
    scene: view,
    pad: view,
    depth: z.boolean(),
    indices: z.boolean(),
    addresses: z.boolean(),
    enabled: z.boolean(),
    showCode: z.boolean().optional(),
    reference: z.boolean().optional(),
    lineSteps: z.boolean().optional(),
  })
  .refine(
    (b) =>
      (!['Graphs', 'Trees'].includes(b.model) || new Set(b.a).size === b.a.length) &&
      b.a.length <= capacity(b.model) &&
      b.edges.every((e) => e.every((i) => i < b.a.length)) &&
      (b.model === 'Notes' ? !b.enabled : modes[b.model].some((o) => o === b.op)),
  )
  .transform((b) =>
    b.lineSteps === undefined ? { ...b, lineSteps: true, pos: linePosition(b, b.pos) } : b,
  )
export type Board = z.infer<typeof board>
export const schema = z
  .object({
    version: z.literal(1),
    courses: course.array().min(1),
    current: z.tuple([id, id, id]),
    boards: z.record(z.string(), board),
    split: n.min(0.25).max(0.9),
    grid: z.boolean(),
    paperChosen: z.boolean().optional(),
  })
  .refine((s) => {
    const [c, u, t] = s.current
    return (
      !!s.courses[c]?.units[u]?.topics[t] &&
      !!s.boards[s.current.join('.')] &&
      Object.entries(s.boards).every(([k, b]) => {
        const [i, j, l] = k.split('.').map(Number)
        return s.courses[i]?.units[j]?.topics[l]?.model === b.model
      })
    )
  })
  .transform((s) => {
    const split = s.courses.map(hasCombinedTopics)
    const courses = s.courses.map((c) => upgradeBasicCourse(upgradeCourse(c)))
    if (!split.some(Boolean)) return { ...s, courses }
    // Move the board and its current selection together. Never shift an imported custom course.
    function migrate([c, u, t]: number[]): [number, number, number] {
      if (!split[c] || u !== 0) return [c, u, t]
      const saved = s.boards[[c, u, t].join('.')]?.exercise
      const linked = t === 5 && saved?.variant === 'Linked'
      const target = courses[c].units[0].topics.findIndex(
        (topic) =>
          topic.unitOneTopic === t && (linked ? topic.unitOnePart === 'linked' : !topic.unitOnePart),
      )
      return [c, u, target < 0 ? t : target]
    }
    const boards = Object.fromEntries(
      Object.entries(s.boards).map(
        ([id, board]) => [migrate(id.split('.').map(Number)).join('.'), board] as const,
      ),
    )
    return { ...s, courses, boards, current: migrate(s.current) }
  })
export type Session = z.infer<typeof schema>
export const camera = { zoom: 1, x: 0, y: 0 }
export const angles = { angle: 0.38, tilt: 0.32 }
export function fresh(t: Topic, starter = false): Board {
  const m = t.model
  return {
    model: m,
    op:
      t.op ??
      (m === 'Arrays'
        ? 'search'
        : m === 'Stacks' || m === 'Queues'
          ? 'peek'
          : (modes[m][0] ?? 'traverse')),
    a:
      m === 'Arrays'
        ? [12, 7, 19, 31, 8, 24]
        : m === 'Trees'
          ? [8, 4, 12, 2, 6, 10, 14]
          : m === 'Graphs'
            ? [1, 2, 3, 4, 5, 6]
            : [8, 14, 21, 35],
    edges:
      m === 'Graphs'
        ? [
            [0, 1],
            [0, 2],
            [1, 3],
            [2, 4],
            [3, 4],
            [4, 5],
          ]
        : [],
    index: m === 'Graphs' ? 0 : 2,
    variant: !!t.variant,
    target: 31,
    value: 15,
    pos: starter ? 5 : 0, // third comparison of the starter example
    lineSteps: true,
    depth: true,
    indices: m !== 'Trees' && m !== 'Graphs',
    addresses: false,
    enabled: m !== 'Notes',
    ...angles,
    pad: camera,
    scene: camera,
    marks: starter
      ? [
          {
            layer: 'pad',
            type: 'Sketch',
            x: 105,
            y: 390,
            w: 300,
            h: 60,
            size: 2,
            color: '#314baf',
            text: 'Worst case → O(n)',
          },
        ]
      : [],
  }
}
export const storageKey = 'slate.classroom.v1'
export function restore(reset = false): Session {
  const data = !reset && localStorage.getItem(storageKey)
  if (data) {
    const saved = schema.parse(JSON.parse(data))
    return saved.paperChosen ? saved : { ...saved, grid: false }
  }
  return {
    version: 1,
    courses: [initial],
    current: [0, 0, 0],
    boards: { '0.0.0': fresh(initial.units[0].topics[0], true) },
    split: 0.66,
    grid: false,
  }
}
