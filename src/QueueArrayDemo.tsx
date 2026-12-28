import { boardNavigation } from './boardNavigation'
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { DemoControlsShutter } from './DemoControlsShutter'
import { QueueArrayExplainerVideo } from './QueueArrayExplainerVideo'
import { QueueProblemExplainerVideo } from './QueueProblemExplainerVideo'
import { QueueTimeCodeExplainerVideo } from './QueueTimeCodeExplainerVideo'
import { QueueProgramExplainerVideo } from './QueueProgramExplainerVideo'
import './basicTerminologyDemo.css'

const SLIDES = [
  { n: 'Queue', max: 0 },
  { n: 'Numerical', max: 0 },
  { n: 'Play', max: 0 },
  { n: 'Problem', max: 0 },
  { n: 'Time: code', max: 0 },
  { n: 'Time: math', max: 6 },
  { n: 'Program', max: 0 },
  { n: 'Exam', max: 2 },
]

const QUEUE_CODE = {
  decl: `#define MAX 4
int q[MAX], front = -1, rear = -1;`,
  insert: `void insert(int x) {
  if (rear == MAX-1) {
    printf("Overflow\\n");
    return;
  }
  if (front == -1) front = 0;
  rear = rear + 1;
  q[rear] = x;
}`,
  del: `int del() {
  int x;
  if (front == -1 || front > rear) {
    printf("Underflow\\n");
    return -1;
  }
  x = q[front];
  front = front + 1;
  return x;
}`,
}

const FULL_PROG = `#include <stdio.h>
${QUEUE_CODE.decl}
${QUEUE_CODE.insert}
${QUEUE_CODE.del}
int main() {
  del();
  insert(10); insert(20); insert(30); insert(40);
  printf("%d ", del());
  printf("%d ", del());
  insert(50);
  printf("%d", del());
  return 0;
}`

type QOp = { k: 'insert'; raw: string; arg: number } | { k: 'delete'; raw: string }

