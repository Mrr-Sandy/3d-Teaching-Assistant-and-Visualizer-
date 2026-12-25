import { useEffect, useMemo, useState } from 'react'
import {
  AskModal,
  CodeBox,
  DemoFooter,
  DemoHeader,
  ExamView,
  ProgramView,
  RingFig,
  TimeCodeView,
  TimeMathView,
  lineNo,
  parseOps,
  type CellCls,
  type SayTone,
  type SlideMeta,
} from './lessonPrimitives'

const SLIDES: SlideMeta[] = [
  { n: 'Idea', max: 4 },
  { n: 'Numerical', max: 0 },
  { n: 'Play', max: 0 },
  { n: 'Going back', max: 4 },
  { n: 'Time: code', max: 5 },
  { n: 'Time: math', max: 6 },
  { n: 'Program', max: 0 },
  { n: 'Exam', max: 2 },
]

const INS = `{
  if ((rear + 1) % MAX == front) {
    printf("Overflow\\n");
    return;
  }`
const EMP = `{
  int x;
  if (front == -1) {
    printf("Underflow\\n");
    return -1;
  }`
const DQ_CODE = {
  decl: `#define MAX 4
int q[MAX], front = -1, rear = -1;`,
  insertRear: `void insertRear(int x) ${INS}
  if (front == -1) front = rear = 0;
  else rear = (rear + 1) % MAX;
  q[rear] = x;
}`,
  insertFront: `void insertFront(int x) ${INS}
  if (front == -1) front = rear = 0;
  else front = (front - 1 + MAX) % MAX;
  q[front] = x;
}`,
  deleteFront: `int deleteFront() ${EMP}
  x = q[front];
  if (front == rear) front = rear = -1;
  else front = (front + 1) % MAX;
  return x;
}`,
  deleteRear: `int deleteRear() ${EMP}
  x = q[rear];
  if (front == rear) front = rear = -1;
  else rear = (rear - 1 + MAX) % MAX;
  return x;
}`,
}

const FULL_PROG = `#include <stdio.h>
${DQ_CODE.decl}
${DQ_CODE.insertRear}
${DQ_CODE.insertFront}
${DQ_CODE.deleteFront}
${DQ_CODE.deleteRear}
int main() {
  insertRear(10); insertRear(20);
  insertFront(5); insertFront(2);
  insertRear(30);
  printf("%d ", deleteRear());
  printf("%d ", deleteFront());
  printf("%d", deleteFront());
  return 0;
}`

type DQState = {
  v: (number | string)[]
  f: number
  r: number
  cl: Record<number, CellCls>
}

type DQFrame = {
  fn: 'insertRear' | 'insertFront' | 'deleteFront' | 'deleteRear'
  hot: number[]
  note: Record<number, string>
  say: string
  calc: string
  c: SayTone
  log: number
  opIdx: number
  state: DQState
}

const DQ_SPEC = {
  insertRear: ['num' as const],
  insertFront: ['num' as const],
  deleteFront: [],
  deleteRear: [],
}

function inq(s: DQState) {
  const o: (number | string)[] = []
  if (s.f < 0) return o
  for (let i = s.f; ; i = (i + 1) % 4) {
    o.push(s.v[i])
    if (i === s.r) break
  }
  return o
}

function cloneDQ(s: DQState): DQState {
  return { v: [...s.v], f: s.f, r: s.r, cl: { ...s.cl } }
}

