import { boardNavigation } from './boardNavigation'
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Maximize2, Minimize2, Pause, Play, Presentation } from 'lucide-react'
import './basicTerminologyDemo.css'

const SLIDES = [
  { n: 'Idea', max: 4 },
  { n: 'Numerical', max: 0 },
  { n: 'Play', max: 0 },
  { n: 'Count math', max: 4 },
  { n: 'Time: code', max: 5 },
  { n: 'Time: math', max: 6 },
  { n: 'Program', max: 0 },
  { n: 'Exam', max: 2 },
]

const CQ_CODE = {
  decl: `#define MAX 4
int q[MAX], front = -1, rear = -1;`,
  insert: `void insert(int x) {
  if ((rear + 1) % MAX == front) {
    printf("Overflow\\n");
    return;
  }
  if (front == -1) front = 0;
  rear = (rear + 1) % MAX;
  q[rear] = x;
}`,
  del: `int del() {
  int x;
  if (front == -1) {
    printf("Underflow\\n");
    return -1;
  }
  x = q[front];
  if (front == rear)
    front = rear = -1;
  else
    front = (front + 1) % MAX;
  return x;
}`,
}

const FULL_PROG = `#include <stdio.h>
${CQ_CODE.decl}
${CQ_CODE.insert}
${CQ_CODE.del}
int main() {
  insert(10); insert(20); insert(30); insert(40);
  printf("%d ", del());
  printf("%d ", del());
  insert(50); insert(60);
  insert(70);
  printf("%d ", del());
  printf("%d", (rear - front + MAX) % MAX + 1);
  return 0;
}`

type CQOp = { k: 'insert'; raw: string; arg: number } | { k: 'delete'; raw: string }

function parseCQOps(str: string): CQOp[] {
  const parts = str
    .split(/[,;\n]+/)
    .map((x) => x.trim())
    .filter(Boolean)
  if (!parts.length) throw Error('Write at least one step.')
  if (parts.length > 12) throw Error('Keep it to 12 steps, so it fits in class.')
  return parts.map((raw) => {
    const words = raw.split(/\s+/)
    const cmd = words[0].toLowerCase()
    if (cmd === 'insert') {
      if (words.length !== 2 || !/^-?\d{1,3}$/.test(words[1])) {
        throw Error('Write it as "insert num" (e.g. insert 25).')
      }
      return { k: 'insert', raw, arg: Number(words[1]) }
    }
    if (cmd === 'delete') {
      if (words.length !== 1) throw Error('Write it as "delete".')
      return { k: 'delete', raw }
    }
    throw Error(`"${words[0]}" is not a step here. Use: insert num, delete.`)
  })
}

type CellCls = '' | 'g' | 'r' | 'b'

type CQState = {
  v: (number | string)[]
  f: number
  r: number
  cl: Record<number, CellCls>
}

type CQFrame = {
  fn: 'insert' | 'del'
  hot: number[]
  note: Record<number, string>
  say: string
  calc: string
  c: '' | 'red' | 'blu' | 'grn'
  log: number
  opIdx: number
  state: CQState
}

function lineNo(fn: 'insert' | 'del', sub: string): number {
  return CQ_CODE[fn].split('\n').findIndex((l) => l.includes(sub))
}

function cloneCQ(s: CQState): CQState {
  return { v: s.v.slice(), f: s.f, r: s.r, cl: { ...s.cl } }
}

function inQueue(s: CQState): (number | string)[] {
  const o: (number | string)[] = []
  if (s.f < 0) return o
  for (let i = s.f; ; i = (i + 1) % 4) {
    o.push(s.v[i])
    if (i === s.r) break
  }
  return o
}

