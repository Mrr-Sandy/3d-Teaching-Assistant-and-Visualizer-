import { useEffect, useMemo, useRef, useState } from 'react'
import { Maximize2, Minimize2 } from 'lucide-react'
import { Block } from './Model'
import './bubbleSortDemo.css'

function DemoBox({
  value,
  cls = '',
  size = 50,
  is3D = false,
  className = '',
  style,
}: {
  value: number
  cls?: string
  size?: number
  is3D?: boolean
  className?: string
  style?: React.CSSProperties
}) {
  if (!is3D) {
    return (
      <div className={`bs-bx ${cls} ${className}`.trim()} style={style}>
        {value}
      </div>
    )
  }
  const paint = cls.includes('r')
    ? 'active'
    : cls.includes('g')
      ? 'found'
      : cls.includes('b')
        ? 'visited'
        : 'plain'
  const pad = Math.round(size * 0.28)
  const vw = size + pad * 2
  const vh = size + pad * 2
  return (
    <div
      className={`bs-bx-3d ${className}`.trim()}
      style={{ width: size, height: size, ...style }}
    >
      <svg
        viewBox={`${-vw / 2} ${-vh / 2} ${vw} ${vh}`}
        width={vw}
        height={vh}
        style={{ position: 'absolute', left: -pad, top: -pad, overflow: 'visible', pointerEvents: 'none' }}
        textAnchor="middle"
        fontFamily="Inter Variable, Arial, sans-serif"
      >
        <Block
          w={size * 0.88}
          h={size * 0.84}
          angle={0.44}
          tilt={0.32}
          value={value}
          paint={paint}
        />
      </svg>
    </div>
  )
}

interface StepInfo {
  i: number
  j: number
  x: number
  y: number
  sw: boolean
  before: number[]
  after: number[]
  last: boolean
}

function solve(src: number[]): StepInfo[] {
  const a = src.slice()
  const n = a.length
  const out: StepInfo[] = []
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      const x = a[j],
        y = a[j + 1],
        before = a.slice(),
        sw = x > y
      if (sw) {
        a[j] = y
        a[j + 1] = x
      }
      out.push({ i, j, x, y, sw, before, after: a.slice(), last: j === n - 2 - i })
    }
  }
  return out
}

const CODE = [
  'for (int i = 0; i < n-1; i++)',
  '  for (int j = 0; j < n-1-i; j++)',
  '    if (a[j] > a[j+1]) {',
  '      int temp = a[j];',
  '      a[j] = a[j+1];',
  '      a[j+1] = temp;',
  '    }',
]

const TABS = ['One step', 'Numerical', 'Play', 'Basics', 'By code', 'Master theorem']
const MAX = [3, 10, 1, 4, 5, 7]
const HINTS: (string[] | null)[] = [
  ['write the comparison', 'swap the boxes', 'the C code for it', 'the full numerical'],
  null,
  ['start the sort', 'what is time complexity'],
  ['code with no loop', 'one loop', 'loop inside a loop', 'what O( ) means', 'bubble sort, by code'],
  ['first loop', 'loop inside it', 'the work inside', 'time', 'space', 'master theorem'],
  ['what one pass does', 'the recurrence', 'clean it', 'read a, b, p', 'master theorem rule', 'put the values', 'space', ''],
]

function vals(q: StepInfo): Record<number, string> {
  return q.sw
    ? { 2: `${q.x} > ${q.y}, true`, 3: `temp = ${q.x}`, 4: `a[${q.j}] = ${q.y}`, 5: `a[${q.j + 1}] = ${q.x}` }
    : { 2: `${q.x} > ${q.y}, false`, 3: 'skipped' }
}

const SwapIcon = () => (
  <svg viewBox="0 0 26 26" fill="none" stroke="#cf2f2a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-label="swap">
    <path d="M4 9h17l-5-5M22 17H5l5 5" />
  </svg>
)

const OkIcon = () => (
  <svg viewBox="0 0 26 26" fill="none" stroke="#1a5cbf" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-label="order ok">
    <path d="M5 14l5 6L21 6" />
  </svg>
)

function CodeView({
  ghost = {},
  hot = [],
  off = [],
  note = {},
  tint,
}: {
  ghost?: Partial<Record<number, string>>
  hot?: number[]
  off?: number[]
  note?: Partial<Record<number, string>>
  tint?: (k: number) => string
}) {
  return (
    <div className="bs-code">
      {CODE.map((line, k) => {
        if (k in ghost) {
          return (
            <div key={k} className="bs-cl gh">
              {ghost[k] ? <span>{ghost[k]}</span> : null}
            </div>
          )
        }
        return (
          <div
            key={k}
            className={`bs-cl${hot.includes(k) ? ' hot' : ''}${off.includes(k) ? ' off' : ''}`}
          >
            <span>{line}</span>
            {note[k] && <i style={tint ? { color: tint(k) } : undefined}>{note[k]}</i>}
          </div>
        )
      })}
    </div>
  )
}

function randomSeven(): number[] {
  const s = new Set<number>()
  while (s.size < 7) s.add(5 + Math.floor(Math.random() * 94))
  const a = [...s]
  return a.some((v, i) => i > 0 && a[i - 1] > v) ? a : randomSeven()
}

interface PlayOp {
  l: number
  i?: number
  j?: number
  x?: number
  y?: number
}

function buildPlayOps(src: number[]): PlayOp[] {
  const b = src.slice()
  const n = b.length
  const ops: PlayOp[] = []
  for (let i = 0; i < n - 1; i++) {
    ops.push({ l: 0, i })
    for (let j = 0; j < n - 1 - i; j++) {
      ops.push({ l: 1, i, j })
      const x = b[j],
        y = b[j + 1]
      ops.push({ l: 2, i, j, x, y })
      if (x > y) {
        ops.push({ l: 3, i, j, x, y }, { l: 4, i, j, x, y }, { l: 5, i, j, x, y })
        b[j] = y
        b[j + 1] = x
      }
    }
    ops.push({ l: -1, i })
  }
  ops.push({ l: 9 })
  return ops
}

