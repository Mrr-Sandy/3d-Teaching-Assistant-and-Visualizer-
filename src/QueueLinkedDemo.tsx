import { boardNavigation } from './boardNavigation'
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Maximize2, Minimize2, Pause, Play, Presentation } from 'lucide-react'
import './basicTerminologyDemo.css'

const SLIDES = [
  { n: 'Idea', max: 4 },
  { n: 'Numerical', max: 0 },
  { n: 'Play', max: 0 },
  { n: 'Time: code', max: 5 },
  { n: 'Time: math', max: 6 },
  { n: 'Compare', max: 4 },
  { n: 'Program', max: 0 },
  { n: 'Exam', max: 2 },
]

const POOL = [2000, 3120, 1480, 4050, 2760, 3600, 1890, 4400, 2310, 3950, 1240, 4720]

const QL_CODE = {
  decl: `struct node {
  int data;
  struct node *next;
};
struct node *front = NULL, *rear = NULL;`,
  insert: `void insert(int x) {
  struct node *p;
  p = malloc(sizeof(struct node));
  if (p == NULL) return;
  p->data = x;
  p->next = NULL;
  if (rear == NULL)
    front = p;
  else
    rear->next = p;
  rear = p;
}`,
  del: `int del() {
  struct node *p = front;
  int x;
  if (front == NULL) {
    printf("Underflow\\n");
    return -1;
  }
  x = p->data;
  front = front->next;
  if (front == NULL) rear = NULL;
  free(p);
  return x;
}`,
}

const FULL_PROG = `#include <stdio.h>
#include <stdlib.h>
${QL_CODE.decl}
${QL_CODE.insert}
${QL_CODE.del}
int main() {
  insert(10); insert(20); insert(30);
  printf("%d ", del());
  printf("%d ", del());
  printf("%d ", del());
  del();
  insert(40);
  printf("%d", del());
  return 0;
}`

type QOp = { k: 'insert'; raw: string; arg: number } | { k: 'delete'; raw: string }

