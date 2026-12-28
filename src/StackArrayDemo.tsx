import { boardNavigation } from './boardNavigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Copy, Pause, Play } from 'lucide-react'
import { DemoControlsShutter, type DemoControlProps } from './DemoControlsShutter'
import { StackArrayExplainerVideo } from './StackArrayExplainerVideo'
import { StackConceptExplainerVideo } from './StackConceptExplainerVideo'
import { StackTimeCodeExplainerVideo } from './StackTimeCodeExplainerVideo'
import { StackProgramExplainerVideo } from './StackProgramExplainerVideo'
import './basicTerminologyDemo.css'

type CellCls = 'r' | 'g' | 'b'
type StackOp = { k: 'push' | 'pop' | 'peek'; raw: string; arg?: number }
type SimFrame = {
  fn: 'push' | 'pop' | 'peek'
  hot: number[]
  note: Partial<Record<number, string>>
  say: string
  calc: string
  tone?: 'red' | 'blu' | 'grn'
  v: (string | number)[]
  top: number
  cl: Record<number, CellCls>
  log: number
  opIdx: number
  hint: string
}

const SLIDES = [
  { id: 'arr', tab: 'Array', max: 4, hint: (s: number) => ['index', 'how it is kept in memory', 'why it is fast', 'linear and fixed'][s] ?? '' },
  { id: 'loc', tab: 'Address math', max: 5, hint: () => 'next step' },
  { id: 'stack', tab: 'Stack', max: 5, hint: (s: number) => ['the rule', 'definition', 'the operations', 'when it is full', 'when it is empty'][s] ?? '' },
  { id: 'num', tab: 'Numerical', max: 0, hint: () => 'next step' },
  { id: 'play', tab: 'Play', max: 0, hint: () => '' },
  { id: 'tcode', tab: 'Time: code', max: 6, hint: (s: number) => ['Push', 'Pop', 'Peek', 'Print all', 'Space', 'Extra space'][s] ?? '' },
  { id: 'tmath', tab: 'Time: math', max: 6, hint: (s: number) => ['make the recurrence', 'find a, b and p', 'master theorem', 'put the values', 'what it means', 'space'][s] ?? '' },
  { id: 'prog', tab: 'Program', max: 0, hint: () => '' },
  { id: 'exam', tab: 'Exam', max: 2, hint: (s: number) => ['points to write', 'practice questions'][s] ?? '' },
]

const LOC_CODE = [
  'int base, w, LB, k, loc;',
  'scanf("%d %d %d %d", &base, &w, &LB, &k);',
  'loc = base + w * (k - LB);',
  'printf("Address = %d", loc);',
]

const STACK_CODE: Record<'decl' | 'push' | 'pop' | 'peek', string[]> = {
  decl: ['#define MAX 4', 'int stack[MAX], top = -1;'],
  push: [
    'void push(int x) {',
    '  if (top == MAX-1) {',
    '    printf("Overflow\\n");',
    '    return;',
    '  }',
    '  top = top + 1;',
    '  stack[top] = x;',
    '}',
  ],
  pop: [
    'int pop() {',
    '  int x;',
    '  if (top == -1) {',
    '    printf("Underflow\\n");',
    '    return -1;',
    '  }',
    '  x = stack[top];',
    '  top = top - 1;',
    '  return x;',
    '}',
  ],
  peek: [
    'int peek() {',
    '  if (top == -1) return -1;',
    '  return stack[top];',
    '}',
  ],
}

const FULL_PROGRAM = `#include <stdio.h>
#define MAX 4
int stack[MAX], top = -1;
void push(int x) {
  if (top == MAX-1) {
    printf("Overflow\\n");
    return;
  }
  top = top + 1;
  stack[top] = x;
}
int pop() {
  int x;
  if (top == -1) {
    printf("Underflow\\n");
    return -1;
  }
  x = stack[top];
  top = top - 1;
  return x;
}
int peek() {
  if (top == -1) return -1;
  return stack[top];
}
int main() {
  printf("%d\\n", pop());
  push(10); push(20); push(30); push(40);
  push(50);
  printf("%d ", pop());
  printf("%d", peek());
  return 0;
}`