function runDQOp(
  s: DQState,
  op: { k: string; raw: string; args: (number | string)[] },
  opIdx: number,
  rows: string[][],
  out: DQFrame[],
) {
  const push = (
    fn: DQFrame['fn'],
    hot: string | string[],
    note: Record<string, string | number | boolean>,
    say: string,
    calc = '',
    c: SayTone = '',
    isLast = false,
  ) => {
    const hotArr = (Array.isArray(hot) ? hot : [hot]).map((h) => lineNo(DQ_CODE, fn, h))
    const noteMap: Record<number, string> = {}
    for (const [k, v] of Object.entries(note)) noteMap[lineNo(DQ_CODE, fn, k)] = String(v)
    out.push({
      fn,
      hot: hotArr,
      note: noteMap,
      say,
      calc,
      c,
      log: isLast ? rows.length + 1 : rows.length,
      opIdx,
      state: cloneDQ(s),
    })
  }

  const full = (x: number, fn: DQFrame['fn']) => {
    s.cl = {}
    const k = (s.r + 1) % 4 === s.f
    push(
      fn,
      'if ((rear',
      { 'if ((rear': k },
      k ? 'The next place of rear is front. This is overflow.' : 'First check: is the queue full? No.',
      `(rear + 1) % MAX = (${s.r} + 1) % 4 = ${(s.r + 1) % 4}, front = ${s.f}`,
      k ? 'red' : '',
    )
    if (k) {
      push(fn, ['printf', 'return'], { printf: 'stop here' }, `All 4 boxes are used, so ${x} is not added.`, '', 'red', true)
    }
    return k
  }

  const emp = (fn: DQFrame['fn']) => {
    s.cl = {}
    const e = s.f === -1
    push(
      fn,
      'if (front == -1)',
      { 'if (front == -1)': e },
      e ? 'The queue is empty. This is underflow.' : 'First check: is the queue empty? No.',
      `front = ${s.f}`,
      e ? 'red' : '',
    )
    if (e) {
      push(fn, ['printf', 'return -1'], { printf: 'stop here' }, 'There is nothing to remove, so we stop.', '', 'red', true)
    }
    return e
  }

  const mvs = (fn: 'deleteFront' | 'deleteRear', end: 'front' | 'rear') => {
    const w = end === 'front'
    const o = w ? s.f : s.r
    const x = s.v[o]
    s.cl = { [o]: 'r' }
    push(
      fn,
      `x = q[${end}]`,
      { [`x = q[${end}]`]: `x = ${x}` },
      `The value at ${end} is ${x}. Keep it in x.`,
      `x = q[${o}] = ${x}`,
      'red',
    )
    s.v[o] = ''
    s.cl = {}
    if (s.f === s.r) {
      s.f = -1
      s.r = -1
      push(
        fn,
        ['if (front == rear)', 'return x'],
        { 'if (front == rear)': 'true', 'return x': x },
        'This was the only item, so the queue is empty now.',
        'front = rear = -1',
        'blu',
        true,
      )
    } else {
      let c: string
      if (w) {
        s.f = (o + 1) % 4
        c = `front = (${o} + 1) % 4 = ${s.f}`
      } else {
        s.r = (o + 3) % 4
        c = `rear = (${o} - 1 + 4) % 4 = ${s.r}`
      }
      push(
        fn,
        [`else ${end}`, 'return x'],
        { [`else ${end}`]: `${end} = ${w ? s.f : s.r}`, 'return x': x },
        w ? 'Now front moves one step ahead.' : 'Now rear moves one step back.',
        c,
        'blu',
        true,
      )
    }
    return `gives ${x}`
  }

  let res = ''
  if (op.k === 'insertRear') {
    const x = Number(op.args[0])
    if (full(x, 'insertRear')) res = 'overflow'
    else {
      const a = s.f < 0
      const o = s.r
      if (a) {
        s.f = 0
        s.r = 0
      } else {
        s.r = (s.r + 1) % 4
      }
      s.v[s.r] = x
      s.cl = { [s.r]: 'g' }
      push(
        'insertRear',
        a ? ['if (front == -1)', 'q[rear]'] : ['if (front == -1)', 'else rear', 'q[rear]'],
        { [a ? 'if (front == -1)' : 'else rear']: `rear = ${s.r}`, 'q[rear]': x },
        `Store ${x} at the rear.`,
        a ? 'First item: front = rear = 0' : `rear = (${o} + 1) % 4 = ${s.r}`,
        'grn',
        true,
      )
    }
  } else if (op.k === 'insertFront') {
    const x = Number(op.args[0])
    if (full(x, 'insertFront')) res = 'overflow'
    else {
      const a = s.f < 0
      const o = s.f
      if (a) {
        s.f = 0
        s.r = 0
      } else {
        s.f = (s.f + 3) % 4
      }
      s.v[s.f] = x
      s.cl = { [s.f]: 'g' }
      push(
        'insertFront',
        a ? ['if (front == -1)', 'q[front]'] : ['if (front == -1)', 'else front', 'q[front]'],
        { [a ? 'if (front == -1)' : 'else front']: `front = ${s.f}`, 'q[front]': x },
        `Store ${x} at the front.`,
        a
          ? 'First item: front = rear = 0'
          : `front = (${o} - 1 + 4) % 4 = ${s.f}${o === 0 ? '. It goes back to the last box.' : ''}`,
        'grn',
        true,
      )
    }
  } else if (op.k === 'deleteFront') {
    res = emp('deleteFront') ? 'underflow' : mvs('deleteFront', 'front')
  } else {
    res = emp('deleteRear') ? 'underflow' : mvs('deleteRear', 'rear')
  }

  const qList = inq(s)
  rows.push([
    `${op.raw}${res ? ` (${res})` : ''}`,
    String(s.f),
    String(s.r),
    qList.length ? qList.join(' ') : 'empty',
  ])
}