const KINDS = [
  null,
  {
    t: 'No loop',
    c: ['printf("Hi");'],
    say: 'The line is written once. It runs 1 time.',
  },
  {
    t: 'One loop',
    c: ['for (i = 0; i < n; i++)', '  printf("Hi");'],
    say: 'The loop runs the line again and again: n times.',
  },
  {
    t: 'Loop inside a loop',
    c: ['for (i = 0; i < n; i++)', '  for (j = 0; j < n; j++)', '    printf("Hi");'],
    say: 'For every i, the whole j loop runs again: n × n times.',
  },
]

export function BubbleSortDemo({
  numbers,
  onNumbersChange,
  isFullscreen,
  onToggleFullscreen,
}: {
  numbers?: number[]
  onNumbersChange?: (nums: number[]) => void
  isFullscreen?: boolean
  onToggleFullscreen?: () => void
}) {
  const [cur, setCur] = useState(0)
  const [is3D, setIs3D] = useState(false)
  const [at, setAt] = useState([0, 0, 0, 0, 0, 0])
  const [arr, setArr] = useState<number[]>(numbers && numbers.length >= 2 ? numbers : [7, 3, 9, 2, 5])
  const [dlgOpen, setDlgOpen] = useState(false)
  const [boxDrafts, setBoxDrafts] = useState<string[]>(() =>
    (numbers && numbers.length >= 2 ? numbers : [7, 3, 9, 2, 5]).map(String),
  )
  const [autoJump, setAutoJump] = useState<0 | 1 | 2>(1)
  const boxRefs = useRef<(HTMLInputElement | null)[]>([])
  const [err, setErr] = useState('')
  const [n4, setN4] = useState(5)
  const [shownCells, setShownCells] = useState(25)

  // Play slide (slide 3) state
  const [a3, setA3] = useState<number[]>(numbers && numbers.length >= 2 ? numbers : [42, 17, 63, 8, 35, 91, 24])
  const [opIdx, setOpIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(4)

  // Sync live with right-side Visualization panel (Array data / Example)
  const extKey = numbers ? numbers.join(',') : ''
  useEffect(() => {
    if (!numbers || numbers.length < 2) return
    setArr(numbers.slice())
    setA3(numbers.slice())
    setOpIdx(0)
    setPlaying(false)
    setAt((prev) => [0, 0, ...prev.slice(2)])
  }, [extKey])

  const ops3 = useMemo(() => buildPlayOps(a3), [a3])
  const n = arr.length
  const totalPasses = Math.max(1, n - 1)
  const totalComp = (n * (n - 1)) / 2
  const steps = useMemo(() => solve(arr), [arr])
  const s = Math.min(at[cur], cur === 1 ? totalComp : MAX[cur])

  // Compute live visual state for Play slide by replaying ops[0..opIdx-1]
  const n3 = a3.length
  const playState = useMemo(() => {
    const items = a3.map((v, idx) => ({ id: idx, v, pos: idx, y: 112, cls: '' }))
    const order = items.map((_, idx) => idx) // order[slot] = item.id
    let comp = 0,
      swaps = 0
    let say = 'Press Play or One line to trace.'
    let sayCls = ''
    let hot: number[] = []
    const note: Record<number, string> = {}
    let tempPos: number | null = null
    let lastOp: PlayOp | null = null
    for (let k = 0; k < opIdx; k++) {
      const o = ops3[k]
      lastOp = o
      if (o.l >= 0 && o.l < 9 && o.i !== undefined) {
        note[0] = `i = ${o.i}`
        if (o.l > 0 && o.j !== undefined) note[1] = `j = ${o.j}`
        else delete note[1]
      }
      if (o.l === 0 && o.i !== undefined) {
        say = `Pass ${o.i + 1} starts`
        sayCls = ''
        hot = [0]
        delete note[2]
        delete note[3]
        delete note[4]
        delete note[5]
        tempPos = null
      } else if (o.l === 1 && o.i !== undefined && o.j !== undefined) {
        for (let slot = 0; slot < n3 - o.i; slot++) {
          items[order[slot]].cls = slot === o.j || slot === o.j + 1 ? 'b' : ''
        }
        hot = [1]
        delete note[2]
        delete note[3]
        delete note[4]
        delete note[5]
        tempPos = null
      } else if (o.l === 2 && o.i !== undefined && o.j !== undefined && o.x !== undefined && o.y !== undefined) {
        comp++
        const sw = o.x > o.y
        note[2] = `${o.x} > ${o.y}, ${sw}`
        say = `${o.x} > ${o.y} ? ${sw ? 'Yes, swap' : 'No, leave it'}`
        sayCls = sw ? 'bs-red' : 'bs-blu'
        items[order[o.j]].cls = items[order[o.j + 1]].cls = sw ? 'r' : 'b'
        hot = [2]
      } else if (o.l === 3 && o.j !== undefined && o.x !== undefined) {
        note[3] = `temp = ${o.x}`
        items[order[o.j]].pos = o.j + 0.5
        items[order[o.j]].y = 14
        tempPos = o.j + 0.5
        hot = [3]
      } else if (o.l === 4 && o.j !== undefined && o.y !== undefined) {
        note[4] = `a[${o.j}] = ${o.y}`
        items[order[o.j + 1]].pos = o.j
        items[order[o.j + 1]].y = 112
        hot = [4]
      } else if (o.l === 5 && o.j !== undefined && o.x !== undefined) {
        note[5] = `a[${o.j + 1}] = ${o.x}`
        items[order[o.j]].pos = o.j + 1
        items[order[o.j]].y = 112
        ;[order[o.j], order[o.j + 1]] = [order[o.j + 1], order[o.j]]
        swaps++
        tempPos = null
        hot = [5]
      } else if (o.l === -1 && o.i !== undefined) {
        const fixed = n3 - 1 - o.i
        items[order[fixed]].cls = 'g'
        for (let slot = 0; slot < fixed; slot++) items[order[slot]].cls = ''
        say = `Pass ${o.i + 1} over. ${items[order[fixed]].v} is fixed in place.`
        sayCls = 'bs-grn'
        hot = []
        tempPos = null
      } else if (o.l === 9) {
        items.forEach((it) => (it.cls = 'g'))
        say = 'Sorted.'
        sayCls = 'bs-grn'
        hot = []
        tempPos = null
      }
    }
    return { items, comp, swaps, say, sayCls, hot, note, tempPos, lastOp }
  }, [a3, n3, ops3, opIdx])

  const timerRef = useRef<number | null>(null)
  useEffect(() => {
    if (!playing || cur !== 2) return
    if (opIdx >= ops3.length) {
      setPlaying(false)
      return
    }
    const last = playState.lastOp
    const delay = (1300 / speed) * (last && (last.l === 2 || last.l === -1) ? 1.4 : 1)
    timerRef.current = window.setTimeout(() => setOpIdx((x) => Math.min(x + 1, ops3.length)), delay)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [playing, cur, opIdx, ops3.length, speed, playState.lastOp])

  // Progressive pop-in for Slide 4 green boxes
  useEffect(() => {
    if (cur !== 3 || s === 0) return
    const mode = Math.min(s, 3)
    const total = mode === 1 ? 1 : mode === 2 ? n4 : n4 * n4
    if (s >= 4) {
      setShownCells(total)
      return
    }
    setShownCells(0)
    const stepMs = mode === 3 ? 45 : mode === 2 ? 120 : 180
    let count = 0
    const id = window.setInterval(() => {
      count++
      setShownCells(count)
      if (count >= total) clearInterval(id)
    }, stepMs)
    return () => clearInterval(id)
  }, [cur, s, n4])

  function setStep(slide: number, val: number) {
    setAt((prev) => prev.map((x, i) => (i === slide ? val : x)))
  }

  const curMax = cur === 1 ? totalComp : MAX[cur]

  function next() {
    if (s < curMax) setStep(cur, s + 1)
    else if (cur < 5) {
      setPlaying(false)
      setCur(cur + 1)
    }
  }

  function back() {
    if (s > 0) setStep(cur, s - 1)
    else if (cur > 0) {
      setPlaying(false)
      setCur(cur - 1)
    }
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (dlgOpen || (e.target instanceof HTMLElement && e.target.matches('input,textarea,select')))
        return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        e.stopPropagation()
        next()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        e.stopPropagation()
        back()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })

  function applyNumbers(e: React.FormEvent) {
    e.preventDefault()
    const cleaned = boxDrafts.map((x) => x.trim()).filter((x) => x !== '')
    if (cleaned.length < 2 || cleaned.length > 8 || cleaned.some((x) => !/^-?\d{1,3}$/.test(x))) {
      setErr('Enter 2 to 8 whole numbers (−999 to 999), one in each box.')
      return
    }
    const nextNums = cleaned.map(Number)
    setArr(nextNums)
    setA3(nextNums)
    setOpIdx(0)
    setPlaying(false)
    setAt((prev) => [0, 0, ...prev.slice(2)])
    onNumbersChange?.(nextNums)
    setDlgOpen(false)
  }

  function openNumberEditor() {
    setBoxDrafts(arr.map(String))
    setErr('')
    setDlgOpen(true)
    setTimeout(() => boxRefs.current[0]?.select(), 30)
  }

  function updateBox(idx: number, raw: string) {
    // Allow optional leading minus and up to 3 digits
    const clean = raw.replace(/[^0-9-]/g, '').replace(/(?!^)-/g, '')
    const negative = clean.startsWith('-')
    const digitsOnly = clean.replace(/-/g, '')
    setErr('')

    if (autoJump > 0 && !negative && digitsOnly.length >= autoJump) {
      // Split rapid typing or paste across consecutive boxes synchronously!
      const chunks: string[] = []
      for (let k = 0; k < digitsOnly.length; k += autoJump) {
        chunks.push(digitsOnly.slice(k, k + autoJump))
      }
      setBoxDrafts((prev) => {
        const next = prev.slice()
        let curIdx = idx
        for (const chunk of chunks) {
          if (curIdx >= 8) break
          if (curIdx < next.length) next[curIdx] = chunk
          else next.push(chunk)
          curIdx++
        }
        return next
      })
      const targetIdx = Math.min(idx + chunks.length, Math.max(boxDrafts.length - 1, idx + chunks.length - 1))
      if (idx + chunks.length < boxDrafts.length) {
        boxRefs.current[idx + chunks.length]?.focus()
        boxRefs.current[idx + chunks.length]?.select()
      } else if (boxDrafts.length < 8 && chunks[chunks.length - 1].length === autoJump) {
        const newIdx = Math.min(7, idx + chunks.length)
        if (targetIdx < 8) {
          setBoxDrafts((prev) => (prev.length <= newIdx ? [...prev, ''] : prev))
          setTimeout(() => {
            boxRefs.current[newIdx]?.focus()
            boxRefs.current[newIdx]?.select()
          }, 0)
        }
      }
      return
    }

    const capped = (negative ? '-' : '') + digitsOnly.slice(0, 3)
    setBoxDrafts((prev) => prev.map((v, i) => (i === idx ? capped : v)))
  }

  function handleBoxKeyDown(e: React.KeyboardEvent<HTMLInputElement>, idx: number) {
    if (e.key === ' ' || e.key === ',' || e.key === 'ArrowRight') {
      e.preventDefault()
      if (idx + 1 < boxDrafts.length) {
        boxRefs.current[idx + 1]?.focus()
        boxRefs.current[idx + 1]?.select()
      } else if (boxDrafts.length < 8 && (e.key === ' ' || e.key === ',')) {
        const nextIdx = boxDrafts.length
        setBoxDrafts((prev) => [...prev, ''])
        setTimeout(() => boxRefs.current[nextIdx]?.focus(), 20)
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault()
      boxRefs.current[idx - 1]?.focus()
      boxRefs.current[idx - 1]?.select()
    } else if (e.key === 'Backspace' && boxDrafts[idx] === '' && boxDrafts.length > 2) {
      e.preventDefault()
      setBoxDrafts((prev) => prev.filter((_, i) => i !== idx))
      setTimeout(() => boxRefs.current[Math.max(0, idx - 1)]?.focus(), 20)
    }
  }

  const hint =
    cur === 1
      ? s < totalComp - 1
        ? `step ${s + 2} of ${totalComp}`
        : s === totalComp - 1
          ? 'total comparisons'
          : 'press Play'
      : HINTS[cur]![s]

  const q0 = steps[0]
  const k2 = Math.min(s, Math.max(0, totalComp - 1))
  const q2 = steps[k2]
  const pass1End = Math.min(steps.length - 1, n - 2)
  const pass1Fixed = steps[pass1End].after[n - 1]
  const compSum = Array.from({ length: totalPasses }, (_, idx) => n - 1 - idx).join(' + ')

  // Build passes dynamically for slide 2
  const passes = useMemo(() => {
    const out: { p: number; rows: { k: number; q: StepInfo }[]; final: number[] }[] = []
    let idx = 0
    for (let p = 0; p < totalPasses && idx < steps.length; p++) {
      const rows: { k: number; q: StepInfo }[] = []
      let q: StepInfo
      do {
        q = steps[idx]
        rows.push({ k: idx, q })
        idx++
      } while (!q.last && idx < steps.length)
      out.push({ p, rows, final: rows[rows.length - 1].q.after })
    }
    return out
  }, [steps, totalPasses])

  const Z3 = 54,
    G3 = 10

  return (
    <div className="bs-demo" aria-label="Bubble sort class demo">
      <div className="bs-demo-head">
        <span className="bs-demo-title">Bubble sort</span>
        <nav className="bs-tabs" aria-label="Bubble sort slides">
          {TABS.map((name, i) => (
            <button
              key={name}
              aria-current={cur === i ? 'true' : undefined}
              onClick={() => {
                setPlaying(false)
                setCur(i)
              }}
            >
              {i + 1}. {name}
            </button>
          ))}
        </nav>
        <span className="bs-head-spacer" />
        <div className="bs-head-actions">
          <div className="bs-dim-seg" role="group" aria-label="View dimension">
            <button aria-pressed={!is3D} onClick={() => setIs3D(false)}>
              Class
            </button>
            <button aria-pressed={is3D} onClick={() => setIs3D(true)}>
              3D
            </button>
          </div>
          {onToggleFullscreen && (
            <button
              className="bs-switch-btn"
              title={isFullscreen ? 'Exit full screen' : 'Full screen'}
              onClick={onToggleFullscreen}
            >
              {isFullscreen ? <Minimize2 /> : <Maximize2 />}
              {isFullscreen ? 'Exit full' : 'Full screen'}
            </button>
          )}
        </div>
      </div>

      <div className="bs-body bs-fade" key={cur}>
        {/* SLIDE 1: ONE STEP */}
        {cur === 0 && (
          <>
            <div className="bs-top-strip bs-k">
              <span className="bs-b">Sort {arr.join(', ')} in ascending order</span>
              <button className="bs-btn" onClick={openNumberEditor}>
                Change numbers
              </button>
              <span className="bs-head-spacer" />
              <span className="bs-dim">n = {n}, &nbsp;Pass 1, &nbsp;j = 0</span>
            </div>
            <div className="bs-cols">
              <div style={{ ['--bs-z' as string]: '50px' }}>
                <span className="bs-tag">Boxes</span>
                <div className="bs-rows-pair">
                  <div className="bs-ptr-wrap">
                    {s >= 1 && (
                      <svg
                        className="bs-ptr"
                        viewBox="0 0 110 30"
                        style={{ width: 104 }}
                        fill="none"
                        stroke={q0.sw ? '#cf2f2a' : '#1a5cbf'}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path
                          d={
                            q0.sw
                              ? 'M25 26C32 4 74 4 82 24M72 19l10 6 5-11'
                              : 'M25 26V11H82V26'
                          }
                        />
                      </svg>
                    )}
                    <div className="bs-row" style={{ gap: is3D ? 10 : 4 }}>
                      {arr.map((v, k) => (
                        <DemoBox
                          key={k}
                          value={v}
                          size={52}
                          is3D={is3D}
                          cls={s >= 1 && k < 2 ? (q0.sw ? 'r' : 'b') : ''}
                        />
                      ))}
                    </div>
                    <div className="bs-ix" style={{ gap: is3D ? 10 : 4 }}>
                      {arr.map((_, k) => (
                        <span key={k} style={{ width: 52 }}>{k}</span>
                      ))}
                    </div>
                  </div>
                  {s >= 2 && (
                    <>
                      <svg
                        width="34"
                        height="52"
                        fill="none"
                        stroke="#1d2740"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2 26h28M21 17l10 9-10 9" />
                      </svg>
                      <div>
                        <div className="bs-row" style={{ gap: is3D ? 10 : 4 }}>
                          {q0.after.map((v, k) => (
                            <DemoBox
                              key={`${arr.join(',')}-${s}-${k}`}
                              value={v}
                              size={52}
                              is3D={is3D}
                              cls={k < 2 ? (q0.sw ? 'g' : 'b') : ''}
                              className={q0.sw && k === 0 ? 'swap-l' : q0.sw && k === 1 ? 'swap-r' : ''}
                            />
                          ))}
                        </div>
                        <div
                          className={`bs-k ${q0.sw ? 'bs-grn' : 'bs-blu'}`}
                          style={{ fontSize: 20, textAlign: 'center', marginTop: 4 }}
                        >
                          {q0.sw ? 'after the swap' : 'nothing moves'}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {s >= 1 && (
                  <div className="bs-math bs-fade" key={`m-${s === 1 ? 1 : 2}`}>
                    <span className="bs-tag">Math</span>
                    <div className="bs-k bs-m1">a[0] &gt; a[1] ?</div>
                    <div className={`bs-k bs-b bs-m2 ${q0.sw ? 'bs-red' : 'bs-blu'}${s === 1 ? ' bs-wr' : ''}`}>
                      {q0.x} &gt; {q0.y} ? &nbsp;{q0.sw ? 'Yes' : 'No'}
                    </div>
                    <div className="bs-k bs-m3">
                      {q0.sw ? (
                        <>
                          Bigger number is on the left.
                          <br />
                          <span className="bs-b">Wrong order, so swap.</span>
                        </>
                      ) : q0.x === q0.y ? (
                        <>
                          Both are equal.
                          <br />
                          <span className="bs-b">Order is fine, no swap.</span>
                        </>
                      ) : (
                        <>
                          Smaller number is on the left.
                          <br />
                          <span className="bs-b">Order is fine, no swap.</span>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="bs-side">
                <span className="bs-tag">C code</span>
                <CodeView
                  ghost={
                    s < 3
                      ? {
                          0: 'this line gets written in Pass 2',
                          1: 'this line gets written at step 2',
                          2: 'the code for this step comes here',
                          3: '',
                          4: '',
                          5: '',
                          6: '',
                        }
                      : {
                          0: 'this line gets written in Pass 2',
                          1: 'this line gets written at step 2',
                        }
                  }
                  hot={s >= 3 ? (q0.sw ? [2, 3, 4, 5] : [2]) : []}
                  off={s >= 3 && !q0.sw ? [3, 4, 5] : []}
                  note={s >= 3 ? vals(q0) : {}}
                />
              </div>
            </div>
          </>
        )}

        {/* SLIDE 2: NUMERICAL */}
        {cur === 1 && (
          <div className="bs-cols num-cols">
            <div>
              <div className="bs-strip">
                {s >= totalComp ? (
                  <div className="bs-k bs-b bs-grn bs-fade" style={{ fontSize: 32 }}>
                    Sorted: {q2.after.join(', ')}
                  </div>
                ) : (
                  <>
                    <div className="bs-row" style={{ ['--bs-z' as string]: '42px', gap: is3D ? 8 : 4 }}>
                      {(q2.sw ? q2.after : q2.before).map((v, x) => (
                        <DemoBox
                          key={`${k2}-${x}`}
                          value={v}
                          size={42}
                          is3D={is3D}
                          cls={
                            x === q2.j || x === q2.j + 1
                              ? q2.sw
                                ? 'r'
                                : 'b'
                              : x > n - 1 - q2.i
                                ? 'g'
                                : ''
                          }
                          className={q2.sw && x === q2.j ? 'swap-l' : q2.sw && x === q2.j + 1 ? 'swap-r' : ''}
                        />
                      ))}
                    </div>
                    <div className="bs-k bs-fade" key={`s2-txt-${k2}`} style={{ lineHeight: 1.08 }}>
                      <div className="bs-dim" style={{ fontSize: 18 }}>
                        Step {k2 + 1} of {totalComp}, &nbsp;i = {q2.i}, j = {q2.j}
                      </div>
                      <div
                        className={`bs-b ${q2.sw ? 'bs-red' : 'bs-blu'}`}
                        style={{ fontSize: 28 }}
                      >
                        {q2.x} &gt; {q2.y} ? {q2.sw ? 'Yes, swap' : 'No, leave it'}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div
                className="bs-ps"
                style={{ gridTemplateColumns: `repeat(${Math.min(4, passes.length)}, minmax(0, 1fr))` }}
              >
                {passes.map(({ p, rows, final }) => {
                  const showHead = s >= rows[0].k
                  const showRes = s >= rows[rows.length - 1].k
                  const passCount = n - 1 - p
                  return (
                    <div key={p} style={{ visibility: showHead ? 'visible' : 'hidden' }}>
                      <div className="bs-k bs-b" style={{ fontSize: 22 }}>
                        Pass {p + 1}
                      </div>
                      {rows.map(({ k, q }) => (
                        <div
                          key={k}
                          className="bs-pr"
                          style={{ visibility: s >= k ? 'visible' : 'hidden' }}
                        >
                          <div className="bs-row">
                            {q.before.map((v, x) => (
                              <div
                                key={x}
                                className={`bs-bx${
                                  x === q.j || x === q.j + 1
                                    ? q.sw
                                      ? ' r'
                                      : ' b'
                                    : x > n - 1 - q.i
                                      ? ' g'
                                      : ''
                                }`}
                              >
                                {v}
                              </div>
                            ))}
                          </div>
                          <em>{q.sw ? <SwapIcon /> : <OkIcon />}</em>
                        </div>
                      ))}
                      <div
                        className="bs-pr res"
                        style={{ visibility: showRes ? 'visible' : 'hidden' }}
                      >
                        <div className="bs-row">
                          {final.map((v, x) => (
                            <div
                              key={x}
                              className={`bs-bx${x >= n - 1 - p || p === totalPasses - 1 ? ' g' : ''}`}
                            >
                              {v}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div
                        className="bs-k"
                        style={{ fontSize: 18, visibility: showRes ? 'visible' : 'hidden' }}
                      >
                        {passCount} comparison{passCount !== 1 ? 's' : ''}
                      </div>
                    </div>
                  )
                })}
              </div>

              {s >= totalComp && (
                <div className="bs-k bs-b bs-fade" style={{ fontSize: 26, marginTop: 10 }}>
                  Total comparisons = {compSum} = {totalComp}
                </div>
              )}
              <div className="bs-k bs-leg">
                <span className="bs-red">
                  <SwapIcon /> swap
                </span>
                <span className="bs-blu">
                  <OkIcon /> order ok
                </span>
                <span className="bs-grn">
                  <svg viewBox="0 0 26 26">
                    <rect x="2" y="2" width="22" height="22" fill="#d3ecdd" stroke="#14754a" strokeWidth="2.5" />
                  </svg>
                  fixed in place
                </span>
              </div>
            </div>

            <div className="bs-side">
              <span className="bs-tag">C code</span>
              <CodeView
                ghost={
                  s >= totalComp
                    ? {}
                    : {
                        ...(s < n - 1 ? { 0: 'this line gets written in Pass 2' } : {}),
                        ...(s < 1 ? { 1: 'this line gets written at step 2' } : {}),
                      }
                }
                note={
                  s >= totalComp
                    ? {}
                    : {
                        ...vals(q2),
                        ...(s >= 1 ? { 1: `j = ${q2.j}` } : {}),
                        ...(s >= n - 1 ? { 0: `i = ${q2.i}` } : {}),
                      }
                }
                hot={
                  s >= totalComp
                    ? []
                    : [
                        ...(s === n - 1 || (s > n - 1 && q2.j === 0) ? [0] : []),
                        ...(s >= 1 ? [1] : []),
                        2,
                        ...(q2.sw ? [3, 4, 5] : []),
                      ]
                }
                off={s < totalComp && !q2.sw ? [3, 4, 5] : []}
              />
            </div>
          </div>
        )}

        {/* SLIDE 3: PLAY */}
        {cur === 2 && (
          <div className="bs-cols">
            <div>
              <div className={`bs-k bs-b ${playState.sayCls}`} style={{ fontSize: 29, minHeight: 38 }}>
                {playState.say}
              </div>
              <div
                className="bs-arena"
                style={{ ['--bs-t' as string]: `${Math.min(500, (1100 / speed) * 0.85)}ms` }}
              >
                {a3.map((_, k) => (
                  <div key={`slot-${k}`}>
                    <div
                      className="bs-slot"
                      style={{ transform: `translate(${k * (Z3 + G3)}px, 112px)` }}
                    />
                    <div
                      className="bs-lab"
                      style={{ transform: `translate(${k * (Z3 + G3)}px, 174px)` }}
                    >
                      {k}
                    </div>
                  </div>
                ))}
                <div
                  className="bs-slot"
                  style={{
                    opacity: playState.tempPos === null ? 0 : 1,
                    transform: `translate(${(playState.tempPos ?? 0) * (Z3 + G3)}px, 14px)`,
                  }}
                />
                <div
                  className="bs-lab"
                  style={{
                    opacity: playState.tempPos === null ? 0 : 1,
                    transform: `translate(${((playState.tempPos ?? 0) + 0.96) * (Z3 + G3)}px, 34px)`,
                  }}
                >
                  temp
                </div>
                {playState.items.map((it) => (
                  <DemoBox
                    key={it.id}
                    value={it.v}
                    size={54}
                    is3D={is3D}
                    cls={it.cls}
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      transform: `translate(${it.pos * (Z3 + G3)}px, ${it.y}px)`,
                      transition: 'transform var(--bs-t, 420ms) cubic-bezier(0.4, 0.1, 0.3, 1)',
                    }}
                  />
                ))}
              </div>
              <div className="bs-k" style={{ fontSize: 24, marginTop: 4 }}>
                Comparisons: {playState.comp} &nbsp;&nbsp;&nbsp; Swaps: {playState.swaps}
              </div>
              <div className="bs-ctl">
                <button
                  className="bs-btn main"
                  style={{ minWidth: 88 }}
                  onClick={() => {
                    if (playing) setPlaying(false)
                    else {
                      if (opIdx >= ops3.length) setOpIdx(0)
                      setPlaying(true)
                    }
                  }}
                >
                  {playing ? 'Pause' : opIdx >= ops3.length ? 'Again' : 'Play'}
                </button>
                <button
                  className="bs-btn"
                  disabled={opIdx >= ops3.length}
                  onClick={() => {
                    setPlaying(false)
                    setOpIdx((x) => Math.min(x + 1, ops3.length))
                  }}
                >
                  One line
                </button>
                <button
                  className="bs-btn"
                  onClick={() => {
                    setPlaying(false)
                    setOpIdx(0)
                    const nextNums = randomSeven()
                    setA3(nextNums)
                    setArr(nextNums)
                    onNumbersChange?.(nextNums)
                  }}
                >
                  New numbers
                </button>
                <label>
                  Speed
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                  />
                </label>
              </div>
            </div>
            <div className="bs-side">
              <span className="bs-tag">C code, running</span>
              <CodeView hot={playState.hot} note={playState.note} />
            </div>
          </div>
        )}

        {/* SLIDE 4: BASICS */}
        {cur === 3 && (
          <>
            <div className={`bs-half${s === 0 ? ' intro' : ''}`}>
              <div>
                <div className="bs-k bs-b" style={{ fontSize: s === 0 ? 36 : 30 }}>
                  {s === 0 ? 'Time complexity = how many times the code runs.' : KINDS[Math.min(s, 3)]!.t}
                </div>
                {s > 0 && (
                  <div className="bs-mini">
                    {KINDS[Math.min(s, 3)]!.c.map((line, i, arrL) => (
                      <div key={i} className={i === arrL.length - 1 ? 'hot' : ''}>
                        {line}
                      </div>
                    ))}
                  </div>
                )}
                <div className="bs-k" style={{ fontSize: s === 0 ? 28 : 23, marginTop: 8, lineHeight: 1.3 }}>
                  {s === 0 ? (
                    <>
                      We do not count seconds, because a fast computer takes less and a slow one takes more.
                      <br />
                      So we count <span className="bs-b bs-grn">runs</span>. One green box means the line ran once.
                    </>
                  ) : s < 4 ? (
                    KINDS[Math.min(s, 3)]!.say
                  ) : (
                    <>
                      <span className="bs-b bs-red">O( )</span> is only a short way to write it. Inside the bracket we write how the runs grow with n.
                    </>
                  )}
                </div>
              </div>
              {s > 0 && (
                <div className="bs-side">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 22 }} className="bs-k">
                      <span>n =</span>
                      <button className="bs-btn" onClick={() => setN4((x) => Math.max(1, x - 1))}>
                        −
                      </button>
                      <span className="bs-b" style={{ minWidth: 22, textAlign: 'center' }}>
                        {n4}
                      </span>
                      <button className="bs-btn" onClick={() => setN4((x) => Math.min(10, x + 1))}>
                        +
                      </button>
                    </div>
                    <div className="bs-k bs-b bs-grn" style={{ fontSize: 30 }}>
                      Runs: {shownCells} / {Math.min(s, 3) === 1 ? 1 : Math.min(s, 3) === 2 ? n4 : n4 * n4}
                    </div>
                  </div>
                  <div
                    className="bs-cells"
                    style={{
                      gridTemplateColumns:
                        Math.min(s, 3) === 3
                          ? `auto repeat(${n4}, 17px)`
                          : `repeat(${Math.min(s, 3) === 1 ? 1 : n4}, 17px)`,
                    }}
                  >
                    {Array.from({ length: Math.min(s, 3) === 3 ? n4 : 1 }).map((_, i) => {
                      const cols = Math.min(s, 3) === 1 ? 1 : n4
                      return (
                        <div key={i} style={{ display: 'contents' }}>
                          {Math.min(s, 3) === 3 && <span>i={i}</span>}
                          {Array.from({ length: cols }).map((__, j) => {
                            const idx = i * cols + j
                            return <u key={j} className={idx < shownCells ? 'on' : undefined} />
                          })}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
            {s >= 1 && (
              <table className="bs-fam bs-k">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>n = 5</th>
                    <th>n = 10</th>
                    <th>Runs</th>
                    <th>Short form</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>No loop</td>
                    <td>1</td>
                    <td>1</td>
                    <td>always 1</td>
                    <td className="bs-b bs-red">O(1)</td>
                  </tr>
                  {s >= 2 && (
                    <tr>
                      <td>One loop</td>
                      <td>5</td>
                      <td>10</td>
                      <td>n</td>
                      <td className="bs-b bs-red">O(n)</td>
                    </tr>
                  )}
                  {s >= 3 && (
                    <tr>
                      <td>Loop inside a loop</td>
                      <td>5 × 5 = 25</td>
                      <td>10 × 10 = 100</td>
                      <td>n × n</td>
                      <td className="bs-b bs-red">O(n²)</td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </>
        )}

        {/* SLIDE 5: BY CODE */}
        {cur === 4 && (
          <div className="bs-cols">
            <div>
              <span className="bs-tag">Our bubble sort code</span>
              <CodeView
                hot={[[], [0], [1], [2, 3, 4, 5], [0, 1], [3]][s]}
                note={{
                  ...(s >= 1 ? { 0: 'n' } : {}),
                  ...(s >= 2 ? { 1: 'n' } : {}),
                  ...(s >= 3 ? { 2: '1' } : {}),
                  ...(s >= 5 ? { 3: '1 box' } : {}),
                }}
                tint={(k) => (k === 3 ? '#cf2f2a' : k > 1 ? '#14754a' : '#1a5cbf')}
              />
            </div>
            <div className="bs-side bs-k bs-r5">
              {s >= 1 && (
                <div className="ln">
                  <span>Loop</span>
                  <b className="bs-blu">n</b>
                </div>
              )}
              {s >= 2 && (
                <div className="ln">
                  <span>Loop inside it</span>
                  <b className="bs-blu">× n</b>
                </div>
              )}
              {s >= 3 && (
                <div className="ln">
                  <span>
                    Compare, swap <span className="bs-dim" style={{ fontSize: 19 }}>(constant)</span>
                  </span>
                  <b className="bs-grn">× 1</b>
                </div>
              )}
              {s >= 4 && (
                <div className="ln tot">
                  <b>Time = n × n</b>
                  <b className="bs-red">O(n²)</b>
                </div>
              )}
              {s >= 5 && (
                <>
                  <div className="ln" style={{ marginTop: 18 }}>
                    <span>New array made? No, only temp</span>
                    <b className="bs-grn">1</b>
                  </div>
                  <div className="ln tot">
                    <b>Space</b>
                    <b className="bs-red">O(1)</b>
                  </div>
                  <div className="bs-dim" style={{ fontSize: 20, marginTop: 8 }}>
                    With a new array int b[n], space is O(n).
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* SLIDE 6: MASTER THEOREM */}
        {cur === 5 && (
          <div className="bs-cols bs-k">
            <div>
              <span className="bs-tag">1. Make the recurrence</span>
              {s >= 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10, flexWrap: 'wrap', ['--bs-z' as string]: '40px' }}>
                  <div className="bs-row" style={{ gap: is3D ? 8 : 4 }}>
                    {steps[pass1End].after.map((v, k) => (
                      <DemoBox
                        key={k}
                        value={v}
                        size={42}
                        is3D={is3D}
                        cls={k === n - 1 ? 'g' : ''}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: 20, lineHeight: 1.15 }}>
                    Pass 1: {n - 1} compare{n - 1 !== 1 ? 's' : ''},
                    <br />
                    <span className="bs-grn bs-b">{pass1Fixed} is fixed</span>, {n - 1} left
                  </span>
                </div>
              )}
              {s >= 2 && (
                <div className="bs-rec">
                  <div>
                    <b>T(n)</b>
                    <small>n numbers</small>
                  </div>
                  <div><b>=</b></div>
                  <div className="bs-blu">
                    <b>T(n-1)</b>
                    <small>n-1 left</small>
                  </div>
                  <div><b>+</b></div>
                  <div className="bs-grn">
                    <b>(n-1)</b>
                    <small>compares this pass</small>
                  </div>
                </div>
              )}
              {s >= 3 && (
                <div style={{ fontSize: 22, marginTop: 8 }}>
                  -1 is small, drop it: &nbsp;<b style={{ fontSize: 28 }}>T(n) = T(n-1) + n</b>
                </div>
              )}
              {s >= 4 && (
                <>
                  <div style={{ marginTop: 14 }}>
                    <span className="bs-tag">2. Match and read a, b, p</span>
                  </div>
                  <div className="bs-mt">
                    <span>T(n)</span><span>=</span><span className="bs-red bs-b">a</span><span>T(n -</span><span className="bs-blu bs-b">b</span><span>)</span><span>+</span><span>n<sup className="bs-grn bs-b">p</sup></span>
                    <span>T(n)</span><span>=</span><span className="bs-red bs-b">1</span><span>T(n -</span><span className="bs-blu bs-b">1</span><span>)</span><span>+</span><span>n<sup className="bs-grn bs-b">1</sup></span>
                  </div>
                  <div style={{ fontSize: 28, marginTop: 4 }}>
                    <b className="bs-red">a = 1</b>, &nbsp;<b className="bs-blu">b = 1</b>, &nbsp;<b className="bs-grn">p = 1</b>
                  </div>
                </>
              )}
            </div>

            <div className="bs-side">
              {s >= 5 && (
                <>
                  <span className="bs-tag">3. Master theorem for T(n-b): look at a</span>
                  <table className="bs-fam" style={{ fontSize: 26 }}>
                    <tbody>
                      <tr>
                        <td>a &lt; 1</td>
                        <td>O(n<sup>p</sup>)</td>
                      </tr>
                      <tr className={s >= 6 ? 'pick' : ''}>
                        <td className="bs-b">a = 1</td>
                        <td className="bs-b">O(n<sup>p+1</sup>)</td>
                      </tr>
                      <tr>
                        <td>a &gt; 1</td>
                        <td>O(n<sup>p</sup> × a<sup>n/b</sup>)</td>
                      </tr>
                    </tbody>
                  </table>
                </>
              )}
              {s >= 6 && (
                <div className="bs-fade">
                  <div style={{ marginTop: 12, fontSize: 24 }}>
                    Our a = 1, so use the middle one.
                    <br />
                    Put p = 1: &nbsp;n<sup>1+1</sup> = n²
                  </div>
                  <span className="bs-big-badge bs-wr">Time = O(n²)</span>
                </div>
              )}
              {s >= 7 && (
                <div className="bs-fade">
                  <div style={{ marginTop: 16 }}>
                    <span className="bs-tag">4. Space</span>
                  </div>
                  <div style={{ marginTop: 6, fontSize: 23, lineHeight: 1.25 }}>
                    Only one extra box, temp. No new array.
                    <br />
                    <b className="bs-red" style={{ fontSize: 28 }}>Space = O(1)</b>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="bs-foot">
        <div className="bs-hint">{hint ? `Next: ${hint}` : 'End of the lesson'}</div>
        <span className="bs-head-spacer" />
        <div className="bs-nav">
          <button className="bs-btn" disabled={cur === 0 && s === 0} onClick={back}>
            Back
          </button>
          <button className="bs-btn main" disabled={cur === 5 && s === curMax} onClick={next}>
            Next
          </button>
        </div>
      </div>

      {dlgOpen && (
        <div className="bs-dlg-backdrop" onClick={() => setDlgOpen(false)}>
          <form className="bs-dlg bs-dlg-wide" onSubmit={applyNumbers} onClick={(e) => e.stopPropagation()}>
            <p style={{ margin: '0 0 6px', fontWeight: 700, fontSize: 16 }}>
              Edit array boxes
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, color: '#566173' }}>
                No commas needed — jump with <b>Space</b>, <b>Tab</b>, or arrows.
              </span>
              <div className="bs-dim-seg" role="group" aria-label="Auto-advance to next box">
                {([0, 1, 2] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={autoJump === m}
                    onClick={() => setAutoJump(m)}
                  >
                    {m === 0 ? 'Manual' : `${m}-digit auto`}
                  </button>
                ))}
              </div>
            </div>
            <div className="bs-edit-grid">
              {boxDrafts.map((val, idx) => (
                <div key={idx} className="bs-edit-cell">
                  <input
                    ref={(el) => {
                      boxRefs.current[idx] = el
                    }}
                    className="bs-edit-box"
                    inputMode="numeric"
                    value={val}
                    aria-label={`Element ${idx}`}
                    onChange={(e) => updateBox(idx, e.target.value)}
                    onKeyDown={(e) => handleBoxKeyDown(e, idx)}
                    onFocus={(e) => e.currentTarget.select()}
                  />
                  <span className="bs-edit-idx">[{idx}]</span>
                  {boxDrafts.length > 2 && (
                    <button
                      type="button"
                      className="bs-edit-del"
                      title={`Remove box ${idx}`}
                      aria-label={`Remove element ${idx}`}
                      onClick={() => {
                        setBoxDrafts((prev) => prev.filter((_, i) => i !== idx))
                        setErr('')
                      }}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              {boxDrafts.length < 8 && (
                <button
                  type="button"
                  className="bs-edit-add"
                  title="Add array box"
                  onClick={() => {
                    const nextIdx = boxDrafts.length
                    setBoxDrafts((prev) => [...prev, ''])
                    setErr('')
                    setTimeout(() => boxRefs.current[nextIdx]?.focus(), 20)
                  }}
                >
                  +
                </button>
              )}
            </div>
            {err && <p className="bs-red" style={{ margin: '8px 0 0', fontSize: 13 }}>{err}</p>}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="bs-btn"
                onClick={() => {
                  const s = new Set<number>()
                  const count = Math.max(2, Math.min(8, boxDrafts.length))
                  while (s.size < count) s.add(1 + Math.floor(Math.random() * 98))
                  setBoxDrafts([...s].map(String))
                  setErr('')
                }}
              >
                Random
              </button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="bs-btn" onClick={() => setDlgOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="bs-btn main">
                  Use these numbers
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
