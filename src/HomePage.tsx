import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Code2,
  Cpu,
  Cog,
  FileUp,
  FlaskConical,
  HeartPulse,
  Layers,
  Monitor,
  PenTool,
  Play,
  Pause,
  Plus,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react'
import { Block } from './Model'
import { Art } from './tools'
import { tmcCourse } from './tmcCourse'
import { basicHref, href } from './coursePages'
import { isBasicCourse, type Course } from './syllabus'
import type { Model, Op } from './catalog'
import './homePage.css'

const DEMO_VALUES = [19, 7, 31, 12, 24]
const DEMO_STEPS: { a: number[]; active: number[]; found: number[]; note: string }[] = [
  { a: [19, 7, 31, 12, 24], active: [0, 1], found: [], note: 'Compare 19 and 7' },
  { a: [7, 19, 31, 12, 24], active: [0, 1], found: [], note: 'Swap! 19 moves right' },
  { a: [7, 19, 31, 12, 24], active: [2, 3], found: [], note: 'Compare 31 and 12' },
  { a: [7, 19, 12, 31, 24], active: [2, 3], found: [], note: 'Swap! 31 bubbles up' },
  { a: [7, 19, 12, 24, 31], active: [3, 4], found: [4], note: '31 is in its sorted place' },
  { a: [7, 12, 19, 24, 31], active: [], found: [0, 1, 2, 3, 4], note: 'Sorted — students see every move' },
]

type DeptId = 'cse' | 'eee' | 'mech' | 'med' | 'sci'
const DEPARTMENTS: {
  id: DeptId
  name: string
  short: string
  desc: string
  status: 'active' | 'soon'
  Icon: typeof Code2
}[] = [
  {
    id: 'cse',
    name: 'Computer Science & Engineering',
    short: 'CSE',
    desc: 'Interactive 3D data structures, sorting, searching, live code walkthroughs, and class demos.',
    status: 'active',
    Icon: Code2,
  },
  {
    id: 'eee',
    name: 'Electrical & Electronics',
    short: 'EEE / ECE',
    desc: 'Circuits, logic gates, signal waveforms, and microcontroller teaching boards.',
    status: 'soon',
    Icon: Cpu,
  },
  {
    id: 'mech',
    name: 'Mechanical Engineering',
    short: 'Mechanical',
    desc: 'Mechanics, thermodynamics, kinematics, and step-by-step force diagrams.',
    status: 'soon',
    Icon: Cog,
  },
  {
    id: 'med',
    name: 'Medical & Health Sciences',
    short: 'Medical',
    desc: 'Anatomy layers, physiological pathways, clinical flowcharts, and visual case boards.',
    status: 'soon',
    Icon: HeartPulse,
  },
  {
    id: 'sci',
    name: 'Physics & Applied Sciences',
    short: 'Physics',
    desc: 'Waves, optics, vectors, molecular sketches, and formula walkthroughs.',
    status: 'soon',
    Icon: FlaskConical,
  },
]

const QUICK_DEMOS: { label: string; tag: string; model: Model; op: Op }[] = [
  { label: 'Bubble sort', tag: '6-slide + 3D', model: 'Arrays', op: 'bubble' },
  { label: 'Selection sort', tag: '6-slide + 3D', model: 'Arrays', op: 'selection' },
  { label: 'Insertion sort', tag: '6-slide + 3D', model: 'Arrays', op: 'insertion' },
  { label: 'Linear search', tag: '6-slide + 3D', model: 'Arrays', op: 'search' },
  { label: 'Binary search', tag: '6-slide + 3D', model: 'Arrays', op: 'binary' },
  { label: 'Stacks', tag: '3D LIFO', model: 'Stacks', op: 'push' },
  { label: 'Queues', tag: '3D FIFO', model: 'Queues', op: 'enqueue' },
  { label: 'Trees', tag: '3D traversal', model: 'Trees', op: 'inorder' },
  { label: 'Graphs', tag: 'BFS / DFS', model: 'Graphs', op: 'bfs' },
]