function simulateDQ(str: string) {
  const ops = parseOps(DQ_SPEC, str)
  const s: DQState = { v: ['', '', '', ''], f: -1, r: -1, cl: {} }
  const frames: DQFrame[] = []
  const rows: string[][] = []
  ops.forEach((op, idx) => runDQOp(s, op, idx, rows, frames))
  return { ops, frames, rows }
}

function IdeaDiagram({ step }: { step: number }) {
  const vals = [10, 20, 30]
  const z = 88
  const x0 = 148
  const leftLab = step === 3 ? 'delete' : step >= 1 ? 'insert, delete' : ''
  const rightLab = step === 4 ? 'insert' : step >= 1 ? 'insert, delete' : ''
  return (
    <svg className="bt-svg" viewBox="0 0 560 190" style={{ maxWidth: 460 }} aria-hidden="true">
      {vals.map((val, i) => {
        const x = x0 + i * z
        return (
          <g key={val}>
            <rect x={x} y={14} width={z} height={z} fill="#fff" stroke="#1d2740" strokeWidth={2.4} rx={5} />
            <text x={x + z / 2} y={69} fontSize={32} fontWeight={700} textAnchor="middle" fill="#1d2740">
              {val}
            </text>
          </g>
        )
      })}
      {leftLab && (
        <text x={82} y={146} fontSize={23} fontWeight={700} textAnchor="middle" fill="#1a5cbf">
          {leftLab}
        </text>
      )}
      {rightLab && (
        <text x={460} y={146} fontSize={23} fontWeight={700} textAnchor="middle" fill="#1a5cbf">
          {rightLab}
        </text>
      )}
    </svg>
  )
}