function parseQLOps(str: string): QOp[] {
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

type LNode = {
  id: string
  v: number | string
  ad: number
  next: string | null
  free?: boolean
}

type QLState = {
  n: Record<string, LNode>
  front: string | null
  rear: string | null
  tmp: Record<string, string | null>
  hl: Record<string, CellCls>
  lk: Record<string, boolean>
  lx: Record<string, number>
  c: number
}

type QLFrame = {
  fn: 'insert' | 'del'
  hot: number[]
  note: Record<number, string>
  say: string
  calc: string
  c: '' | 'red' | 'blu' | 'grn'
  log: number
  opIdx: number
  state: QLState
}

function lineNo(fn: 'insert' | 'del', sub: string): number {
  return QL_CODE[fn].split('\n').findIndex((l) => l.includes(sub))
}

function cloneQL(s: QLState): QLState {
  const n: Record<string, LNode> = {}
  for (const k in s.n) n[k] = { ...s.n[k] }
  return {
    n,
    front: s.front,
    rear: s.rear,
    tmp: { ...s.tmp },
    hl: { ...s.hl },
    lk: { ...s.lk },
    lx: { ...s.lx },
    c: s.c,
  }
}

function tidyQL(s: QLState) {
  for (const k in s.n) {
    if (s.n[k].free) delete s.n[k]
  }
  s.hl = {}
  s.lk = {}
  s.lx = {}
  s.tmp = {}
}

function chainQL(s: QLState): string[] {
  const out: string[] = []
  let h = s.front
  while (h && s.n[h] && !out.includes(h) && !s.n[h].free) {
    out.push(h)
    h = s.n[h].next
  }
  return out
}

function adrQL(s: QLState, id: string | null): string {
  return id === null ? 'NULL' : String(s.n[id]?.ad ?? '?')
}

function runQLOp(s: QLState, op: QOp, opIdx: number, rows: string[][], push: (fr: QLFrame) => void) {
  const temp: Array<Omit<QLFrame, 'log'>> = []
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
    temp.push({ fn, hot, note: N, say, calc, c, opIdx, state: cloneQL(s) })
  }

  tidyQL(s)
  if (op.k === 'insert') {
    const x = op.arg
    const id = 'n' + s.c
    const ad = POOL[s.c % 12] + Math.floor(s.c / 12) * 16
    s.c++
    const chLen = chainQL(s).length
    s.n[id] = { id, v: x, ad, next: null }
    s.lx[id] = chLen
    s.tmp = { p: id }
    s.hl = { [id]: 'b' }
    record(
      'insert',
      ['malloc', 'if (p ==', 'p->data', 'p->next'],
      { malloc: `p = ${ad}`, 'p->data': String(x), 'p->next': 'last one, so NULL' },
      `Make a new node with ${x}.`,
      'It will be the last node, so its next is NULL.',
      'blu',
    )

    if (!s.rear) {
      s.front = id
      record(
        'insert',
        ['if (rear', 'front = p'],
        { 'if (rear': 'true', 'front = p': String(ad) },
        'The queue was empty, so this is also the first node.',
        'front = p',
        'red',
      )
    } else {
      const oldRear = s.rear
      s.n[oldRear].next = id
      s.lk = { [oldRear]: true }
      record(
        'insert',
        ['if (rear', 'else', 'rear->next = p'],
        { 'if (rear': 'false', 'rear->next = p': String(ad) },
        'The old last node now points to the new node.',
        `rear->next = ${ad}`,
        'red',
      )
    }
    s.lk = {}
    s.rear = id
    s.tmp = {}
    s.hl = { [id]: 'g' }
    record('insert', 'rear = p', { 'rear = p': String(ad) }, 'Now rear stores the address of the new node.', '', 'grn')
    const vals = chainQL(s).map((cid) => s.n[cid].v)
    rows.push([op.raw, adrQL(s, s.front), adrQL(s, s.rear), vals.join(' ') || 'empty'])
    temp.forEach((tf, i) => push({ ...tf, log: i === temp.length - 1 ? rows.length : rows.length - 1 }))
  } else {
    const t = s.front
    record(
      'del',
      'if (front == NULL) {',
      { 'if (front == NULL) {': String(!t) },
      t ? 'First check: is the queue empty? No.' : 'front is NULL, so the queue is empty. This is underflow.',
      `front = ${adrQL(s, t)}`,
      t ? '' : 'red',
    )
    if (!t) {
      record('del', ['printf', 'return -1'], {}, 'There is nothing to remove, so we stop.', '', 'red')
      rows.push([`${op.raw} underflow`, adrQL(s, s.front), adrQL(s, s.rear), 'empty'])
      temp.forEach((tf, i) => push({ ...tf, log: i === temp.length - 1 ? rows.length : rows.length - 1 }))
      return
    }
    const x = s.n[t].v
    s.tmp = { p: t }
    s.hl = { [t]: 'r' }
    record('del', ['*p = front', 'x = p->data'], { 'x = p->data': `x = ${x}` }, `p stores the first node. Its value is ${x}.`, '', 'red')
    s.front = s.n[t].next
    const last = !s.front
    if (last) s.rear = null
    record(
      'del',
      ['front = front->next', 'rear = NULL'],
      { 'front = front->next': adrQL(s, s.front), 'rear = NULL': last ? 'yes, rear = NULL' : 'no' },
      'Now front moves to the next node.',
      last ? 'That was the only node, so rear also becomes NULL.' : '',
      'blu',
    )
    s.n[t].free = true
    s.lx[t] = 0
    s.tmp = {}
    record('del', ['free', 'return x'], { 'return x': String(x) }, 'The old node is out of the queue, so free its memory.', '', 'grn')
    const vals = chainQL(s).map((cid) => s.n[cid].v)
    rows.push([`${op.raw} gives ${x}`, adrQL(s, s.front), adrQL(s, s.rear), vals.join(' ') || 'empty'])
    temp.forEach((tf, i) => push({ ...tf, log: i === temp.length - 1 ? rows.length : rows.length - 1 }))
  }
}