function HeroVisualizer() {
  const [step, setStep] = useState(0)
  const [auto, setAuto] = useState(true)
  const [flat, setFlat] = useState(false)
  const [tiltAngle, setTiltAngle] = useState(0.42)
  const frame = DEMO_STEPS[step]

  useEffect(() => {
    if (!auto) return
    const id = window.setInterval(() => setStep((s) => (s + 1) % DEMO_STEPS.length), 1650)
    return () => clearInterval(id)
  }, [auto])

  return (
    <div className="home-preview" aria-label="Interactive 3D numbers preview">
      <div className="home-preview-head">
        <span className="home-preview-pill">
          <Sparkles /> Live 3D preview
        </span>
        <div className="home-preview-modes" role="group" aria-label="Preview dimension">
          <button aria-pressed={!flat} onClick={() => setFlat(false)}>
            3D
          </button>
          <button aria-pressed={flat} onClick={() => setFlat(true)}>
            2D
          </button>
        </div>
      </div>

      <div className="home-preview-body">
        <svg
          viewBox="0 0 420 175"
          className="home-preview-svg"
          role="img"
          aria-label={`Array ${frame.a.join(', ')}`}
          onPointerMove={(e) => {
            if (flat) return
            const rect = e.currentTarget.getBoundingClientRect()
            const ratio = (e.clientX - rect.left) / rect.width
            setTiltAngle(0.18 + ratio * 0.44)
          }}
          onPointerLeave={() => setTiltAngle(0.42)}
        >
          <text x="210" y="24" textAnchor="middle" className="home-preview-note">
            {frame.note}
          </text>
          {frame.a.map((value, i) => {
            const isFound = frame.found.includes(i)
            const isActive = frame.active.includes(i)
            const lift = isActive ? -10 : 0
            const paint = isFound ? 'found' : isActive ? 'active' : 'visited'
            return (
              <g
                key={i}
                transform={`translate(${66 + i * 72} ${96 + lift})`}
                className="home-preview-cube"
                onClick={() => {
                  setAuto(false)
                  setStep((s) => (s + 1) % DEMO_STEPS.length)
                }}
              >
                <Block
                  w={54}
                  h={54}
                  angle={tiltAngle}
                  tilt={0.32}
                  value={value}
                  paint={paint}
                  flat={flat}
                />
                <text x="0" y="52" textAnchor="middle" className="home-preview-idx">
                  [{i}]
                </text>
              </g>
            )
          })}
        </svg>

        <div className="home-preview-controls">
          <button
            onClick={() => setAuto((v) => !v)}
            aria-pressed={auto}
            title={auto ? 'Pause preview' : 'Auto-play preview'}
          >
            {auto ? <Pause /> : <Play />}
            {auto ? 'Pause' : 'Play'}
          </button>
          <button
            onClick={() => {
              setAuto(false)
              setStep((s) => (s + 1) % DEMO_STEPS.length)
            }}
          >
            Step <ArrowRight />
          </button>
          <button
            onClick={() => {
              setAuto(false)
              setStep(0)
            }}
            title="Reset preview"
          >
            <RotateCcw />
          </button>
          <span className="home-preview-count">
            {step + 1} / {DEMO_STEPS.length}
          </span>
        </div>
        <span className="home-preview-data" aria-hidden="true">
          {DEMO_VALUES.length} elements
        </span>
      </div>
    </div>
  )
}

