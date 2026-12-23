import { useState, useRef, useMemo, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Presentation,
  Maximize,
  Settings2,
  PanelRightOpen,
  Download,
  Grid2X2,
  Upload,
  Trash2,
  CircleHelp,
  GripHorizontal,
  FileImage,
  FileText,
  FileJson,
  Monitor,
  X,
} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource/caveat/latin-600.css'
import './board.css'
import { type Board, type Layer, type Session, restore, schema, storageKey, fresh } from './session'
import { type Course, operationFrom } from './syllabus'
import { createSteps, graphEdges, linePosition } from './algorithms'
import { names, modes, numbers, capacity, clamp, indexMax, type Op } from './catalog'
import { download, exportBoard } from './files'
import { Syllabus, Editor, Dialog, type Form } from './Dialogs'
import { Inspector, Playback, subtitle } from './Lesson'
import { Paper, coordinates, nearest, type Selection } from './Paper'
import { drag, Rail, Library, History, ObjectMenu, makeMark, structures, type ToolState } from './tools'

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
  const [s, set] = useState(initial.session)
  const [failed, fail] = useState(initial.failed)
  const [c, u, t] = s.current,
    course = s.courses[c],
    unit = course.units[u],
    topic = unit.topics[t]
  const key = s.current.join('.'),
    b = s.boards[key]
  const histories = useRef(new Map<string, HistoryState>())
  if (!histories.current.has(key)) histories.current.set(key, { past: [], future: [] })
  const { past, future } = histories.current.get(key)!
  const [tools, setTools] = useState<ToolState>({ tool: 'Select', color: '#304fc0', size: 3 })
  const [selection, select] = useState<Selection>('none')
  const [playing, run] = useState(false),
    [speed, setSpeed] = useState(1)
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
    [smallScreen, setSmallScreen] = useState(() =>
      matchMedia('(max-width:740px), (max-height:500px)').matches,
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
  function go(current: Session['current'], courses = s.courses) {
    stop()
    close()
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
    const el =
      x === undefined
        ? document.querySelector<SVGSVGElement>(
            b.enabled && ['Block', 'Node', ...structures].includes(type) ? '#scene' : '#pad',
          )
        : document
            .elementFromPoint(x, y!)
            ?.closest<HTMLElement>('.paper')
            ?.querySelector<SVGSVGElement>(':scope > svg')
    if (!el) return
    const layer = el.id as Layer,
      rect = el.getBoundingClientRect()
    if (layer === 'scene') {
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
  return (
    <div className={'app' + (present ? ' presenting' : '')}>
      <header>
        <div className="brand">
          <img src="/slate.svg" alt="" />
          Slate
        </div>
        <div className="crumb">
          <Selector
            label="Subject"
            options={s.courses.map((o) => o.title)}
            value={c}
            set={(i) => (i < 0 ? ask('syllabus') : go([i, 0, 0]))}
          />
          <ChevronRight />
          <Selector
            label="Unit"
            options={course.units.map((o) => o.title)}
            value={u}
            set={(i) => go([c, i, 0])}
          />
          <ChevronRight />
          <Selector
            label="Topic"
            options={unit.topics.map((o) => o.title)}
            value={t}
            set={(i) => go([c, u, i])}
          />
        </div>
        <div className="spacer" />
        <div className="history">
          <History {...history} />
        </div>
        <button title="Syllabus" className="syll" onClick={() => ask('syllabus')}>
          <BookOpen />
          <span>Syllabus</span>
        </button>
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
        <button title="Presentation mode" className="black" onClick={() => focus(true)}>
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
          {!present && <Library model={b.model} drop={drop} />}
          <main className={s.grid ? 'dotted' : ''} key={key}>
            {b.enabled && (
              <>
                <div className="upper" style={{ height: s.split * 100 + '%' }}>
                  <Paper {...paper} layer="scene">
                    <div className="lesson">
                      <h1>{names[b.op]}</h1>
                      <div className="subtitle">{subtitle(b)}</div>
                    </div>
                    <Playback {...{ pos, count, move, play, playing, speed, setSpeed }} />
                  </Paper>
                </div>
                <div
                  className="split"
                  role="separator"
                  aria-label="Resize writing area"
                  onPointerDown={(e) => {
                    const rect = e.currentTarget.parentElement!.getBoundingClientRect()
                    drag(e, (t) =>
                      set((prev) => ({
                        ...prev,
                        split: clamp(
                          (t.clientY - rect.top) / rect.height,
                          Math.min(0.72, 302 / rect.height),
                          0.85,
                        ),
                      })),
                    )
                  }}
                >
                  <GripHorizontal />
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
            {!visible && !present && (
              <button
                className="show tray"
                title="Show visualization panel"
                onClick={() => collapse(false)}
              >
                <PanelRightOpen />
              </button>
            )}
            {present && (
              <button className="exit black" onClick={() => focus(false)}>
                Exit presentation
              </button>
            )}
          </main>
        </div>
        {visible && (
          <Inspector
            {...{ b, steps, pos, editData, stop }}
            change={(patch, remember) => {
              select('none')
              change(patch, remember)
            }}
            hide={() => collapse(true)}
          />
        )}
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
            object. Select an object to edit, duplicate or remove it. Drag the corner handle to resize.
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
            Code in Class notes shows the selected Python function body. The arrow follows playback. Use
            the divider to reveal more lines. Hide code for extra writing space, or switch to key steps
            in Settings. Writing over code pauses playback.
          </p>
          <p>
            In linear search, lavender blocks have been visited, orange marks the current comparison and
            green marks a match. Example memory addresses start at 0x1000 with four bytes per integer.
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
createRoot(document.getElementById('root')!).render(<App />)