function runCQOp(s: CQState, op: CQOp, opIdx: number, rows: string[][], push: (fr: CQFrame) => void) {
  const temp: Array<Omit<CQFrame, 'log'>> = []
  const record = (
    fn: 'insert' | 'del',
    hotSubs: string | string[],
    noteMap: Record<string, string>,
    say: string,
    calc: string,
    c: '' | 'red' | 'blu' | 'grn',
  ) => {
    const N: Record<number, string> = {}
    for (const k in noteMap) {
      const ln = lineNo(fn, k)
      if (ln >= 0) N[ln] = noteMap[k]
    }
    const hot = (Array.isArray(hotSubs) ? hotSubs : [hotSubs])
      .map((h) => lineNo(fn, h))
      .filter((x) => x >= 0)
    temp.push({ fn, hot, note: N, say, calc, c, opIdx, state: cloneCQ(s) })
  }

  if (op.k === 'insert') {
    const x = op.arg
    s.cl = {}
    const full = (s.r + 1) % 4 === s.f
    record(
      'insert',
      'if ((rear',
      { 'if ((rear': String(full) },
      full ? 'The next place of rear is front. This is overflow.' : 'First check: is the queue full? No.',
      `(rear + 1) % MAX = (${s.r} + 1) % 4 = ${(s.r + 1) % 4}, front = ${s.f}`,
      full ? 'red' : '',
    )
    if (full) {
      record('insert', ['printf', 'return'], { printf: 'stop here' }, `All 4 boxes are used, so ${x} is not added.`, '', 'red')
      rows.push([`${op.raw} overflow`, String(s.f), String(s.r), inQueue(s).join(' ') || 'empty'])
      temp.forEach((tf, i) => push({ ...tf, log: i === temp.length - 1 ? rows.length : rows.length - 1 }))
      return
    }
    const a = s.f === -1
    const oldR = s.r
    if (a) s.f = 0
    s.r = (s.r + 1) % 4
    s.v[s.r] = x
    s.cl = { [s.r]: 'g' }
    record(
      'insert',
      ['if (front == -1)', 'rear = (rear', 'q[rear]'],
      { 'if (front == -1)': a ? 'front = 0' : 'no', 'rear = (rear': `rear = ${s.r}`, 'q[rear]': String(x) },
      `Move rear one step ahead and store ${x} there.`,
      `rear = (${oldR} + 1) % 4 = ${s.r}${oldR === 3 ? '. It goes back to box 0.' : ''}`,
      'grn',
    )
    rows.push([op.raw, String(s.f), String(s.r), inQueue(s).join(' ') || 'empty'])
    temp.forEach((tf, i) => push({ ...tf, log: i === temp.length - 1 ? rows.length : rows.length - 1 }))
  } else {
    s.cl = {}
    const empty = s.f === -1
    record(
      'del',
      'if (front == -1)',
      { 'if (front == -1)': String(empty) },
      empty ? 'The queue is empty. This is underflow.' : 'First check: is the queue empty? No.',
      `front = ${s.f}`,
      empty ? 'red' : '',
    )
    if (empty) {
      record('del', ['printf', 'return -1'], { printf: 'stop here' }, 'There is nothing to remove, so we stop.', '', 'red')
      rows.push([`${op.raw} underflow`, String(s.f), String(s.r), 'empty'])
      temp.forEach((tf, i) => push({ ...tf, log: i === temp.length - 1 ? rows.length : rows.length - 1 }))
      return
    }
    const x = s.v[s.f]
    const oldF = s.f
    s.cl = { [oldF]: 'r' }
    record('del', 'x = q[front]', { 'x = q[front]': `x = ${x}` }, `The front value is ${x}. Keep it in x.`, `x = q[${oldF}] = ${x}`, 'red')
    s.v[oldF] = ''
    s.cl = {}
    if (s.f === s.r) {
      s.f = s.r = -1
      record(
        'del',
        ['if (front == rear)', 'front = rear = -1', 'return x'],
        { 'if (front == rear)': 'true', 'return x': String(x) },
        'This was the only item, so the queue is empty now.',
        'front = rear = -1',
        'blu',
      )
    } else {
      s.f = (s.f + 1) % 4
      record(
        'del',
        ['if (front == rear)', 'else', 'front = (front', 'return x'],
        { 'if (front == rear)': 'false', 'front = (front': `front = ${s.f}`, 'return x': String(x) },
        'Now front moves one step ahead.',
        `front = (${oldF} + 1) % 4 = ${s.f}`,
        'blu',
      )
    }
    rows.push([`${op.raw} gives ${x}`, String(s.f), String(s.r), inQueue(s).join(' ') || 'empty'])
    temp.forEach((tf, i) => push({ ...tf, log: i === temp.length - 1 ? rows.length : rows.length - 1 }))
  }
}

function simulateCQ(str: string) {
  const ops = parseCQOps(str)
  const s: CQState = { v: ['', '', '', ''], f: -1, r: -1, cl: {} }
  const frames: CQFrame[] = []
  const rows: string[][] = []
  ops.forEach((op, idx) => runCQOp(s, op, idx, rows, (fr) => frames.push(fr)))
  return { ops, frames, rows }
}

