import { VideoTransport } from './VideoTransport'
import { useEffect, useMemo, useRef, useState } from 'react'
import { chainL, simulateLMachine, type LState } from './lessonPrimitives'
import { phase, travel, ChoiceCheck } from './motion'
import { useStoryPlayer } from './useDataPlayer'
import './course/tmc203/unit-1/queues/deque/deque.css'
import './traceWorkshop.css'

type Machine = Omit<Parameters<typeof simulateLMachine>[0], 'input'>
export type Case = {
  label: string
  input: string
  question: string
  options: [string, string][]
  correct: number
  teach: string
  exit: string
  reason: string
}
type Run = ReturnType<typeof simulateLMachine>
function layout(s: LState) {
  const root = s.ptr.last
    ? s.n[s.ptr.last].next
    : (s.ptr.front ?? s.ptr.head ?? Object.values(s.ptr)[0])
  const row = s.pos ? Object.keys(s.pos) : chainL(s, root)
  const points: Record<string, { x: number; y: number }> = {}
  row.forEach((id, i) => (points[id] = { x: 320 + (i - (row.length - 1) / 2) * 155, y: 108 }))
  let k = 0
  for (const n of Object.values(s.n))
    if (!n.free && !points[n.id]) points[n.id] = { x: 320 + 155 * k++, y: 229 }
  return points
}

