import { useState, useRef, useMemo, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Presentation,
  Maximize,
  Settings2,
  PanelRightClose,
  PanelRightOpen,
  Download,
  Grid2X2,
  Upload,
  Trash2,
  CircleHelp,
  FileImage,
  FileText,
  FileJson,
  Monitor,
  X,
} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource/caveat/latin-600.css'
import './board.css'
import { tmcCourse, definition } from './tmcCourse'
import { CourseIndex, CourseTabs, readRoute, atRoute, href, type CourseView } from './coursePages'
import { TopicReading } from './TopicReading'
import { CourseDiagram } from './CourseDiagram'
import { UnitOneLesson, type LessonParts } from './UnitOneLesson'
import { BubbleSortDemo } from './BubbleSortDemo'
import { type Board, type Layer, type Session, restore, schema, storageKey, fresh } from './session'
import { type Course, operationFrom } from './syllabus'
import { createSteps, graphEdges, linePosition } from './algorithms'
import { names, modes, numbers, capacity, clamp, indexMax, type Op } from './catalog'
import { download, exportBoard } from './files'
import { Syllabus, Editor, Dialog, type Form } from './Dialogs'
import { Inspector, Playback, subtitle } from './Lesson'
import { Paper, coordinates, nearest, type Selection } from './Paper'
import { Rail, Library, History, ObjectMenu, makeMark, structures, type ToolState } from './tools'