function simulateQL(str: string) {
  const ops = parseQLOps(str)
  const s: QLState = { n: {}, front: null, rear: null, tmp: {}, hl: {}, lk: {}, lx: {}, c: 0 }
  const frames: QLFrame[] = []
  const rows: string[][] = []
  ops.forEach((op, idx) => runQLOp(s, op, idx, rows, (fr) => frames.push(fr)))
  return { ops, frames, rows }
}

function LinkedFig({ state }: { state: QLState }) {
  const ch = chainQL(state)
  const dw = 68
  const lw = 56
  const w = dw + lw
  const gap = 42
  const h = 56
  const topY = 50
  const rowGap = 132

  const nodes = Object.values(state.n).map((nd) => {
    const idx = ch.indexOf(nd.id)
    return {
      ...nd,
      x: idx >= 0 ? idx : state.lx[nd.id] ?? 0,
      y: idx >= 0 ? 0 : 1,
      cls: nd.free ? '' : state.hl[nd.id] || '',
      lkHot: Boolean(state.lk[nd.id]),
    }
  })

  const by: Record<string, (typeof nodes)[number]> = {}
  nodes.forEach((nd) => {
    by[nd.id] = nd
  })

  const mx = Math.max(2, ...nodes.map((nd) => nd.x))
  const my = Math.max(1, ...nodes.map((nd) => nd.y))
  const svgW = Math.max(18 * 2 + (mx + 1) * (w + gap) - gap + 10, 560)
  const bot = topY + my * rowGap + h + 28
  const svgH = bot + 34

  const ptrMap: Record<string, string[]> = {}
  const nullPtrs: string[] = []
  const allPtrs: Record<string, string | null> = { front: state.front, rear: state.rear, ...state.tmp }
  Object.entries(allPtrs).forEach(([name, tid]) => {
    if (!tid || !by[tid]) nullPtrs.push(`${name} = NULL`)
    else (ptrMap[tid] = ptrMap[tid] || []).push(name)
  })

  return (
    <svg className="bt-svg" viewBox={`0 0 ${svgW} ${svgH}`} style={{ maxWidth: 560 }} aria-hidden="true">
      {nodes.map((nd) => {
        const x = 18 + nd.x * (w + gap)
        const y = topY + nd.y * rowGap
        const nextAdr = nd.next === null ? 'NULL' : String(by[nd.next]?.ad ?? '?')
        const fill = nd.cls === 'r' ? '#fbdcd8' : nd.cls === 'g' ? '#d3ecdd' : nd.cls === 'b' ? '#dbe8fb' : '#fff'
        const stroke = nd.cls === 'r' ? '#cf2f2a' : nd.cls === 'g' ? '#14754a' : nd.cls === 'b' ? '#1a5cbf' : '#1d2740'
        const color = nd.cls === 'r' ? '#cf2f2a' : nd.cls === 'g' ? '#14754a' : nd.cls === 'b' ? '#1a5cbf' : '#1d2740'
        return (
          <g key={nd.id}>
            <rect x={x} y={y} width={dw} height={h} fill={fill} stroke={stroke} strokeWidth={2.2} rx={4} />
            <text x={x + dw / 2} y={y + 38} fontSize={28} fontWeight={700} textAnchor="middle" fill={color}>
              {nd.v}
            </text>
            <rect x={x + dw} y={y} width={lw} height={h} fill={fill} stroke={stroke} strokeWidth={2.2} rx={4} />
            <text
              x={x + dw + lw / 2}
              y={y + 34}
              fontSize={16}
              fontFamily="Consolas, monospace"
              textAnchor="middle"
              fill={nextAdr === 'NULL' ? '#cf2f2a' : '#566173'}
            >
              {nextAdr}
            </text>
            <text
              x={x + w / 2}
              y={y + h + 18}
              fontSize={16}
              fontFamily="Consolas, monospace"
              textAnchor="middle"
              fill={nd.free ? '#cf2f2a' : '#566173'}
            >
              {nd.ad}
            </text>
            {nd.free && <line x1={x - 4} y1={y + h + 4} x2={x + w + 4} y2={y - 4} stroke="#cf2f2a" strokeWidth={2.5} />}
          </g>
        )
      })}

      {nodes.map((nd) => {
        if (nd.free || !nd.next || !by[nd.next]) return null
        const t = by[nd.next]
        const x1 = 18 + nd.x * (w + gap)
        const y1 = topY + nd.y * rowGap
        const x2 = 18 + t.x * (w + gap)
        const y2 = topY + t.y * rowGap
        const lc = nd.lkHot ? '#cf2f2a' : '#1a5cbf'
        if (y1 === y2 && t.x === nd.x + 1) {
          return (
            <g key={`lk-${nd.id}`}>
              <line x1={x1 + w - 2} y1={y1 + h / 2} x2={x2 - 4} y2={y2 + h / 2} stroke={lc} strokeWidth={2.6} />
              <path
                d={`M ${x2 - 11} ${y2 + h / 2 - 5} L ${x2 - 3} ${y2 + h / 2} L ${x2 - 11} ${y2 + h / 2 + 5}`}
                fill="none"
                stroke={lc}
                strokeWidth={2.6}
              />
            </g>
          )
        }
        return (
          <g key={`lk-${nd.id}`}>
            <line
              x1={x1 + w - 20}
              y1={y1 > y2 ? y1 - 2 : y1 + h + 2}
              x2={x2 + 18}
              y2={y1 > y2 ? y2 + h + 6 : y2 - 6}
              stroke={lc}
              strokeWidth={2.6}
            />
          </g>
        )
      })}

      {Object.entries(ptrMap).map(([tid, names]) => {
        const nd = by[tid]
        const x = 18 + nd.x * (w + gap) + dw / 2
        const y = topY + nd.y * rowGap
        return (
          <g key={`ptr-${tid}`}>
            <line x1={x} y1={y - 22} x2={x} y2={y - 4} stroke="#cf2f2a" strokeWidth={2.5} />
            <path d={`M ${x - 6} ${y - 11} L ${x} ${y - 3} L ${x + 6} ${y - 11}`} fill="none" stroke="#cf2f2a" strokeWidth={2.5} />
            <text x={x} y={y - 26} fontSize={22} fontWeight={700} textAnchor="middle" fill="#cf2f2a">
              {names.join(' = ')}
            </text>
          </g>
        )
      })}

      {nullPtrs.length > 0 && (
        <text x={18} y={bot + 18} fontSize={22} fontWeight={700} fill="#cf2f2a">
          {nullPtrs.join(',   ')}
        </text>
      )}
    </svg>
  )
}

