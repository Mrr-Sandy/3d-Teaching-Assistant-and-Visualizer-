import { ArrowRight, BookOpen, ChevronRight, LayoutGrid, Layers, PencilRuler } from 'lucide-react'
import { Art } from './tools'
import { Block } from './Model'
import { tmcCourse } from './tmcCourse'
import type { Session } from './session'
import { fresh } from './session'
export const unitNames = [
  'Foundations & linear structures',
  'Trees & graphs',
  'Complexity & sorting',
  'Searching & hashing',
  'Files & indexes',
]
const icons = ['Stack', 'Tree', 'Array', 'Address', 'Label']
export type CourseView = 'subject' | 'unit' | 'lesson' | 'playground' | 'notes'
export function href(view: CourseView, u = 0, t = 0) {
  const base = '#/data-structure'
  if (view === 'subject') return base
  const unit = base + '/unit-' + (u + 1)
  if (view === 'unit') return unit
  return unit + '/topic-' + (t + 1) + (view === 'lesson' ? '' : '/' + view)
}
export function readRoute(hash: string) {
  const m = /^#\/data-structure(?:\/unit-(\d+)(?:\/topic-(\d+)(?:\/(playground|notes))?)?)?\/?$/.exec(
    hash,
  )
  if (!m) return undefined
  const u = Number(m[1] ?? 1) - 1,
    t = Number(m[2] ?? 1) - 1
  if (!tmcCourse.units[u]?.topics[t]) return undefined
  return { u, t, view: (m[3] ?? (m[2] ? 'lesson' : m[1] ? 'unit' : 'subject')) as CourseView }
}
export function atRoute(session: Session, route: NonNullable<ReturnType<typeof readRoute>>) {
  let c = session.courses.findIndex(
    (x) => x.title === tmcCourse.title && x.units[0]?.topics[0]?.unitOneTopic === 0,
  )
  const courses = [...session.courses]
  if (c < 0) {
    c = courses.length
    courses.push(tmcCourse)
  }
  const current: Session['current'] = [c, route.u, route.t],
    id = current.join('.')
  return {
    ...session,
    courses,
    current,
    boards: {
      ...session.boards,
      [id]: session.boards[id] ?? fresh(courses[c].units[route.u].topics[route.t]),
    },
  }
}
export function CourseBar({
  u,
  t,
  view,
  children,
}: {
  u: number
  t: number
  view: CourseView
  children?: React.ReactNode
}) {
  return (
    <header className="course-bar">
      <a className="brand" href="#/board" aria-label="Slate board">
        <img src="/slate.svg" alt="" />
        Slate
      </a>
      <div className="course-crumb">
        <a href={href('subject')}>Data Structure</a>
        {view !== 'subject' && (
          <>
            <ChevronRight />
            <a href={href('unit', u)}>Unit {u + 1}</a>
          </>
        )}
        {!['subject', 'unit'].includes(view) && (
          <>
            <ChevronRight />
            <span>{tmcCourse.units[u].topics[t].title}</span>
          </>
        )}
      </div>
      <div className="spacer" />
      {children}
    </header>
  )
}
function Cover({ unit }: { unit?: number }) {
  const labels =
    unit === undefined
      ? [12, 7, 19]
      : [
          [4, 8, 12],
          [2, 5, 9],
          [9, 5, 2],
          [3, 7, 11],
          [1, 2, 3],
        ][unit]
  return (
    <svg viewBox="0 0 295 150" aria-hidden="true" className="course-cover" textAnchor="middle">
      {labels.map((v, i) => (
        <g key={i} transform={'translate(' + (52 + i * 92) + ' ' + (86 - i * 10) + ')'}>
          <Block
            w={65}
            h={60}
            angle={0.48}
            tilt={0.36}
            value={v}
            paint={i === 1 ? 'active' : i === 0 ? 'visited' : 'plain'}
          />
        </g>
      ))}
    </svg>
  )
}
export function CourseIndex({ view, u }: { view: 'subject' | 'unit'; u: number }) {
  const home = view === 'subject',
    units = tmcCourse.units
  return (
    <div className="app course-index">
      <CourseBar u={u} t={0} view={view} />
      <div className="course-scroll">
        <div className="course-shell">
          <div className="course-intro dotted">
            <div>
              <span className="course-kicker">{home ? 'Subject' : 'Unit ' + (u + 1)}</span>
              <h1>{home ? 'Data Structure' : unitNames[u]}</h1>
              <p>{home ? '5 units · 58 topics' : units[u].topics.length + ' topics'}</p>
            </div>
            <Cover unit={home ? undefined : u} />
          </div>
          <div className="course-list-title">
            {home ? <LayoutGrid /> : <BookOpen />}
            <h2>{home ? 'Units' : 'Topics'}</h2>
          </div>
          <div className={home ? 'unit-directory' : 'topic-directory'}>
            {home
              ? units.map((unit, i) => (
                  <a className="unit-entry" key={i} href={href('unit', i)}>
                    <Art type={icons[i]} />
                    <div>
                      <small>
                        {unit.title} · {unit.topics.length} topics
                      </small>
                      <h3>{unitNames[i]}</h3>
                    </div>
                    <ArrowRight />
                  </a>
                ))
              : units[u].topics.map((topic, i) => (
                  <div className="topic-entry" key={i}>
                    <a
                      href={href('playground', u, i)}
                      aria-label={'Open playground for ' + topic.title}
                    >
                      <PencilRuler />
                      {topic.title}
                    </a>
                    <a href={href('lesson', u, i)} aria-label={'Read lesson on ' + topic.title}>
                      <BookOpen />
                      <span>Lesson</span>
                      <ChevronRight />
                    </a>
                  </div>
                ))}
          </div>
        </div>
      </div>
    </div>
  )
}
export function CourseTabs({ u, t, view }: { u: number; t: number; view: CourseView }) {
  return (
    <div className="course-tabs">
      {(
        [
          ['playground', 'Playground', Layers],
        ] as const
      ).map(([page, name, Icon]) => (
        <a key={page} href={href(page, u, t)} aria-current={page === view ? 'page' : undefined}>
          <Icon />
          {name}
        </a>
      ))}
    </div>
  )
}