export function HomePage({
  courses,
  onOpenBoard,
  onBlankBoard,
  onQuickDemo,
  onOpenCourse,
  onImportSyllabus,
  onExportImport,
}: {
  courses: Course[]
  onOpenBoard: () => void
  onBlankBoard: () => void
  onQuickDemo: (model: Model, op: Op) => void
  onOpenCourse: (index: number) => void
  onImportSyllabus: () => void
  onExportImport: () => void
}) {
  const customCourses = useMemo(
    () =>
      courses
        .map((course, index) => ({ course, index }))
        .filter(
          ({ course }) =>
            !isBasicCourse(course) &&
            !(course.title === tmcCourse.title && course.units[0]?.topics[0]?.unitOneTopic === 0),
        ),
    [courses],
  )
  const basicCourse = courses.find(isBasicCourse)
  const basicActiveUnits = basicCourse
    ? basicCourse.units.filter(
        (u) => !(u.topics.length === 1 && u.topics[0].model === 'Notes' && u.topics[0].title === 'Coming soon'),
      ).length
    : 3
  const basicTopicsCount = basicCourse
    ? basicCourse.units
        .filter(
          (u) =>
            !(u.topics.length === 1 && u.topics[0].model === 'Notes' && u.topics[0].title === 'Coming soon'),
        )
        .reduce((sum, u) => sum + u.topics.length, 0)
    : 8
  const advancedTopicsCount = tmcCourse.units.reduce((sum, u) => sum + u.topics.length, 0)

  const [activeDept, setActiveDept] = useState<DeptId>('cse')
  const selectedDept = DEPARTMENTS.find((d) => d.id === activeDept) ?? DEPARTMENTS[0]
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="app home-page">
      <header className="home-bar">
        <a className="brand" href="#/" aria-label="Slate home">
          <img src="/slate.svg" alt="" />
          Slate
        </a>
        <nav className="home-nav" aria-label="Primary navigation">
          <button className="home-nav-link active" onClick={() => scrollToSection('courses-modules')}>
            Courses
          </button>
          <a className="home-nav-link" href={basicHref('subject')}>
            Basic DSA
          </a>
          <a className="home-nav-link" href={href('subject')}>
            Advanced DSA
          </a>
          <button className="home-nav-link" onClick={() => scrollToSection('live-demos')}>
            Live Demos
          </button>
          <button className="home-nav-link" onClick={() => scrollToSection('preview-3d')}>
            3D Preview
          </button>
        </nav>
        <div className="spacer" />
        <div className="home-bar-actions">
          <button className="home-bar-btn" onClick={onImportSyllabus} title="Import syllabus">
            <FileUp />
            <span>Import syllabus</span>
          </button>
          <button className="home-bar-btn" onClick={onBlankBoard} title="Open blank dotted board">
            <PenTool />
            <span>Blank board</span>
          </button>
          <button className="home-bar-btn black" onClick={onOpenBoard}>
            <Play />
            <span>Open board</span>
          </button>
        </div>
      </header>

      <div className="home-scroll">
        <div className="home-shell">
          <section className="home-hero home-hero-compact dotted">
            <div className="home-hero-copy">
              <span className="home-kicker">Smart 3D Visual Teaching Board</span>
              <h1>
                Teach concepts students can <span>see &amp; feel.</span>
              </h1>
              <p>
                Built for easy, smart visual learning — turning complex topics into interactive diagrams
                every student can understand.
              </p>
            </div>
            <div className="home-hero-actions">
              <button className="home-cta primary" onClick={onOpenBoard}>
                <Play />
                <div>
                  <strong>Open 3D Board</strong>
                  <small>Interactive models &amp; live board</small>
                </div>
              </button>
              <button className="home-cta secondary" onClick={onBlankBoard}>
                <PenTool />
                <div>
                  <strong>Blank dotted board</strong>
                  <small>Start drawing right away</small>
                </div>
              </button>
            </div>
          </section>

          <section className="home-section home-courses-primary" id="courses-modules">
            <div className="home-section-head">
              <BookOpen />
              <h2>Courses &amp; Teaching Modules</h2>
              <span className="home-dept-pill">{selectedDept.name}</span>
            </div>

            <div className="home-dept-grid" role="tablist" aria-label="Departments">
              {DEPARTMENTS.map((dept) => {
                const DeptIcon = dept.Icon
                const selected = dept.id === activeDept
                return (
                  <button
                    key={dept.id}
                    role="tab"
                    aria-selected={selected}
                    className={
                      'home-dept-card' +
                      (selected ? ' active' : '') +
                      (dept.status === 'soon' ? ' is-soon' : '')
                    }
                    onClick={() => setActiveDept(dept.id)}
                  >
                    <DeptIcon />
                    <div>
                      <strong>{dept.short}</strong>
                      <small>{dept.status === 'active' ? 'Live modules' : 'Coming soon'}</small>
                    </div>
                  </button>
                )
              })}
            </div>

            {activeDept === 'cse' ? (
              <div className="home-courses">
                <a className="home-course-card" href={basicHref('subject')}>
                  <div className="home-course-top">
                    <Art type="Array" />
                    <span className="home-badge blue">Core</span>
                  </div>
                  <h3>Basic DSA</h3>
                  <p>
                    6-slide interactive Class Demos with <strong>Class / 3D</strong> toggle, C code walkthroughs,
                    and auto-jumping array editor.
                  </p>
                  <div className="home-course-meta">
                    <span>
                      {basicCourse?.units.length ?? 5} units ({basicActiveUnits} active) · {basicTopicsCount}{' '}
                      topics
                    </span>
                    <ArrowRight />
                  </div>
                </a>

                <a className="home-course-card" href={href('subject')}>
                  <div className="home-course-top">
                    <Art type="Tree" />
                    <span className="home-badge navy">Full syllabus</span>
                  </div>
                  <h3>Advanced DSA</h3>
                  <p>
                    Foundations, pointers, stacks, queues, linked lists, trees, graphs, sorting, hashing, and
                    file indexes with live dry runs.
                  </p>
                  <div className="home-course-meta">
                    <span>
                      {tmcCourse.units.length} units · {advancedTopicsCount} topics
                    </span>
                    <ArrowRight />
                  </div>
                </a>

                {customCourses.map(({ course, index }) => (
                  <button
                    key={index}
                    className="home-course-card home-course-btn"
                    onClick={() => onOpenCourse(index)}
                  >
                    <div className="home-course-top">
                      <Art type="Label" />
                      <span className="home-badge green">Custom</span>
                    </div>
                    <h3>{course.title}</h3>
                    <p>Imported course syllabus with dedicated boards and annotations per topic.</p>
                    <div className="home-course-meta">
                      <span>
                        {course.units.length} units ·{' '}
                        {course.units.reduce((sum, u) => sum + u.topics.length, 0)} topics
                      </span>
                      <ArrowRight />
                    </div>
                  </button>
                ))}

                <button className="home-course-card home-course-add" onClick={onImportSyllabus}>
                  <div className="home-add-icon">
                    <Plus />
                  </div>
                  <h3>Import your syllabus</h3>
                  <p>Upload a PDF, DOCX, TXT, or paste your outline to generate interactive boards.</p>
                </button>
              </div>
            ) : (
              <div className="home-dept-empty">
                <div className="home-dept-empty-copy">
                  <span className="home-badge soon">Coming soon</span>
                  <h3>{selectedDept.name}</h3>
                  <p>
                    {selectedDept.desc} Prebuilt interactive modules for this department are planned next —
                    you can teach right now using the blank dotted whiteboard or by importing your syllabus.
                  </p>
                </div>
                <div className="home-dept-empty-actions">
                  <button className="home-bar-btn black" onClick={onImportSyllabus}>
                    <FileUp />
                    <span>Import syllabus</span>
                  </button>
                  <button className="home-bar-btn" onClick={onBlankBoard}>
                    <PenTool />
                    <span>Open blank board</span>
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="home-section" id="live-demos">
            <div className="home-section-head">
              <Layers />
              <h2>Jump straight into a live demo</h2>
            </div>
            <div className="home-quick-grid">
              {QUICK_DEMOS.map((demo) => (
                <button
                  key={demo.label}
                  className="home-quick-chip"
                  onClick={() => onQuickDemo(demo.model, demo.op)}
                >
                  <strong>{demo.label}</strong>
                  <small>{demo.tag}</small>
                </button>
              ))}
            </div>
          </section>

          <section className="home-showcase" id="preview-3d">
            <HeroVisualizer />
            <div className="home-pillars">
              <div className="home-pillar">
                <Sparkles />
                <div>
                  <h3>3D Visual Models</h3>
                  <p>Isometric blocks, stacks, queues, trees, and graphs that animate every comparison and swap.</p>
                </div>
              </div>
              <div className="home-pillar">
                <Code2 />
                <div>
                  <h3>Side-by-Side Live Code</h3>
                  <p>Line-by-line highlights and dry-run notes sit right beside the whiteboard so nothing feels abstract.</p>
                </div>
              </div>
              <div className="home-pillar">
                <Monitor />
                <div>
                  <h3>Smartboard &amp; Hands-Free</h3>
                  <p>Full-screen presenting, auto-play stepping, dotted blank board, and stylus annotations in one view.</p>
                </div>
              </div>
            </div>
          </section>

          <footer className="home-footer">
            <span>Shared classroom mode · Auto-saved locally in this browser · No login needed</span>
            <button onClick={onExportImport}>
              <Upload />
              <span>Export / Import session</span>
            </button>
          </footer>
        </div>
      </div>
    </div>
  )
}