function IdeaPic() {
  const s: QLState = {
    n: {
      a: { id: 'a', v: 10, ad: 2000, next: 'b' },
      b: { id: 'b', v: 20, ad: 3120, next: 'c' },
      c: { id: 'c', v: 30, ad: 1480, next: null },
    },
    front: 'a',
    rear: 'c',
    tmp: {},
    hl: { a: 'r', c: 'g' },
    lk: {},
    lx: {},
    c: 3,
  }
  return <LinkedFig state={s} />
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

export function QueueLinkedDemo({
  isFullscreen,
  onToggleFullscreen,
  onSwitchToClassic,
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

  const [numStr, setNumStr] = useState('insert 10, insert 20, insert 30, delete, delete, delete, delete')
  const [askOpen, setAskOpen] = useState(false)
  const [askInput, setAskInput] = useState('')
  const [askErr, setAskErr] = useState('')

  const [playVal, setPlayVal] = useState('25')
  const [playState, setPlayState] = useState<QLState>(() => {
    const s: QLState = { n: {}, front: null, rear: null, tmp: {}, hl: {}, lk: {}, lx: {}, c: 0 }
    const rows: string[][] = []
    parseQLOps('insert 10, insert 20, insert 30').forEach((op, i) => runQLOp(s, op, i, rows, () => {}))
    tidyQL(s)
    return s
  })
  const [playQueue, setPlayQueue] = useState<QLFrame[]>([])
  const [playCur, setPlayCur] = useState<QLFrame | null>(null)

  const numSim = useMemo(() => simulateQL(numStr), [numStr])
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
      const op = parseQLOps(cmd)[0]
      const base = playQueue.length ? cloneQL(playQueue[playQueue.length - 1].state) : cloneQL(playState)
      const frames: QLFrame[] = []
      const rows: string[][] = []
      runQLOp(base, op, 0, rows, (fr) => frames.push(fr))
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
    <div className="bt-demo" role="region" aria-label="Queue using linked list classroom lesson">
      <div className="bt-head">
        {onSwitchPart && (
          <div className="bt-part-switch" role="group" aria-label="Queue representation">
            <button type="button" aria-pressed="false" onClick={() => onSwitchPart('array')}>
              Array
            </button>
            <button type="button" aria-pressed="true">
              Linked list
            </button>
          </div>
        )}
        <div className="bt-tabs" role="tablist" aria-label="Queue using linked list slides">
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
              <h2>A queue made of nodes</h2>
              <div className={`bt-point ${step >= 0 ? 'in' : ''}`}>
                A queue can also be made with nodes. Each node has data and next, the same as in the linked stack.
              </div>
              <div className={`bt-point ${step >= 1 ? 'in' : ''}`}>
                A stack works at one end, so one pointer was enough. A queue works at two ends, so we keep two
                pointers: <b className="blu">front</b> for the first node and <b className="blu">rear</b> for the last
                node.
              </div>
              <div className={`bt-point ${step >= 2 ? 'in' : ''}`}>
                We insert a new node after <b className="grn">rear</b>, and we delete the node at{' '}
                <b className="red">front</b>.
              </div>
              <div className={`bt-point ${step >= 3 ? 'in' : ''}`}>
                Without rear, we would have to go through all n nodes to find the end before every insert. That takes{' '}
                <b className="red">O(n)</b>. With rear, it takes only <b className="grn">O(1)</b>.
              </div>
              <div className={`bt-point ${step >= 4 ? 'in' : ''}`}>
                There is no fixed size, and a deleted node is freed. So no space is wasted, as it was in the array
                queue.
              </div>
            </div>
            <div className="bt-fig">
              <IdeaPic />
            </div>
          </div>
        )}

        {slide === 1 && (
          <div className="bt-run-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="bt-run-meta">
                <b>Do these:</b>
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
                {curNum ? curNum.say : 'front and rear both are NULL: empty.'}
              </div>
              {curNum?.calc && <div className="bt-calc">{curNum.calc}</div>}
              <div className="bt-fl2">
                <div className="bt-fig" style={{ padding: 10 }}>
                  <LinkedFig
                    state={
                      curNum
                        ? curNum.state
                        : { n: {}, front: null, rear: null, tmp: {}, hl: {}, lk: {}, lx: {}, c: 0 }
                    }
                  />
                </div>
                <div className="bt-log">
                  <table className="bt-table sm">
                    <thead>
                      <tr>
                        <th>Step</th>
                        <th>front has</th>
                        <th>rear has</th>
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
                    code={QL_CODE[fn]}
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
                <LinkedFig state={playState} />
              </div>
            </div>
            <div className="bt-run-right">
              <span className="bt-tag">C code, running</span>
              <CodeBox
                code={QL_CODE[playCur?.fn ?? 'insert']}
                seen={new Set()}
                hot={playCur?.hot ?? []}
                note={playCur?.note ?? {}}
                all
              />
            </div>
          </div>
        )}

        {slide === 3 && (
          <div className="bt-run-grid">
            <div>
              <span className="bt-tag">How many times does each line run?</span>
              {(() => {
                const lines = QL_CODE.insert.split('\n')
                const note: Record<number, string> = {}
                if (step >= 1) {
                  lines.forEach((l, i) => {
                    if (!/^\s*[{}]*\s*$/.test(l) && i && !/else/.test(l)) note[i] = '1'
                  })
                }
                return <CodeBox code={QL_CODE.insert} seen={new Set()} hot={[]} note={note} all />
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
                    ['Insert', 'rear already has the address of the last node.', 'O(1)'],
                    ['Delete', 'front already has the address of the first node.', 'O(1)'],
                    ['Insert without rear', 'We must go through all the nodes to find the end.', 'O(n)'],
                    ['Space', 'There are n nodes.', 'O(n)'],
                    ['Extra space', 'One insert makes only one node.', 'O(1)'],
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

        {slide === 4 && (
          <div className="bt-grid">
            <div>
              <span className="bt-tag">1. Time for one step</span>
              <div className={`bt-point ${step >= 0 ? 'in' : ''}`}>
                With rear, one insert does the same small work every time. So <b className="red">T = O(1)</b>.
              </div>
              {step >= 1 && (
                <div>
                  <span className="bt-tag">2. Make the recurrence</span>
                  <div className="bt-point in">
                    Without rear, we go node by node to find the end. After 1 node, n-1 nodes are left.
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
                  So insert takes O(n) without rear and O(1) with rear. One extra pointer saves all this work.
                </div>
              )}
              {step >= 6 && (
                <div>
                  <span className="bt-tag">5. Space</span>
                  <div className="bt-point in">For n items we need n nodes, so space is O(n).</div>
                </div>
              )}
            </div>
          </div>
        )}

        {slide === 5 && (
          <div>
            <h2>Queue: array or linked list?</h2>
            <table className="bt-table">
              <thead>
                <tr>
                  <th>Point</th>
                  <th>Array</th>
                  <th>Linked list</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Size', 'fixed when we write MAX', 'grows when a new item comes'],
                  ['After a delete', 'the box stays empty and is wasted', 'the node is freed, so nothing is wasted'],
                  ['Memory', 'stores only the data', 'stores the data and one address in every node'],
                  ['Empty queue', 'front = -1 or front > rear', 'front = NULL'],
                  ['Insert and delete', <b key="a" className="red">O(1)</b>, <b key="l" className="red">O(1)</b>],
                ].map((r, i) => (
                  <tr key={String(r[0])} className={`bt-row ${step >= i ? 'in' : ''}`}>
                    <td className="b">{r[0]}</td>
                    <td>{r[1]}</td>
                    <td>{r[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
                Output: <code>10 20 30 Underflow 40</code>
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
                In linked representation, a queue is a singly linked list with two pointers. front points to the first
                node and rear points to the last node.
              </div>
              <div className={`bt-exam-block ${step >= 1 ? 'in' : ''}`}>
                <span className="bt-tag">Points to write</span>
                <ul>
                  <li>Insert: make a node p with next = NULL, then rear-&gt;next = p, then rear = p.</li>
                  <li>For the first insert, front and rear both store the address of p.</li>
                  <li>Delete: p = front, then front = front-&gt;next, then free(p).</li>
                  <li>
                    When the last node is deleted, set rear = NULL also. Otherwise rear has the address of freed memory.
                  </li>
                  <li>Insert and delete take O(1) time.</li>
                </ul>
              </div>
            </div>
            <div className={`bt-exam-side bt-exam-block ${step >= 2 ? 'in' : ''}`}>
              <span className="bt-tag">Practice questions</span>
              <ol>
                <li>Write C functions to insert and delete in a linked queue.</li>
                <li>Why do we keep both front and rear?</li>
                <li>What happens if we forget rear = NULL after deleting the last node?</li>
                <li>Compare array and linked representation of a queue.</li>
                <li>Draw the linked queue after insert 4, insert 8, delete, insert 6.</li>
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
              : 'End of Queue using linked list'}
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
                simulateQL(v)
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