function parseQOps(str: string): QOp[] {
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

type QState = {
  v: (number | string)[]
  f: number
  r: number
  cl: Record<number, CellCls>
}

type QFrame = {
  fn: 'insert' | 'del'
  hot: number[]
  note: Record<number, string>
  say: string
  calc: string
  c: '' | 'red' | 'blu' | 'grn'
  log: number
  opIdx: number
  state: QState
}

function lineNo(fn: 'insert' | 'del', sub: string): number {
  const lines = QUEUE_CODE[fn].split('\n')
  return lines.findIndex((l) => l.includes(sub))
}

function cloneQ(s: QState): QState {
  return { v: s.v.slice(), f: s.f, r: s.r, cl: { ...s.cl } }
}

function runQOp(
  s: QState,
  op: QOp,
  opIdx: number,
  rows: string[][],
  push: (fr: QFrame) => void,
): string {
  const emit = (
    fn: 'insert' | 'del',
    hotSubs: string | string[],
    noteMap: Record<string, string>,
    say: string,
    calc: string,
    c: '' | 'red' | 'blu' | 'grn',
    isLast: boolean,
  ) => {
    const N: Record<number, string> = {}
    for (const k in noteMap) {
      const ln = lineNo(fn, k)
      if (ln >= 0) N[ln] = noteMap[k]
    }
    const hot = (Array.isArray(hotSubs) ? hotSubs : [hotSubs])
      .map((h) => lineNo(fn, h))
      .filter((x) => x >= 0)
    push({
      fn,
      hot,
      note: N,
      say,
      calc,
      c,
      log: isLast ? rows.length : rows.length - 1,
      opIdx,
      state: cloneQ(s),
    })
  }

  if (op.k === 'insert') {
    const x = op.arg
    s.cl = {}
    const full = s.r === 3
    const tempFrames: Array<Omit<QFrame, 'log'>> = []
    const record = (
      hotSubs: string | string[],
      noteMap: Record<string, string>,
      say: string,
      calc: string,
      c: '' | 'red' | 'blu' | 'grn',
    ) => {
      const N: Record<number, string> = {}
      for (const k in noteMap) {
        const ln = lineNo('insert', k)
        if (ln >= 0) N[ln] = noteMap[k]
      }
      const hot = (Array.isArray(hotSubs) ? hotSubs : [hotSubs])
        .map((h) => lineNo('insert', h))
        .filter((idx) => idx >= 0)
      tempFrames.push({ fn: 'insert', hot, note: N, say, calc, c, opIdx, state: cloneQ(s) })
    }

    record(
      'if (rear',
      { 'if (rear': `${s.r} == 3, ${full}` },
      full ? 'rear is at the last box. This is overflow.' : 'First check: is there a box after rear? Yes.',
      `rear = ${s.r}, MAX - 1 = 3`,
      full ? 'red' : '',
    )
    if (full) {
      record(
        ['printf', 'return'],
        { printf: 'stop here' },
        `There is no box after rear, so ${x} is not added.`,
        s.f > 1
          ? `Boxes 0 to ${s.f - 1} are free, but a simple queue cannot use them.`
          : s.f === 1
            ? 'Box 0 is free, but a simple queue cannot use it.'
            : 'All the boxes are used.',
        'red',
      )
      rows.push([`${op.raw} overflow`, String(s.f), String(s.r), s.f < 0 || s.f > s.r ? 'empty' : s.v.slice(s.f, s.r + 1).join(' ')])
      tempFrames.forEach((tf, idx) =>
        push({ ...tf, log: idx === tempFrames.length - 1 ? rows.length : rows.length - 1 }),
      )
      return 'overflow'
    }

    const first = s.f === -1
    if (first) s.f = 0
    record(
      'if (front',
      { 'if (front': first ? 'front = 0' : 'no' },
      first ? 'This is the first item, so front also moves to 0.' : 'The queue already has items, so front stays the same.',
      '',
      first ? 'blu' : '',
    )
    s.r++
    s.v[s.r] = x
    s.cl = { [s.r]: 'g' }
    record(
      ['rear = rear + 1', 'q[rear] = x'],
      { 'rear = rear + 1': `rear = ${s.r}`, 'q[rear] = x': `q[${s.r}] = ${x}` },
      `Move rear one step ahead and store ${x} there.`,
      `rear = ${s.r - 1} + 1 = ${s.r}`,
      'grn',
    )
    rows.push([op.raw, String(s.f), String(s.r), s.f < 0 || s.f > s.r ? 'empty' : s.v.slice(s.f, s.r + 1).join(' ')])
    tempFrames.forEach((tf, idx) =>
      push({ ...tf, log: idx === tempFrames.length - 1 ? rows.length : rows.length - 1 }),
    )
    return ''
  } else {
    s.cl = {}
    const empty = s.f === -1 || s.f > s.r
    const tempFrames: Array<Omit<QFrame, 'log'>> = []
    const record = (
      hotSubs: string | string[],
      noteMap: Record<string, string>,
      say: string,
      calc: string,
      c: '' | 'red' | 'blu' | 'grn',
    ) => {
      const N: Record<number, string> = {}
      for (const k in noteMap) {
        const ln = lineNo('del', k)
        if (ln >= 0) N[ln] = noteMap[k]
      }
      const hot = (Array.isArray(hotSubs) ? hotSubs : [hotSubs])
        .map((h) => lineNo('del', h))
        .filter((idx) => idx >= 0)
      tempFrames.push({ fn: 'del', hot, note: N, say, calc, c, opIdx, state: cloneQ(s) })
    }

    record(
      'if (front',
      { 'if (front': String(empty) },
      empty ? 'The queue is empty. This is underflow.' : 'First check: is the queue empty? No.',
      `front = ${s.f}, rear = ${s.r}`,
      empty ? 'red' : '',
    )
    if (empty) {
      record(
        ['printf', 'return -1'],
        { printf: 'stop here' },
        'There is nothing to remove, so we stop.',
        '',
        'red',
      )
      rows.push([`${op.raw} underflow`, String(s.f), String(s.r), 'empty'])
      tempFrames.forEach((tf, idx) =>
        push({ ...tf, log: idx === tempFrames.length - 1 ? rows.length : rows.length - 1 }),
      )
      return 'underflow'
    }

    const x = s.v[s.f]
    s.cl = { [s.f]: 'r' }
    record(
      'x = q[front]',
      { 'x = q[front]': `x = ${x}` },
      `The front value is ${x}. Keep it in x.`,
      `x = q[${s.f}] = ${x}`,
      'red',
    )
    s.v[s.f] = ''
    s.cl = {}
    s.f++
    record(
      ['front = front + 1', 'return x'],
      { 'front = front + 1': `front = ${s.f}`, 'return x': String(x) },
      'Now front moves to the next item.',
      `front = ${s.f - 1} + 1 = ${s.f}`,
      'blu',
    )
    rows.push([`${op.raw} gives ${x}`, String(s.f), String(s.r), s.f < 0 || s.f > s.r ? 'empty' : s.v.slice(s.f, s.r + 1).join(' ')])
    tempFrames.forEach((tf, idx) =>
      push({ ...tf, log: idx === tempFrames.length - 1 ? rows.length : rows.length - 1 }),
    )
    void emit
    return `gives ${x}`
  }
}

function simulateQueue(str: string) {
  const ops = parseQOps(str)
  const s: QState = { v: ['', '', '', ''], f: -1, r: -1, cl: {} }
  const frames: QFrame[] = []
  const rows: string[][] = []
  ops.forEach((op, idx) => {
    runQOp(s, op, idx, rows, (fr) => frames.push(fr))
  })
  return { ops, frames, rows }
}

function ArrFig({
  v,
  cls = {},
  ptr,
}: {
  v: (number | string)[]
  cls?: Record<number, CellCls>
  ptr?: Record<string, number>
}) {
  const z = 96
  const x0 = 16
  const y = 10
  const w = x0 * 2 + z * v.length
  const at: Record<number, string[]> = {}
  if (ptr) {
    Object.entries(ptr).forEach(([name, idx]) => {
      if (idx >= 0 && idx < v.length) {
        at[idx] = at[idx] || []
        at[idx].push(name)
      }
    })
  }
  const out = ptr ? Object.entries(ptr).filter(([, idx]) => idx < 0 || idx >= v.length) : []
  const baseH = y + z + 30
  const H = ptr ? baseH + 78 : baseH

  return (
    <svg className="bt-svg" viewBox={`0 0 ${w} ${H}`} style={{ maxWidth: 460 }} aria-hidden="true">
      {v.map((val, i) => {
        const X = x0 + i * z
        const c = cls[i] || ''
        const fill = c === 'r' ? '#fbdcd8' : c === 'g' ? '#d3ecdd' : c === 'b' ? '#dbe8fb' : '#fff'
        const stroke = c === 'r' ? '#cf2f2a' : c === 'g' ? '#14754a' : c === 'b' ? '#1a5cbf' : '#1d2740'
        const color = c === 'r' ? '#cf2f2a' : c === 'g' ? '#14754a' : c === 'b' ? '#1a5cbf' : '#1d2740'
        return (
          <g key={i}>
            <rect x={X} y={y} width={z} height={z} fill={fill} stroke={stroke} strokeWidth={2.4} rx={5} />
            {val !== '' && (
              <text x={X + z / 2} y={y + z * 0.64} fontSize={36} fontWeight={700} textAnchor="middle" fill={color}>
                {val}
              </text>
            )}
            <text x={X + z / 2} y={y + z + 22} fontSize={17} fontFamily="Consolas, monospace" textAnchor="middle" fill="#566173">
              {i}
            </text>
          </g>
        )
      })}
      {Object.entries(at).map(([iStr, names]) => {
        const i = Number(iStr)
        const X = x0 + i * z + z / 2
        return (
          <g key={i}>
            <line x1={X} y1={baseH + 30} x2={X} y2={baseH + 4} stroke="#cf2f2a" strokeWidth={2.6} />
            <path
              d={`M ${X - 6} ${baseH + 12} L ${X} ${baseH + 4} L ${X + 6} ${baseH + 12}`}
              fill="none"
              stroke="#cf2f2a"
              strokeWidth={2.6}
            />
            {names.map((nm, k) => (
              <text
                key={nm}
                x={X}
                y={baseH + 54 + k * 24}
                fontSize={23}
                fontWeight={700}
                textAnchor="middle"
                fill="#cf2f2a"
              >
                {nm}
              </text>
            ))}
          </g>
        )
      })}
      {out.length > 0 && (
        <text x={x0} y={H - 8} fontSize={23} fontWeight={700} fill="#cf2f2a">
          {out.map(([n, i]) => `${n} = ${i}`).join(',   ')}
        </text>
      )}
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

export function QueueArrayDemo({
  isFullscreen,
  onToggleFullscreen,
  onSwitchToClassic: _onSwitchToClassic,
  onSwitchPart,
}: {
  isFullscreen: boolean
  onToggleFullscreen: () => void
  onSwitchToClassic: () => void
  onSwitchPart?: (part: 'array' | 'linked') => void
}) {
  const [slide, setSlide] = useState(0)
  const [steps, setSteps] = useState<Record<number, number>>({})
  const [autoPlay, setAutoPlay] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showVideo, setShowVideo] = useState(false)
  const [boardZoom, setBoardZoom] = useState(1)

  const [numStr, setNumStr] = useState('delete, insert 10, insert 20, insert 30, insert 40, delete, delete, insert 50')
  const [askOpen, setAskOpen] = useState(false)
  const [askInput, setAskInput] = useState('')
  const [askErr, setAskErr] = useState('')

  // Play slide state
  const [playVal, setPlayVal] = useState('25')
  const [playState, setPlayState] = useState<QState>(() => {
    const s: QState = { v: ['', '', '', ''], f: -1, r: -1, cl: {} }
    const rows: string[][] = []
    parseQOps('insert 10, insert 20').forEach((op, i) => runQOp(s, op, i, rows, () => {}))
    s.cl = {}
    return s
  })
  const [playQueue, setPlayQueue] = useState<QFrame[]>([])
  const [playCur, setPlayCur] = useState<QFrame | null>(null)

  const numSim = useMemo(() => simulateQueue(numStr), [numStr])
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

  const hasVideo = slide === 0 || slide === 3 || slide === 4 || slide === 6

  function goNext() {
    if (!showVideo && step < curMax) setSteps((p) => ({ ...p, [slide]: step + 1 }))
    else if (hasVideo && !showVideo) setShowVideo(true)
    else if (slide < SLIDES.length - 1) {
      setShowVideo(false)
      setSlide(slide + 1)
    }
  }

  function goBack() {
    if (showVideo) setShowVideo(false)
    else if (step > 0) setSteps((p) => ({ ...p, [slide]: step - 1 }))
    else if (slide > 0) {
      setShowVideo(false)
      setSlide(slide - 1)
    }
  }

  function triggerPlayOp(cmd: string) {
    try {
      const op = parseQOps(cmd)[0]
      const base = playQueue.length ? cloneQ(playQueue[playQueue.length - 1].state) : cloneQ(playState)
      const frames: QFrame[] = []
      const rows: string[][] = []
      runQOp(base, op, 0, rows, (fr) => frames.push(fr))
      if (frames.length) {
        const [first, ...rest] = frames
        setPlayCur(first)
        setPlayState(first.state)
        setPlayQueue(rest)
      }
    } catch {
      // ignore invalid
    }
  }

  const curNum = slide === 1 && step > 0 ? numSim.frames[step - 1] : null

  return (
    <div
      className="bt-demo"
      role="region"
      aria-label="Queue using array classroom lesson"
      style={{ '--board-zoom': boardZoom } as React.CSSProperties}
    >
      <div className="bt-head">
        {onSwitchPart && (
          <div className="bt-part-switch" role="group" aria-label="Queue representation">
            <button
              type="button"
              className="bt-part-btn is-active"
              aria-pressed="true"
              onClick={() => onSwitchPart('array')}
            >
              Array
            </button>
            <button
              type="button"
              className="bt-part-btn"
              aria-pressed="false"
              onClick={() => onSwitchPart('linked')}
            >
              Linked list
            </button>
          </div>
        )}
        <div className="bt-tabs" role="tablist" aria-label="Queue slides">
          {SLIDES.map((s, i) => (
            <button
              key={s.n}
              type="button"
              role="tab"
              aria-selected={slide === i}
              onClick={() => {
                setAutoPlay(false)
                setShowVideo(false)
                setSlide(i)
              }}
            >
              {i + 1}. {s.n}
            </button>
          ))}
        </div>
      </div>

      <div ref={boardNavigation} className="bt-body">
        {slide === 0 &&
          (showVideo ? (
            <QueueArrayExplainerVideo />
          ) : (
            <div className="bt-grid">
              <div>
                <h2>What is a queue?</h2>
                <div className="bt-point in">
                  Think of the line at a ticket counter. A new person joins at the back, and the person at the front gets
                  the ticket first.
                </div>
                <div className="bt-point in">
                  So the person who came first also leaves first. This rule is called <b className="red">FIFO</b>: first in,
                  first out.
                </div>
                <div className="bt-point in">
                  A <b className="red">queue</b> is a linear list that follows this rule. We insert at one end, called the{' '}
                  <b className="blu">rear</b>, and delete from the other end, called the <b className="blu">front</b>.
                </div>
                <div className="bt-point in">
                  Inserting is also called <b className="blu">enqueue</b>, and deleting is also called{' '}
                  <b className="blu">dequeue</b>.
                </div>
                <div className="bt-point in">
                  There are four types: <b className="grn">simple queue</b>, <b className="grn">circular queue</b>,{' '}
                  <b className="grn">D-queue</b> and <b className="grn">priority queue</b>. We start with the simple one.
                </div>
              </div>
              <div className="bt-fig">
                <ArrFig
                  v={[10, 20, 30, 40]}
                  cls={{ 3: 'g', 0: 'r' }}
                  ptr={{ front: 0, rear: 2 }}
                />
              </div>
            </div>
          ))}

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
                <div className="bt-fig" style={{ padding: 12 }}>
                  <ArrFig
                    v={curNum ? curNum.state.v : ['', '', '', '']}
                    cls={curNum ? curNum.state.cl : {}}
                    ptr={curNum ? { front: curNum.state.f, rear: curNum.state.r } : { front: -1, rear: -1 }}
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
                    code={QUEUE_CODE[fn]}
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
              <div className="bt-fig" style={{ padding: 14 }}>
                <ArrFig v={playState.v} cls={playState.cl} ptr={{ front: playState.f, rear: playState.r }} />
              </div>
            </div>
            <div className="bt-run-right">
              <span className="bt-tag">C code, running</span>
              <CodeBox
                code={QUEUE_CODE[playCur?.fn ?? 'insert']}
                seen={new Set()}
                hot={playCur?.hot ?? []}
                note={playCur?.note ?? {}}
                all
              />
            </div>
          </div>
        )}

        {slide === 3 &&
          (showVideo ? (
            <QueueProblemExplainerVideo />
          ) : (
            <div className="bt-grid">
              <div>
                <h2>The drawback of a simple queue</h2>
                <div className="bt-point in">
                  Every delete moves front one box ahead. Here two items are deleted, so front is at box 2.
                </div>
                <div className="bt-point in">
                  rear is already at the last box. If we insert now, the program says <b className="red">overflow</b>.
                </div>
                <div className="bt-point in">
                  But boxes 0 and 1 are empty. So the queue says it is full even when there is free space.
                </div>
                <div className="bt-point in">
                  One way is to shift all the items to the left after a delete. But shifting needs a loop, so it takes{' '}
                  <b className="red">O(n)</b> time.
                </div>
                <div className="bt-point in">
                  A better way is to go back to box 0 after the last box. This is a <b className="grn">circular queue</b>,
                  and it still takes only <b className="grn">O(1)</b> time.
                </div>
              </div>
              <div className="bt-fig">
                <ArrFig
                  v={['', '', 30, 40]}
                  cls={{ 0: 'r', 1: 'r' }}
                  ptr={{ front: 2, rear: 3 }}
                />
              </div>
            </div>
          ))}

        {slide === 4 &&
          (showVideo ? (
            <QueueTimeCodeExplainerVideo />
          ) : (
            <div className="bt-run-grid">
              <div>
                <span className="bt-tag">How many times does each line run?</span>
                {(() => {
                  const lines = QUEUE_CODE.insert.split('\n')
                  const note: Record<number, string> = {}
                  lines.forEach((l, i) => {
                    if (!/^\s*[{}]*\s*$/.test(l) && i && !/else/.test(l)) note[i] = '1'
                  })
                  return <CodeBox code={QUEUE_CODE.insert} seen={new Set()} hot={[]} note={note} all />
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
                      ['Insert', 'There is no loop. The same few lines run every time.', 'O(1)'],
                      ['Delete', 'There is no loop here also.', 'O(1)'],
                      ['Print all', 'One loop goes through n items.', 'O(n)'],
                      ['Space', 'The array has n boxes.', 'O(n)'],
                      ['Extra space', 'Insert does not make a new array.', 'O(1)'],
                    ].map((r) => (
                      <tr
                        key={r[0]}
                        className={`bt-row in ${/^space/i.test(r[0]) ? 'bt-spc' : ''}`}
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
          ))}

        {slide === 5 && (
          <div className="bt-grid">
            <div>
              <span className="bt-tag">1. Time for one step</span>
              <div className={`bt-point ${step >= 0 ? 'in' : ''}`}>
                One insert runs the same few lines every time, for any n. So its time is constant:{' '}
                <b className="red">T = O(1)</b>. Delete is also O(1).
              </div>
              {step >= 1 && (
                <div>
                  <span className="bt-tag">2. Make the recurrence</span>
                  <div className="bt-point in">
                    Now find the time to insert n items. After 1 insert, n-1 inserts are left.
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
                <div className="bt-point in">So n inserts take n steps, and one insert takes n / n = 1 step.</div>
              )}
              {step >= 6 && (
                <div>
                  <span className="bt-tag">5. Space</span>
                  <div className="bt-point in">
                    The queue needs an array of n boxes, so space is O(n). One insert needs no new array, so its extra
                    space is O(1).
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {slide === 6 &&
          (showVideo ? (
            <QueueProgramExplainerVideo />
          ) : (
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
                  Output: <code>Underflow 10 20 Overflow 30</code>
                </span>
              </div>
              <pre className="bt-prg">{FULL_PROG}</pre>
            </div>
          ))}

        {slide === 7 && (
          <div className="bt-ex">
            <div>
              <span className="bt-tag">Definition</span>
              <div className="bt-point in">
                A queue is a linear data structure in which insertion is done at the rear end and deletion at the front
                end. It follows FIFO: first in, first out.
              </div>
              <div className={`bt-exam-block ${step >= 1 ? 'in' : ''}`}>
                <span className="bt-tag">Points to write</span>
                <ul>
                  <li>The queue is empty when front = -1 or front &gt; rear. It is full when rear = MAX - 1.</li>
                  <li>Insert: check overflow, then rear = rear + 1, then q[rear] = x.</li>
                  <li>Delete: check underflow, then x = q[front], then front = front + 1.</li>
                  <li>Insert and delete take O(1) time.</li>
                  <li>Drawback: after some deletes, the free boxes at the start cannot be used again.</li>
                  <li>Uses: printer jobs, CPU scheduling, call centres, BFS.</li>
                </ul>
              </div>
            </div>
            <div className={`bt-exam-side bt-exam-block ${step >= 2 ? 'in' : ''}`}>
              <span className="bt-tag">Practice questions</span>
              <ol>
                <li>Define queue. Write algorithms to insert and delete using an array.</li>
                <li>Show front and rear after: insert 5, insert 7, delete, insert 9, delete (MAX = 5).</li>
                <li>What is the drawback of a simple queue? How do we remove it?</li>
                <li>Differentiate between stack and queue.</li>
                <li>Write a C program for a queue using an array.</li>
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
              : 'End of Queue using array'}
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
            disabled={slide === SLIDES.length - 1 && step >= curMax && (!hasVideo || showVideo)}
            onClick={() => {
              setAutoPlay(false)
              goNext()
            }}
          >
            Next <ArrowRight />
          </button>
        </div>
      </div>
      <DemoControlsShutter
        boardZoom={boardZoom}
        onZoomChange={setBoardZoom}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
        hasVideo={hasVideo}
        showVideo={showVideo}
        onToggleVideo={() => setShowVideo((v) => !v)}
      />

      {askOpen && (
        <div className="bt-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setAskOpen(false)}>
          <form
            className="bt-modal"
            onSubmit={(e) => {
              e.preventDefault()
              const v = askInput.trim()
              try {
                simulateQueue(v)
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