function ArrRowFig({
  values,
  ads,
  lb = 0,
  showIdx = true,
  cls = {},
}: {
  values: (string | number)[]
  ads?: (string | number)[]
  lb?: number
  showIdx?: boolean
  cls?: Record<number, CellCls>
}) {
  const z = 92
  const x0 = 14
  const y = ads ? 30 : 10
  const w = x0 * 2 + z * values.length
  const h = y + z + (showIdx ? 32 : 12)
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="bt-svg" role="img" aria-label="Array memory diagram">
      {values.map((v, i) => {
        const x = x0 + i * z
        const c =
          cls[i] === 'r'
            ? 'bt-box bt-box-red'
            : cls[i] === 'g'
              ? 'bt-box bt-box-grn'
              : cls[i] === 'b'
                ? 'bt-box bt-box-blu'
                : 'bt-box'
        const tc = cls[i] === 'r' ? 'red' : cls[i] === 'g' ? 'grn' : cls[i] === 'b' ? 'blu' : ''
        return (
          <g key={i}>
            {ads && ads[i] !== '' && (
              <text x={x + z / 2} y={20} textAnchor="middle" className="bt-idx">
                {ads[i]}
              </text>
            )}
            <rect x={x} y={y} width={z} height={z} rx="6" className={c} />
            {v !== '' && (
              <text x={x + z / 2} y={y + z * 0.64} textAnchor="middle" className={`bt-val ${tc}`}>
                {v}
              </text>
            )}
            {showIdx && (
              <text x={x + z / 2} y={y + z + 22} textAnchor="middle" className="bt-idx">
                {lb + i}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function StackFig({
  v,
  top,
  cls = {},
}: {
  v: (string | number)[]
  top: number
  cls?: Record<number, CellCls>
}) {
  const size = 4
  const w = 128
  const h = 56
  const x = 54
  const pointerY = top < 0 ? 8 + size * h + 24 : 8 + (size - 1 - top) * h + h / 2
  return (
    <svg viewBox={`0 0 340 ${size * h + 46}`} className="bt-svg" role="img" aria-label="Stack array diagram">
      {Array.from({ length: size }, (_, i) => {
        const y = 8 + (size - 1 - i) * h
        const c =
          cls[i] === 'r'
            ? 'bt-box bt-box-red'
            : cls[i] === 'g'
              ? 'bt-box bt-box-grn'
              : cls[i] === 'b'
                ? 'bt-box bt-box-blu'
                : 'bt-box'
        const tc = cls[i] === 'r' ? 'red' : cls[i] === 'g' ? 'grn' : cls[i] === 'b' ? 'blu' : ''
        return (
          <g key={i}>
            <text x={x - 18} y={y + h / 2 + 7} textAnchor="middle" className="bt-idx">
              {i}
            </text>
            <rect x={x} y={y} width={w} height={h} rx="6" className={c} />
            {v[i] !== '' && v[i] !== undefined && (
              <text x={x + w / 2} y={y + h * 0.68} textAnchor="middle" className={`bt-val ${tc}`}>
                {v[i]}
              </text>
            )}
          </g>
        )
      })}
      {top < 0 ? (
        <text x={x + w / 2} y={pointerY + 8} textAnchor="middle" className="bt-ptr-txt">
          top = -1
        </text>
      ) : (
        <g>
          <line x1={x + w + 62} y1={pointerY} x2={x + w + 8} y2={pointerY} stroke="#cf2f2a" strokeWidth="2.8" />
          <path
            d={`M ${x + w + 16} ${pointerY - 6} L ${x + w + 7} ${pointerY} L ${x + w + 16} ${pointerY + 6}`}
            fill="none"
            stroke="#cf2f2a"
            strokeWidth="2.8"
          />
          <text x={x + w + 70} y={pointerY + 7} textAnchor="start" className="bt-ptr-txt">
            top = {top}
          </text>
        </g>
      )}
    </svg>
  )
}

function parseStackOps(str: string): StackOp[] {
  const parts = str
    .split(/[,;\n]+/)
    .map((x) => x.trim())
    .filter(Boolean)
  if (!parts.length) throw new Error('Write at least one step.')
  if (parts.length > 12) throw new Error('Keep it to 12 steps, so it fits in class.')
  return parts.map((raw) => {
    const words = raw.split(/\s+/)
    const cmd = words[0].toLowerCase()
    if (cmd === 'push') {
      if (words.length !== 2 || !/^-?\d{1,3}$/.test(words[1])) {
        throw new Error('Write it as "push num" (e.g. push 25).')
      }
      return { k: 'push', raw, arg: Number(words[1]) }
    }
    if (cmd === 'pop' || cmd === 'peek') {
      if (words.length !== 1) throw new Error(`Write it as "${cmd}".`)
      return { k: cmd, raw }
    }
    throw new Error(`"${words[0]}" is not a step here. Use: push num, pop, peek.`)
  })
}

function stepMachine(
  state: { v: (string | number)[]; top: number },
  op: StackOp,
  opIdx: number,
  rowCountAfter: number,
): { frames: SimFrame[]; row: [string, number, string] } {
  const frames: SimFrame[] = []
  const pushF = (
    fn: 'push' | 'pop' | 'peek',
    hot: number[],
    note: Partial<Record<number, string>>,
    say: string,
    calc: string,
    cl: Record<number, CellCls>,
    tone?: 'red' | 'blu' | 'grn',
  ) => {
    frames.push({
      fn,
      hot,
      note,
      say,
      calc,
      tone,
      v: [...state.v],
      top: state.top,
      cl: { ...cl },
      log: rowCountAfter - 1,
      opIdx,
      hint: frames.length === 0 ? op.raw : 'next line of code',
    })
  }

  let res = ''
  if (op.k === 'push') {
    const x = op.arg ?? 0
    const full = state.top === 3
    pushF(
      'push',
      [1],
      { 1: `${state.top} == 3, ${full}` },
      full ? 'The stack is full. This is overflow.' : 'First check: is the stack full? No.',
      `top = ${state.top}, MAX - 1 = 3`,
      {},
      full ? 'red' : undefined,
    )
    if (full) {
      pushF(
        'push',
        [2, 3],
        { 2: 'stop here' },
        `There is no place for ${x}, so it is not added.`,
        'top stays the same.',
        {},
        'red',
      )
      res = 'overflow'
    } else {
      state.top += 1
      pushF(
        'push',
        [5],
        { 5: `top = ${state.top}` },
        'There is space, so move top one step up.',
        `top = ${state.top - 1} + 1 = ${state.top}`,
        {},
        'blu',
      )
      state.v[state.top] = x
      pushF(
        'push',
        [6],
        { 6: `stack[${state.top}] = ${x}` },
        `Now store ${x} at the new top.`,
        `stack[${state.top}] = ${x}`,
        { [state.top]: 'g' },
        'grn',
      )
    }
  } else if (op.k === 'pop') {
    const empty = state.top === -1
    pushF(
      'pop',
      [2],
      { 2: `${state.top} == -1, ${empty}` },
      empty ? 'The stack is empty. This is underflow.' : 'First check: is the stack empty? No.',
      `top = ${state.top}`,
      {},
      empty ? 'red' : undefined,
    )
    if (empty) {
      pushF(
        'pop',
        [3, 4],
        { 3: 'stop here' },
        'There is nothing to remove, so we stop.',
        '',
        {},
        'red',
      )
      res = 'underflow'
    } else {
      const x = state.v[state.top]
      pushF(
        'pop',
        [6],
        { 6: `x = ${x}` },
        `The top value is ${x}. Keep it in x.`,
        `x = stack[${state.top}] = ${x}`,
        { [state.top]: 'r' },
        'red',
      )
      state.v[state.top] = ''
      state.top -= 1
      pushF(
        'pop',
        [7, 8],
        { 7: `top = ${state.top}`, 8: String(x) },
        'Now move top one step down.',
        `top = ${state.top + 1} - 1 = ${state.top}`,
        {},
        'blu',
      )
      res = `gives ${x}`
    }
  } else {
    if (state.top < 0) {
      pushF(
        'peek',
        [1],
        { 1: 'empty' },
        'The stack is empty, so there is nothing to see.',
        '',
        {},
        'red',
      )
      res = 'empty'
    } else {
      const x = state.v[state.top]
      pushF(
        'peek',
        [2],
        { 2: String(x) },
        `The top value is ${x}.`,
        'Peek only looks at it, so top does not change.',
        { [state.top]: 'b' },
        'blu',
      )
      res = `gives ${x}`
    }
  }

  if (frames.length) {
    frames[frames.length - 1].log = rowCountAfter
  }
  const stackStr = state.top < 0 ? 'empty' : state.v.slice(0, state.top + 1).join(' ')
  return {
    frames,
    row: [`${op.raw}${res ? ` (${res})` : ''}`, state.top, stackStr],
  }
}

function buildLocFrames(B: number, W: number, L: number, K: number) {
  const n = Math.max(5, K - L + 1)
  const ad = Array.from({ length: n }, (_, i) => B + i * W)
  return [
    {
      hot: [1],
      note: { 1: `${B}, ${W}, ${L}, ${K}` } as Partial<Record<number, string>>,
      say: `Find the address of a[${K}].`,
      calc: `The array starts at ${B}. Each item takes ${W} bytes. The first index is ${L}.`,
      tone: undefined as undefined | 'red' | 'blu' | 'grn',
      ads: ad.map((a, i) => (i === 0 ? a : '')),
      cls: { 0: 'b' } as Record<number, CellCls>,
    },
    {
      hot: [2],
      note: {} as Partial<Record<number, string>>,
      say: `How many boxes are before a[${K}]?`,
      calc: `k - LB = ${K} - ${L} = ${K - L} boxes`,
      tone: 'blu' as const,
      ads: ad.map((a, i) => (i === 0 ? a : i <= K - L ? `+${W * i}` : '')),
      cls: { [K - L]: 'r' } as Record<number, CellCls>,
    },
    {
      hot: [2],
      note: {} as Partial<Record<number, string>>,
      say: 'How many bytes do these boxes take?',
      calc: `w × (k - LB) = ${W} × ${K - L} = ${W * (K - L)} bytes`,
      tone: 'blu' as const,
      ads: ad.map((a, i) => (i === 0 ? a : i <= K - L ? `+${W * i}` : '')),
      cls: { [K - L]: 'r' } as Record<number, CellCls>,
    },
    {
      hot: [2],
      note: { 2: `${B + W * (K - L)}` } as Partial<Record<number, string>>,
      say: 'Add these bytes to the base address.',
      calc: `${B} + ${W * (K - L)} = ${B + W * (K - L)}`,
      tone: 'red' as const,
      ads: ad.map((a, i) => (i === 0 ? a : i <= K - L ? `+${W * i}` : '')),
      cls: { [K - L]: 'r' } as Record<number, CellCls>,
    },
    {
      hot: [3],
      note: { 3: `${B + W * (K - L)}` } as Partial<Record<number, string>>,
      say: `Address of a[${K}] = ${B + W * (K - L)}`,
      calc: 'We need only one calculation for any index, so reading a box takes O(1) time.',
      tone: 'grn' as const,
      ads: ad,
      cls: { [K - L]: 'g' } as Record<number, CellCls>,
    },
  ]
}

export function StackArrayDemo({
  isFullscreen,
  onToggleFullscreen,
  onOpenSyllabus,
  onOpenAdvancedUnit1,
  gridOn,
  onToggleGrid,
  onOpenGuide,
  onOpenUnits,
  onExport,
  onSettings,
}: DemoControlProps & {
  onSwitchToClassic?: () => void
}) {
  const [slideIdx, setSlideIdx] = useState(0)
  const [step, setStep] = useState(0)
  const [auto, setAuto] = useState(false)
  const [copied, setCopied] = useState(false)
  const [boardZoom, setBoardZoom] = useState(1)
  const [showVideo, setShowVideo] = useState(false)

  // Slide 2: Address math
  const [locArgs, setLocArgs] = useState<[number, number, number, number]>([1000, 4, 0, 3])
  const [locModal, setLocModal] = useState(false)
  const [locDraft, setLocDraft] = useState('1000 4 0 3')
  const [locErr, setLocErr] = useState('')

  // Slide 4: Numerical simulation
  const [opsText, setOpsText] = useState('pop, push 10, push 20, push 30, push 40, push 50, pop, peek')
  const [opsModal, setOpsModal] = useState(false)
  const [opsDraft, setOpsDraft] = useState(opsText)
  const [opsErr, setOpsErr] = useState('')

  // Slide 5: Interactive Play
  const [playState, setPlayState] = useState<{ v: (string | number)[]; top: number }>({
    v: [10, 20, '', ''],
    top: 1,
  })
  const [playVal, setPlayVal] = useState('25')
  const [playFrame, setPlayFrame] = useState<{
    fn: 'push' | 'pop' | 'peek'
    hot: number[]
    note: Partial<Record<number, string>>
    say: string
    calc: string
    tone?: 'red' | 'blu' | 'grn'
    cl: Record<number, CellCls>
  }>({
    fn: 'push',
    hot: [],
    note: {},
    say: 'Press a button and watch the code run.',
    calc: '\u00a0',
    cl: {},
  })
  const playTimerRef = useRef<number | null>(null)
  const playStateRef = useRef(playState)
  playStateRef.current = playState

  const locFrames = useMemo(() => buildLocFrames(...locArgs), [locArgs])

  const numSim = useMemo(() => {
    const ops = parseStackOps(opsText)
    const st = { v: Array(4).fill('') as (string | number)[], top: -1 }
    const frames: SimFrame[] = []
    const rows: [string, number, string][] = []
    ops.forEach((op, idx) => {
      const { frames: f, row } = stepMachine(st, op, idx, rows.length + 1)
      rows.push(row)
      frames.push(...f)
    })
    return { ops, frames, rows }
  }, [opsText])

  const slide = SLIDES[slideIdx]
  const hasVideo = slide.id === 'arr' || slide.id === 'stack' || slide.id === 'tcode' || slide.id === 'prog'
  const isRun = !showVideo && (slide.id === 'loc' || slide.id === 'num')
  const slideMax = slide.id === 'loc' ? locFrames.length : slide.id === 'num' ? numSim.frames.length : slide.max

  useEffect(() => {
    setStep(0)
    setAuto(false)
  }, [slideIdx])

  useEffect(() => {
    return () => {
      if (playTimerRef.current) window.clearTimeout(playTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!auto || !isRun) return
    if (step >= slideMax) {
      setAuto(false)
      return
    }
    const id = window.setTimeout(() => setStep((s) => Math.min(slideMax, s + 1)), 2200)
    return () => window.clearTimeout(id)
  }, [auto, isRun, step, slideMax])

  const goNext = () => {
    setAuto(false)
    if (!showVideo && step < slideMax) setStep((s) => s + 1)
    else if (hasVideo && !showVideo) setShowVideo(true)
    else if (slideIdx < SLIDES.length - 1) {
      setShowVideo(false)
      setSlideIdx((i) => i + 1)
    }
  }

  const goBack = () => {
    setAuto(false)
    if (showVideo) setShowVideo(false)
    else if (step > 0) setStep((s) => s - 1)
    else if (slideIdx > 0) {
      setShowVideo(false)
      setSlideIdx((i) => i - 1)
    }
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (locModal || opsModal) return
      const target = e.target as HTMLElement | null
      if (target && target.closest('input,select,textarea,dialog')) return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        goBack()
      } else if (e.key === ' ' && !target?.closest('button')) {
        e.preventDefault()
        goNext()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function runPlayOp(op: StackOp) {
    if (playTimerRef.current) {
      window.clearTimeout(playTimerRef.current)
      playTimerRef.current = null
    }
    const working = { v: [...playStateRef.current.v], top: playStateRef.current.top }
    const { frames } = stepMachine(working, op, 0, 1)
    let idx = 0
    const tick = () => {
      const fr = frames[idx]
      if (!fr) return
      setPlayState({ v: fr.v, top: fr.top })
      setPlayFrame({
        fn: fr.fn,
        hot: fr.hot,
        note: fr.note,
        say: fr.say,
        calc: fr.calc,
        tone: fr.tone,
        cl: fr.cl,
      })
      idx += 1
      if (idx < frames.length) {
        playTimerRef.current = window.setTimeout(tick, 950)
      }
    }
    tick()
  }

  function applyLoc(e: React.FormEvent) {
    e.preventDefault()
    const w = locDraft.trim().split(/[\s,]+/).map(Number)
    if (w.length !== 4 || w.some((x) => !Number.isInteger(x))) {
      setLocErr('Write 4 numbers: base, size, first index, k. Like 1000 4 0 3.')
      return
    }
    const [B, W, L, K] = w
    if (B < 0 || B > 99999 || W < 1 || W > 16 || K < L || K - L > 6) {
      setLocErr('Keep size from 1 to 16, and k at most 6 places after the first index.')
      return
    }
    setLocArgs([B, W, L, K])
    setStep(0)
    setAuto(false)
    setLocErr('')
    setLocModal(false)
  }

  function applyOps(e: React.FormEvent) {
    e.preventDefault()
    try {
      parseStackOps(opsDraft)
      setOpsText(opsDraft.trim())
      setStep(0)
      setAuto(false)
      setOpsErr('')
      setOpsModal(false)
    } catch (err) {
      setOpsErr(err instanceof Error ? err.message : 'Invalid steps.')
    }
  }

  const renderPoints = (items: React.ReactNode[]) =>
    items.map((node, i) => (
      <div key={i} className={'bt-point' + (step >= i ? ' in' : '') + (step === i ? ' fresh' : '')}>
        {node}
      </div>
    ))

  // Address math derived values
  const curLoc = slide.id === 'loc' && step > 0 ? locFrames[step - 1] : null
  const locSeen = new Set<number>()
  if (slide.id === 'loc') locFrames.slice(0, step).forEach((fr) => fr.hot.forEach((ln) => locSeen.add(ln)))

  // Numerical simulation derived values
  const curNum = slide.id === 'num' && step > 0 ? numSim.frames[step - 1] : null
  const numFn = curNum ? curNum.fn : numSim.frames[0]?.fn ?? 'push'
  const numSeen = new Set<number>()
  if (slide.id === 'num') {
    numSim.frames.slice(0, step).forEach((fr) => {
      if (fr.fn === numFn) fr.hot.forEach((ln) => numSeen.add(ln))
    })
  }
  const numLines = STACK_CODE[numFn]
  const numMaxSeen = numSeen.size ? Math.max(...numSeen) : -1
  const numRows = curNum ? numSim.rows.slice(0, curNum.log) : []

  return (
    <div className="bt-demo" role="region" aria-label="Stack using array classroom lesson">
      <div className={`bt-head bt-head-${slide.id}`}>
        <div className="bt-tabs" role="tablist" aria-label="Lesson slides">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={i === slideIdx}
              onClick={() => {
                setAuto(false)
                setShowVideo(false)
                setSlideIdx(i)
              }}
            >
              {i + 1}. {s.tab}
            </button>
          ))}
        </div>
      </div>

      <div ref={boardNavigation} className="bt-body" style={{ zoom: boardZoom }}>
        {slide.id === 'arr' &&
          (showVideo ? (
            <StackArrayExplainerVideo />
          ) : (
            <div className="bt-grid">
              <div>
                <h2>First, what is an array?</h2>
                {renderPoints([
                  <>
                    An <b className="red">array</b> stores many values of the <b className="blu">same type</b> under <b className="blu">one name</b>. For the marks of 5 students, we write one line: <code>int a[5];</code>
                  </>,
                  <>
                    Each box has a number called its <b className="blu">index</b>. In C, the index starts from 0. So the first mark is a[0] and the last is a[4].
                  </>,
                  <>
                    All the boxes are kept <b className="blu">side by side</b> in memory. So the addresses go up by the same amount every time.
                  </>,
                  <>
                    Because of this, C can calculate the address of any box and <b className="grn">go there directly</b>. It does not pass through the other boxes.
                  </>,
                  <>
                    An array is <b className="blu">linear</b>, because its items are in one line. Its size is <b className="red">fixed</b>, so we cannot add a sixth box later.
                  </>,
                ])}
              </div>
              <div className="bt-fig-area">
                <ArrRowFig
                  values={[72, 45, 91, 30, 64]}
                  showIdx={step >= 1}
                  ads={step >= 2 ? [1000, 1004, 1008, 1012, 1016] : undefined}
                  cls={step === 3 ? { 3: 'g' } : {}}
                />
              </div>
            </div>
          ))}

        {slide.id === 'loc' && (
          <div className="bt-run-grid">
            <div className="bt-run-left">
              <div className="bt-run-meta">
                <span>
                  <b>Question:</b> base = {locArgs[0]}, size = {locArgs[1]} bytes, first index = {locArgs[2]}, find a[{locArgs[3]}]
                </span>
                <button
                  className="bt-pill-btn"
                  onClick={() => {
                    setAuto(false)
                    setLocDraft(locArgs.join(' '))
                    setLocErr('')
                    setLocModal(true)
                  }}
                >
                  Change question
                </button>
              </div>
              <div className={`bt-run-say ${curLoc?.tone ?? ''}`}>
                {curLoc ? curLoc.say : 'Tap Next to begin.'}
              </div>
              <div className="bt-run-calc">{curLoc?.calc ?? '\u00a0'}</div>
              <div className="bt-fig-area">
                <ArrRowFig
                  values={Array(Math.max(5, locArgs[3] - locArgs[2] + 1)).fill('')}
                  lb={locArgs[2]}
                  ads={curLoc?.ads}
                  cls={curLoc?.cls}
                />
              </div>
            </div>
            <div className="bt-run-right">
              <span className="bt-tag">C code, written as it runs</span>
              <div className="bt-code">
                {LOC_CODE.map((line, i) => {
                  const isHot = !!curLoc?.hot.includes(i)
                  const isOn = i === 0 || locSeen.has(i) || step === locFrames.length
                  const note = curLoc?.note[i]
                  if (!isOn) {
                    return (
                      <div key={i} className="bt-cl gh">
                        <span style={{ width: `${Math.max(4, line.trim().length * 0.55)}em` }} />
                      </div>
                    )
                  }
                  return (
                    <div key={i} className={`bt-cl ${isHot ? 'hot' : ''}`}>
                      <span>{line}</span>
                      {note && <i>{note}</i>}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {slide.id === 'stack' &&
          (showVideo ? (
            <StackConceptExplainerVideo />
          ) : (
            <div className="bt-grid">
              <div>
                <h2>What is a stack?</h2>
                {renderPoints([
                  <>Look at the pile of plates in the hostel mess. A clean plate is kept on the top, and you also take a plate from the top.</>,
                  <>
                    So the plate that was kept last is taken first. This rule is called <b className="red">LIFO</b>: last in, first out.
                  </>,
                  <>
                    A <b className="red">stack</b> is a linear list that follows this rule. We can add and remove items at only one end, called the <b className="red">top</b>.
                  </>,
                  <>
                    Adding an item is called <b className="blu">push</b>. Removing an item is called <b className="blu">pop</b>. Only looking at the top item is called <b className="blu">peek</b>.
                  </>,
                  <>
                    If the stack is full and we push, there is no place for the new item. This is <b className="red">overflow</b>.
                  </>,
                  <>
                    If the stack is empty and we pop, there is nothing to remove. This is <b className="red">underflow</b>.
                  </>,
                ])}
              </div>
              <div className="bt-fig-area">
                {step === 4 && <StackFig v={[10, 20, 30, 40]} top={3} cls={{ 0: 'r', 1: 'r', 2: 'r', 3: 'r' }} />}
                {step === 5 && <StackFig v={['', '', '', '']} top={-1} />}
                {step < 4 && (
                  <StackFig
                    v={[10, 20, 30, '']}
                    top={2}
                    cls={step === 1 ? { 2: 'r' } : step === 3 ? { 2: 'g' } : {}}
                  />
                )}
              </div>
            </div>
          ))}

        {slide.id === 'num' && (
          <div className="bt-run-grid">
            <div className="bt-run-left">
              <div className="bt-run-meta">
                <span><b>MAX = 4:</b></span>
                <div className="bt-ops-bar">
                  {numSim.ops.map((op, i) => (
                    <span key={i} className={`bt-op ${curNum && curNum.opIdx === i ? 'on' : ''}`}>
                      {op.raw}
                    </span>
                  ))}
                </div>
                <button
                  className="bt-pill-btn"
                  onClick={() => {
                    setAuto(false)
                    setOpsDraft(opsText)
                    setOpsErr('')
                    setOpsModal(true)
                  }}
                >
                  Change question
                </button>
              </div>
              <div className={`bt-run-say ${curNum?.tone ?? ''}`}>
                {curNum ? curNum.say : 'top = -1 means the stack is empty.'}
              </div>
              <div className="bt-run-calc">{curNum?.calc ?? '\u00a0'}</div>
              <div className="bt-fl2">
                <div className="bt-fig-area" style={{ flex: '1 1 250px' }}>
                  <StackFig
                    v={curNum ? curNum.v : ['', '', '', '']}
                    top={curNum ? curNum.top : -1}
                    cls={curNum?.cl}
                  />
                </div>
                <div className="bt-log">
                  <table className="bt-table small">
                    <thead>
                      <tr>
                        <th>Step</th>
                        <th>top</th>
                        <th>Stack</th>
                      </tr>
                    </thead>
                    <tbody>
                      {numRows.map((r, i) => (
                        <tr key={i} className={'in' + (i === numRows.length - 1 ? ' hot' : '')}>
                          <td className="b">{r[0]}</td>
                          <td>{r[1]}</td>
                          <td>{r[2]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div className="bt-run-right">
              <span className="bt-tag">C code, written as it runs ({numFn})</span>
              <div className="bt-code">
                {numLines.map((line, i) => {
                  const isHot = !!curNum?.hot.includes(i)
                  const isBrace = /^\s*[{}]*\s*$/.test(line)
                  const isOn =
                    numSeen.has(i) ||
                    i === 0 ||
                    (isBrace && numMaxSeen >= i) ||
                    step === numSim.frames.length
                  const note = curNum?.note[i]
                  if (!isOn) {
                    return (
                      <div key={i} className="bt-cl gh">
                        <span style={{ width: `${Math.max(4, line.trim().length * 0.55)}em` }} />
                      </div>
                    )
                  }
                  return (
                    <div key={i} className={`bt-cl ${isHot ? 'hot' : ''}`}>
                      <span>{line}</span>
                      {note && <i>{note}</i>}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {slide.id === 'play' && (
          <div className="bt-run-grid">
            <div className="bt-run-left">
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
                  className="bt-btn"
                  onClick={() => {
                    const t = playVal.trim()
                    if (!/^-?\d{1,3}$/.test(t)) {
                      setPlayFrame((f) => ({ ...f, say: 'Type a number first, like 25.', tone: 'red' }))
                      return
                    }
                    runPlayOp({ k: 'push', raw: `push ${t}`, arg: Number(t) })
                    setPlayVal(String(10 + Math.floor(Math.random() * 89)))
                  }}
                >
                  Push
                </button>
                <button className="bt-btn" onClick={() => runPlayOp({ k: 'pop', raw: 'pop' })}>
                  Pop
                </button>
                <button className="bt-btn" onClick={() => runPlayOp({ k: 'peek', raw: 'peek' })}>
                  Peek
                </button>
                <button
                  className="bt-btn"
                  onClick={() => {
                    const choices: StackOp[] = [
                      { k: 'push', raw: `push ${10 + Math.floor(Math.random() * 89)}`, arg: 10 + Math.floor(Math.random() * 89) },
                      { k: 'pop', raw: 'pop' },
                      { k: 'peek', raw: 'peek' },
                    ]
                    runPlayOp(choices[Math.floor(Math.random() * choices.length)])
                  }}
                >
                  Random
                </button>
              </div>
              <div className={`bt-run-say ${playFrame.tone ?? ''}`}>{playFrame.say}</div>
              <div className="bt-run-calc">{playFrame.calc}</div>
              <div className="bt-fig-area">
                <StackFig v={playState.v} top={playState.top} cls={playFrame.cl} />
              </div>
            </div>
            <div className="bt-run-right">
              <span className="bt-tag">C code, running ({playFrame.fn})</span>
              <div className="bt-code">
                {STACK_CODE[playFrame.fn].map((line, i) => {
                  const isHot = playFrame.hot.includes(i)
                  const note = playFrame.note[i]
                  return (
                    <div key={i} className={`bt-cl ${isHot ? 'hot' : ''}`}>
                      <span>{line}</span>
                      {note && <i>{note}</i>}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {slide.id === 'tcode' &&
          (showVideo ? (
            <StackTimeCodeExplainerVideo />
          ) : (
            <div className="bt-run-grid">
            <div className="bt-run-left">
              <span className="bt-tag">How many times does each line run?</span>
              <div className="bt-code">
                {STACK_CODE.push.map((line, i) => {
                  const showCount = step >= 1 && i > 0 && !/^\s*[{}]*\s*$/.test(line)
                  return (
                    <div key={i} className="bt-cl">
                      <span>{line}</span>
                      {showCount && <i>1</i>}
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="bt-run-right">
              <table className="bt-table">
                <thead>
                  <tr>
                    <th>Work</th>
                    <th>Why</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Push', 'There is no loop. The same few lines run every time.', 'O(1)'],
                    ['Pop', 'There is no loop here also.', 'O(1)'],
                    ['Peek', 'It reads only one box.', 'O(1)'],
                    ['Print all', 'One loop goes through n items.', 'O(n)'],
                    ['Space', 'The array has n boxes.', 'O(n)'],
                    ['Extra space', 'Push does not make a new array.', 'O(1)'],
                  ].map(([work, why, tm], i) => (
                    <tr
                      key={work}
                      className={(step >= i + 1 ? 'in' : '') + (work.startsWith('Space') ? ' bt-spc' : '')}
                    >
                      <td className="b">{work}</td>
                      <td>{why}</td>
                      <td className="b red">{tm}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          ))}

        {slide.id === 'tmath' && (
          <div className="bt-grid">
            <div>
              <span className="bt-tag">1. Time for one step</span>
              <div className="bt-point in">
                One push runs the same few lines every time, for any n. So its time is constant: <b className="red">T = O(1)</b>. It has no loop, so it does not need a recurrence.
              </div>
              <div className={'bt-exam-block' + (step >= 1 ? ' in' : '')}>
                <span className="bt-tag">2. Make the recurrence</span>
                <div className="bt-point in">Now find the time to push n items. After 1 push, n-1 pushes are left.</div>
                <div className="bt-eqn">T(n) = T(n-1) + 1</div>
              </div>
              <div className={'bt-exam-block' + (step >= 2 ? ' in' : '')}>
                <span className="bt-tag">3. Match with T(n) = a T(n - b) + n<sup>p</sup></span>
                <div className="bt-eqn">
                  <b className="red">a = 1</b>, &nbsp;<b className="blu">b = 1</b>, &nbsp;<b className="grn">p = 0</b>
                </div>
                <div className="bt-point in">The extra work is 1. As 1 = n<sup>0</sup>, p = 0.</div>
              </div>
            </div>
            <div className="bt-exam-side">
              <div className={'bt-exam-block' + (step >= 3 ? ' in' : '')}>
                <span className="bt-tag">4. Master theorem: check the value of a</span>
                <table className="bt-table" style={{ marginTop: 10 }}>
                  <tbody>
                    <tr className="in"><td>a &lt; 1</td><td>O(n<sup>p</sup>)</td></tr>
                    <tr className="in hot"><td className="b red">a = 1</td><td className="b red">O(n<sup>p+1</sup>)</td></tr>
                    <tr className="in"><td>a &gt; 1</td><td>O(n<sup>p</sup> × a<sup>n/b</sup>)</td></tr>
                  </tbody>
                </table>
              </div>
              <div className={'bt-exam-block' + (step >= 4 ? ' in' : '')}>
                <div className="bt-point in">
                  Our a = 1, so use the middle row.<br />Put p = 0: n<sup>0+1</sup> = n
                </div>
                <span className="bt-big-badge">Time = O(n)</span>
              </div>
              <div className={'bt-point' + (step >= 5 ? ' in' : '')}>
                So n pushes take n steps, and one push takes n / n = 1 step.
              </div>
              <div className={'bt-exam-block' + (step >= 6 ? ' in' : '')}>
                <span className="bt-tag">5. Space</span>
                <div className="bt-point in">
                  The stack needs an array of n boxes, so space is O(n). One push needs no new array, so its extra space is O(1).
                </div>
              </div>
            </div>
          </div>
        )}

        {slide.id === 'prog' &&
          (showVideo ? (
            <StackProgramExplainerVideo />
          ) : (
            <div className="bt-single">
            <div className="bt-prog-head">
              <h2>Full program</h2>
              <button
                className="bt-pill-btn"
                onClick={() => {
                  navigator.clipboard?.writeText(FULL_PROGRAM).catch(() => {})
                  setCopied(true)
                  window.setTimeout(() => setCopied(false), 1800)
                }}
              >
                {copied ? <Check /> : <Copy />}
                <span>{copied ? 'Copied' : 'Copy code'}</span>
              </button>
              <span className="bt-prog-out">Output: <code>Underflow -1 Overflow 40 30</code></span>
            </div>
            <pre className="bt-prg">{FULL_PROGRAM}</pre>
          </div>
          ))}

        {slide.id === 'exam' && (
          <div className="bt-grid">
            <div>
              <span className="bt-tag">Definition</span>
              <div className="bt-point in">
                A stack is a linear data structure in which insertion and deletion take place at only one end, called the top. It follows LIFO: last in, first out.
              </div>
              <div className={'bt-exam-block' + (step >= 1 ? ' in' : '')}>
                <span className="bt-tag">Points to write</span>
                <ul>
                  <li>The stack is empty when top = -1 and full when top = MAX - 1.</li>
                  <li>Push: check overflow, then top = top + 1, then stack[top] = x.</li>
                  <li>Pop: check underflow, then x = stack[top], then top = top - 1.</li>
                  <li>Push, pop and peek take O(1) time.</li>
                  <li>Uses: function calls, recursion, undo, checking brackets, solving expressions, DFS.</li>
                  <li>Limitation: the size of the array is fixed.</li>
                </ul>
              </div>
            </div>
            <div className={'bt-exam-side bt-exam-block' + (step >= 2 ? ' in' : '')}>
              <span className="bt-tag">Practice questions</span>
              <ol>
                <li>Define stack. Write algorithms for push and pop using an array.</li>
                <li>Explain overflow and underflow with an example.</li>
                <li>A stack of size 4 gets: push 5, push 8, pop, push 2, push 9. Show top and the stack after each step.</li>
                <li>If base = 2000, w = 4, LB = 1, find the address of a[6].</li>
                <li>Write a C program to implement a stack using an array.</li>
                <li>List five applications of a stack.</li>
              </ol>
            </div>
          </div>
        )}
      </div>

      <div className="bt-foot">
        <div className="bt-nav">
          {isRun && (
            <button
              className="bt-btn"
              onClick={() => {
                if (!auto && step >= slideMax) setStep(0)
                setAuto((v) => !v)
              }}
            >
              {auto ? <Pause /> : <Play />} {auto ? 'Pause' : 'Auto play'}
            </button>
          )}
          <button data-board-step="back" className="bt-btn" disabled={slideIdx === 0 && step === 0} onClick={goBack}>
            <ArrowLeft /> Back
          </button>
          <button data-board-step="next"
            className="bt-btn main"
            disabled={slideIdx === SLIDES.length - 1 && step >= slideMax}
            onClick={goNext}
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
        onOpenSyllabus={onOpenSyllabus}
        onOpenAdvancedUnit1={onOpenAdvancedUnit1}
        gridOn={gridOn}
        onToggleGrid={onToggleGrid}
        onOpenGuide={onOpenGuide}
        onOpenUnits={onOpenUnits}
        onExport={onExport}
        onSettings={onSettings}
      />

      {locModal && (
        <div className="bt-modal-backdrop" role="dialog" aria-modal="true" aria-label="Change address question">
          <form className="bt-modal" onSubmit={applyLoc}>
            <h3>Change question</h3>
            <p>Four numbers: base address, size of one item, first index, k (e.g. 2000 2 1 5).</p>
            <input
              type="text"
              className="bt-modal-input"
              value={locDraft}
              onChange={(e) => {
                setLocDraft(e.target.value)
                setLocErr('')
              }}
            />
            {locErr && <p className="bt-modal-err" role="alert">{locErr}</p>}
            <div className="bt-modal-actions">
              <button type="button" className="bt-btn" onClick={() => setLocModal(false)}>
                Cancel
              </button>
              <button type="submit" className="bt-btn main">
                Solve this
              </button>
            </div>
          </form>
        </div>
      )}

      {opsModal && (
        <div className="bt-modal-backdrop" role="dialog" aria-modal="true" aria-label="Change stack operations">
          <form className="bt-modal" onSubmit={applyOps}>
            <h3>Change question</h3>
            <p>Write the steps, separated by commas. Allowed: push num, pop, peek (max 12 steps).</p>
            <input
              type="text"
              className="bt-modal-input"
              value={opsDraft}
              onChange={(e) => {
                setOpsDraft(e.target.value)
                setOpsErr('')
              }}
            />
            {opsErr && <p className="bt-modal-err" role="alert">{opsErr}</p>}
            <div className="bt-modal-actions">
              <button type="button" className="bt-btn" onClick={() => setOpsModal(false)}>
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