export function Links({
  from,
  to,
  p,
  singleRow,
}: {
  from: LState
  to: LState
  p: number
  singleRow?: boolean
}) {
  const a = layout(from),
    b = layout(to)
  const ids = [...new Set([...Object.keys(a), ...Object.keys(b)])]
  const at = (id: string) =>
    travel(
      a[id] ?? { ...b[id], y: singleRow ? 160 : 260 },
      b[id] ?? { ...a[id], y: singleRow ? 160 : 260 },
      p,
    )
  const names = (id: string) =>
    Object.entries({ ...to.ptr, ...to.tmp })
      .filter(([, v]) => v === id)
      .map(([name]) => name)
      .join(' · ')
  const value = (id: string) => {
    const n = to.n[id] ?? from.n[id]
    return (n.cls === 'y' ? 'H · ' : '') + n.v
  }
  const cursor = to.tmp.cur ?? to.tmp.t ?? to.tmp.e
  const prior = from.tmp.cur ?? from.tmp.t ?? from.tmp.e
  const tip =
    cursor && b[cursor] ? travel(prior && a[prior] ? a[prior] : b[cursor], b[cursor], p) : null
  const first = to.ptr.last && to.n[to.ptr.last].next
  const desc = Object.keys(b)
    .map(
      (id) =>
        names(id) +
        ' ' +
        value(id) +
        ' at ' +
        to.n[id].ad +
        (to.kind === 'd' ? ' prev ' + (to.n[id].prev ? to.n[to.n[id].prev!]?.ad : 'NULL') : '') +
        (to.n[id].pr === undefined ? '' : ' rank ' + to.n[id].pr) +
        ' next ' +
        (to.n[id].next ? to.n[to.n[id].next!]?.ad : 'NULL'),
    )
    .join(', ')
  function edge(id: string, key: 'prev' | 'next', dest: string, progress: number) {
    if (!ids.includes(dest)) return null
    const start = at(id),
      end = at(dest),
      back = key === 'prev'
    const color = back ? '#c62823' : '#14754a'
    const dir = back ? -1 : 1
    const loop = (!to.pos && (end.x - start.x) * dir < 0) || id === dest
    const side = Math.sign(end.x - start.x) || dir
    const vertical = end.y !== start.y
    const y = start.y + (back ? 12 : -10)
    // A detached node can have four live links to the header. Give each
    // direction its own anchor so one stroke cannot cover the other three.
    const dy = Math.sign(end.y - start.y)
    const lane = to.kind === 'd' ? dy * (back ? 40 : 20) : dy * 24
    const d =
      id === dest
        ? `M${start.x + 20 * dir} ${start.y - 39} c0 -76 ${88 * dir} -42 ${35 * dir} 22`
        : vertical
          ? `M${start.x + lane} ${start.y + dy * 39} L${end.x + lane} ${end.y - dy * 39}`
          : loop
            ? 'M' +
              (start.x + 30 * dir) +
              ' ' +
              (start.y - 39) +
              ' C' +
              (start.x + 95 * dir) +
              ' ' +
              (start.y - (back ? 108 : 87)) +
              ' ' +
              (end.x - 95 * dir) +
              ' ' +
              (end.y - (back ? 108 : 87)) +
              ' ' +
              (end.x - 30 * dir) +
              ' ' +
              (end.y - 39)
            : 'M' + (start.x + 57 * side) + ' ' + y + ' H' + (end.x - 57 * side)
    return (
      <path
        key={id + key + dest}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="3"
        opacity={progress}
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset={1 - progress}
        markerEnd={progress > 0.85 ? 'url(#trace-' + key + ')' : undefined}
      />
    )
  }
  return (
    <div className="tw-map">
      <div className="tw-key">
        <span>next →</span>
        {to.kind === 'd' && <span>← prev</span>}
        {to.kind === 'p' && <span>Smaller rank goes first</span>}
        {to.kind === 'd' && to.ptr.head && to.n[to.ptr.head].cls !== 'y' ? (
          <small>
            {Object.keys(b)
              .flatMap((id) => {
                const node = to.n[id]
                if (node.prev === undefined) return []
                return [
                  node.prev === null && value(id) + '.prev = NULL',
                  node.next === null && value(id) + '.next = NULL',
                ].filter(Boolean)
              })
              .join(' · ')}
          </small>
        ) : first && to.tmp.t ? (
          <small>
            last→next = @{to.n[first].ad} · t = @{to.n[to.tmp.t].ad}
          </small>
        ) : to.pos ? (
          <small>
            {Object.entries(to.tmp)
              .map(([name, id]) => name + ' = ' + (id ? '@' + to.n[id].ad : 'NULL'))
              .join('   ·   ')}
          </small>
        ) : (
          <small>Illustrative addresses</small>
        )}
      </div>
      <svg
        viewBox={singleRow ? '0 0 640 200' : '0 0 640 300'}
        role="img"
        aria-label={desc || 'Empty structure'}
      >
        <defs>
          {['next', 'prev'].map((key, i) => (
            <marker
              key={key}
              id={'trace-' + key}
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0 0L6 3L0 6Z" fill={i ? '#c62823' : '#14754a'} />
            </marker>
          ))}
        </defs>
        {ids.map((id) =>
          (['next', 'prev'] as const).map((key) => {
            if (key === 'prev' && to.kind !== 'd') return null
            const old = a[id] && from.n[id]?.[key],
              next = b[id] && to.n[id]?.[key]
            return [
              old && old !== next && edge(id, key, old, 1 - p),
              next && edge(id, key, next, old === next ? 1 : p),
            ]
          }),
        )}
        {tip && (
          <path
            transform={'translate(' + tip.x + ' ' + (tip.y - 45) + ')'}
            d="M-12 -19H12L0 0Z"
            fill="#1a5cbf"
          />
        )}
        {!Object.keys(b).length && p === 1 && (
          <text x="320" y="146" fill="#1d2740" textAnchor="middle" fontSize="29">
            Empty
          </text>
        )}
        {ids.map((id) => {
          const point = at(id),
            n = to.n[id] ?? from.n[id]
          const active = to.hl[id] || to.lk[id] || Object.values(to.tmp).includes(id)
          return (
            <g
              key={id}
              data-node={id}
              transform={'translate(' + point.x + ' ' + point.y + ')'}
              opacity={!b[id] ? 1 - p : !a[id] ? p : 1}
              textAnchor="middle"
            >
              <rect
                x="-55"
                y="-39"
                width="110"
                height="78"
                rx="6"
                stroke={active ? '#14754a' : '#1d2740'}
                strokeWidth="2.5"
                fill={active ? '#d3ecdd' : '#ffffff'}
              />
              <text y="-6" fontSize="27" fontWeight="750" fill="#11223b">
                {value(id)}
                {n.pr !== undefined ? ' · ' + n.pr : ''}
              </text>
              <text y="21" fontSize="20" fill="#30405b">
                @{n.ad}
              </text>

              <text y="62" fontSize="20" fontWeight="700" fill="#1a5cbf">
                {names(id)}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="tw-pointers">
        {Object.entries({ ...to.ptr, ...to.tmp }).map(([name, id]) => (
          <span key={name}>
            {name} → {id ? value(id) : 'NULL'}
          </span>
        ))}
      </div>
      <div className="tw-fields">
        {Object.keys(b).map((id) => {
          const node = to.n[id]
          const ref = (dest?: string | null) => (dest ? '@' + to.n[dest].ad : 'NULL')
          return (
            <span key={id}>
              {value(id)}
              {to.kind === 'd' ? ' ← ' + ref(node.prev) : ''} → {ref(node.next)}
            </span>
          )
        })}
      </div>
    </div>
  )
}
function sequence(run: Run) {
  return run.frames
    .filter((f) => f.opIdx === run.parsed.length - 1)
    .map((f) => ({ ...f, view: 'line', text: f.say }))
}
function Film({ run, machine, close }: { run: Run; machine: Machine; close: () => void }) {
  const beats = useMemo(() => sequence(run), [run])
  // Reserve a second row for detached nodes throughout the operation, including seeks.
  const singleRow = useMemo(
    () =>
      run.frames
        .slice(-beats.length - 1)
        .every((f) => Object.values(layout(f.state)).every((point) => point.y === 108)),
    [run, beats.length],
  )
  const player = useStoryPlayer(beats, (b) => Math.max(3100, b.text.split(' ').length * 400), false)
  const { step, beat, go, toggle } = player
  const before = run.frames[run.frames.length - beats.length + step - 1]?.state ?? run.before
  const code = machine.code[beat.fn].split('\n')
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    panel.current?.focus()
  }, [])
  return (
    <div
      className="tw-film"
      role="region"
      aria-label="Trace video"
      tabIndex={-1}
      ref={panel}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
        if ((e.target as HTMLElement).closest('input,select')) return
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          go(step + (e.key === 'ArrowRight' ? 1 : -1), false)
        }
        if (e.key === ' ' && e.target === panel.current) {
          e.preventDefault()
          toggle()
        }
      }}
    >
      <VideoTransport player={player} count={beats.length} label={beat.text} />
      <div className="tw-scene" onClick={toggle}>
        <Links singleRow={singleRow} from={before} to={beat.state} p={phase(player.time, 150, 1100)} />
        <div className="tw-code">
          <strong>C · {run.parsed.at(-1)!.raw}</strong>
          {code.map(
            (line, i) =>
              beat.hot.includes(i) && (
                <div key={i} className="tw-active">
                  {line}
                </div>
              ),
          )}
        </div>
      </div>
      <div className="tw-caption" onClick={toggle} aria-live="polite">
        <b>{beat.say}</b> {beat.calc}
      </div>
    </div>
  )
}

