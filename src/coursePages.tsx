import { ArrowRight, BookOpen, ChevronRight, LayoutGrid, Layers, PencilRuler } from 'lucide-react'
import { Art } from './tools'
import { Block } from './Model'
import { tmcCourse } from './tmcCourse'
import { basicUnitNames, type Course } from './syllabus'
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
const basicIcons = ['Array', 'List', 'Tree', 'Label', 'Variable']
export type BasicRoute = { view: 'subject' | 'unit'; u: number }
export function basicHref(view: 'subject' | 'unit', u = 0) {
  return view === 'subject' ? '#/basic-dsa' : '#/basic-dsa/unit-' + (u + 1)
}
export function readBasicRoute(hash: string): BasicRoute | undefined {
  const m = /^#\/basic-dsa(?:\/unit-(\d+))?\/?$/.exec(hash)
  if (!m) return undefined
  const u = m[1] ? Number(m[1]) - 1 : 0
  if (u < 0 || u > 4) return undefined
  return { view: m[1] ? 'unit' : 'subject', u }
}
export type CourseView = 'subject' | 'unit' | 'lesson' | 'playground' | 'notes' | 'cheatsheets'
export function readCheatSheetRoute(hash: string): { view: 'directory' | 'unit'; unit: 1 | 2 } | undefined {
  if (/^#\/data-structure\/cheat-sheets\/?$/.test(hash)) return { view: 'directory', unit: 1 }
  const m = /^#\/data-structure\/cheat-sheets\/unit-(1|2)\/?$/.exec(hash)
  if (m) return { view: 'unit', unit: Number(m[1]) as 1 | 2 }
  return undefined
}
export function href(view: CourseView, u = 0, t = 0) {
  const base = '#/data-structure'
  if (view === 'subject') return base
  const unit = base + '/unit-' + (u + 1)
  if (view === 'unit') return unit
  return unit + '/topic-' + (t + 1) + (view === 'notes' ? '/notes' : '')
}
export function readRoute(hash: string) {
  const m = /^#\/data-structure(?:\/unit-(\d+)(?:\/topic-(\d+)(?:\/(playground|notes))?)?)?\/?$/.exec(
    hash,
  )
  if (!m) return undefined
  const u = Number(m[1] ?? 1) - 1,
    t = Number(m[2] ?? 1) - 1
  if (!tmcCourse.units[u]?.topics[t]) return undefined
  return { u, t, view: (m[3] ?? (m[2] ? 'playground' : m[1] ? 'unit' : 'subject')) as CourseView }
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
      <a className="brand" href="#/" aria-label="Slate home">
        <img src="/slate.svg" alt="" />
        Slate
      </a>
      <div className="course-crumb">
        <a href={href('subject')}>Advanced DSA</a>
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
export function CheatSheetsIndex() {
  return (
    <div className="app course-index">
      <CourseBar u={0} t={0} view="unit" />
      <div className="course-scroll">
        <div className="course-shell">
          <div className="course-intro dotted">
            <div>
              <span className="course-kicker">Reference</span>
              <h1>Cheat Sheets</h1>
              <p>2 cheat sheets · Unit 1 &amp; Unit 2</p>
            </div>
            <Cover />
          </div>
          <div className="course-list-title">
            <BookOpen />
            <h2>Sheets</h2>
          </div>
          <div className="topic-directory">
            <div className="topic-entry">
              <a href="#/data-structure/cheat-sheets/unit-1" aria-label="Open Unit 1 Cheat Sheet">
                <PencilRuler />
                Unit 1 Cheat Sheet
                <ChevronRight />
              </a>
            </div>
            <div className="topic-entry">
              <a href="#/data-structure/cheat-sheets/unit-2" aria-label="Open Unit 2 Cheat Sheet">
                <PencilRuler />
                Unit 2 Cheat Sheet
                <ChevronRight />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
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
              <h1>{home ? 'Advanced DSA' : unitNames[u]}</h1>
              <p>{home ? '5 units · 58 topics' : units[u].topics.length + ' topics'}</p>
            </div>
            <Cover unit={home ? undefined : u} />
          </div>
          <div className="course-list-title">
            {home ? <LayoutGrid /> : <BookOpen />}
            <h2>{home ? 'Units' : 'Topics'}</h2>
          </div>
          <div className={home ? 'unit-directory' : 'topic-directory'}>
            {home ? (
              <>
                {units.map((unit, i) => (
                  <a className="unit-entry" key={i} href={href('unit', i)}>
                    <Art type={icons[i]} />
                    <div>
                      <small>
                        {unit.title} · {unit.topics.filter((x) => x.unitOneTopic !== 13).length} topics
                      </small>
                      <h3>{unitNames[i]}</h3>
                    </div>
                    <ArrowRight />
                  </a>
                ))}
                <a className="unit-entry" href="#/data-structure/cheat-sheets">
                  <Art type="Label" />
                  <div>
                    <small>Cheat Sheets · 2 sheets</small>
                    <h3>Unit 1 &amp; Unit 2 Cheat Sheets</h3>
                  </div>
                  <ArrowRight />
                </a>
              </>
            ) : (
              units[u].topics
                .filter((topic) => topic.unitOneTopic !== 13)
                .map((topic, i) => (
                  <div className="topic-entry" key={i}>
                    <a
                      href={href('playground', u, i)}
                      aria-label={'Open classroom for ' + topic.title}
                    >
                      <PencilRuler />
                      {topic.title}
                      <ChevronRight />
                    </a>
                  </div>
                ))
            )}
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
          ['playground', 'Classroom', Layers],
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
export function BasicCourseIndex({
  course,
  view,
  u,
  openTopic,
}: {
  course: Course
  view: 'subject' | 'unit'
  u: number
  openTopic: (u: number, t: number) => void
}) {
  const home = view === 'subject'
  const units = course.units
  const safeU = Math.min(Math.max(0, u), units.length - 1)
  const isPlaceholder = (unit: Course['units'][number]) =>
    unit.topics.length === 1 && unit.topics[0].model === 'Notes' && unit.topics[0].title === 'Coming soon'
  const activeUnits = units.filter((unit) => !isPlaceholder(unit))
  const coreTopics = activeUnits.reduce((sum, unit) => sum + unit.topics.length, 0)
  return (
    <div className="app course-index">
      <header className="course-bar">
        <a className="brand" href="#/" aria-label="Slate home">
          <img src="/slate.svg" alt="" />
          Slate
        </a>
        <div className="course-crumb">
          <a href={basicHref('subject')}>Basic DSA</a>
          {!home && (
            <>
              <ChevronRight />
              <a href={basicHref('unit', safeU)}>{units[safeU].title}</a>
            </>
          )}
        </div>
        <div className="spacer" />
        <a className="open-board-link" href="#/board">
          <PencilRuler />
          <span>Open board</span>
        </a>
      </header>
      <div className="course-scroll">
        <div className="course-shell">
          <div className="course-intro dotted">
            <div>
              <span className="course-kicker">{home ? 'Subject' : units[safeU].title}</span>
              <h1>{home ? 'Basic DSA' : basicUnitNames[safeU] ?? units[safeU].title}</h1>
              <p>
                {home
                  ? `${units.length} units · ${activeUnits.length} active · ${coreTopics} topics`
                  : isPlaceholder(units[safeU])
                    ? 'Notes board placeholder'
                    : `${units[safeU].topics.length} topics`}
              </p>
            </div>
            <Cover unit={home ? undefined : safeU} />
          </div>
          <div className="course-list-title">
            {home ? <LayoutGrid /> : <BookOpen />}
            <h2>{home ? 'Units' : 'Topics'}</h2>
          </div>
          <div className={home ? 'unit-directory' : 'topic-directory'}>
            {home
              ? units.map((unit, i) => {
                  const placeholder = isPlaceholder(unit)
                  return (
                    <a
                      className={'unit-entry' + (placeholder ? ' is-placeholder' : '')}
                      key={i}
                      href={basicHref('unit', i)}
                    >
                      <Art type={basicIcons[i] ?? 'Label'} />
                      <div>
                        <small>
                          {unit.title} · {placeholder ? 'Placeholder' : unit.topics.length + ' topics'}
                        </small>
                        <h3>{basicUnitNames[i] ?? unit.title}</h3>
                      </div>
                      <ArrowRight />
                    </a>
                  )
                })
              : units[safeU].topics.map((topic, i) => (
                  <div className="topic-entry" key={i}>
                    <a
                      href="#/board"
                      onClick={(e) => {
                        e.preventDefault()
                        openTopic(safeU, i)
                      }}
                      aria-label={'Open board for ' + topic.title}
                    >
                      <PencilRuler />
                      {topic.title}
                    </a>
                    <a
                      href="#/board"
                      onClick={(e) => {
                        e.preventDefault()
                        openTopic(safeU, i)
                      }}
                      aria-label={'Open ' + topic.title + ' board'}
                    >
                      <span>{topic.model === 'Notes' ? 'Notes board' : topic.model}</span>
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