function RingFig({ v, f, r, cls = {} }: { v: (number | string)[]; f: number; r: number; cls?: Record<number, CellCls> }) {
  const n = v.length
  const R = 114
  const C = 195
  const CX = 280
  const z = 64
  const P = (i: number, q: number): [number, number, number] => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n
    return [CX + q * Math.cos(a), C + q * Math.sin(a), a]
  }
  const lab: Record<number, string[]> = {}
  if (f >= 0) (lab[f] = lab[f] || []).push('front')
  if (r >= 0) (lab[r] = lab[r] || []).push('rear')

  return (
    <svg className="bt-svg" viewBox="0 0 560 390" style={{ maxWidth: 420 }} aria-hidden="true">
      <circle cx={CX} cy={C} r={R} fill="none" stroke="#aab5bd" strokeWidth={2} strokeDasharray="5 8" />
      {v.map((t, i) => {
        const [x, y] = P(i, R)
        const [px, py] = P(i, 58)
        const c = cls[i] || ''
        const fill = c === 'r' ? '#fbdcd8' : c === 'g' ? '#d3ecdd' : c === 'b' ? '#dbe8fb' : '#fff'
        const stroke = c === 'r' ? '#cf2f2a' : c === 'g' ? '#14754a' : c === 'b' ? '#1a5cbf' : '#1d2740'
        const color = c === 'r' ? '#cf2f2a' : c === 'g' ? '#14754a' : c === 'b' ? '#1a5cbf' : '#1d2740'
        return (
          <g key={i}>
            <rect x={x - z / 2} y={y - z / 2} width={z} height={z} fill={fill} stroke={stroke} strokeWidth={2.4} rx={6} />
            {t !== '' && (
              <text x={x} y={y + 11} fontSize={28} fontWeight={700} textAnchor="middle" fill={color}>
                {t}
              </text>
            )}
            <text x={px} y={py + 6} fontSize={17} fontFamily="Consolas, monospace" textAnchor="middle" fill="#566173">
              {i}
            </text>
          </g>
        )
      })}
      {Object.entries(lab).map(([iStr, names]) => {
        const i = Number(iStr)
        const [x, y, a] = P(i, R + 44)
        const [x2, y2] = P(i, R + 72)
        const cos = Math.cos(a)
        const sin = Math.sin(a)
        const an = cos > 0.25 ? 'start' : cos < -0.25 ? 'end' : 'middle'
        const ang = Math.atan2(y - y2, x - x2)
        return (
          <g key={i}>
            <line x1={x2} y1={y2} x2={x} y2={y} stroke="#cf2f2a" strokeWidth={2.6} />
            <path
              d={`M ${(x - 11 * Math.cos(ang + 0.48)).toFixed(1)} ${(y - 11 * Math.sin(ang + 0.48)).toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)} L ${(x - 11 * Math.cos(ang - 0.48)).toFixed(1)} ${(y - 11 * Math.sin(ang - 0.48)).toFixed(1)}`}
              fill="none"
              stroke="#cf2f2a"
              strokeWidth={2.6}
            />
            <text
              x={x2 + cos * 8}
              y={y2 + (sin < -0.5 ? -6 : sin > 0.5 ? 22 : 7)}
              fontSize={22}
              fontWeight={700}
              fill="#cf2f2a"
              textAnchor={an}
            >
              {names.join(' = ')}
            </text>
          </g>
        )
      })}
      {f < 0 && (
        <text x={CX} y={C + 8} fontSize={22} fill="#566173" textAnchor="middle">
          empty
        </text>
      )}
    </svg>
  )
}

