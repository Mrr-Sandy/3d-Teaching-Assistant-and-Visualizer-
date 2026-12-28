import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Maximize2, Minimize2, Pause, Play, Presentation } from 'lucide-react'
import './basicTerminologyDemo.css'

export type SlideMeta = { n: string; max: number }
export type CellCls = '' | 'g' | 'r' | 'b' | 'y'
export type SayTone = '' | 'red' | 'blu' | 'grn'

export const POOL = [2000, 3120, 1480, 4050, 2760, 3600, 1890, 4400, 2310, 3950, 1240, 4720]

export function cellColors(c: CellCls = '') {
  if (c === 'r') return { fill: '#fbdcd8', stroke: '#cf2f2a', color: '#cf2f2a' }
  if (c === 'g') return { fill: '#d3ecdd', stroke: '#14754a', color: '#14754a' }
  if (c === 'b') return { fill: '#dbe8fb', stroke: '#1a5cbf', color: '#1a5cbf' }
  if (c === 'y') return { fill: '#fff3c4', stroke: '#b7791f', color: '#92400e' }
  return { fill: '#fff', stroke: '#1d2740', color: '#1d2740' }
}

export function lineNo(codeMap: Record<string, string>, fn: string, sub: string): number {
  const [t, kStr] = sub.split('~')
  const k = kStr ? Number(kStr) : 1
  const lines = (codeMap[fn] ?? '').split('\n')
  const matches = lines.map((l, i) => (l.includes(t) ? i : -1)).filter((i) => i >= 0)
  return matches[k - 1] ?? 0
}