type Presentation = { video: boolean; onExplore: () => void }
function Lesson({ item, machine, video, onExplore }: { item: Case; machine: Machine } & Presentation) {
  const run = useMemo(() => simulateLMachine({ ...machine, input: item.input }), [machine, item])
  const [watch, setWatch] = useState<Run | null>(null)
  const [custom, edit] = useState(false)
  const [command, change] = useState(run.parsed.at(-1)!.raw)
  const [error, report] = useState('')
  const [answer, setAnswer] = useState('')
  const [teacher, setTeacher] = useState(false)
  const [exit, setExit] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  // The setup call has returned. Its local variables no longer exist.
  const initial = run.frames.filter((f) => f.opIdx < run.parsed.length - 1).at(-1)?.state ?? run.before
  const start = { ...initial, tmp: {}, hl: {}, lk: {} }
  const [revealed, reveal] = useState(false)
  const hold = teacher && !revealed
  const film = video ? run : watch
  if (film)
    return (
      <Film
        key={video ? 'lesson' : 'experiment'}
        run={film}
        machine={machine}
        close={() => {
          setWatch(null)
          onExplore()
          requestAnimationFrame(() => button.current?.focus())
        }}
      />
    )
  function experiment() {
    try {
      if (/[,;\n]/.test(command) || !command.trim()) throw Error('Enter one operation.')
      const input = [...run.parsed.slice(0, -1).map((op) => op.raw), command].join(', ')
      const alternate = simulateLMachine({ ...machine, input })
      if (!sequence(alternate).length) throw Error('No actions to show. Try another operation.')
      setWatch(alternate)
    } catch (e) {
      report(e instanceof Error ? e.message : 'Check the operation.')
    }
  }
  return (
    <>
      <div className="tw-grid">
        <Links from={start} to={start} p={1} />
        <div className="tw-question">
          {custom ? (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                experiment()
              }}
            >
              <strong>Same start · change one operation</strong>
              <p>
                {Object.entries(machine.spec)
                  .map(([name, args]) => [name, ...args].join(' '))
                  .join('  ·  ')}
              </p>
              <input
                aria-label="New operation"
                value={command}
                onChange={(e) => {
                  change(e.target.value)
                  report('')
                }}
              />
              <button>Run example</button>
              {error && <p role="alert">{error}</p>}
            </form>
          ) : (
            <>
              <strong>Predict · {run.parsed.at(-1)!.raw}</strong>
              <h2>{item.question}</h2>
              <ChoiceCheck
                label="Make a prediction"
                selected={answer}
                hold={hold}
                onChoose={(id) => {
                  setAnswer(id)
                  reveal(false)
                }}
                prompt={
                  hold
                    ? 'Vote first. Explain your choice to a partner.'
                    : 'Choose an answer, then trace the code.'
                }
                choices={item.options.map(([label, feedback], i) => ({
                  label,
                  feedback,
                  id: String(i),
                  correct: i === item.correct,
                }))}
              />
            </>
          )}
          <div className="tw-actions">
            <button
              ref={button}
              onClick={() => {
                edit(!custom)
                setExit(false)
                setTeacher(false)
              }}
            >
              {custom ? 'Back to prediction' : 'What if?'}
            </button>
            {!custom && (
              <>
                <button
                  aria-pressed={teacher}
                  onClick={() => {
                    setTeacher(!teacher)
                    setAnswer('')
                    reveal(false)
                  }}
                >
                  Teacher guide
                </button>
                <button aria-pressed={exit} onClick={() => setExit(!exit)}>
                  Exit question
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      {teacher && (
        <div className="tw-guide">
          {item.teach}{' '}
          <button
            disabled={!answer}
            onClick={() => {
              if (revealed) setAnswer('')
              reveal(!revealed)
            }}
          >
            {revealed ? 'Reset vote' : 'Reveal feedback'}
          </button>
        </div>
      )}
      {exit && (
        <details className="tw-guide">
          <summary>{item.exit} · Reveal</summary>
          {item.reason}
        </details>
      )}
    </>
  )
}
export function TraceWorkshop({
  machine,
  cases,
  ...presentation
}: { machine: Machine; cases: Case[] } & Presentation) {
  const [index, select] = useState(0)
  return (
    <section className="tw" data-no-board-tap="" onKeyDown={(e) => e.stopPropagation()}>
      <div className="tw-cases">
        {cases.map((item, i) => (
          <button key={item.label} aria-pressed={index === i} onClick={() => select(i)}>
            {item.label}
          </button>
        ))}
      </div>
      <Lesson {...presentation} key={index} item={cases[index]} machine={machine} />
    </section>
  )
}
