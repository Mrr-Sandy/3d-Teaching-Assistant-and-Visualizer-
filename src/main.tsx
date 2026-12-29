import { BoardArrows } from './BoardArrows'
import { BoardActions } from './DemoControlsShutter'
import { NextTopicContext } from './nextTopic'
import { useState, useRef, useMemo, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ChevronDown,
  ChevronRight,
  Presentation,
  Maximize,
  Settings2,
  PanelRightClose,
  PanelRightOpen,
  Download,
  Grid2X2,
  LayoutGrid,
  Upload,
  Trash2,
  CircleHelp,
  FileImage,
  FileText,
  FileJson,
} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource/caveat/latin-600.css'
import './board.css'
import { tmcCourse, definition } from './tmcCourse'
import {
  BasicCourseIndex,
  CheatSheetsIndex,
  CourseIndex,
  CourseTabs,
  readBasicRoute,
  readCheatSheetRoute,
  readRoute,
  atRoute,
  basicHref,
  href,
  type BasicRoute,
  type CourseView,
} from './coursePages'
import { TopicReading } from './TopicReading'
import { CourseDiagram } from './CourseDiagram'
import { UnitOneLesson, type LessonParts } from './course/tmc203/unit-1/UnitOneLesson'
import { BubbleSortDemo } from './BubbleSortDemo'
import { ArrayClassDemo } from './ArrayClassDemo'
import { BasicTerminologyDemo } from './course/tmc203/unit-1/basic-terminology/BasicTerminologyDemo'
import { PointersDemo } from './course/tmc203/unit-1/pointers/PointersDemo'
import { DynamicMemoryDemo } from './course/tmc203/unit-1/dynamic-memory/DynamicMemoryDemo'
import { StackArrayDemo } from './course/tmc203/unit-1/stacks/array/StackArrayDemo'
import { StackLinkedDemo } from './course/tmc203/unit-1/stacks/linked/StackLinkedDemo'
import { ExpressionsDemo } from './course/tmc203/unit-1/expressions/ExpressionsDemo'
import { QueueArrayDemo } from './course/tmc203/unit-1/queues/array/QueueArrayDemo'
import { QueueLinkedDemo } from './course/tmc203/unit-1/queues/linked/QueueLinkedDemo'
import { CircularQueueDemo } from './course/tmc203/unit-1/queues/circular/CircularQueueDemo'
import { DequeDemo } from './course/tmc203/unit-1/queues/deque/DequeDemo'
import { PriorityQueueDemo } from './course/tmc203/unit-1/queues/priority/PriorityQueueDemo'
import { SinglyLinkedDemo } from './course/tmc203/unit-1/linked-lists/singly/SinglyLinkedDemo'
import { TwoWayHeaderDemo } from './course/tmc203/unit-1/linked-lists/two-way-header/TwoWayHeaderDemo'
import { CircularLinkedDemo } from './course/tmc203/unit-1/linked-lists/circular/CircularLinkedDemo'
import { DoublyLinkedDemo } from './course/tmc203/unit-1/linked-lists/doubly/DoublyLinkedDemo'
import { GeneralTreesDemo } from './GeneralTreesDemo'
import { UNIT2_TOPICS_DATA, UnitTwoTopicDemo } from './UnitTwoTopicDemo'
import { CheatSheetsBook } from './CheatSheetsBook'
import { isArrayDemoOp } from './arrayDemoMeta'
import { HomePage } from './HomePage'
import { type Board, type Layer, type Session, restore, schema, storageKey, fresh } from './session'
import { type Course, isBasicCourse, operationFrom } from './syllabus'
import { createSteps, graphEdges, linePosition } from './algorithms'
import { names, modes, numbers, capacity, clamp, indexMax, type Model, type Op } from './catalog'
import { download, exportBoard } from './files'
import { Syllabus, Editor, Dialog, type Form } from './Dialogs'
import { Inspector, Playback, subtitle } from './Lesson'
import { Paper, coordinates, nearest, type Selection } from './Paper'
import { Rail, History, ObjectMenu, makeMark, structures, type ToolState } from './tools'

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
const isHomeHash = (hash: string) => !hash || hash === '#' || hash === '#/'
function App() {
  const [s, set] = useState(() => {
    const route = readRoute(location.hash)
    return route ? atRoute(initial.session, route) : initial.session
  })
  function chooseGrid(grid: boolean) {
    set((current) => ({ ...current, grid, paperChosen: true }))
  }
  function toggleGrid() {
    chooseGrid(!s.grid)
  }
  const [showHome, setShowHome] = useState(() => isHomeHash(location.hash))
  const [view, setView] = useState<CourseView>(() => readRoute(location.hash)?.view ?? 'playground')
  const [basicRoute, setBasicRoute] = useState<BasicRoute | undefined>(() => readBasicRoute(location.hash))
  const lessonControls = useRef<LessonParts | undefined>(undefined)
  useEffect(() => {
    function sync() {
      const route = readRoute(location.hash)
      const nextBasic = readBasicRoute(location.hash)
      const nextCheat = readCheatSheetRoute(location.hash)
      run(false)
      open('')
      select('none')
      focus(false)
      if (isHomeHash(location.hash)) {
        setBasicRoute(undefined)
        setCheatSheetDir(false)
        setCheatSheetMode(null)
        setShowHome(true)
        return
      }
      if (nextCheat) {
        setShowHome(false)
        setBasicRoute(undefined)
        if (nextCheat.view === 'directory') {
          setCheatSheetDir(true)
          setCheatSheetMode(null)
        } else {
          setCheatSheetDir(false)
          setCheatSheetMode(nextCheat.unit)
          setView('playground')
        }
        return
      }
      if (route) {
        setShowHome(false)
        setBasicRoute(undefined)
        setCheatSheetDir(false)
        setCheatSheetMode(null)
        setView(route.view)
        set((prev) => atRoute(prev, route))
        return
      }
      if (nextBasic) {
        setShowHome(false)
        setBasicRoute(nextBasic)
        return
      }
      if (location.hash === '#/board') {
        setShowHome(false)
        setBasicRoute(undefined)
        set((prev) => {
          const curTopic = prev.courses[prev.current[0]]?.units[prev.current[1]]?.topics[prev.current[2]]
          if (curTopic && curTopic.unitOneTopic === undefined && curTopic.lessonId === undefined)
            return prev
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
  const [basicTermsDemo, setBasicTermsDemo] = useState(true)
  const [pointersDemo, setPointersDemo] = useState(true)
  const [stackArrayDemo, setStackArrayDemo] = useState(true)
  const [stackLinkedDemo, setStackLinkedDemo] = useState(true)
  const [expressionsDemo, setExpressionsDemo] = useState(true)
  const [queueArrayDemo, setQueueArrayDemo] = useState(true)
  const [circularQueueDemo, setCircularQueueDemo] = useState(true)
  const [dequeDemo, setDequeDemo] = useState(true)
  const [priorityQueueDemo, setPriorityQueueDemo] = useState(true)
  const [singlyLinkedDemo, setSinglyLinkedDemo] = useState(true)
  const [twoWayHeaderDemo, setTwoWayHeaderDemo] = useState(true)
  const [circularLinkedDemo, setCircularLinkedDemo] = useState(true)
  const [doublyLinkedDemo, setDoublyLinkedDemo] = useState(true)
  const [generalTreesDemo] = useState(true)
  const [cheatSheetMode, setCheatSheetMode] = useState<null | 1 | 2>(() => {
    const cs = readCheatSheetRoute(location.hash)
    return cs?.view === 'unit' ? cs.unit : null
  })
  const [cheatSheetDir, setCheatSheetDir] = useState(() => readCheatSheetRoute(location.hash)?.view === 'directory')
  const [blankBoard, setBlankBoard] = useState(false)
  useEffect(() => {
    const mq = matchMedia('(max-width:980px)')
    const sync = () => collapse(mq.matches)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  const [fold, collapse] = useState(innerWidth <= 980),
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
    } else if (location.hash !== '#/board') historyURL('#/board')
    setShowHome(false)
    setBasicRoute(undefined)
    setBlankBoard(false)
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
      if (k === 'arrowright' || k === 'arrowleft') {
        if (e.defaultPrevented || e.isComposing || cmd || e.altKey || e.shiftKey || blankBoard ||
            document.querySelector('main [data-board-step]')) return
      }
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
        if (
          (topic.unitOneTopic === 0 && basicTermsDemo) ||
          (topic.unitOneTopic === 1 && pointersDemo) ||
          (topic.unitOneTopic === 2 && stackArrayDemo) ||
          (topic.unitOneTopic === 3 && stackLinkedDemo) ||
          (topic.unitOneTopic === 4 && expressionsDemo) ||
          (topic.unitOneTopic === 5 && queueArrayDemo) ||
          (topic.unitOneTopic === 6 && circularQueueDemo) ||
          (topic.unitOneTopic === 7 && dequeDemo) ||
          (topic.unitOneTopic === 8 && priorityQueueDemo) ||
          (topic.unitOneTopic === 9 && singlyLinkedDemo) ||
          (topic.unitOneTopic === 10 && twoWayHeaderDemo) ||
          (topic.unitOneTopic === 11 && circularLinkedDemo) ||
          (topic.unitOneTopic === 12 && doublyLinkedDemo) ||
          (topic.lessonId === 200 && generalTreesDemo) ||
          (topic.lessonId !== undefined && !!UNIT2_TOPICS_DATA[String(topic.lessonId)])
        )
          return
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
    if (showHome) document.title = 'Slate · 3D Teaching Assistant'
    else if (basicRoute)
      document.title =
        (basicRoute.view === 'subject'
          ? 'Basic DSA'
          : `Unit ${basicRoute.u + 1} · Basic DSA`) + ' · Slate'
    else if (isCourse)
      document.title =
        (view === 'subject'
          ? 'Advanced DSA'
          : view === 'unit'
            ? unit.title
            : topic.title + (view === 'playground' ? ' · Playground' : '')) + ' · Slate'
    else document.title = 'Slate'
  }, [showHome, basicRoute, isCourse, unit.title, topic.title, view])
  function openResumeBoard() {
    setShowHome(false)
    setBasicRoute(undefined)
    setBlankBoard(false)
    if (isCourse) {
      const next = href('playground', u, t)
      if (location.hash !== next) historyURL(next)
      setView('playground')
    } else if (location.hash !== '#/board') {
      historyURL('#/board')
    }
  }
  function openBlankBoard() {
    setShowHome(false)
    setBasicRoute(undefined)
    setBlankBoard(true)
    setTools((prev) => ({ ...prev, tool: 'Pen' }))
    if (location.hash !== '#/board') historyURL('#/board')
  }
  function openQuickDemo(targetModel: Model, targetOp: Op) {
    stop()
    close()
    select('none')
    const idx = s.courses.findIndex(isBasicCourse)
    const ci = idx >= 0 ? idx : 0
    const targetCourse = s.courses[ci]
    let ui = 0
    let ti = 0
    let found = false
    for (let i = 0; i < targetCourse.units.length && !found; i++) {
      const topics = targetCourse.units[i].topics
      const preferred =
        targetModel === 'Arrays' && (targetOp === 'search' || targetOp === 'binary')
          ? 'Searching'
          : targetModel === 'Arrays' && ['bubble', 'selection', 'insertion'].includes(targetOp)
            ? 'Sorting'
            : undefined
      const match = topics.findIndex((item) =>
        preferred ? item.model === targetModel && item.title === preferred : item.model === targetModel,
      )
      const fallback = topics.findIndex((item) => item.model === targetModel)
      if (match >= 0 || fallback >= 0) {
        ui = i
        ti = match >= 0 ? match : fallback
        found = true
      }
    }
    const nextCurrent: Session['current'] = [ci, ui, ti]
    const id = nextCurrent.join('.')
    set((prev) => {
      const targetTopic = prev.courses[ci].units[ui].topics[ti]
      const base = prev.boards[id] ?? fresh(targetTopic)
      return {
        ...prev,
        current: nextCurrent,
        boards: {
          ...prev.boards,
          [id]: { ...base, op: targetOp, pos: 0, enabled: true },
        },
      }
    })
    setShowHome(false)
    setBasicRoute(undefined)
    setBlankBoard(false)
    if (location.hash !== '#/board') historyURL('#/board')
  }
  const basicIndex = s.courses.findIndex(isBasicCourse)
  if (showHome) {
    return (
      <>
        <HomePage
          courses={s.courses}
          onOpenBoard={openResumeBoard}
          onBlankBoard={openBlankBoard}
          onQuickDemo={openQuickDemo}
          onOpenCourse={(idx) => go([idx, 0, 0])}
          onImportSyllabus={() => ask('syllabus')}
          onExportImport={() => ask('export')}
        />
        {modal === 'syllabus' && <Syllabus save={addCourse} close={close} />}
        {modal === 'export' && (
          <Dialog title="Teaching session" close={close}>
            <p>Export a portable JSON backup or import a saved classroom session.</p>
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
      </>
    )
  }
  if (basicRoute && basicIndex >= 0) {
    return (
      <BasicCourseIndex
        course={s.courses[basicIndex]}
        view={basicRoute.view}
        u={basicRoute.u}
        openTopic={(unitIdx, topicIdx) => go([basicIndex, unitIdx, topicIdx])}
      />
    )
  }
  if (cheatSheetDir) return <CheatSheetsIndex />
  if (isCourse && (view === 'subject' || view === 'unit')) return <CourseIndex view={view} u={u} />
  if (isCourse && view === 'lesson') return <TopicReading u={u} t={t} />
  if (playground) {
    const next = unit.topics[t + 1]
    const advance = next && next.unitOneTopic !== 13 ? () => go([c, u, t + 1]) : undefined
    return (
      <UnitOneLesson
        key={key}
        board={b}
        topic={topic.unitOneTopic ?? t}
        nextTopic={advance}
        queueVariant={topic.unitOneTopic===5 ? (topic.unitOnePart==='linked'?'Linked':'Array') : undefined}
        definition={topic.lessonId === undefined ? undefined : definition(topic.lessonId)}
        save={(exercise) => change({ exercise }, false)}
        hide={() => collapse(true)}
        render={(parts) => {
          lessonControls.current = parts
          return (
            <NextTopicContext.Provider value={advance}>
              <BoardActions.Provider value={{
                onOpenSyllabus: () => ask('syllabus'),
                onOpenAdvancedUnit1: () => { location.hash = href('unit', 0) },
                gridOn: s.grid,
                onToggleGrid: toggleGrid,
                onOpenGuide: () => ask('guide'),
                onOpenUnits: () => { location.hash = basicHref('subject') },
                onExport: () => ask('export'),
                onSettings: () => ask('settings'),
              }}>
                {workspace(parts)}
              </BoardActions.Provider>
            </NextTopicContext.Provider>
          )
        }}
      />
    )
  }
  return workspace()
  function workspace(lesson?: LessonParts) {
    const isBubble = (!!lesson && topic.lessonId === 304) || (!lesson && b.op === 'bubble')
    const isBasicTerms = !!lesson && topic.unitOneTopic === 0
    const isPointers = !!lesson && topic.unitOneTopic === 1
    const isStackArray = !!lesson && topic.unitOneTopic === 2
    const isStackLinked = !!lesson && topic.unitOneTopic === 3
    const isExpressions = !!lesson && topic.unitOneTopic === 4
    const isQueueArray = !!lesson && topic.unitOneTopic === 5
    const isCircularQueue = !!lesson && topic.unitOneTopic === 6
    const isDeque = !!lesson && topic.unitOneTopic === 7
    const isPriorityQueue = !!lesson && topic.unitOneTopic === 8
    const isSinglyLinked = !!lesson && topic.unitOneTopic === 9
    const isTwoWayHeader = !!lesson && topic.unitOneTopic === 10
    const isCircularLinked = !!lesson && topic.unitOneTopic === 11
    const isDoublyLinked = !!lesson && topic.unitOneTopic === 12
    const isGeneralTrees = !!lesson && topic.lessonId === 200
    const hasUnit2Topic = !!lesson && topic.lessonId !== undefined && !!UNIT2_TOPICS_DATA[String(topic.lessonId)]
    const isCheatSheets = !!lesson && topic.unitOneTopic === 13
    const showBubbleDemo = isBubble && bubbleDemo && (!!lesson || b.enabled)
    const showArrayDemo = !isBubble && !lesson && b.enabled && b.model === 'Arrays' && isArrayDemoOp(b.op)
    const showBasicTermsDemo = isBasicTerms && basicTermsDemo
    const showPointersDemo = isPointers && pointersDemo
    const showStackArrayDemo = isStackArray && stackArrayDemo
    const showStackLinkedDemo = isStackLinked && stackLinkedDemo
    const showExpressionsDemo = isExpressions && expressionsDemo
    const showQueueArrayDemo = isQueueArray && queueArrayDemo
    const showCircularQueueDemo = isCircularQueue && circularQueueDemo
    const showDequeDemo = isDeque && dequeDemo
    const showPriorityQueueDemo = isPriorityQueue && priorityQueueDemo
    const showSinglyLinkedDemo = isSinglyLinked && singlyLinkedDemo
    const showTwoWayHeaderDemo = isTwoWayHeader && twoWayHeaderDemo
    const showCircularLinkedDemo = isCircularLinked && circularLinkedDemo
    const showDoublyLinkedDemo = isDoublyLinked && doublyLinkedDemo
    const showGeneralTreesDemo = cheatSheetMode === null && isGeneralTrees && generalTreesDemo
    const showUnit2TopicDemo = cheatSheetMode === null && hasUnit2Topic
    const showCheatSheets = cheatSheetMode !== null || isCheatSheets
    const toggleDemoFullscreen = () => {
      if (present) {
        focus(false)
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      } else {
        focus(true)
        document.documentElement
          .requestFullscreen()
          .catch(() => toast('Presentation is active in this window.'))
      }
    }
    const showAnyDemo =
      showBubbleDemo ||
      showArrayDemo ||
      showBasicTermsDemo ||
      showPointersDemo ||
      showStackArrayDemo ||
      showStackLinkedDemo ||
      showExpressionsDemo ||
      showQueueArrayDemo ||
      showCircularQueueDemo ||
      showDequeDemo ||
      showPriorityQueueDemo ||
      showSinglyLinkedDemo ||
      showTwoWayHeaderDemo ||
      showCircularLinkedDemo ||
      showDoublyLinkedDemo ||
      showGeneralTreesDemo ||
      showUnit2TopicDemo ||
      showCheatSheets
    const currentSequence = lesson?.frame?.cells[0]
    const lessonItems =
      lesson?.values && currentSequence && /^-?\d+(?: → -?\d+)*$/.test(currentSequence)
        ? currentSequence.split(' → ').map(Number)
        : (lesson?.values?.items ?? [])
    return (
      <div className={'app' + (present ? ' presenting' : '') + (lesson ? ' course-playground' : '')}>
        <header>
          <a className="brand course-home" href="#/" title="Slate home">
            <img src="/slate.svg" alt="" />
            Slate
          </a>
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
                    : isBasicCourse(s.courses[i])
                      ? (location.hash = basicHref('subject'))
                      : go([i, 0, 0])
              }
            />
            <ChevronRight />
            <Selector
              label={lesson ? 'Lesson unit' : 'Unit'}
              options={[...course.units.map((o) => o.title), 'Cheat Sheets']}
              value={cheatSheetMode !== null ? course.units.length : u}
              set={(i) => {
                if (i === course.units.length) {
                  setCheatSheetMode(1)
                } else {
                  setCheatSheetMode(null)
                  go([c, i, 0])
                }
              }}
            />
            <ChevronRight />
            <Selector
              label={cheatSheetMode !== null ? 'Cheat sheet' : lesson ? 'Lesson topic' : 'Topic'}
              options={
                cheatSheetMode !== null
                  ? ['Unit 1 Cheat Sheet', 'Unit 2 Cheat Sheet']
                  : unit.topics.filter((o) => o.unitOneTopic !== 13).map((o) => o.title)
              }
              value={cheatSheetMode !== null ? cheatSheetMode - 1 : t}
              set={(i) => {
                if (cheatSheetMode !== null) {
                  setCheatSheetMode(i === 0 ? 1 : 2)
                } else {
                  go([c, u, i])
                }
              }}
            />
          </div>
          <div className="spacer" />
          {!showAnyDemo && (
            <>
              {!isCourse && isBasicCourse(course) && (
                <a className="course-units-link" href={basicHref('subject')} title="Browse Basic DSA units">
                  <LayoutGrid />
                  <span>Units</span>
                </a>
              )}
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
            </>
          )}
        </header>
        <div className="workspace">
          <div className="center">
            <main
              className={[
                s.grid && 'dotted',
                lesson && 'lesson-workspace',
                showAnyDemo && 'has-bs-demo',
                blankBoard && 'is-blank-board',
                ['Select', 'Move', 'Hand'].includes(tools.tool) ? 'model-active' : 'notes-active',
              ]
                .filter(Boolean)
                .join(' ')}
              key={key}
            >
              {!blankBoard && !modal && <BoardArrows key={cheatSheetMode ?? 'lesson'} />}
              {blankBoard && (
                <div className="blank-board-surface dotted" aria-label="Blank dotted board" />
              )}
              {(showAnyDemo || blankBoard) && (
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
              {showArrayDemo && (
                <ArrayClassDemo
                  board={b}
                  onNumbersChange={(nums) => change({ a: nums, pos: 0 })}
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
              )}
              {showPointersDemo && topic.unitOnePart !== 'dma' && (
                <PointersDemo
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
                  onOpenSyllabus={() => ask('syllabus')}
                  onOpenAdvancedUnit1={() => {
                    location.hash = href('unit', 0)
                  }}
                  gridOn={s.grid}
                  onToggleGrid={toggleGrid}
                  onOpenGuide={() => ask('guide')}
                  onOpenUnits={() => {
                    location.hash = basicHref('subject')
                  }}
                  onExport={() => ask('export')}
                  onSettings={() => ask('settings')}
                />
              )}
              {showPointersDemo && topic.unitOnePart === 'dma' && (
                <DynamicMemoryDemo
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
                  onOpenSyllabus={() => ask('syllabus')}
                  onOpenAdvancedUnit1={() => {
                    location.hash = href('unit', 0)
                  }}
                  gridOn={s.grid}
                  onToggleGrid={toggleGrid}
                  onOpenGuide={() => ask('guide')}
                  onOpenUnits={() => {
                    location.hash = basicHref('subject')
                  }}
                  onExport={() => ask('export')}
                  onSettings={() => ask('settings')}
                />
              )}
              {isPointers && !pointersDemo && (
                <div className="bs-mode-toggle" role="group" aria-label="Pointers view">
                  <button aria-pressed="false" onClick={() => setPointersDemo(true)}>
                    Class demo
                  </button>
                  <button aria-pressed="true" onClick={() => setPointersDemo(false)}>
                    3D board
                  </button>
                </div>
              )}
              {showStackArrayDemo && (
                <StackArrayDemo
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
                  onOpenSyllabus={() => ask('syllabus')}
                  onOpenAdvancedUnit1={() => {
                    location.hash = href('unit', 0)
                  }}
                  gridOn={s.grid}
                  onToggleGrid={toggleGrid}
                  onOpenGuide={() => ask('guide')}
                  onOpenUnits={() => {
                    location.hash = basicHref('subject')
                  }}
                  onExport={() => ask('export')}
                  onSettings={() => ask('settings')}
                />
              )}
              {isStackArray && !stackArrayDemo && (
                <div className="bs-mode-toggle" role="group" aria-label="Stack using array view">
                  <button aria-pressed="false" onClick={() => setStackArrayDemo(true)}>
                    Class demo
                  </button>
                  <button aria-pressed="true" onClick={() => setStackArrayDemo(false)}>
                    3D board
                  </button>
                </div>
              )}
              {showStackLinkedDemo && (
                <StackLinkedDemo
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
                  onOpenSyllabus={() => ask('syllabus')}
                  onOpenAdvancedUnit1={() => {
                    location.hash = href('unit', 0)
                  }}
                  gridOn={s.grid}
                  onToggleGrid={toggleGrid}
                  onOpenGuide={() => ask('guide')}
                  onOpenUnits={() => {
                    location.hash = basicHref('subject')
                  }}
                  onExport={() => ask('export')}
                  onSettings={() => ask('settings')}
                />
              )}
              {isStackLinked && !stackLinkedDemo && (
                <div className="bs-mode-toggle" role="group" aria-label="Stack using linked list view">
                  <button aria-pressed="false" onClick={() => setStackLinkedDemo(true)}>
                    Class demo
                  </button>
                  <button aria-pressed="true" onClick={() => setStackLinkedDemo(false)}>
                    3D board
                  </button>
                </div>
              )}
              {showExpressionsDemo && (
                <ExpressionsDemo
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
                  onOpenSyllabus={() => ask('syllabus')}
                  onOpenAdvancedUnit1={() => {
                    location.hash = href('unit', 0)
                  }}
                  gridOn={s.grid}
                  onToggleGrid={toggleGrid}
                  onOpenGuide={() => ask('guide')}
                  onOpenUnits={() => {
                    location.hash = basicHref('subject')
                  }}
                  onExport={() => ask('export')}
                  onSettings={() => ask('settings')}
                />
              )}
              {isExpressions && !expressionsDemo && (
                <div className="bs-mode-toggle" role="group" aria-label="Infix, prefix and postfix view">
                  <button aria-pressed="false" onClick={() => setExpressionsDemo(true)}>
                    Class demo
                  </button>
                  <button aria-pressed="true" onClick={() => setExpressionsDemo(false)}>
                    3D board
                  </button>
                </div>
              )}
              {showQueueArrayDemo &&
                (topic.unitOnePart !== 'linked' ? (
                  <QueueArrayDemo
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
                    onSwitchToClassic={() => setQueueArrayDemo(false)}
                  />
                ) : (
                  <QueueLinkedDemo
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
                    onSwitchToClassic={() => setQueueArrayDemo(false)}
                  />
                ))}
              {isQueueArray && !queueArrayDemo && (
                <div className="bs-mode-toggle" role="group" aria-label="Queue using array view">
                  <button aria-pressed="false" onClick={() => setQueueArrayDemo(true)}>
                    Class demo
                  </button>
                  <button aria-pressed="true" onClick={() => setQueueArrayDemo(false)}>
                    3D board
                  </button>
                </div>
              )}
              {showCircularQueueDemo && (
                <CircularQueueDemo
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
                  onSwitchToClassic={() => setCircularQueueDemo(false)}
                />
              )}
              {isCircularQueue && !circularQueueDemo && (
                <div className="bs-mode-toggle" role="group" aria-label="Circular queue view">
                  <button aria-pressed="false" onClick={() => setCircularQueueDemo(true)}>
                    Class demo
                  </button>
                  <button aria-pressed="true" onClick={() => setCircularQueueDemo(false)}>
                    3D board
                  </button>
                </div>
              )}
              {showDequeDemo && (
                <DequeDemo
                  isFullscreen={present}
                  onToggleFullscreen={toggleDemoFullscreen}
                  onSwitchToClassic={() => setDequeDemo(false)}
                />
              )}
              {showGeneralTreesDemo && (
                <GeneralTreesDemo
                  isFullscreen={present}
                  onToggleFullscreen={toggleDemoFullscreen}
                  onOpenSyllabus={() => ask('syllabus')}
                  onOpenAdvancedUnit1={() => {
                    location.hash = href('unit', 0)
                  }}
                  gridOn={s.grid}
                  onToggleGrid={toggleGrid}
                  onOpenGuide={() => ask('guide')}
                  onOpenUnits={() => {
                    location.hash = basicHref('subject')
                  }}
                  onExport={() => ask('export')}
                  onSettings={() => ask('settings')}
                />
              )}
              {showUnit2TopicDemo && topic.lessonId !== undefined && (
                <UnitTwoTopicDemo
                  lessonId={topic.lessonId}
                  isFullscreen={present}
                  onToggleFullscreen={toggleDemoFullscreen}
                  onOpenSyllabus={() => ask('syllabus')}
                  onOpenAdvancedUnit1={() => {
                    location.hash = href('unit', 0)
                  }}
                  gridOn={s.grid}
                  onToggleGrid={toggleGrid}
                  onOpenGuide={() => ask('guide')}
                  onOpenUnits={() => {
                    location.hash = basicHref('subject')
                  }}
                  onExport={() => ask('export')}
                  onSettings={() => ask('settings')}
                />
              )}
              {isDeque && !dequeDemo && (
                <div className="bs-mode-toggle" role="group" aria-label="D-queue view">
                  <button aria-pressed="false" onClick={() => setDequeDemo(true)}>
                    Class demo
                  </button>
                  <button aria-pressed="true" onClick={() => setDequeDemo(false)}>
                    3D board
                  </button>
                </div>
              )}
              {showPriorityQueueDemo && (
                <PriorityQueueDemo
                  isFullscreen={present}
                  onToggleFullscreen={toggleDemoFullscreen}
                  onSwitchToClassic={() => setPriorityQueueDemo(false)}
                />
              )}
              {isPriorityQueue && !priorityQueueDemo && (
                <div className="bs-mode-toggle" role="group" aria-label="Priority queue view">
                  <button aria-pressed="false" onClick={() => setPriorityQueueDemo(true)}>
                    Class demo
                  </button>
                  <button aria-pressed="true" onClick={() => setPriorityQueueDemo(false)}>
                    3D board
                  </button>
                </div>
              )}
              {showSinglyLinkedDemo && (
                <SinglyLinkedDemo
                  isFullscreen={present}
                  onToggleFullscreen={toggleDemoFullscreen}
                  onSwitchToClassic={() => setSinglyLinkedDemo(false)}
                />
              )}
              {isSinglyLinked && !singlyLinkedDemo && (
                <div className="bs-mode-toggle" role="group" aria-label="Singly linked list view">
                  <button aria-pressed="false" onClick={() => setSinglyLinkedDemo(true)}>
                    Class demo
                  </button>
                  <button aria-pressed="true" onClick={() => setSinglyLinkedDemo(false)}>
                    3D board
                  </button>
                </div>
              )}
              {showTwoWayHeaderDemo && (
                <TwoWayHeaderDemo
                  isFullscreen={present}
                  onToggleFullscreen={toggleDemoFullscreen}
                  onSwitchToClassic={() => setTwoWayHeaderDemo(false)}
                />
              )}
              {isTwoWayHeader && !twoWayHeaderDemo && (
                <div className="bs-mode-toggle" role="group" aria-label="Two-way header list view">
                  <button aria-pressed="false" onClick={() => setTwoWayHeaderDemo(true)}>
                    Class demo
                  </button>
                  <button aria-pressed="true" onClick={() => setTwoWayHeaderDemo(false)}>
                    3D board
                  </button>
                </div>
              )}
              {showCircularLinkedDemo && (
                <CircularLinkedDemo
                  isFullscreen={present}
                  onToggleFullscreen={toggleDemoFullscreen}
                  onSwitchToClassic={() => setCircularLinkedDemo(false)}
                />
              )}
              {isCircularLinked && !circularLinkedDemo && (
                <div className="bs-mode-toggle" role="group" aria-label="Circular linked list view">
                  <button aria-pressed="false" onClick={() => setCircularLinkedDemo(true)}>
                    Class demo
                  </button>
                  <button aria-pressed="true" onClick={() => setCircularLinkedDemo(false)}>
                    3D board
                  </button>
                </div>
              )}
              {showDoublyLinkedDemo && (
                <DoublyLinkedDemo
                  isFullscreen={present}
                  onToggleFullscreen={toggleDemoFullscreen}
                  onSwitchToClassic={() => setDoublyLinkedDemo(false)}
                />
              )}
              {showCheatSheets && <CheatSheetsBook unit={cheatSheetMode ?? 1} />}
              {isDoublyLinked && !doublyLinkedDemo && (
                <div className="bs-mode-toggle" role="group" aria-label="Doubly linked list view">
                  <button aria-pressed="false" onClick={() => setDoublyLinkedDemo(true)}>
                    Class demo
                  </button>
                  <button aria-pressed="true" onClick={() => setDoublyLinkedDemo(false)}>
                    3D board
                  </button>
                </div>
              )}
              {showBasicTermsDemo && (
                <BasicTerminologyDemo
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
                  onOpenSyllabus={() => ask('syllabus')}
                  onOpenAdvancedUnit1={() => {
                    location.hash = href('unit', 0)
                  }}
                  gridOn={s.grid}
                  onToggleGrid={toggleGrid}
                  onOpenGuide={() => ask('guide')}
                  onOpenUnits={() => {
                    location.hash = basicHref('subject')
                  }}
                  onExport={() => ask('export')}
                  onSettings={() => ask('settings')}
                />
              )}
              {isBasicTerms && !basicTermsDemo && (
                <div className="bs-mode-toggle" role="group" aria-label="Basic terminology view">
                  <button aria-pressed="false" onClick={() => setBasicTermsDemo(true)}>
                    Class demo
                  </button>
                  <button aria-pressed="true" onClick={() => setBasicTermsDemo(false)}>
                    3D board
                  </button>
                </div>
              )}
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
                  onClick={toggleGrid}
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
              {!present && !showAnyDemo && (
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
            !showAnyDemo &&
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
            {config('Dotted grid', s.grid, chooseGrid)}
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
        {message && (
          <div role="status" className="toast">
            {message}
          </div>
        )}
      </div>
    )
  }
}
createRoot(document.getElementById('root')!).render(<App />)