export function DequeDemo({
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
    'insertRear 10, insertRear 20, insertFront 5, insertFront 2, insertRear 30, deleteRear, deleteFront',
  )
  const [askOpen, setAskOpen] = useState(false)
  const [askInput, setAskInput] = useState('')
  const [askErr, setAskErr] = useState('')

  const [playVal, setPlayVal] = useState('25')
  const [playState, setPlayState] = useState<DQState>(() => {
    const s: DQState = { v: ['', '', '', ''], f: -1, r: -1, cl: {} }
    const rows: string[][] = []
    parseOps(DQ_SPEC, 'insertRear 10, insertRear 20').forEach((op, i) => runDQOp(s, op, i, rows, []))
    s.cl = {}
    return s
  })
  const [playQueue, setPlayQueue] = useState<DQFrame[]>([])
  const [playCur, setPlayCur] = useState<DQFrame | null>(null)

  const numSim = useMemo(() => simulateDQ(numStr), [numStr])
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
        if (step < curMax) setSteps((p) => ({ ...p, [slide]: (p[slide] ?? 0) + 1 }))
        else if (slide < SLIDES.length - 1) setSlide((s) => s + 1)
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        setAutoPlay(false)
        if (step > 0) setSteps((p) => ({ ...p, [slide]: Math.max(0, (p[slide] ?? 0) - 1) }))
        else if (slide > 0) setSlide((s) => s - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [askOpen, slide, step, curMax])

  const goNext = () => {
    if (step < curMax) setSteps((p) => ({ ...p, [slide]: (p[slide] ?? 0) + 1 }))
    else if (slide < SLIDES.length - 1) setSlide((s) => s + 1)
  }
  const goBack = () => {
    if (step > 0) setSteps((p) => ({ ...p, [slide]: Math.max(0, (p[slide] ?? 0) - 1) }))
    else if (slide > 0) setSlide((s) => s - 1)
  }

  const triggerPlayOp = (cmd: string) => {
    const baseState = playQueue.length ? playQueue[playQueue.length - 1].state : cloneDQ(playState)
    baseState.cl = {}
    const parsed = parseOps(DQ_SPEC, cmd)[0]
    const out: DQFrame[] = []
    runDQOp(baseState, parsed, 0, [], out)
    if (!out.length) return
    const [first, ...rest] = out
    setPlayCur(first)
    setPlayState(first.state)
    setPlayQueue(rest)
  }

  const runNumFrame = slide === 1 && step > 0 ? numSim.frames[step - 1] : null
  const runSeen = useMemo(() => {
    const set = new Set<number>()
    if (slide !== 1) return set
    const fn = runNumFrame?.fn ?? 'insertRear'
    numSim.frames.slice(0, step).forEach((fr) => {
      if (fr.fn === fn) fr.hot.forEach((l) => set.add(l))
    })
    return set
  }, [slide, step, numSim, runNumFrame])

  const hintText =
    step < curMax
      ? 'Tap Next for the next step.'
      : slide < SLIDES.length - 1
        ? `Next: ${SLIDES[slide + 1].n}`
        : 'End of D-queue'

  return (
    <div className="bt-demo">
      <DemoHeader
        title="D-queue"
        slides={SLIDES}
        slide={slide}
        onSelectSlide={(idx) => {
          setAutoPlay(false)
          setSlide(idx)
        }}
        viewLabel="D-queue view"
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
        onSwitchToClassic={onSwitchToClassic}
      />

      <div className="bt-stage">
        {slide === 0 && (
          <div className="bt-grid">
            <div>
              <h2>What is a D-queue?</h2>
              <div className="bt-points">
                <div className="bt-point in">
                  In a normal queue, we insert only at the rear and delete only from the front. Sometimes we need to do
                  both at both ends.
                </div>
                <div className={`bt-point ${step >= 1 ? 'in' : ''}`}>
                  A <b className="bt-red">D-queue</b> (double ended queue, also written deque) allows{' '}
                  <b className="bt-grn">inserting and deleting at both ends</b>, but not in the middle.
                </div>
                <div className={`bt-point ${step >= 2 ? 'in' : ''}`}>
                  So it has four operations: insertFront, insertRear, deleteFront and deleteRear.
                </div>
                <div className={`bt-point ${step >= 3 ? 'in' : ''}`}>
                  <b className="bt-blu">Input restricted D-queue</b>: we can insert at only one end, but delete from
                  both ends.
                </div>
                <div className={`bt-point ${step >= 4 ? 'in' : ''}`}>
                  <b className="bt-blu">Output restricted D-queue</b>: we can delete from only one end, but insert at
                  both ends.
                </div>
                <div className={`bt-point ${step >= 4 ? 'in' : ''}`}>
                  If we use only one end, it works like a stack. If we insert at one end and delete from the other, it
                  works like a queue.
                </div>
              </div>
            </div>
            <div className="bt-figure">
              <IdeaDiagram step={step} />
            </div>
          </div>
        )}

        {slide === 1 && (
          <div className="bt-run-grid">
            <div className="bt-run-left">
              <div className="bt-qbar">
                <b>MAX = 4:</b>
                <div className="bt-ops-bar">
                  {numSim.ops.map((op, i) => (
                    <span key={i} className={`bt-op ${runNumFrame?.opIdx === i ? 'on' : ''}`}>
                      {op.raw}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className="bt-btn"
                  style={{ marginLeft: 'auto', padding: '5px 10px', fontSize: 13 }}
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
              <div className={`bt-say ${runNumFrame?.c || ''}`}>
                {runNumFrame ? runNumFrame.say : 'front = -1 means empty.'}
              </div>
              <div className="bt-calc">{runNumFrame ? runNumFrame.calc || '\u00a0' : '\u00a0'}</div>
              <div className="bt-fl2">
                <div style={{ flex: '1 1 300px', display: 'flex', justifyContent: 'center' }}>
                  <RingFig
                    v={runNumFrame ? runNumFrame.state.v : ['', '', '', '']}
                    f={runNumFrame ? runNumFrame.state.f : -1}
                    r={runNumFrame ? runNumFrame.state.r : -1}
                    cls={runNumFrame ? runNumFrame.state.cl : {}}
                  />
                </div>
                <div className="bt-log">
                  <table className="bt-table">
                    <thead>
                      <tr>
                        <th>Step</th>
                        <th>front</th>
                        <th>rear</th>
                        <th>Queue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {numSim.rows.slice(0, runNumFrame?.log ?? 0).map((row, idx, arr) => (
                        <tr key={idx} className={idx === arr.length - 1 ? 'hot' : ''}>
                          {row.map((cell, ci) => (
                            <td key={ci}>{cell}</td>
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
              <CodeBox
                code={DQ_CODE[runNumFrame?.fn ?? 'insertRear']}
                seen={runSeen}
                hot={runNumFrame?.hot ?? []}
                note={runNumFrame?.note ?? {}}
                fin={step === curMax}
              />
            </div>
          </div>
        )}

        {slide === 2 && (
          <div className="bt-run-grid">
            <div className="bt-run-left">
              <div className="bt-play-bar" style={{ marginBottom: 12 }}>
                <label>
                  Value{' '}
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
                    triggerPlayOp(`insertRear ${v}`)
                    setPlayVal(String(10 + Math.floor(Math.random() * 89)))
                  }}
                >
                  Insert rear
                </button>
                <button
                  type="button"
                  className="bt-btn"
                  onClick={() => {
                    const v = playVal.trim()
                    if (!/^-?\d{1,3}$/.test(v)) return
                    triggerPlayOp(`insertFront ${v}`)
                    setPlayVal(String(10 + Math.floor(Math.random() * 89)))
                  }}
                >
                  Insert front
                </button>
                <button type="button" className="bt-btn" onClick={() => triggerPlayOp('deleteFront')}>
                  Delete front
                </button>
                <button type="button" className="bt-btn" onClick={() => triggerPlayOp('deleteRear')}>
                  Delete rear
                </button>
                <button
                  type="button"
                  className="bt-btn"
                  onClick={() => {
                    const picks = ['insertRear #', 'insertFront #', 'deleteFront', 'deleteRear']
                    const pick = picks[Math.floor(Math.random() * picks.length)]
                    triggerPlayOp(pick.replace('#', String(10 + Math.floor(Math.random() * 89))))
                  }}
                >
                  Random
                </button>
              </div>
              <div className={`bt-say ${playCur?.c || ''}`}>
                {playCur ? playCur.say : 'Press a button and watch the code run.'}
              </div>
              <div className="bt-calc">{playCur ? playCur.calc || '\u00a0' : '\u00a0'}</div>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
                <RingFig v={playState.v} f={playState.f} r={playState.r} cls={playState.cl} />
              </div>
            </div>
            <div className="bt-run-right">
              <span className="bt-tag">C code, running</span>
              <CodeBox
                code={DQ_CODE[playCur?.fn ?? 'insertRear']}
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
              <h2>How does front move back?</h2>
              <div className="bt-points">
                <div className="bt-point in">
                  When we insert at the rear, rear moves one step ahead: (rear + 1) % MAX. This is the same as in a
                  circular queue.
                </div>
                <div className={`bt-point ${step >= 1 ? 'in' : ''}`}>
                  When we insert at the front, front must move one step back. But if front is 0, then 0 - 1 = -1, and
                  there is no box -1.
                </div>
                <div className={`bt-point ${step >= 2 ? 'in' : ''}`}>
                  So we add MAX before taking the remainder:
                  <br />
                  <b className="bt-red">front = (front - 1 + MAX) % MAX</b>
                </div>
                <div className={`bt-point ${step >= 3 ? 'in' : ''}`}>
                  Check with front = 0: (0 - 1 + 4) % 4 = 3. It goes to the last box, which is correct.
                </div>
                <div className={`bt-point ${step >= 4 ? 'in' : ''}`}>
                  Check with front = 3: (3 - 1 + 4) % 4 = 6 % 4 = 2. It goes one step back, which is also correct.
                </div>
              </div>
            </div>
            <div className="bt-figure">
              <RingFig
                v={step < 3 ? [10, 20, '', ''] : step === 3 ? [10, 20, '', 5] : [10, 20, 2, 5]}
                f={step < 3 ? 0 : step === 3 ? 3 : 2}
                r={1}
                cls={step === 3 ? { 3: 'g' } : step === 4 ? { 2: 'g' } : {}}
              />
            </div>
          </div>
        )}

        {slide === 4 && (
          <TimeCodeView
            code={DQ_CODE.insertFront}
            step={step}
            rows={[
              ['Insert at any end', 'There is no loop.', 'O(1)'],
              ['Delete at any end', 'There is no loop here also.', 'O(1)'],
              ['Print all', 'One loop goes through n items.', 'O(n)'],
              ['Space', 'The array has n boxes.', 'O(n)'],
              ['Extra space', 'Nothing new is made.', 'O(1)'],
            ]}
          />
        )}

        {slide === 5 && (
          <TimeMathView
            step={step}
            one={
              <>
                Each of the four operations does the same small work for any n. So <b className="bt-red">T = O(1)</b>.
              </>
            }
            many="Now find the time to insert n items from any end. After 1 insert, n-1 inserts are left."
            mean="So n operations take n steps, and one operation takes n / n = 1 step."
            space="The D-queue needs an array of n boxes, so space is O(n)."
          />
        )}

        {slide === 6 && (
          <ProgramView
            program={FULL_PROG}
            output="Overflow 20 2 5"
            copied={copied}
            onCopy={() => {
              navigator.clipboard?.writeText(FULL_PROG).then(
                () => {
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1800)
                },
                () => {},
              )
            }}
          />
        )}

        {slide === 7 && (
          <ExamView
            step={step}
            definition="A D-queue (double ended queue) is a linear list in which insertion and deletion can be done at both ends, front and rear, but not in the middle."
            points={[
              'Insert at rear: rear = (rear + 1) % MAX.',
              'Insert at front: front = (front - 1 + MAX) % MAX.',
              'Input restricted: insert at one end, delete at both ends.',
              'Output restricted: delete at one end, insert at both ends.',
              'All four operations take O(1) time.',
              'Uses: undo with a limit, checking a palindrome, sharing tasks between CPUs.',
            ]}
            questions={[
              'What is a D-queue? Explain its two types.',
              'Write algorithms for insertFront and deleteRear.',
              'How can a D-queue work as a stack and as a queue?',
              'Show the D-queue after insertRear 4, insertFront 7, insertRear 9, deleteFront.',
            ]}
          />
        )}
      </div>

      <DemoFooter
        hint={hintText}
        canBack={!(slide === 0 && step === 0)}
        canNext={!(slide === SLIDES.length - 1 && step >= curMax)}
        showAuto={slide === 1}
        autoPlay={autoPlay}
        onToggleAuto={() => {
          if (autoPlay) setAutoPlay(false)
          else {
            if (step >= curMax) setSteps((p) => ({ ...p, [1]: 0 }))
            setAutoPlay(true)
          }
        }}
        onBack={() => {
          setAutoPlay(false)
          goBack()
        }}
        onNext={() => {
          setAutoPlay(false)
          goNext()
        }}
      />

      <AskModal
        open={askOpen}
        value={askInput}
        err={askErr}
        helpText="Allowed: insertRear num, insertFront num, deleteFront, deleteRear (max 12 steps)."
        onChange={(v) => {
          setAskInput(v)
          setAskErr('')
        }}
        onClose={() => setAskOpen(false)}
        onSubmit={() => {
          const v = askInput.trim()
          try {
            simulateDQ(v)
            setNumStr(v)
            setSteps((p) => ({ ...p, [1]: 0 }))
            setAskOpen(false)
          } catch (err) {
            setAskErr(err instanceof Error ? err.message : 'Invalid input.')
          }
        }}
      />
    </div>
  )
}