function SimpleArrPreview() {
  const vals = ['', '', 30, 40]
  const z = 88
  return (
    <svg className="bt-svg" viewBox="0 0 384 185" style={{ maxWidth: 400 }} aria-hidden="true">
      {vals.map((val, i) => {
        const x = 16 + i * z
        return (
          <g key={i}>
            <rect x={x} y={10} width={z} height={z} fill="#fff" stroke="#1d2740" strokeWidth={2.4} rx={5} />
            {val !== '' && (
              <text x={x + z / 2} y={64} fontSize={32} fontWeight={700} textAnchor="middle" fill="#1d2740">
                {val}
              </text>
            )}
            <text x={x + z / 2} y={120} fontSize={16} fontFamily="Consolas, monospace" textAnchor="middle" fill="#566173">
              {i}
            </text>
          </g>
        )
      })}
      {[
        { idx: 2, label: 'front' },
        { idx: 3, label: 'rear' },
      ].map(({ idx, label }) => {
        const x = 16 + idx * z + z / 2
        return (
          <g key={label}>
            <line x1={x} y1={154} x2={x} y2={130} stroke="#cf2f2a" strokeWidth={2.5} />
            <path d={`M ${x - 6} 138 L ${x} 130 L ${x + 6} 138`} fill="none" stroke="#cf2f2a" strokeWidth={2.5} />
            <text x={x} y={176} fontSize={21} fontWeight={700} textAnchor="middle" fill="#cf2f2a">
              {label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function CodeBox({
  code,
  seen,
  hot,
  note,
  all,
  fin,
}: {
  code: string
  seen: Set<number>
  hot: number[]
  note: Record<number, string>
  all?: boolean
  fin?: boolean
}) {
  const lines = code.split('\n')
  const mxs = Math.max(-1, ...seen)
  let prevOn = false
  return (
    <div className="bt-code">
      {lines.map((l, i) => {
        const brace = /^\s*[{}]*\s*$/.test(l)
        const aux = /^\s*(\}\s*else\s*\{|else\s*\{|for \(.*|(int|char|struct node)\b[^(]*;|char c = s\[i\];)$/.test(l)
        const on = Boolean(all || seen.has(i) || (brace && prevOn) || (i === 0 && !brace) || (aux && mxs > i) || fin)
        if (!brace) prevOn = on
        if (!on) {
          return (
            <div key={i} className="bt-cl bt-gh">
              <span
                style={{
                  marginLeft: `${(l.match(/^ */)?.[0].length ?? 0) * 7}px`,
                  width: `${Math.max(24, l.trim().length * 7)}px`,
                }}
              />
            </div>
          )
        }
        return (
          <div key={i} className={`bt-cl ${hot.includes(i) ? 'hot' : ''}`}>
            <span>{l || ' '}</span>
            {note[i] && <i>{note[i]}</i>}
          </div>
        )
      })}
    </div>
  )
}

export function CircularQueueDemo({
  isFullscreen,
  onToggleFullscreen,
  onSwitchToClassic,
}: {
  isFullscreen: boolean
  onToggleFullscreen: () => void
  onSwitchToClassic: () => void
}) {
  const [slide, setSlide] = useState(0)
  const [steps, setSteps] = useState<Record<number, number>>({})
  const [autoPlay, setAutoPlay] = useState(false)
  const [copied, setCopied] = useState(false)

  const [numStr, setNumStr] = useState(
    'insert 10, insert 20, insert 30, insert 40, delete, delete, insert 50, insert 60, insert 70',
  )
  const [askOpen, setAskOpen] = useState(false)
  const [askInput, setAskInput] = useState('')
  const [askErr, setAskErr] = useState('')

  const [playVal, setPlayVal] = useState('25')
  const [playState, setPlayState] = useState<CQState>(() => {
    const s: CQState = { v: ['', '', '', ''], f: -1, r: -1, cl: {} }
    const rows: string[][] = []
    parseCQOps('insert 10, insert 20, insert 30').forEach((op, i) => runCQOp(s, op, i, rows, () => {}))
    s.cl = {}
    return s
  })
  const [playQueue, setPlayQueue] = useState<CQFrame[]>([])
  const [playCur, setPlayCur] = useState<CQFrame | null>(null)

  const numSim = useMemo(() => simulateCQ(numStr), [numStr])
  const curMax = slide === 1 ? numSim.frames.length : SLIDES[slide].max
  const step = Math.min(steps[slide] ?? 0, curMax)

  useEffect(() => {
    if (!autoPlay || slide !== 1) return
    if (step >= curMax) {
      setAutoPlay(false)
      return
    }
    const id = setTimeout(() => {
      setSteps((p) => ({ ...p, [1]: Math.min(curMax, (p[1] ?? 0) + 1) }))
    }, 1800)
    return () => clearTimeout(id)
  }, [autoPlay, slide, step, curMax])

  useEffect(() => {
    if (!playQueue.length) return
    const id = setTimeout(() => {
      const [nextFr, ...rest] = playQueue
      setPlayCur(nextFr)
      setPlayState(nextFr.state)
      setPlayQueue(rest)
    }, 950)
    return () => clearTimeout(id)
  }, [playQueue])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (askOpen) return
      if ((e.target as HTMLElement).closest('input,select,textarea,button')) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault()
        setAutoPlay(false)
        goNext()
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        setAutoPlay(false)
        goBack()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function goNext() {
    if (step < curMax) setSteps((p) => ({ ...p, [slide]: step + 1 }))
    else if (slide < SLIDES.length - 1) setSlide(slide + 1)
  }

  function goBack() {
    if (step > 0) setSteps((p) => ({ ...p, [slide]: step - 1 }))
    else if (slide > 0) setSlide(slide - 1)
  }

  function triggerPlayOp(cmd: string) {
    try {
      const op = parseCQOps(cmd)[0]
      const base = playQueue.length ? cloneCQ(playQueue[playQueue.length - 1].state) : cloneCQ(playState)
      const frames: CQFrame[] = []
      const rows: string[][] = []
      runCQOp(base, op, 0, rows, (fr) => frames.push(fr))
      if (frames.length) {
        const [first, ...rest] = frames
        setPlayCur(first)
        setPlayState(first.state)
        setPlayQueue(rest)
      }
    } catch {
      // ignore
    }
  }

  const curNum = slide === 1 && step > 0 ? numSim.frames[step - 1] : null

  return (
    <div className="bt-demo" role="region" aria-label="Circular queue classroom lesson">
      <div className="bt-head">
        <div className="bt-tabs" role="tablist" aria-label="Circular queue slides">
          {SLIDES.map((s, i) => (
            <button
              key={s.n}
              type="button"
              role="tab"
              aria-selected={slide === i}
              onClick={() => {
                setAutoPlay(false)
                setSlide(i)
              }}
            >
              {i + 1}. {s.n}
            </button>
          ))}
        </div>
        <div className="bt-head-actions">
          <button type="button" className="bt-pill-btn" onClick={onSwitchToClassic} title="Open classic interactive board">
            <Presentation />
            <span>Classic</span>
          </button>
          <button
            type="button"
            className="bt-pill-btn"
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Exit full screen' : 'Full screen'}
          >
            {isFullscreen ? <Minimize2 /> : <Maximize2 />}
            <span>{isFullscreen ? 'Exit' : 'Full'}</span>
          </button>
        </div>
      </div>

      <div ref={boardNavigation} className="bt-body">
        {slide === 0 && (
          <div className="bt-grid">
            <div>
              <h2>What is a circular queue?</h2>
              <div className={`bt-point ${step >= 0 ? 'in' : ''}`}>
                In a simple queue, the empty boxes at the start cannot be used again. A circular queue solves this
                problem.
              </div>
              <div className={`bt-point ${step >= 1 ? 'in' : ''}`}>
                In a <b className="red">circular queue</b>, box 0 comes after the last box, just like 1 comes after 12 on
                a clock.
              </div>
              <div className={`bt-point ${step >= 2 ? 'in' : ''}`}>
                It is still a normal array. We only change how rear moves:
                <br />
                <code>rear = (rear + 1) % MAX</code>
              </div>
              <div className={`bt-point ${step >= 3 ? 'in' : ''}`}>
                <b className="red">%</b> gives the remainder. If rear is 3 and MAX is 4, then (3 + 1) % 4 = 0. So rear
                goes back to box 0.
              </div>
              <div className={`bt-point ${step >= 4 ? 'in' : ''}`}>
                The queue is <b className="blu">full</b> when the next place of rear is front:
                <br />
                <code>(rear + 1) % MAX == front</code>
                <br />
                It is <b className="blu">empty</b> when front is -1.
              </div>
            </div>
            <div className="bt-fig">
              {step < 1 ? (
                <SimpleArrPreview />
              ) : (
                <RingFig
                  v={step >= 4 ? [50, 60, 30, 40] : step === 3 ? [50, '', 30, 40] : ['', '', 30, 40]}
                  f={2}
                  r={step >= 4 ? 1 : step === 3 ? 0 : 3}
                  cls={step === 3 ? { 0: 'g' } : {}}
                />
              )}
            </div>
          </div>
        )}

        {slide === 1 && (
          <div className="bt-run-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="bt-run-meta">
                <b>MAX = 4:</b>
                <div className="bt-ops-bar">
                  {numSim.ops.map((op, i) => (
                    <span key={i} className={`bt-op ${curNum && curNum.opIdx === i ? 'on' : ''}`}>
                      {op.raw}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className="bt-btn sm"
                  onClick={() => {
                    setAutoPlay(false)
                    setAskInput(numStr)
                    setAskErr('')
                    setAskOpen(true)
                  }}
                >
                  Change question
                </button>
              </div>
              <div
                className={`bt-say ${
                  curNum?.c === 'red' ? 'red' : curNum?.c === 'blu' ? 'blu' : curNum?.c === 'grn' ? 'grn' : ''
                }`}
              >
                {curNum ? curNum.say : 'front = -1 and rear = -1 means empty.'}
              </div>
              {curNum?.calc && <div className="bt-calc">{curNum.calc}</div>}
              <div className="bt-fl2">
                <div className="bt-fig" style={{ padding: 10 }}>
                  <RingFig
                    v={curNum ? curNum.state.v : ['', '', '', '']}
                    f={curNum ? curNum.state.f : -1}
                    r={curNum ? curNum.state.r : -1}
                    cls={curNum ? curNum.state.cl : {}}
                  />
                </div>
                <div className="bt-log">
                  <table className="bt-table sm">
                    <thead>
                      <tr>
                        <th>Step</th>
                        <th>front</th>
                        <th>rear</th>
                        <th>Queue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {numSim.rows.slice(0, curNum?.log ?? 0).map((r, idx, arr) => (
                        <tr key={idx} className={idx === arr.length - 1 ? 'hot' : ''}>
                          {r.map((cell, ci) => (
                            <td key={ci} className={ci === 0 ? 'b' : ''}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="bt-run-right">
              <span className="bt-tag">C code, written as it runs</span>
              {(() => {
                const fn = curNum?.fn ?? numSim.frames[0]?.fn ?? 'insert'
                const seen = new Set<number>()
                numSim.frames.slice(0, step).forEach((fr) => {
                  if (fr.fn === fn) fr.hot.forEach((h) => seen.add(h))
                })
                return (
                  <CodeBox
                    code={CQ_CODE[fn]}
                    seen={seen}
                    hot={curNum?.hot ?? []}
                    note={curNum?.note ?? {}}
                    fin={step === curMax}
                  />
                )
              })()}
            </div>
          </div>
        )}

        {slide === 2 && (
          <div className="bt-run-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="bt-play-bar">
                <label>
                  Value
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    value={playVal}
                    onChange={(e) => setPlayVal(e.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className="bt-btn"
                  onClick={() => {
                    const v = playVal.trim()
                    if (!/^-?\d{1,3}$/.test(v)) return
                    triggerPlayOp(`insert ${v}`)
                    setPlayVal(String(10 + Math.floor(Math.random() * 89)))
                  }}
                >
                  Insert
                </button>
                <button type="button" className="bt-btn" onClick={() => triggerPlayOp('delete')}>
                  Delete
                </button>
                <button
                  type="button"
                  className="bt-btn"
                  onClick={() => {
                    if (Math.random() < 0.55) triggerPlayOp(`insert ${10 + Math.floor(Math.random() * 89)}`)
                    else triggerPlayOp('delete')
                  }}
                >
                  Random
                </button>
              </div>
              <div
                className={`bt-say ${
                  playCur?.c === 'red' ? 'red' : playCur?.c === 'blu' ? 'blu' : playCur?.c === 'grn' ? 'grn' : ''
                }`}
              >
                {playCur ? playCur.say : 'Press a button and watch the code run.'}
              </div>
              {playCur?.calc && <div className="bt-calc">{playCur.calc}</div>}
              <div className="bt-fig" style={{ padding: 12 }}>
                <RingFig v={playState.v} f={playState.f} r={playState.r} cls={playState.cl} />
              </div>
            </div>
            <div className="bt-run-right">
              <span className="bt-tag">C code, running</span>
              <CodeBox
                code={CQ_CODE[playCur?.fn ?? 'insert']}
                seen={new Set()}
                hot={playCur?.hot ?? []}
                note={playCur?.note ?? {}}
                all
              />
            </div>
          </div>
        )}

        {slide === 3 && (
          <div className="bt-grid">
            <div>
              <h2>How many items are in the queue?</h2>
              <div className={`bt-point ${step >= 0 ? 'in' : ''}`}>
                When rear is ahead of front, the number of items is rear - front + 1.
              </div>
              <div className={`bt-point ${step >= 1 ? 'in' : ''}`}>
                Here front = 0 and rear = 2. So 2 - 0 + 1 = 3 items.
              </div>
              <div className={`bt-point ${step >= 2 ? 'in' : ''}`}>
                But in a circular queue, rear can be behind front. With front = 2 and rear = 1, the same formula gives 0.
                This is wrong.
              </div>
              <div className={`bt-point ${step >= 3 ? 'in' : ''}`}>
                So we add MAX and then take the remainder:
                <br />
                <b className="red">(rear - front + MAX) % MAX + 1</b>
              </div>
              <div className={`bt-point ${step >= 4 ? 'in' : ''}`}>
                Check again: (1 - 2 + 4) % 4 + 1 = 3 + 1 = 4 items. This is correct, because the queue is full.
              </div>
            </div>
            <div className="bt-fig">
              {step < 2 ? (
                <RingFig v={[10, 20, 30, '']} f={0} r={2} cls={{ 0: 'b', 1: 'b', 2: 'b' }} />
              ) : (
                <RingFig v={[50, 60, 30, 40]} f={2} r={1} cls={{ 0: 'b', 1: 'b', 2: 'b', 3: 'b' }} />
              )}
            </div>
          </div>
        )}

        {slide === 4 && (
          <div className="bt-run-grid">
            <div>
              <span className="bt-tag">How many times does each line run?</span>
              {(() => {
                const lines = CQ_CODE.insert.split('\n')
                const note: Record<number, string> = {}
                if (step >= 1) {
                  lines.forEach((l, i) => {
                    if (!/^\s*[{}]*\s*$/.test(l) && i && !/else/.test(l)) note[i] = '1'
                  })
                }
                return <CodeBox code={CQ_CODE.insert} seen={new Set()} hot={[]} note={note} all />
              })()}
            </div>
            <div className="bt-run-right">
              <table className="bt-table sm">
                <thead>
                  <tr>
                    <th>Work</th>
                    <th>Why</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Insert', 'There is no loop. We only calculate one %.', 'O(1)'],
                    ['Delete', 'There is no loop here also.', 'O(1)'],
                    ['Print all', 'One loop goes through n items.', 'O(n)'],
                    ['Space', 'The array has n boxes.', 'O(n)'],
                    ['Extra space', 'No shifting and no new array.', 'O(1)'],
                  ].map((r, i) => (
                    <tr
                      key={r[0]}
                      className={`bt-row ${step >= i + 1 ? 'in' : ''} ${/^space/i.test(r[0]) ? 'bt-spc' : ''}`}
                    >
                      <td className="b">{r[0]}</td>
                      <td>{r[1]}</td>
                      <td className="b">
                        <b className="red nw">{r[2]}</b>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {slide === 5 && (
          <div className="bt-grid">
            <div>
              <span className="bt-tag">1. Time for one step</span>
              <div className={`bt-point ${step >= 0 ? 'in' : ''}`}>
                One insert calculates one % and stores one value. This is the same for any n, so{' '}
                <b className="red">T = O(1)</b>.
              </div>
              {step >= 1 && (
                <div>
                  <span className="bt-tag">2. Make the recurrence</span>
                  <div className="bt-point in">
                    Compare it with shifting in a simple queue. After shifting 1 item, n-1 items are left.
                  </div>
                  <div className="bt-eqn">T(n) = T(n-1) + 1</div>
                </div>
              )}
              {step >= 2 && (
                <div>
                  <span className="bt-tag">
                    3. Match with T(n) = <b>a</b> T(n - <b>b</b>) + n<sup>p</sup>
                  </span>
                  <div className="bt-eqn">
                    <b className="red">a = 1</b>, &nbsp;<b className="blu">b = 1</b>, &nbsp;
                    <b className="grn">p = 0</b>
                  </div>
                  <div className="bt-point in">
                    The extra work is 1. As 1 = n<sup>0</sup>, p = 0.
                  </div>
                </div>
              )}
            </div>
            <div className="bt-exam-side">
              {step >= 3 && (
                <div>
                  <span className="bt-tag">4. Master theorem: check the value of a</span>
                  <table className="bt-table sm">
                    <tbody>
                      <tr>
                        <td>a &lt; 1</td>
                        <td>O(n<sup>p</sup>)</td>
                      </tr>
                      <tr className="hot">
                        <td className="b">
                          <b className="red">a = 1</b>
                        </td>
                        <td className="b">
                          <b className="red">O(n<sup>p+1</sup>)</b>
                        </td>
                      </tr>
                      <tr>
                        <td>a &gt; 1</td>
                        <td>O(n<sup>p</sup> × a<sup>n/b</sup>)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
              {step >= 4 && (
                <div style={{ marginTop: 10 }}>
                  <div className="bt-point in">
                    Our a = 1, so use the middle row.
                    <br />
                    Put p = 0: n<sup>0+1</sup> = n
                  </div>
                  <span className="bt-big-badge">Time = O(n)</span>
                </div>
              )}
              {step >= 5 && (
                <div className="bt-point in">
                  So shifting takes O(n) for one delete. A circular queue never shifts, so its delete stays O(1).
                </div>
              )}
              {step >= 6 && (
                <div>
                  <span className="bt-tag">5. Space</span>
                  <div className="bt-point in">
                    The queue needs an array of n boxes, so space is O(n). Now no box is wasted.
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {slide === 6 && (
          <div>
            <div className="bt-prog-head">
              <h2>Full program</h2>
              <button
                type="button"
                className="bt-btn sm"
                onClick={() => {
                  navigator.clipboard?.writeText(FULL_PROG).then(() => {
                    setCopied(true)
                    setTimeout(() => setCopied(false), 1600)
                  })
                }}
              >
                {copied ? 'Copied' : 'Copy code'}
              </button>
              <span className="bt-prog-out">
                Output: <code>10 20 Overflow 30 3</code>
              </span>
            </div>
            <pre className="bt-prg">{FULL_PROG}</pre>
          </div>
        )}

        {slide === 7 && (
          <div className="bt-ex">
            <div>
              <span className="bt-tag">Definition</span>
              <div className="bt-point in">
                A circular queue is a queue in which the last position is connected back to the first position, so that
                free places at the start can be used again.
              </div>
              <div className={`bt-exam-block ${step >= 1 ? 'in' : ''}`}>
                <span className="bt-tag">Points to write</span>
                <ul>
                  <li>rear = (rear + 1) % MAX and front = (front + 1) % MAX.</li>
                  <li>The queue is full when (rear + 1) % MAX == front, and empty when front == -1.</li>
                  <li>If front == rear while deleting, only one item is left. So set both to -1.</li>
                  <li>Number of items = (rear - front + MAX) % MAX + 1.</li>
                  <li>Insert and delete take O(1) time, and no item is shifted.</li>
                  <li>Uses: round robin CPU scheduling, traffic lights, keyboard buffer.</li>
                </ul>
              </div>
            </div>
            <div className={`bt-exam-side bt-exam-block ${step >= 2 ? 'in' : ''}`}>
              <span className="bt-tag">Practice questions</span>
              <ol>
                <li>Why is a circular queue better than a simple queue?</li>
                <li>Write algorithms to insert and delete in a circular queue.</li>
                <li>MAX = 5, front = 3, rear = 1. How many items are there? Is it full?</li>
                <li>Show front and rear for: insert A, B, C, delete, insert D, insert E, MAX = 4.</li>
                <li>Write a C program for a circular queue.</li>
              </ol>
            </div>
          </div>
        )}
      </div>

      <div className="bt-foot">
        <div className="bt-hint" aria-live="polite">
          {step < curMax
            ? 'Tap Next for the next step.'
            : slide < SLIDES.length - 1
              ? `Next: ${SLIDES[slide + 1].n}`
              : 'End of Circular queue'}
        </div>
        <div className="bt-nav">
          {slide === 1 && (
            <button
              type="button"
              className="bt-btn"
              aria-pressed={autoPlay}
              onClick={() => {
                if (autoPlay) setAutoPlay(false)
                else {
                  if (step >= curMax) setSteps((p) => ({ ...p, [1]: 0 }))
                  setAutoPlay(true)
                }
              }}
            >
              {autoPlay ? <Pause /> : <Play />} {autoPlay ? 'Pause' : 'Auto play'}
            </button>
          )}
          <button data-board-step="back"
            type="button"
            className="bt-btn"
            disabled={slide === 0 && step === 0}
            onClick={() => {
              setAutoPlay(false)
              goBack()
            }}
          >
            <ArrowLeft /> Back
          </button>
          <button data-board-step="next"
            type="button"
            className="bt-btn main"
            disabled={slide === SLIDES.length - 1 && step >= curMax}
            onClick={() => {
              setAutoPlay(false)
              goNext()
            }}
          >
            Next <ArrowRight />
          </button>
        </div>
      </div>

      {askOpen && (
        <div className="bt-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setAskOpen(false)}>
          <form
            className="bt-modal"
            onSubmit={(e) => {
              e.preventDefault()
              const v = askInput.trim()
              try {
                simulateCQ(v)
                setNumStr(v)
                setSteps((p) => ({ ...p, [1]: 0 }))
                setAskOpen(false)
              } catch (err) {
                setAskErr(err instanceof Error ? err.message : 'Invalid input.')
              }
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Change question</h3>
            <p>Write the steps, with a comma between them.</p>
            <input
              type="text"
              className="bt-modal-input"
              value={askInput}
              onChange={(e) => {
                setAskInput(e.target.value)
                setAskErr('')
              }}
              autoFocus
              spellCheck={false}
            />
            <p style={{ fontSize: 13, color: '#566173' }}>Allowed: insert num, delete (max 12 steps).</p>
            {askErr && (
              <p className="bt-modal-err" role="alert">
                {askErr}
              </p>
            )}
            <div className="bt-modal-actions">
              <button type="button" className="bt-btn" onClick={() => setAskOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="bt-btn main">
                Solve this
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