export function CodeBox({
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
        const aux =
          /^\s*(\}\s*else\s*\{|else\s*\{|for \(.*|(int|char|struct node)\b[^(]*;|char c = s\[i\];)$/.test(
            l,
          )
        const on = Boolean(
          all || seen.has(i) || (brace && prevOn) || (i === 0 && !brace) || (aux && mxs > i) || fin,
        )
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

export function DemoHeader({
  title,
  slides,
  slide,
  onSelectSlide,
  children,
  isFullscreen,
  onToggleFullscreen,
}: {
  title: string
  slides: SlideMeta[]
  slide: number
  onSelectSlide: (idx: number) => void
  children?: ReactNode
  isFullscreen: boolean
  onToggleFullscreen: () => void
}) {
  const tabs = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const row = tabs.current
    const current = row?.children[slide] as HTMLElement | undefined
    if (!row || !current) return
    if (current.offsetLeft < row.scrollLeft) row.scrollLeft = current.offsetLeft
    else if (current.offsetLeft + current.offsetWidth > row.scrollLeft + row.clientWidth)
      row.scrollLeft = current.offsetLeft + current.offsetWidth - row.clientWidth
  }, [slide])
  return (
    <div className="bt-hd">
      <div className="bt-brand">
        <Presentation />
        <span>{title}</span>
      </div>
      {children}
      <div ref={tabs} className="bt-tabs" role="tablist" aria-label="Lesson slides">
        {slides.map((s, idx) => (
          <button
            key={s.n}
            type="button"
            role="tab"
            aria-selected={slide === idx}
            className="bt-tab"
            onClick={() => onSelectSlide(idx)}
          >
            {s.n}
          </button>
        ))}
      </div>
      <div className="bt-spacer" />
      <button
        type="button"
        className="bt-btn"
        onClick={onToggleFullscreen}
        title={isFullscreen ? 'Exit full screen' : 'Full screen'}
      >
        {isFullscreen ? <Minimize2 /> : <Maximize2 />}
        {isFullscreen ? 'Exit' : 'Full screen'}
      </button>
    </div>
  )
}

export function DemoFooter({
  hint,
  canBack,
  canNext,
  showAuto,
  autoPlay,
  onToggleAuto,
  onBack,
  onNext,
}: {
  hint: string
  canBack: boolean
  canNext: boolean
  showAuto?: boolean
  autoPlay?: boolean
  onToggleAuto?: () => void
  onBack: () => void
  onNext: () => void
}) {
  return (
    <div className="bt-foot">
      <div className="bt-hint" aria-live="polite">
        {hint}
      </div>
      <div className="bt-nav">
        {showAuto && onToggleAuto && (
          <button type="button" className="bt-btn" aria-pressed={autoPlay} onClick={onToggleAuto}>
            {autoPlay ? <Pause /> : <Play />} {autoPlay ? 'Pause' : 'Auto play'}
          </button>
        )}
        <button
          data-board-step="back"
          type="button"
          className="bt-btn"
          disabled={!canBack}
          onClick={onBack}
        >
          <ArrowLeft /> Back
        </button>
        <button
          data-board-step="next"
          type="button"
          className="bt-btn main"
          disabled={!canNext}
          onClick={onNext}
        >
          Next <ArrowRight />
        </button>
      </div>
    </div>
  )
}

export function AskModal({
  open,
  value,
  err,
  helpText,
  onChange,
  onClose,
  onSubmit,
}: {
  open: boolean
  value: string
  err: string
  helpText: string
  onChange: (v: string) => void
  onClose: () => void
  onSubmit: () => void
}) {
  if (!open) return null
  return (
    <div className="bt-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <form
        className="bt-modal"
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3>Change question</h3>
        <p>Write the steps, with a comma between them.</p>
        <input
          type="text"
          className="bt-modal-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoFocus
          spellCheck={false}
        />
        <p style={{ fontSize: 13, color: '#566173' }}>{helpText}</p>
        {err && (
          <p className="bt-modal-err" role="alert">
            {err}
          </p>
        )}
        <div className="bt-modal-actions">
          <button type="button" className="bt-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="bt-btn main">
            Solve this
          </button>
        </div>
      </form>
    </div>
  )
}

export function TimeCodeView({
  code,
  rows,
  step,
  marks = {},
}: {
  code: string
  rows: [string, string, string][]
  step: number
  marks?: Record<string, string>
}) {
  const note: Record<number, string> = {}
  if (step >= 1) {
    code.split('\n').forEach((l, i) => {
      if (!/^\s*[{}]*\s*$/.test(l) && i && !/else/.test(l)) {
        const match = Object.entries(marks).find(([k]) => l.includes(k))
        note[i] = match ? match[1] : '1'
      }
    })
  }
  return (
    <div className="bt-run-grid">
      <div className="bt-run-left">
        <span className="bt-tag">How many times does each line run?</span>
        <CodeBox code={code} seen={new Set()} hot={[]} note={note} all />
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
            {rows.map(([w, why, t], idx) => (
              <tr
                key={w}
                className={`${idx + 1 > step ? 'bt-hidden-row' : ''} ${/^space/i.test(w) ? 'bt-spc' : ''}`}
                style={{ opacity: idx + 1 <= step ? 1 : 0.12, transition: 'opacity 0.25s ease' }}
              >
                <td style={{ fontWeight: 700 }}>{w}</td>
                <td>{why}</td>
                <td style={{ fontWeight: 700, color: '#cf2f2a', whiteSpace: 'nowrap' }}>{t}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function TimeMathView({
  step,
  one,
  many,
  mean,
  space,
  p = 0,
}: {
  step: number
  one: ReactNode
  many: ReactNode
  mean: ReactNode
  space: ReactNode
  p?: number
}) {
  return (
    <div className="bt-run-grid">
      <div className="bt-run-left">
        <span className="bt-tag">1. Time for one step</span>
        <div className="bt-point in">{one}</div>
        {step >= 1 && (
          <div style={{ marginTop: 14 }}>
            <span className="bt-tag">2. Make the recurrence</span>
            <div className="bt-point in">{many}</div>
            <div className="bt-eqn">T(n) = T(n-1) + {p ? 'n' : '1'}</div>
          </div>
        )}
        {step >= 2 && (
          <div style={{ marginTop: 14 }}>
            <span className="bt-tag">
              3. Match with T(n) = <b>a</b> T(n - <b>b</b>) + n<sup>p</sup>
            </span>
            <div className="bt-eqn">
              <b className="bt-red">a = 1</b>, &nbsp;<b className="bt-blu">b = 1</b>, &nbsp;
              <b className="bt-grn">p = {p}</b>
            </div>
            <div className="bt-point in">
              {p ? (
                <>
                  The extra work is n. As n = n<sup>1</sup>, p = 1.
                </>
              ) : (
                <>
                  The extra work is 1. As 1 = n<sup>0</sup>, p = 0.
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="bt-run-right">
        {step >= 3 && (
          <div>
            <span className="bt-tag">4. Master theorem: check the value of a</span>
            <table className="bt-table" style={{ marginBottom: 14 }}>
              <tbody>
                <tr>
                  <td>a &lt; 1</td>
                  <td>
                    O(n<sup>p</sup>)
                  </td>
                </tr>
                <tr className="hot">
                  <td style={{ fontWeight: 700 }}>a = 1</td>
                  <td style={{ fontWeight: 700 }}>
                    O(n<sup>p+1</sup>)
                  </td>
                </tr>
                <tr>
                  <td>a &gt; 1</td>
                  <td>
                    O(n<sup>p</sup> × a<sup>n/b</sup>)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
        {step >= 4 && (
          <div>
            <div className="bt-point in">
              Our a = 1, so use the middle row.
              <br />
              Put p = {p}: n<sup>{p}+1</sup> ={' '}
              {p ? (
                <>
                  n<sup>2</sup>
                </>
              ) : (
                'n'
              )}
            </div>
            <span className="bt-big-badge">Time = O({p ? 'n²' : 'n'})</span>
          </div>
        )}
        {step >= 5 && (
          <div className="bt-point in" style={{ marginTop: 10 }}>
            {mean}
          </div>
        )}
        {step >= 6 && (
          <div style={{ marginTop: 14 }}>
            <span className="bt-tag">5. Space</span>
            <div className="bt-point in">{space}</div>
          </div>
        )}
      </div>
    </div>
  )
}

export function ProgramView({
  program,
  output,
  copied,
  onCopy,
}: {
  program: string
  output: string
  copied: boolean
  onCopy: () => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="bt-prog-head">
        <h2 style={{ margin: 0 }}>Full program</h2>
        <button type="button" className="bt-btn" onClick={onCopy}>
          {copied ? 'Copied' : 'Copy code'}
        </button>
        <div className="bt-spacer" />
        <span style={{ fontSize: 16, fontWeight: 600 }}>
          Output: <code>{output}</code>
        </span>
      </div>
      <pre className="bt-prog">{program}</pre>
    </div>
  )
}

export function ExamView({
  definition,
  points,
  questions,
  step,
}: {
  definition: string
  points: string[]
  questions: string[]
  step: number
}) {
  return (
    <div className="bt-exam-grid">
      <div>
        <span className="bt-tag">Definition</span>
        <div className="bt-point in" style={{ marginBottom: 18 }}>
          {definition}
        </div>
        <div className={`bt-exam-block ${step >= 1 ? 'in' : ''}`}>
          <span className="bt-tag">Points to write</span>
          <ul>
            {points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className={`bt-exam-side bt-exam-block ${step >= 2 ? 'in' : ''}`}>
        <span className="bt-tag">Practice questions</span>
        <ol>
          {questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export function TableSlideView({
  heading,
  cols,
  rows,
  step,
  endNote,
}: {
  heading: string
  cols: string[]
  rows: ReactNode[][]
  step: number
  endNote?: ReactNode
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 960 }}>
      <h2 style={{ margin: 0 }}>{heading}</h2>
      <table className="bt-table">
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} style={{ opacity: step >= i ? 1 : 0.12, transition: 'opacity 0.25s ease' }}>
              {r.map((cell, k) => (
                <td key={k} style={k === 0 ? { fontWeight: 700 } : undefined}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {endNote && step >= rows.length && <div className="bt-point in">{endNote}</div>}
    </div>
  )
}

export function RingFig({
  v,
  f,
  r,
  cls = {},
  names = ['front', 'rear'],
}: {
  v: (number | string)[]
  f: number
  r: number
  cls?: Record<number, CellCls>
  names?: [string, string]
}) {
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
  if (f >= 0) (lab[f] = lab[f] || []).push(names[0])
  if (r >= 0) (lab[r] = lab[r] || []).push(names[1])
  return (
    <svg className="bt-svg" viewBox="0 0 560 390" style={{ maxWidth: 420 }} aria-hidden="true">
      <circle cx={CX} cy={C} r={R} fill="none" stroke="#aab5bd" strokeWidth={2} strokeDasharray="5 8" />
      {v.map((t, i) => {
        const [x, y] = P(i, R)
        const [px, py] = P(i, 58)
        const { fill, stroke, color } = cellColors(cls[i] || '')
        return (
          <g key={i}>
            <rect
              x={x - z / 2}
              y={y - z / 2}
              width={z}
              height={z}
              fill={fill}
              stroke={stroke}
              strokeWidth={2.4}
              rx={6}
            />
            {t !== '' && (
              <text x={x} y={y + 11} fontSize={28} fontWeight={700} textAnchor="middle" fill={color}>
                {t}
              </text>
            )}
            <text
              x={px}
              y={py + 6}
              fontSize={17}
              fontFamily="Consolas, monospace"
              textAnchor="middle"
              fill="#566173"
            >
              {i}
            </text>
          </g>
        )
      })}
      {Object.entries(lab).map(([iStr, ptrNames]) => {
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
              {ptrNames.join(' = ')}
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

/* ================= Linked-list memory engine & SVG renderer ================= */

export type ListKind = 's' | 'd' | 'p'

export type LNode = {
  id: string
  v: number | string
  ad: number
  next: string | null
  prev?: string | null
  pr?: number
  free?: boolean
  cls?: CellCls
}

export type LState = {
  kind: ListKind
  ptr: Record<string, string | null>
  tmp: Record<string, string | null>
  n: Record<string, LNode>
  c: number
  hl: Record<string, CellCls>
  lk: Record<string, ('next' | 'prev')[]>
  lx: Record<string, number>
  pos: Record<string, number> | null
}

export type LFrame = {
  fn: string
  hot: number[]
  note: Record<number, string>
  say: string
  calc: string
  c: SayTone
  log: number
  opIdx: number
  hint: string
  state: LState
}

export const NK: Record<ListKind, [number, number, number, number]> = {
  s: [74, 62, 132, 46],
  d: [60, 60, 180, 44],
  p: [56, 56, 170, 42],
}

export function newL(kind: ListKind, ptr: Record<string, string | null>): LState {
  return { kind, ptr: { ...ptr }, tmp: {}, n: {}, c: 0, hl: {}, lk: {}, lx: {}, pos: null }
}

export function addN(st: LState, v: number | string, x: number, extra: Partial<LNode> = {}): string {
  const id = 'n' + st.c
  const ad = POOL[st.c % 12] + Math.floor(st.c / 12) * 16
  st.c++
  st.n[id] = { id, v, ad, next: null, ...extra }
  st.lx[id] = x
  return id
}

export function tidyL(st: LState) {
  for (const k of Object.keys(st.n)) {
    if (st.n[k].free) delete st.n[k]
  }
  st.hl = {}
  st.lk = {}
  st.lx = {}
  st.tmp = {}
  st.pos = null
}

export function chainL(st: LState, h: string | null): string[] {
  const o: string[] = []
  let cur = h
  while (cur && st.n[cur] && !o.includes(cur) && !st.n[cur].free) {
    o.push(cur)
    cur = st.n[cur].next
  }
  return o
}

export function valsL(st: LState, h: string | null): (number | string)[] {
  return chainL(st, h).map((i) => st.n[i].v)
}

export function adrL(st: LState, id: string | null | undefined): string | number {
  return id === null || id === undefined ? 'NULL' : st.n[id].ad
}

export function slotL(st: LState, h: string | null, id: string): number {
  return Math.max(0, chainL(st, h).indexOf(id))
}

export function cloneLState(st: LState): LState {
  const nodes: Record<string, LNode> = {}
  for (const [k, v] of Object.entries(st.n)) nodes[k] = { ...v }
  const lk: Record<string, ('next' | 'prev')[]> = {}
  for (const [k, v] of Object.entries(st.lk)) lk[k] = [...v]
  return {
    kind: st.kind,
    ptr: { ...st.ptr },
    tmp: { ...st.tmp },
    n: nodes,
    c: st.c,
    hl: { ...st.hl },
    lk,
    lx: { ...st.lx },
    pos: st.pos ? { ...st.pos } : null,
  }
}

export function buildL(kind: ListKind, arr: (number | string)[], ptrName = 'head'): LState {
  const s = newL(kind, { [ptrName]: null })
  let prev: string | null = null
  arr.forEach((v) => {
    const id = addN(s, v, 0, { prev, next: null })
    if (prev) s.n[prev].next = id
    else s.ptr[ptrName] = id
    prev = id
  })
  s.lx = {}
  return s
}

export type FigNode = LNode & {
  x: number
  y?: number
  lk?: ('next' | 'prev')[]
}

export function ListFig({
  nodes,
  kind = 's',
  ptr,
  circ = false,
  keep = false,
  r1 = false,
  minw = 560,
}: {
  nodes: FigNode[]
  kind?: ListKind
  ptr: Record<string, string | null>
  circ?: boolean
  keep?: boolean
  r1?: boolean
  minw?: number
}) {
  const [DW, LW, W, G] = NK[kind]
  const H = 58
  const X = (n: FigNode) => 18 + n.x * (W + G)
  const RD = circ ? 154 : 138
  const T0 = circ && kind === 'd' ? 74 : 52
  const Y = (n: FigNode) => T0 + (n.y || 0) * RD

  const by: Record<string, FigNode> = {}
  nodes.forEach((n) => {
    by[n.id] = n
  })

  let mx = 2
  let my = r1 ? 1 : 0
  nodes.forEach((n) => {
    mx = Math.max(mx, n.x)
    my = Math.max(my, n.y || 0)
  })

  const adrStr = (q: string | null | undefined) =>
    q === null ? 'NULL' : q === undefined ? '?' : String(by[q]?.ad ?? '?')

  const ptrAt: Record<string, string[]> = {}
  const nul: string[] = []
  Object.entries(ptr).forEach(([m, q]) => {
    if (q === null || !by[q]) nul.push(`${m} = NULL`)
    else (ptrAt[q] = ptrAt[q] || []).push(m)
  })

  const bot = T0 + my * RD + H + (circ && !my ? 62 : 30)
  const svgW = Math.max(36 + (mx + 1) * (W + G) - G + 12, minw)
  const svgH = bot + (nul.length || keep ? 36 : 8)

  const arrowHead = (x: number, y: number, a: number, stroke: string) => {
    const p = (d: number) =>
      `${(x - 11 * Math.cos(a + d)).toFixed(1)} ${(y - 11 * Math.sin(a + d)).toFixed(1)}`
    return (
      <path
        d={`M ${p(0.5)} L ${x.toFixed(1)} ${y.toFixed(1)} L ${p(-0.5)}`}
        fill="none"
        stroke={stroke}
        strokeWidth={2.5}
      />
    )
  }

  const renderLink = (n: FigNode, q: string | null | undefined, back: boolean, keyStr: string) => {
    if (n.free || q === null || q === undefined || !by[q]) return null
    const t = by[q]
    const x = X(n)
    const y = Y(n)
    const p = X(t)
    const r = Y(t)
    const isHot = n.lk?.includes(back ? 'prev' : 'next')
    const lc = isHot ? '#cf2f2a' : back ? '#14754a' : '#1a5cbf'
    const txN = n.x
    const txT = t.x

    if (back) {
      if (y === r && txT === txN - 1) {
        return (
          <g key={keyStr}>
            <line
              x1={x - 1}
              y1={y + H / 2 + 13}
              x2={p + W + 3}
              y2={y + H / 2 + 13}
              stroke={lc}
              strokeWidth={2.5}
            />
            {arrowHead(p + W + 3, y + H / 2 + 13, Math.PI, lc)}
          </g>
        )
      }
      if (y === r && txT < txN) {
        const x1 = x + 20,
          y1 = y + H + 2,
          x2 = p + W - 24,
          y2 = y + H + 6
        return (
          <g key={keyStr}>
            <path
              d={`M ${x1} ${y1} C ${x} ${y + H + 56} ${p + W} ${y + H + 56} ${x2} ${y2}`}
              fill="none"
              stroke={lc}
              strokeWidth={2.5}
            />
            {arrowHead(x2, y2, Math.atan2(y2 - (y + H + 56), x2 - (p + W)), lc)}
          </g>
        )
      }
      if (y === r) {
        const u = y - 56
        return (
          <g key={keyStr}>
            <path
              d={`M ${x + 24} ${y - 2} C ${x + 24} ${u} ${x + 60} ${u} ${x + 90} ${u} L ${p + W - 90} ${u} C ${p + W - 30} ${u} ${p + W - 14} ${u} ${p + W - 14} ${y - 4}`}
              fill="none"
              stroke={lc}
              strokeWidth={2.5}
            />
            {arrowHead(p + W - 14, y - 4, Math.PI / 2, lc)}
          </g>
        )
      }
      const x1 = x + 20,
        y1 = r < y ? y - 2 : y + H + 2
      const x2 = p + W - 30,
        y2 = r < y ? r + H + 6 : r - 6
      return (
        <g key={keyStr}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={lc} strokeWidth={2.5} />
          {arrowHead(x2, y2, Math.atan2(y2 - y1, x2 - x1), lc)}
        </g>
      )
    }

    if (y === r && txT === txN + 1) {
      const oy = kind === 'd' ? -13 : 0
      return (
        <g key={keyStr}>
          <line
            x1={x + W - 2}
            y1={y + H / 2 + oy}
            x2={p - 4}
            y2={y + H / 2 + oy}
            stroke={lc}
            strokeWidth={2.5}
          />
          {arrowHead(p - 4, y + H / 2 + oy, 0, lc)}
        </g>
      )
    }
    if (y === r && txT > txN) {
      const x1 = x + W - 20,
        y1 = y - 2,
        x2 = p + 22,
        y2 = y - 6
      return (
        <g key={keyStr}>
          <path
            d={`M ${x1} ${y1} C ${x + W + 10} ${y - 50} ${p - 20} ${y - 50} ${x2} ${y2}`}
            fill="none"
            stroke={lc}
            strokeWidth={2.5}
          />
          {arrowHead(x2, y2, Math.atan2(y2 - (y - 50), x2 - (p - 20)), lc)}
        </g>
      )
    }
    if (y === r && txT === txN - 1 && !circ) {
      return (
        <g key={keyStr}>
          <line x1={x - 3} y1={y + H / 2} x2={p + W + 3} y2={y + H / 2} stroke={lc} strokeWidth={2.5} />
          {arrowHead(p + W + 3, y + H / 2, Math.PI, lc)}
        </g>
      )
    }
    if (y === r) {
      const u = y + H + 42
      return (
        <g key={keyStr}>
          <path
            d={`M ${x + W - 24} ${y + H + 2} C ${x + W - 24} ${u} ${x + W - 60} ${u} ${x + W - 90} ${u} L ${p + 80} ${u} C ${p + 20} ${u} ${p + 14} ${u} ${p + 14} ${y + H + 6}`}
            fill="none"
            stroke={lc}
            strokeWidth={2.5}
          />
          {arrowHead(p + 14, y + H + 6, -Math.PI / 2, lc)}
        </g>
      )
    }
    const x1 = x + W - 26
    const y1 = r < y ? y - 2 : y + H + 2
    const x2 = p + (r < y ? (txT > txN ? 16 : txT === txN ? W - 50 : W - 30) : txT > txN ? 20 : W / 2)
    const y2 = r < y ? r + H + 6 : r - 6
    return (
      <g key={keyStr}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={lc} strokeWidth={2.5} />
        {arrowHead(x2, y2, Math.atan2(y2 - y1, x2 - x1), lc)}
      </g>
    )
  }

  return (
    <svg
      className="bt-svg"
      viewBox={`0 0 ${svgW} ${svgH}`}
      style={{ maxWidth: '100%' }}
      aria-hidden="true"
    >
      {nodes.map((nd) => {
        const x = X(nd)
        const y = Y(nd)
        const { fill, stroke, color } = cellColors(nd.cls || '')
        const cells: { o: number; w: number; t: string | number; z: number; mono?: boolean }[] =
          kind === 'd'
            ? [
                { o: 0, w: LW, t: adrStr(nd.prev), z: 16, mono: true },
                { o: LW, w: DW, t: nd.v, z: String(nd.v).length > 3 ? 19 : 26 },
                { o: LW + DW, w: LW, t: adrStr(nd.next), z: 16, mono: true },
              ]
            : kind === 'p'
              ? [
                  { o: 0, w: DW, t: nd.v, z: 26 },
                  { o: DW, w: 56, t: nd.pr ?? '', z: 22 },
                  { o: DW + 56, w: LW + 2, t: adrStr(nd.next), z: 16, mono: true },
                ]
              : [
                  { o: 0, w: DW, t: nd.v, z: 28 },
                  { o: DW, w: LW - 4, t: adrStr(nd.next), z: 16, mono: true },
                ]
        return (
          <g key={nd.id}>
            {cells.map((cell, ci) => (
              <g key={ci}>
                <rect
                  x={x + cell.o}
                  y={y}
                  width={cell.w}
                  height={H}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={2.3}
                  rx={4}
                />
                <text
                  x={x + cell.o + cell.w / 2}
                  y={y + (cell.mono ? 35 : 39)}
                  fontSize={cell.z}
                  fontWeight={cell.mono ? 600 : 700}
                  fontFamily={cell.mono ? 'Consolas, monospace' : undefined}
                  textAnchor="middle"
                  fill={cell.mono ? (cell.t === 'NULL' ? '#cf2f2a' : '#566173') : color}
                >
                  {cell.t}
                </text>
              </g>
            ))}
            <text
              x={x + W / 2}
              y={y + H + 19}
              fontSize={16}
              fontFamily="Consolas, monospace"
              textAnchor="middle"
              fill={nd.free ? '#cf2f2a' : '#566173'}
            >
              {nd.ad}
            </text>
            {nd.free && (
              <line
                x1={x - 4}
                y1={y + H + 4}
                x2={x + W + 4}
                y2={y - 4}
                stroke="#cf2f2a"
                strokeWidth={2.5}
              />
            )}
          </g>
        )
      })}

      {nodes.map((nd) => (
        <g key={`links-${nd.id}`}>
          {renderLink(nd, nd.next, false, `n-${nd.id}`)}
          {kind === 'd' && renderLink(nd, nd.prev, true, `p-${nd.id}`)}
        </g>
      ))}

      {Object.entries(ptrAt).map(([tid, names]) => {
        const nd = by[tid]
        const x = X(nd) + (kind === 'd' ? W / 2 : DW / 2)
        const y = Y(nd)
        return (
          <g key={`ptr-${tid}`}>
            <line x1={x} y1={y - 22} x2={x} y2={y - 4} stroke="#cf2f2a" strokeWidth={2.5} />
            {arrowHead(x, y - 4, Math.PI / 2, '#cf2f2a')}
            <text x={x} y={y - 27} fontSize={21} fontWeight={700} textAnchor="middle" fill="#cf2f2a">
              {names.join(' = ')}
            </text>
          </g>
        )
      })}

      {nul.length > 0 && (
        <text x={18} y={bot + 20} fontSize={21} fontWeight={700} fill="#cf2f2a">
          {nul.join(',   ')}
        </text>
      )}
    </svg>
  )
}

export function FigLView({
  state,
  head,
  circ = false,
}: {
  state: LState
  head: string | null
  circ?: boolean
}) {
  const c = state.pos ? Object.keys(state.pos) : chainL(state, head)
  const nodes: FigNode[] = Object.values(state.n).map((n) => {
    const i = c.indexOf(n.id)
    return {
      ...n,
      x: i >= 0 ? (state.pos ? state.pos[n.id] : i) : (state.lx[n.id] ?? 0),
      y: i >= 0 ? 0 : 1,
      cls: n.free ? '' : state.hl[n.id] || n.cls || '',
      lk: state.lk[n.id],
    }
  })
  const K = NK[state.kind]
  return (
    <ListFig
      nodes={nodes}
      kind={state.kind}
      ptr={{ ...state.ptr, ...state.tmp }}
      circ={circ}
      r1
      keep={!circ}
      minw={36 + (state.kind === 'd' ? 4 : 5) * (K[2] + K[3])}
    />
  )
}

export type ArgType = 'num' | 'letter'
export type OpSpec = Record<string, ArgType[]>
export type ParsedOp = { k: string; raw: string; args: (number | string)[] }

export function parseOps(spec: OpSpec, str: string, max = 12): ParsedOp[] {
  const parts = String(str)
    .split(/[,;\n]+/)
    .map((x) => x.trim())
    .filter(Boolean)
  if (!parts.length) throw Error('Write at least one step.')
  if (parts.length > max) throw Error(`Keep it to ${max} steps, so it fits in class.`)
  return parts.map((raw) => {
    const words = raw.split(/\s+/)
    const key = Object.keys(spec).find((q) => q.toLowerCase() === words[0].toLowerCase())
    if (!key) {
      throw Error(
        `"${words[0]}" is not a step here. Use: ${Object.keys(spec)
          .map((q) => `${q}${spec[q].map((a) => ' ' + a).join('')}`)
          .join(', ')}.`,
      )
    }
    const argTypes = spec[key]
    if (words.length - 1 !== argTypes.length) {
      throw Error(`Write it as "${key}${argTypes.map((a) => ' ' + a).join('')}".`)
    }
    const args = words.slice(1).map((x, i) => {
      if (argTypes[i] === 'letter') {
        if (!/^[A-Za-z]$/.test(x)) throw Error(`"${x}" should be one letter.`)
        return x.toUpperCase()
      }
      if (!/^-?\d{1,3}$/.test(x)) throw Error(`"${x}" should be a number up to 3 digits.`)
      return Number(x)
    })
    return { k: key, raw, args }
  })
}

export type EmitFn = (
  fn: string,
  hot: string | string[],
  note: Record<string, string | number | boolean>,
  say: string,
  calc?: string,
  c?: SayTone,
) => void

export function simulateLMachine({
  code,
  spec,
  init,
  ops,
  row,
  input,
}: {
  code: Record<string, string>
  spec: OpSpec
  init: () => LState
  ops: Record<string, (s: LState, args: (number | string)[], emit: EmitFn) => string | void>
  row: (s: LState, op: ParsedOp, res?: string) => string[]
  input: string
}) {
  const st = init()
  const before = cloneLState(st)
  const parsed = parseOps(spec, input)
  const frames: LFrame[] = []
  const rows: string[][] = []

  parsed.forEach((op, opIdx) => {
    const out: LFrame[] = []
    const emit: EmitFn = (fn, hot, note, say, calc = '', c = '') => {
      const hotArr = (Array.isArray(hot) ? hot : [hot]).map((h) => lineNo(code, fn, h))
      const noteMap: Record<number, string> = {}
      for (const [k, v] of Object.entries(note)) {
        noteMap[lineNo(code, fn, k)] = String(v)
      }
      out.push({
        fn,
        hot: hotArr,
        note: noteMap,
        say,
        calc,
        c,
        log: rows.length,
        opIdx,
        hint: out.length === 0 ? op.raw : 'next line of code',
        state: cloneLState(st),
      })
    }
    const res = ops[op.k](st, op.args, emit)
    rows.push(row(st, op, res ?? undefined))
    out.forEach((fr, k) => {
      fr.log = k === out.length - 1 ? rows.length : rows.length - 1
      frames.push(fr)
    })
  })

  return { before, parsed, frames, rows }
}