function Selector({
  label,
  value,
  options,
  set,
}: {
  label: string
  value: number
  options: string[]
  set: (n: number) => void
}) {
  return (
    <label className="selector">
      <span>{options[value]}</span>
      <ChevronDown />
      <select aria-label={label} value={value} onChange={(e) => set(+e.target.value)}>
        {options.map((o, i) => (
          <option key={i} value={i}>
            {o}
          </option>
        ))}
        {label === 'Subject' && !options.includes(tmcCourse.title) && (
          <option value="-2">{tmcCourse.title}</option>
        )}
        {label === 'Subject' && <option value="-1">Add course…</option>}
      </select>
    </label>
  )
}
type HistoryState = { past: Board[]; future: Board[] }
function load() {
  try {
    return { session: restore(), failed: false }
  } catch {
    return { session: restore(true), failed: true }
  }
}
const initial = load()
function App() {
  const [s, set] = useState(() => {
    const route = readRoute(location.hash)
    return route ? atRoute(initial.session, route) : initial.session
  })
  const [view, setView] = useState<CourseView>(() => readRoute(location.hash)?.view ?? 'playground')
  const lessonControls = useRef<LessonParts | undefined>(undefined)
  useEffect(() => {
    function sync() {
      const route = readRoute(location.hash)
      run(false)
      open('')
      select('none')
      focus(false)
      if (route) {
        setView(route.view)
        set((prev) => atRoute(prev, route))
        return
      }
      if (!location.hash || location.hash === '#/board') {
        set((prev) => {
          const course = prev.courses[0]
          const current: Session['current'] = [0, 0, 0]
          return {
            ...prev,
            current,
            boards: {
              ...prev.boards,
              '0.0.0': prev.boards['0.0.0'] ?? fresh(course.units[0].topics[0]),
            },
          }
        })
        setView('playground')
      }
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  const [failed, fail] = useState(initial.failed)
  const [c, u, t] = s.current,
    course = s.courses[c],
    unit = course.units[u],
    topic = unit.topics[t]
  const isCourse = topic.unitOneTopic !== undefined || topic.lessonId !== undefined
  const playground = isCourse && view === 'playground'
  const key = s.current.join('.'),
    b = s.boards[key]
  const histories = useRef(new Map<string, HistoryState>())
  if (!histories.current.has(key)) histories.current.set(key, { past: [], future: [] })
  const { past, future } = histories.current.get(key)!
  const [tools, setTools] = useState<ToolState>({ tool: 'Select', color: '#304fc0', size: 3 })
  const [selection, select] = useState<Selection>('none')
  const [playing, run] = useState(false),
    [speed, setSpeed] = useState(1)
  const [bubbleDemo, setBubbleDemo] = useState(true)
  const [elementsOpen, setElementsOpen] = useState(true)
  const [blankBoard, setBlankBoard] = useState(false)
  useEffect(() => {
    const mq = matchMedia('(max-width:980px)')
    const sync = () => collapse(mq.matches)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  useEffect(() => {
    const mq = matchMedia('(max-width:740px), (max-height:500px)')
    const sync = () => setSmallScreen(mq.matches)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  const [fold, collapse] = useState(innerWidth <= 980),
    [smallScreen, setSmallScreen] = useState(
      () => matchMedia('(max-width:740px), (max-height:500px)').matches,
    ),
    [noticeClosed, setNoticeClosed] = useState(() => {
      try {
        return sessionStorage.getItem('slate-display-notice') === '1'
      } catch {
        return false
      }
    }),
    [present, focus] = useState(false)
  const [modal, open] = useState<string | Form>(''),
    [message, say] = useState('')
  const timer = useRef<number>(0)
  const toast = (text: string) => {
    say(text)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => say(''), 3500)
  }
  const steps = useMemo(
    () => createSteps(b, b.lineSteps !== false),
    [b.a, b.op, b.model, b.value, b.target, b.index, b.variant, b.edges, b.lineSteps],
  )
  const count = steps.length,
    pos = Math.min(count - 1, b.pos),
    f = steps[pos]
  const stop = () => run(false)
  const close = () => open('')
  const ask = (v: string | Form) => {
    stop()
    open(v)
  }
  function change(patch: Partial<Board>, remember = true) {
    if (remember) {
      past.push(b)
      if (past.length > 65) past.shift()
      future.length = 0
    }
    if (patch.a || patch.op) select('none')
    set((prev) => ({ ...prev, boards: { ...prev.boards, [key]: { ...prev.boards[key], ...patch } } }))
  }
  function travel(from: Board[], to: Board[]) {
    const board = from.pop()
    if (board) {
      stop()
      to.push(b)
      select('none')
      // A drawing undo must keep the teacher's current view and playback position.
      const sameData =
        board.a === b.a &&
        board.op === b.op &&
        board.index === b.index &&
        board.value === b.value &&
        board.target === b.target &&
        board.variant === b.variant &&
        board.edges === b.edges
      const { a, op, index, value, target, variant, edges, marks, pos, lineSteps } = board
      change(
        sameData ? { marks } : { a, op, index, value, target, variant, edges, marks, pos, lineSteps },
        false,
      )
    }
  }
  const history = {
    undo: past.length ? () => travel(past, future) : undefined,
    redo: future.length ? () => travel(future, past) : undefined,
  }
  const move = (i: number) => {
    stop()
    select('none')
    change({ pos: clamp(i, 0, count - 1) }, false)
  }
  function play() {
    if (!b.enabled || count < 2) return
    if (!playing && pos === count - 1) move(0)
    select('none')
    run(!playing)
  }
  useEffect(() => {
    if (!playing) return
    if (pos === count - 1) {
      stop()
      return
    }
    const id = setTimeout(() => change({ pos: pos + 1 }, false), 1250 / speed)
    return () => clearTimeout(id)
  }, [playing, pos, count, speed, key])
  useEffect(() => {
    if (initial.failed && failed) return
    const save = () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(s))
        fail(false)
      } catch {
        fail(true)
      }
    }
    const id = setTimeout(save, 180)
    window.addEventListener('pagehide', save)
    return () => {
      clearTimeout(id)
      window.removeEventListener('pagehide', save)
    }
  }, [s])
  function historyURL(url: string) {
    window.history.pushState(null, '', url)
  }
  function go(current: Session['current'], courses = s.courses) {
    stop()
    close()
    if (
      courses[current[0]].units[current[1]].topics[current[2]].unitOneTopic !== undefined ||
      courses[current[0]].units[current[1]].topics[current[2]].lessonId !== undefined
    ) {
      const next = href('playground', current[1], current[2])
      if (location.hash !== next) historyURL(next)
      setView('playground')
    } else if (location.hash.startsWith('#/data-structure')) historyURL('#/board')
    select('none')
    const [i, j, l] = current,
      id = current.join('.')
    set({
      ...s,
      courses,
      current,
      boards: { ...s.boards, [id]: s.boards[id] ?? fresh(courses[i].units[j].topics[l]) },
    })
  }
  function addCourse(course: Course) {
    go([s.courses.length, 0, 0], [...s.courses, course])
  }
  const cap = capacity(b.model)
  const unique = ['Graphs', 'Trees'].includes(b.model)
  const data = (a: number[]) => ({ a, index: Math.min(b.index, indexMax({ ...b, a })), pos: 0 })
  function editData() {
    ask({
      title: 'Edit ' + topic.title.toLowerCase(),
      hint:
        `Enter up to ${cap} ${unique ? 'unique ' : ''}integers from −999 to 999. Leave blank to start empty.` +
        (b.model === 'Trees'
          ? b.variant
            ? ' Values are inserted in order.'
            : ' Values are in level order.'
          : ''),
      initial: b.a.join(', '),
      edges:
        b.model === 'Graphs' ? b.edges.map(([i, j]) => b.a[i] + '-' + b.a[j]).join(', ') : undefined,
      apply: (text, edges) => {
        const a = numbers(text, cap, unique)
        change({ ...data(a), edges: b.model === 'Graphs' ? graphEdges(edges, a) : [] })
      },
    })
  }
  const single = (text: string) => {
    const [value] = numbers(text, 1)
    if (value === undefined) throw Error('Enter an integer.')
    return value
  }
  const editable = b.a.length === f.a.length && b.a.every((v, i) => v === f.a[i])
  const picked = typeof selection === 'number' ? b.marks[selection] : undefined
  function edit(v: Selection) {
    if (typeof v === 'object') {
      if (!editable) return editData()
      const i = v.block
      ask({
        title: 'Edit block ' + i,
        hint: 'Change the starting value at index ' + i + '.',
        initial: String(b.a[i]),
        apply: (text) => {
          const a = b.a.slice()
          a[i] = single(text)
          numbers(a.join(','), cap, unique)
          change(data(a))
        },
      })
    } else if (typeof v === 'number') {
      const m = b.marks[v]
      if (!m?.text || m.type === 'Sketch') return
      const structure = structures.includes(m.type),
        block = ['Block', 'Node'].includes(m.type)
      ask({
        title: 'Edit ' + m.type.toLowerCase(),
        hint: structure
          ? 'Enter comma-separated values.'
          : block
            ? 'Enter one integer.'
            : 'Enter a label.',
        initial: m.text,
        apply: (text) => {
          if (!text) throw Error('Enter a value.')
          const value = structure ? numbers(text, 10).join(',') : block ? String(single(text)) : text
          change({ marks: b.marks.map((o, j) => (j === v ? { ...m, text: value } : o)) })
        },
      })
    }
  }
  function remove() {
    if (selection === 'none') return
    if (typeof selection === 'number') change({ marks: b.marks.filter((_, i) => i !== selection) })
    else {
      if (!editable) return editData()
      const k = selection.block
      change({
        ...data(b.a.filter((_, i) => i !== k)),
        edges: b.edges
          .filter((e) => !e.includes(k))
          .map(([u, v]) => [u > k ? u - 1 : u, v > k ? v - 1 : v]),
      })
    }
    select('none')
  }
  function duplicate() {
    if (picked) {
      change({ marks: [...b.marks, { ...picked, x: picked.x + 28, y: picked.y + 24 }] })
      select(b.marks.length)
    } else if (typeof selection === 'object') {
      if (!editable) return editData()
      if (b.a.length >= cap) return toast('The model is full.')
      if (unique) return addBlock(b.a.length)
      const a = b.a.slice()
      a.splice(selection.block, 0, a[selection.block])
      change(data(a))
    }
  }
  function addBlock(i: number) {
    if (b.a.length >= cap) return toast('Remove a block first. The model is full.')
    ask({
      title: 'Add block',
      hint: 'Add an integer at index ' + i + '.',
      initial: '25',
      apply: (text) => {
        const a = b.a.slice()
        a.splice(i, 0, single(text))
        numbers(a.join(','), cap, unique)
        change({
          ...data(a),
          ...(b.model === 'Arrays'
            ? { op: 'traverse' as Op, pos: b.lineSteps === false ? i : i * 2 + 1 }
            : {}),
        })
      },
    })
  }
  function reorder(i: number, j: number) {
    if (!editable) return toast('Edit the starting data to reorder this model.')
    const a = b.a.slice()
    a.splice(j, 0, a.splice(i, 1)[0])
    change(data(a))
  }
  function drop(type: string, x?: number, y?: number) {
    const lessonValues = lessonControls.current?.values
    if (playground && type === 'Block' && lessonValues) {
      lessonControls.current?.pause()
      const visible = lessonControls.current?.frame?.cells[0]
      const current = visible && /^-?\d+(?: → -?\d+)*$/.test(visible)
        ? visible.split(' → ').map(Number)
        : lessonValues.items
      return ask({
        title: 'Add value to array',
        hint: 'Enter an integer from −999 to 999. The value will be added to this array.',
        initial: '0',
        apply: (text) => lessonValues.set([...current, single(text)]),
      })
    }
    const el =
      x === undefined
        ? document.querySelector<SVGSVGElement>(
            (playground || b.enabled) && ['Block', 'Node', ...structures].includes(type)
              ? '#scene'
              : '#pad',
          )
        : document
            .elementFromPoint(x, y!)
            ?.closest<HTMLElement>('.paper')
            ?.querySelector<SVGSVGElement>(':scope > svg')
    if (!el) return
    const layer = el.id as Layer,
      rect = el.getBoundingClientRect()
    if (layer === 'scene' && !playground) {
      stop()
      if (structures.includes(type)) return editData()
      if (['Block', 'Node'].includes(type)) {
        const last = [...el.querySelectorAll('[data-index]')].at(-1)
        return addBlock(
          x === undefined ||
            !last ||
            x > last.getBoundingClientRect().right ||
            ['Stacks', 'Queues', 'Trees', 'Graphs'].includes(b.model)
            ? b.a.length
            : nearest(el, x, y!),
        )
      }
    }
    const point = coordinates(
      el,
      x ??
        rect.left + rect.width * (layer === 'pad' && el.querySelector('[data-dry-run]') ? 0.32 : 0.62),
      y ?? rect.top + rect.height * 0.48,
    )
    const add = (text?: string) => {
      change({ marks: [...b.marks, makeMark(type, layer, point, tools, text)] })
      setTools({ ...tools, tool: 'Select' })
      select(b.marks.length)
    }
    if (['Text', 'Label', 'Address', 'Variable'].includes(type)) {
      ask({
        title: 'Add ' + type.toLowerCase(),
        hint: 'Enter a label to place on the board.',
        initial: type === 'Address' ? '0x1000' : type === 'Variable' ? 'x = 5' : '',
        apply: (text) => {
          if (!text) throw Error('Enter a label.')
          add(text)
        },
      })
    } else
      add(
        structures.includes(type) ? '12,7,19' : type === 'Block' || type === 'Node' ? '25' : undefined,
      )
  }
  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if (modal || (e.target as HTMLElement).closest('input,select,textarea,dialog')) return
      const cmd = e.ctrlKey || e.metaKey,
        k = e.key.toLowerCase()
      if (cmd && k === 'z') {
        e.preventDefault()
        if (e.shiftKey) history.redo?.()
        else history.undo?.()
      }
      if (cmd && k === 'y') {
        e.preventDefault()
        history.redo?.()
      }
      if (cmd && k === 'd' && selection !== 'none') {
        e.preventDefault()
        duplicate()
      }
      if (k === 'delete' || k === 'backspace') remove()
      if (k === 'escape') {
        focus(false)
        select('none')
        setTools({ ...tools, tool: 'Select' })
      }
      if (playground) {
        if (e.code === 'Space') {
          e.preventDefault()
          lessonControls.current?.toggle()
        } else if (k === 'arrowright' || k === 'arrowleft') {
          e.preventDefault()
          lessonControls.current?.step(k === 'arrowright' ? 1 : -1)
        }
        return
      }
      if (!b.enabled) return
      if (e.code === 'Space') {
        e.preventDefault()
        play()
      }
      if (k === 'arrowright' || k === 'arrowleft') {
        e.preventDefault()
        move(pos + (k === 'arrowright' ? 1 : -1))
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  })
  const paper = { b, f, change, tools, selection, select, stop, edit, drop, reorder }
  const visible = !fold && !present
  const config = (label: string, value: boolean, set: (v: boolean) => void) => (
    <label className="row">
      {label}
      <input type="checkbox" checked={value} onChange={() => set(!value)} />
    </label>
  )
  useEffect(() => {
    if (isCourse)
      document.title =
        (view === 'subject'
          ? 'Data Structure'
          : view === 'unit'
            ? unit.title
            : topic.title + (view === 'playground' ? ' · Playground' : '')) + ' · Slate'
    else document.title = 'Slate'
  }, [isCourse, unit.title, topic.title, view])
  if (isCourse && (view === 'subject' || view === 'unit')) return <CourseIndex view={view} u={u} />
  if (isCourse && view === 'lesson') return <TopicReading u={u} t={t} />
  if (playground)
    return (
      <UnitOneLesson
        key={key}
        board={b}
        topic={topic.unitOneTopic ?? t}
        definition={topic.lessonId === undefined ? undefined : definition(topic.lessonId)}
        save={(exercise) => change({ exercise }, false)}
        hide={() => collapse(true)}
        render={(parts) => {
          lessonControls.current = parts
          return workspace(parts)
        }}
      />
    )
  return workspace()
  function workspace(lesson?: LessonParts) {
    const isBubble = (!!lesson && topic.lessonId === 304) || (!lesson && b.op === 'bubble')
    const showBubbleDemo = isBubble && bubbleDemo && (!!lesson || b.enabled)
    const currentSequence = lesson?.frame?.cells[0]
    const lessonItems =
      lesson?.values && currentSequence && /^-?\d+(?: → -?\d+)*$/.test(currentSequence)
        ? currentSequence.split(' → ').map(Number)
        : (lesson?.values?.items ?? [])
    return (
      <div className={'app' + (present ? ' presenting' : '') + (lesson ? ' course-playground' : '')}>
        <header>
          {isCourse ? (
            <a className="brand course-home" href={href('subject')} title="Subject overview">
              <img src="/slate.svg" alt="" />
              Slate
            </a>
          ) : (
            <div className="brand">
              <img src="/slate.svg" alt="" />
              Slate
            </div>
          )}
          <div className="crumb">
            <Selector
              label="Subject"
              options={s.courses.map((o) => o.title)}
              value={c}
              set={(i) =>
                i === -2 || (i >= 0 && s.courses[i].units[0]?.topics[0]?.unitOneTopic === 0)
                  ? (location.hash = href('subject'))
                  : i < 0
                    ? ask('syllabus')
                    : go([i, 0, 0])
              }
            />
            <ChevronRight />
            <Selector
              label={lesson ? 'Lesson unit' : 'Unit'}
              options={course.units.map((o) => o.title)}
              value={u}
              set={(i) => go([c, i, 0])}
            />
            <ChevronRight />
            <Selector
              label={lesson ? 'Lesson topic' : 'Topic'}
              options={unit.topics.map((o) => o.title)}
              value={t}
              set={(i) => go([c, u, i])}
            />
          </div>
          <div className="spacer" />
          {isCourse && <CourseTabs u={u} t={t} view={view} />}
          <div className="history">
            <History {...history} />
          </div>

          <button title="Export" onClick={() => ask('export')}>
            <Download />
          </button>
          <button title="Settings" onClick={() => ask('settings')}>
            <Settings2 />
          </button>
          <button
            title="Fullscreen"
            onClick={async () => {
              try {
                if (document.fullscreenElement) await document.exitFullscreen()
                else await document.documentElement.requestFullscreen()
              } catch {
                toast('Fullscreen is unavailable here.')
              }
            }}
          >
            <Maximize />
          </button>
          <button
            title="Presentation mode"
            className="black"
            onClick={() => {
              focus(true)
              if (lesson && !document.fullscreenElement)
                document.documentElement
                  .requestFullscreen()
                  .catch(() => toast('Presentation is active in this window.'))
            }}
          >
            <Presentation />
            <span>Present</span>
          </button>
        </header>
        {smallScreen && !noticeClosed && !present && (
          <div className="display-notice" role="status">
            <Monitor aria-hidden="true" />
            <span>
              Use a higher-resolution display (laptop, tablet, or desktop) for a better experience.
            </span>
            <button
              aria-label="Dismiss display recommendation"
              title="Dismiss"
              onClick={() => {
                setNoticeClosed(true)
                try {
                  sessionStorage.setItem('slate-display-notice', '1')
                } catch {
                  /* ignore storage restrictions */
                }
              }}
            >
              <X />
            </button>
          </div>
        )}
        <div className="workspace">
          <div className="center">
            {!present && (
              <div className={`elements-shutter${elementsOpen ? ' open' : ' closed'}`}>
                <div className="elements-shutter-inner">
                  <Library
                    model={
                      lesson
                        ? u === 0
                          ? t === 2 || t === 3
                            ? 'Stacks'
                            : t >= 5 && t <= 8
                              ? 'Queues'
                              : t >= 9
                                ? 'Linked lists'
                                : 'Arrays'
                          : u === 1
                            ? t >= 8
                              ? 'Graphs'
                              : 'Trees'
                            : (u === 3 && t <= 4) || (u === 4 && t >= 5)
                              ? 'Trees'
                              : 'Arrays'
                        : b.model
                    }
                    drop={drop}
                  />
                </div>
                <button
                  className="shutter-tab"
                  title={elementsOpen ? 'Hide elements bar' : 'Show elements bar'}
                  aria-expanded={elementsOpen}
                  onClick={() => setElementsOpen((v) => !v)}
                >
                  {elementsOpen ? <ChevronUp /> : <ChevronDown />}
                </button>
              </div>
            )}
            <main
              className={[
                s.grid && 'dotted',
                lesson && 'lesson-workspace',
                showBubbleDemo && 'has-bs-demo',
                blankBoard && 'is-blank-board',
                ['Select', 'Move', 'Hand'].includes(tools.tool) ? 'model-active' : 'notes-active',
              ]
                .filter(Boolean)
                .join(' ')}
              key={key}
            >
              {blankBoard && (
                <div className="blank-board-surface dotted" aria-label="Blank dotted board" />
              )}
              {(showBubbleDemo || blankBoard) && (
                <button
                  className="blank-board-btn"
                  aria-pressed={blankBoard}
                  title={blankBoard ? 'Return to slide or visualization' : 'Open clean dotted blank board'}
                  onClick={() => {
                    setBlankBoard((v) => !v)
                    if (!blankBoard && tools.tool === 'Select')
                      setTools((prev) => ({ ...prev, tool: 'Pen' }))
                  }}
                >
                  {blankBoard ? 'Back to board' : 'Blank board'}
                </button>
              )}
              {showBubbleDemo && (() => {
                const rawLesson = b.exercise?.source ?? (topic.lessonId !== undefined ? definition(topic.lessonId)?.example : undefined) ?? '7 3 9 2 5'
                const parsedLesson = rawLesson
                  .trim()
                  .split(/[\s,]+/)
                  .map(Number)
                  .filter((x) => Number.isInteger(x) && x >= -999 && x <= 999)
                const syncedNumbers = lesson
                  ? parsedLesson.length >= 2
                    ? parsedLesson.slice(0, 8)
                    : [7, 3, 9, 2, 5]
                  : b.a.length >= 2
                    ? b.a.slice(0, 8)
                    : [7, 3, 9, 2, 5]
                return (
                  <BubbleSortDemo
                    numbers={syncedNumbers}
                    onNumbersChange={(nums) => {
                      if (lesson) {
                        change(
                          {
                            exercise: {
                              source: nums.join(' '),
                              variant: b.exercise?.variant ?? 'bubble',
                              step: 0,
                            },
                          },
                          false,
                        )
                      } else {
                        change({ a: nums, pos: 0 })
                      }
                    }}
                    isFullscreen={present}
                    onToggleFullscreen={() => {
                      if (present) {
                        focus(false)
                        if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
                      } else {
                        focus(true)
                        document.documentElement
                          .requestFullscreen()
                          .catch(() => toast('Presentation is active in this window.'))
                      }
                    }}
                  />
                )
              })()}
              {isBubble && !bubbleDemo && (!!lesson || b.enabled) && (
                <div className="bs-mode-toggle" role="group" aria-label="Bubble sort view">
                  <button aria-pressed="false" onClick={() => setBubbleDemo(true)}>
                    Class demo
                  </button>
                  <button aria-pressed="true" onClick={() => setBubbleDemo(false)}>
                    3D board
                  </button>
                </div>
              )}
              {(b.enabled || lesson) && (
                <>
                  <div className="upper" style={{ height: s.split * 100 + '%' }}>
                    <Paper
                      {...paper}
                      stop={() => {
                        stop()
                        lesson?.pause()
                      }}
                      layer="scene"
                      diagram={
                        lesson
                          ? (width, height) =>
                              lesson.frame && (
                                <CourseDiagram
                                  editBlock={
                                    lesson.values && ['Select', 'Move'].includes(tools.tool)
                                      ? (i) => {
                                          const data = lesson.values!
                                          lesson.pause()
                                          ask({
                                            title: data.marks ? 'Edit marks' : 'Edit array value',
                                            hint: data.marks
                                              ? 'Enter marks from 0 to 100.'
                                              : 'Enter an integer from −999 to 999.',
                                            initial: String(lessonItems[i]),
                                            apply: (text) => {
                                              const value = single(text)
                                              if (data.marks && (value < 0 || value > 100))
                                                throw Error('Marks must be between 0 and 100.')
                                              data.set(data.items.map((x, j) => (i === j ? value : x)))
                                            },
                                          })
                                        }
                                      : undefined
                                  }
                                  reorder={
                                    lesson.values && tools.tool === 'Move'
                                      ? (i, j) => {
                                          const data = lesson.values!,
                                            items = [...lessonItems]
                                          items.splice(j, 0, items.splice(i, 1)[0])
                                          data.set(items)
                                        }
                                      : undefined
                                  }
                                  frame={lesson.frame}
                                  moveBlock={tools.tool === 'Move'}
                                  previous={lesson.previous}
                                  width={width}
                                  height={height}
                                  depth={b.depth}
                                  angle={b.angle}
                                  tilt={b.tilt}
                                />
                              )
                          : undefined
                      }
                    >
                      <div className="lesson">
                        <h1>{lesson ? topic.title : names[b.op]}</h1>
                        <div className="subtitle">{lesson ? lesson.frame?.message : subtitle(b)}</div>
                      </div>
                      {lesson ? (
                        lesson.playback
                      ) : (
                        <Playback {...{ pos, count, move, play, playing, speed, setSpeed }} />
                      )}
                    </Paper>
                  </div>
                </>
              )}
              <Paper {...paper} layer="pad" />
              <Rail
                {...tools}
                history={history}
                change={(v) => {
                  select('none')
                  setTools({ ...tools, ...v })
                }}
              />
              <div className="corner">
                <button
                  title="Toggle grid"
                  aria-pressed={s.grid}
                  onClick={() => set({ ...s, grid: !s.grid })}
                >
                  <Grid2X2 />
                </button>
                <button title="Board guide" onClick={() => ask('guide')}>
                  <CircleHelp />
                </button>
              </div>
              {selection !== 'none' && (picked || typeof selection === 'object') && (
                <ObjectMenu
                  edit={
                    typeof selection === 'object' || (picked?.text && picked.type !== 'Sketch')
                      ? () => edit(selection)
                      : undefined
                  }
                  copy={duplicate}
                  remove={remove}
                  rotate={
                    picked && ['Block', 'Node', ...structures].includes(picked.type) && b.depth
                      ? () =>
                          change({
                            marks: b.marks.map((m, i) =>
                              selection === i
                                ? {
                                    ...m,
                                    angle: (m.angle ?? 0.38) > 0.6 ? -0.72 : (m.angle ?? 0.38) + 0.28,
                                  }
                                : m,
                            ),
                          })
                      : undefined
                  }
                />
              )}
              {!present && (
                <button
                  className="show tray"
                  title={visible ? 'Hide visualization panel' : 'Show visualization panel'}
                  aria-expanded={visible}
                  onClick={() => collapse(visible)}
                >
                  {visible ? <PanelRightClose /> : <PanelRightOpen />}
                </button>
              )}
              {present && (
                <button
                  className="exit black"
                  onClick={() => {
                    focus(false)
                    if (lesson && document.fullscreenElement) document.exitFullscreen().catch(() => {})
                  }}
                >
                  Exit presentation
                </button>
              )}
            </main>
          </div>
          {visible &&
            (lesson ? (
              lesson.inspector
            ) : (
              <Inspector
                {...{ b, steps, pos, editData, stop }}
                change={(patch, remember) => {
                  select('none')
                  change(patch, remember)
                }}
                hide={() => collapse(true)}
              />
            ))}
        </div>
        {typeof modal === 'object' && <Editor form={modal} close={close} />}
        {modal === 'syllabus' && <Syllabus save={addCourse} close={close} />}
        {modal === 'settings' && (
          <Dialog title="Board settings" close={close}>
            {config('Dotted grid', s.grid, (grid) => set({ ...s, grid }))}
            {config('3D objects', b.depth, (depth) => change({ depth }, false))}
            {b.model !== 'Notes' &&
              config('Step through code line by line', b.lineSteps !== false, (lineSteps) => {
                const index = lineSteps
                  ? linePosition(b, pos)
                  : steps.slice(0, pos + 1).filter((frame) => !frame.detail).length - 1
                change({ lineSteps, pos: Math.max(0, index ?? 0) }, false)
              })}
            {topic.subtopics.length > 0 && (
              <>
                <h3>Subtopics</h3>
                {topic.subtopics.map((v, i) => {
                  const op = operationFrom(v)
                  return op && modes[b.model].some((o) => o === op) ? (
                    <button
                      key={i}
                      onClick={() => {
                        change({ op, pos: 0, enabled: true })
                        close()
                      }}
                    >
                      {v}
                    </button>
                  ) : (
                    <p key={i}>{v}</p>
                  )
                })}
              </>
            )}
            <button className="option" onClick={() => ask('guide')}>
              <CircleHelp /> Board guide
            </button>
            <button
              className="option"
              onClick={() => {
                change({ marks: b.marks.filter((m) => m.layer !== 'scene') })
                close()
                select('none')
              }}
            >
              <Trash2 />
              Clear model annotations
            </button>
            <button
              className="option"
              onClick={() => {
                change({ marks: [] })
                close()
                select('none')
                toast('Canvas cleared. Undo to restore.')
              }}
            >
              <Trash2 />
              Clear both canvases
            </button>
          </Dialog>
        )}
        {modal === 'guide' && (
          <Dialog title="Teaching with Slate" close={close}>
            <p>
              Drag a block onto the model to insert a value, or into Class notes to create a separate
              object. Select an object to edit, duplicate or remove it. Drag the corner handle to
              resize.
            </p>
            <p>
              Drag the empty model area to orbit in 3D. Drag blocks sideways to reorder. Use Hand to pan
              and the wheel or zoom buttons to scale either view.
            </p>
            <p>
              Press Space to play or pause. Use ← and → to step. Writing over the model pauses playback.
              Apply result commits the final values.
            </p>
            <p>
              Code in Class notes shows the selected Python function body. The arrow follows playback.
              Use the divider to reveal more lines. Hide code for extra writing space, or switch to key
              steps in Settings. Writing over code pauses playback.
            </p>
            <p>
              In linear search, lavender blocks have been visited, orange marks the current comparison
              and green marks a match. Example memory addresses start at 0x1000 with four bytes per
              integer.
            </p>
            <p>
              Each topic saves locally. Use Export for a portable copy. Ctrl+Z undoes an edit,
              Ctrl+Shift+Z redoes it. Esc exits presentation.
            </p>
          </Dialog>
        )}
        {modal === 'export' && (
          <Dialog title="Export & import" close={close}>
            <p>Capture the visible board or save all courses and notes as a teaching session.</p>
            {[false, true].map((pdf) => (
              <button
                key={String(pdf)}
                className="option"
                onClick={async () => {
                  close()
                  select('none')
                  try {
                    await exportBoard(s, pdf)
                  } catch {
                    toast('Could not export the board.')
                  }
                }}
              >
                {pdf ? <FileText /> : <FileImage />}Export board as {pdf ? 'PDF' : 'PNG'}
              </button>
            ))}
            <button
              className="option"
              onClick={() => {
                download(
                  new Blob([JSON.stringify(s)], { type: 'application/json' }),
                  'Slate-session.json',
                )
                close()
              }}
            >
              <FileJson />
              Export teaching session
            </button>
            <label className="option">
              <Upload />
              Import teaching session
              <input
                hidden
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  e.target.value = ''
                  try {
                    const next = schema.parse(JSON.parse(await file.text()))

                    if (confirm('Replace all local courses and notes with this session?')) {
                      histories.current.clear()
                      select('none')
                      fail(false)
                      window.history.replaceState(
                        null,
                        '',
                        next.courses[next.current[0]].units[next.current[1]].topics[next.current[2]]
                          .model === 'Notes' && next.courses[next.current[0]].title === tmcCourse.title
                          ? href('playground', next.current[1], next.current[2])
                          : '#/board',
                      )
                      setView('playground')
                      set(next)
                      close()
                    }
                  } catch {
                    alert('This file is not a valid Slate session.')
                  }
                }}
              />
            </label>
          </Dialog>
        )}
        {(message || failed) && (
          <div role="status" className="toast">
            {message || 'Auto-save unavailable. Export a session before closing.'}
          </div>
        )}
      </div>
    )
  }
}
createRoot(document.getElementById('root')!).render(<App />)
