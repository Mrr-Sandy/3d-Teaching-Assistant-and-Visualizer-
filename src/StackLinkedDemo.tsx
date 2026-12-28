import { boardNavigation } from './boardNavigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Copy, Pause, Play } from 'lucide-react'
import { DemoControlsShutter, type DemoControlProps } from './DemoControlsShutter'
import { StackLinkedExplainerVideo } from './StackLinkedExplainerVideo'
import { StackNodeExplainerVideo } from './StackNodeExplainerVideo'
import { StackLinkedTimeExplainerVideo } from './StackLinkedTimeExplainerVideo'
import { StackCompareExplainerVideo } from './StackCompareExplainerVideo'
import { StackLinkedProgramExplainerVideo } from './StackLinkedProgramExplainerVideo'
import './basicTerminologyDemo.css'

type CellCls = 'r' | 'g' | 'b'
type LNode = {
  id: string
  v: string | number
  ad: number
  next: string | null
  cls?: CellCls
  free?: boolean
  lk?: boolean
  x: number
  y: number
}
type StackOp = { k: 'push' | 'pop'; raw: string; arg?: number }
type SimFrame = {
  fn: 'push' | 'pop'
  hot: number[]
  note: Partial<Record<number, string>>
  say: string
  calc: string
  tone?: 'red' | 'blu' | 'grn'
  nodes: LNode[]
  ptr: Record<string, string | null>
  log: number
  opIdx: number
  hint: string
}

const POOL = [2000, 3120, 1480, 4050, 2760, 3600, 1890, 4400, 2310, 3950, 1240, 4720]

const SLIDES = [
  { id: 'll', tab: 'Linked list', max: 4, hint: (s: number) => ['store them anywhere', 'how to find the next one', 'where the list ends', 'definition'][s] ?? '' },
  { id: 'node', tab: 'Node', max: 4, hint: (s: number) => ['write it in C', 'make a node', 'top', 'why the first node'][s] ?? '' },
  { id: 'num', tab: 'Numerical', max: 0, hint: () => 'next step' },
  { id: 'play', tab: 'Play', max: 0, hint: () => '' },
  { id: 'tcode', tab: 'Time: code', max: 5, hint: (s: number) => ['Push', 'Pop', 'Print all', 'Space', 'Extra space'][s] ?? '' },
  { id: 'tmath', tab: 'Time: math', max: 6, hint: (s: number) => ['make the recurrence', 'find a, b and p', 'master theorem', 'put the values', 'what it means', 'space'][s] ?? '' },
  { id: 'cmp', tab: 'Compare', max: 0, hint: () => '' },
  { id: 'prog', tab: 'Program', max: 0, hint: () => '' },
  { id: 'exam', tab: 'Exam', max: 2, hint: (s: number) => ['points to write', 'practice questions'][s] ?? '' },
]

const STACK_CODE: Record<'push' | 'pop', string[]> = {
  push: [
    'void push(int x) {',
    '  struct node *p;',
    '  p = malloc(sizeof(struct node));',
    '  if (p == NULL) return;',
    '  p->data = x;',
    '  p->next = top;',
    '  top = p;',
    '}',
  ],
  pop: [
    'int pop() {',
    '  struct node *p = top;',
    '  int x;',
    '  if (top == NULL) {',
    '    printf("Underflow\\n");',
    '    return -1;',
    '  }',
    '  x = p->data;',
    '  top = top->next;',
    '  free(p);',
    '  return x;',
    '}',
  ],
}

const FULL_PROGRAM = `#include <stdio.h>
#include <stdlib.h>
struct node {
  int data;
  struct node *next;
};
struct node *top = NULL;
void push(int x) {
  struct node *p;
  p = malloc(sizeof(struct node));
  if (p == NULL) return;
  p->data = x;
  p->next = top;
  top = p;
}
int pop() {
  struct node *p = top;
  int x;
  if (top == NULL) {
    printf("Underflow\\n");
    return -1;
  }
  x = p->data;
  top = top->next;
  free(p);
  return x;
}
int main() {
  pop();
  push(10); push(20); push(30);
  printf("%d ", pop());
  printf("%d ", pop());
  push(40);
  printf("%d", pop());
  return 0;
}`

function FarFig({ step }: { step: number }) {
  const boxes: [number, number, string, string, CellCls][] = [
    [40, 40, 'Notes', '2000', 'r'],
    [330, 190, 'Unit 1', '3120', 'b'],
    [560, 50, 'Stack', '1480', 'g'],
  ]
  return (
    <svg viewBox="0 0 760 300" className="bt-svg" role="img" aria-label="Scattered nodes in memory">
      {boxes.map(([x, y, label, ad, cls]) => {
        const boxCls =
          step >= 2
            ? cls === 'r'
              ? 'bt-box bt-box-red'
              : cls === 'b'
                ? 'bt-box bt-box-blu'
                : 'bt-box bt-box-grn'
            : 'bt-box'
        return (
          <g key={label}>
            <rect x={x} y={y} width="150" height="66" rx="8" className={boxCls} />
            <text x={x + 75} y={y + 42} textAnchor="middle" className="bt-val">
              {label}
            </text>
            <text x={x + 75} y={y + 90} textAnchor="middle" className="bt-idx">
              {ad}
            </text>
          </g>
        )
      })}
      {step >= 2 && (
        <g>
          <path d="M 192 80 C 280 80, 300 200, 326 218" fill="none" stroke="#cf2f2a" strokeWidth="2.8" />
          <path d="M 314 218 L 327 219 L 320 208" fill="none" stroke="#cf2f2a" strokeWidth="2.8" />
          <path d="M 482 218 C 560 218, 620 190, 630 152" fill="none" stroke="#1a5cbf" strokeWidth="2.8" />
          <path d="M 622 160 L 631 150 L 634 163" fill="none" stroke="#1a5cbf" strokeWidth="2.8" />
        </g>
      )}
      {step >= 3 && (
        <text x="660" y="32" textAnchor="middle" className="bt-ptr-txt">
          NULL: the end
        </text>
      )}
    </svg>
  )
}

function LinkedFig({
  nodes,
  ptr,
}: {
  nodes: LNode[]
  ptr: Record<string, string | null>
}) {
  const dw = 74
  const lw = 58
  const w = dw + lw
  const gap = 44
  const h = 58
  const rowGap = 136
  const topY = 52
  const by: Record<string, LNode> = {}
  nodes.forEach((n) => {
    by[n.id] = n
  })
  const maxX = Math.max(3, ...nodes.map((n) => n.x))
  const totalW = Math.max(580, 36 + (maxX + 1) * (w + gap))
  const bot = topY + rowGap + h + 32

  const adrText = (id: string | null | undefined) => {
    if (id === null) return 'NULL'
    if (id === undefined || !by[id]) return '?'
    return String(by[id].ad)
  }

  const ptrMap: Record<string, string[]> = {}
  const nullPtrs: string[] = []
  Object.entries(ptr).forEach(([name, target]) => {
    if (!target || !by[target]) nullPtrs.push(`${name} = NULL`)
    else (ptrMap[target] = ptrMap[target] || []).push(name)
  })

  return (
    <svg viewBox={`0 0 ${totalW} ${bot + 34}`} className="bt-svg" role="img" aria-label="Linked stack diagram">
      {nodes.map((n) => {
        const x = 18 + n.x * (w + gap)
        const y = topY + n.y * rowGap
        const c = n.free
          ? 'bt-box'
          : n.cls === 'r'
            ? 'bt-box bt-box-red'
            : n.cls === 'g'
              ? 'bt-box bt-box-grn'
              : n.cls === 'b'
                ? 'bt-box bt-box-blu'
                : 'bt-box'
        const tc = n.free ? '' : n.cls === 'r' ? 'red' : n.cls === 'g' ? 'grn' : n.cls === 'b' ? 'blu' : ''
        const nextStr = adrText(n.next)
        return (
          <g key={n.id}>
            <rect x={x} y={y} width={dw} height={h} rx="6" className={c} />
            <rect x={x + dw} y={y} width={lw} height={h} rx="6" className={c} />
            {n.v !== '' && (
              <text x={x + dw / 2} y={y + 39} textAnchor="middle" className={`bt-val ${tc}`}>
                {n.v}
              </text>
            )}
            <text
              x={x + dw + lw / 2}
              y={y + 36}
              textAnchor="middle"
              className={`bt-idx ${nextStr === 'NULL' ? 'red' : ''}`}
            >
              {nextStr}
            </text>
            <text x={x + w / 2} y={y + h + 20} textAnchor="middle" className={`bt-idx ${n.free ? 'red' : ''}`}>
              {n.ad}
            </text>
            {n.free && (
              <line
                x1={x - 4}
                y1={y + h + 4}
                x2={x + w + 4}
                y2={y - 4}
                stroke="#cf2f2a"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}
          </g>
        )
      })}

      {nodes.map((n) => {
        if (n.free || !n.next || !by[n.next]) return null
        const t = by[n.next]
        const x1 = 18 + n.x * (w + gap)
        const y1 = topY + n.y * rowGap
        const x2 = 18 + t.x * (w + gap)
        const y2 = topY + t.y * rowGap
        const stroke = n.lk ? '#cf2f2a' : '#1a5cbf'
        if (y1 === y2 && t.x === n.x + 1) {
          return (
            <g key={`lk-${n.id}`}>
              <line x1={x1 + w - 2} y1={y1 + h / 2} x2={x2 - 4} y2={y2 + h / 2} stroke={stroke} strokeWidth="2.6" />
              <path
                d={`M ${x2 - 11} ${y2 + h / 2 - 5} L ${x2 - 3} ${y2 + h / 2} L ${x2 - 11} ${y2 + h / 2 + 5}`}
                fill="none"
                stroke={stroke}
                strokeWidth="2.6"
              />
            </g>
          )
        }
        return (
          <g key={`lk-${n.id}`}>
            <line
              x1={x1 + w - 24}
              y1={y1 > y2 ? y1 - 2 : y1 + h + 2}
              x2={x2 + 20}
              y2={y1 > y2 ? y2 + h + 6 : y2 - 6}
              stroke={stroke}
              strokeWidth="2.6"
            />
            <path
              d={
                y1 > y2
                  ? `M ${x2 + 14} ${y2 + h + 13} L ${x2 + 20} ${y2 + h + 5} L ${x2 + 26} ${y2 + h + 13}`
                  : `M ${x2 + 14} ${y2 - 13} L ${x2 + 20} ${y2 - 5} L ${x2 + 26} ${y2 - 13}`
              }
              fill="none"
              stroke={stroke}
              strokeWidth="2.6"
            />
          </g>
        )
      })}

      {Object.entries(ptrMap).map(([targetId, names]) => {
        const n = by[targetId]
        const x = 18 + n.x * (w + gap) + dw / 2
        const y = topY + n.y * rowGap
        return (
          <g key={`ptr-${targetId}`}>
            <line x1={x} y1={y - 24} x2={x} y2={y - 4} stroke="#cf2f2a" strokeWidth="2.6" />
            <path d={`M ${x - 6} ${y - 11} L ${x} ${y - 3} L ${x + 6} ${y - 11}`} fill="none" stroke="#cf2f2a" strokeWidth="2.6" />
            <text x={x} y={y - 28} textAnchor="middle" className="bt-ptr-txt">
              {names.join(' = ')}
            </text>
          </g>
        )
      })}

      {nullPtrs.length > 0 && (
        <text x="18" y={bot + 20} textAnchor="start" className="bt-ptr-txt">
          {nullPtrs.join(',   ')}
        </text>
      )}
    </svg>
  )
}

function parseLinkedOps(str: string): StackOp[] {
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
    if (cmd === 'pop') {
      if (words.length !== 1) throw new Error('Write it as "pop".')
      return { k: 'pop', raw }
    }
    throw new Error(`"${words[0]}" is not a step here. Use: push num, pop.`)
  })
}

type MachineState = {
  nodes: Record<string, { id: string; v: string | number; ad: number; next: string | null; free?: boolean }>
  top: string | null
  tmp: Record<string, string | null>
  hl: Record<string, CellCls>
  lk: Record<string, boolean>
  lx: Record<string, number>
  c: number
}

function chainIds(st: MachineState): string[] {
  const out: string[] = []
  let h = st.top
  while (h && st.nodes[h] && !out.includes(h) && !st.nodes[h].free) {
    out.push(h)
    h = st.nodes[h].next
  }
  return out
}

function snapshotNodes(st: MachineState): LNode[] {
  const chain = chainIds(st)
  return Object.values(st.nodes).map((n) => {
    const i = chain.indexOf(n.id)
    return {
      id: n.id,
      v: n.v,
      ad: n.ad,
      next: n.next,
      cls: st.hl[n.id],
      free: n.free,
      lk: st.lk[n.id],
      x: i >= 0 ? i : st.lx[n.id] ?? 0,
      y: i >= 0 ? 0 : 1,
    }
  })
}

function tidyMachine(st: MachineState) {
  for (const k of Object.keys(st.nodes)) {
    if (st.nodes[k].free) delete st.nodes[k]
  }
  st.hl = {}
  st.lk = {}
  st.lx = {}
  st.tmp = {}
}

function runLinkedOp(
  st: MachineState,
  op: StackOp,
  opIdx: number,
  rowCountAfter: number,
): { frames: SimFrame[]; row: [string, string, string] } {
  const frames: SimFrame[] = []
  const pushF = (
    fn: 'push' | 'pop',
    hot: number[],
    note: Partial<Record<number, string>>,
    say: string,
    calc: string,
    tone?: 'red' | 'blu' | 'grn',
  ) => {
    frames.push({
      fn,
      hot,
      note,
      say,
      calc,
      tone,
      nodes: snapshotNodes(st),
      ptr: { top: st.top, ...st.tmp },
      log: rowCountAfter - 1,
      opIdx,
      hint: frames.length === 0 ? op.raw : 'next line of code',
    })
  }

  let res = ''
  if (op.k === 'push') {
    tidyMachine(st)
    const id = 'n' + st.c
    const ad = POOL[st.c % POOL.length] + Math.floor(st.c / POOL.length) * 16
    st.c += 1
    st.nodes[id] = { id, v: '', ad, next: null }
    st.lx[id] = 0
    st.tmp = { p: id }
    st.hl = { [id]: 'b' }
    pushF(
      'push',
      [2, 3],
      { 2: `p = ${ad}` },
      'Ask for memory for one new node.',
      `malloc gives a free place at address ${ad}.`,
      'blu',
    )
    const x = op.arg ?? 0
    st.nodes[id].v = x
    pushF('push', [4], { 4: String(x) }, `Store ${x} in the data part.`, '')
    st.nodes[id].next = st.top
    st.lk = { [id]: true }
    const oldAdr = st.top && st.nodes[st.top] ? String(st.nodes[st.top].ad) : 'NULL'
    pushF(
      'push',
      [5],
      { 5: oldAdr },
      'Its next stores the address of the old top node.',
      `p->next = ${oldAdr}`,
      'red',
    )
    st.top = id
    st.lk = {}
    st.tmp = {}
    st.hl = { [id]: 'g' }
    pushF(
      'push',
      [6],
      { 6: `top = ${ad}` },
      'Now top stores the address of the new node.',
      st.c === 1 ? '' : 'We did not move any other node.',
      'grn',
    )
  } else {
    tidyMachine(st)
    const t = st.top
    pushF(
      'pop',
      [3],
      { 3: t ? 'not NULL' : 'NULL, true' },
      t ? 'First check: is the stack empty? No.' : 'top is NULL, so the stack is empty. This is underflow.',
      `top = ${t && st.nodes[t] ? st.nodes[t].ad : 'NULL'}`,
      t ? undefined : 'red',
    )
    if (!t) {
      pushF('pop', [4, 5], {}, 'There is nothing to remove, so we stop.', '', 'red')
      res = 'underflow'
    } else {
      const x = st.nodes[t].v
      st.tmp = { p: t }
      st.hl = { [t]: 'r' }
      pushF(
        'pop',
        [1, 7],
        { 1: `p = ${st.nodes[t].ad}`, 7: `x = ${x}` },
        `p stores the first node. Its value is ${x}.`,
        '',
        'red',
      )
      st.top = st.nodes[t].next
      pushF(
        'pop',
        [8],
        { 8: `top = ${st.top && st.nodes[st.top] ? st.nodes[st.top].ad : 'NULL'}` },
        'Now top moves to the next node.',
        `top = ${st.top && st.nodes[st.top] ? st.nodes[st.top].ad : 'NULL'}`,
        'blu',
      )
      st.nodes[t].free = true
      st.lx[t] = 0
      st.tmp = {}
      pushF(
        'pop',
        [9, 10],
        { 9: 'memory given back', 10: String(x) },
        'The old node is out of the list, so free its memory.',
        '',
        'grn',
      )
      res = `gives ${x}`
    }
  }

  if (frames.length) frames[frames.length - 1].log = rowCountAfter
  const vals = chainIds(st).map((id) => st.nodes[id].v)
  const topAdr = st.top && st.nodes[st.top] ? String(st.nodes[st.top].ad) : 'NULL'
  return {
    frames,
    row: [`${op.raw}${res ? ` (${res})` : ''}`, topAdr, vals.length ? vals.join(' ') : 'empty'],
  }
}

export function StackLinkedDemo({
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

  // Numerical
  const [opsText, setOpsText] = useState('pop, push 10, push 20, push 30, pop')
  const [opsModal, setOpsModal] = useState(false)
  const [opsDraft, setOpsDraft] = useState(opsText)
  const [opsErr, setOpsErr] = useState('')

  // Play
  const playMachineRef = useRef<MachineState | null>(null)
  if (!playMachineRef.current) {
    const init: MachineState = { nodes: {}, top: null, tmp: {}, hl: {}, lk: {}, lx: {}, c: 0 }
    parseLinkedOps('push 10, push 20, push 30').forEach((op, idx) => runLinkedOp(init, op, idx, idx + 1))
    tidyMachine(init)
    playMachineRef.current = init
  }
  const [playView, setPlayView] = useState<{
    nodes: LNode[]
    ptr: Record<string, string | null>
    fn: 'push' | 'pop'
    hot: number[]
    note: Partial<Record<number, string>>
    say: string
    calc: string
    tone?: 'red' | 'blu' | 'grn'
  }>(() => ({
    nodes: snapshotNodes(playMachineRef.current!),
    ptr: { top: playMachineRef.current!.top },
    fn: 'push',
    hot: [],
    note: {},
    say: 'Press a button and watch the code run.',
    calc: '\u00a0',
  }))
  const [playVal, setPlayVal] = useState('25')
  const playTimerRef = useRef<number | null>(null)

  const numSim = useMemo(() => {
    const ops = parseLinkedOps(opsText)
    const st: MachineState = { nodes: {}, top: null, tmp: {}, hl: {}, lk: {}, lx: {}, c: 0 }
    const frames: SimFrame[] = []
    const rows: [string, string, string][] = []
    ops.forEach((op, idx) => {
      const { frames: f, row } = runLinkedOp(st, op, idx, rows.length + 1)
      rows.push(row)
      frames.push(...f)
    })
    return { ops, frames, rows }
  }, [opsText])

  const slide = SLIDES[slideIdx]
  const hasVideo = slide.id === 'll' || slide.id === 'node' || slide.id === 'tcode' || slide.id === 'cmp' || slide.id === 'prog'
  const isRun = !showVideo && slide.id === 'num'
  const slideMax = slide.id === 'num' ? numSim.frames.length : slide.max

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
      if (opsModal) return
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
    const machine = playMachineRef.current!
    const { frames } = runLinkedOp(machine, op, 0, 1)
    let idx = 0
    const tick = () => {
      const fr = frames[idx]
      if (!fr) return
      setPlayView({
        nodes: fr.nodes,
        ptr: fr.ptr,
        fn: fr.fn,
        hot: fr.hot,
        note: fr.note,
        say: fr.say,
        calc: fr.calc,
        tone: fr.tone,
      })
      idx += 1
      if (idx < frames.length) {
        playTimerRef.current = window.setTimeout(tick, 950)
      }
    }
    tick()
  }

  function applyOps(e: React.FormEvent) {
    e.preventDefault()
    try {
      parseLinkedOps(opsDraft)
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
    <div className="bt-demo" role="region" aria-label="Stack using linked list classroom lesson">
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
        {slide.id === 'll' &&
          (showVideo ? (
            <StackLinkedExplainerVideo />
          ) : (
            <div className="bt-grid">
              <div>
                <h2>First, what is a linked list?</h2>
                {renderPoints([
                  <>An array needs all its boxes side by side. But free memory may be in small pieces at different places. Then we cannot make a big array.</>,
                  <>So we store each item wherever there is free space, like your folders saved at different places on a computer.</>,
                  <>
                    Now the items are not side by side, so how do we find the next one? Each item also stores the <b className="red">address of the next item</b>.
                  </>,
                  <>
                    The last item has no next item, so it stores <b className="red">NULL</b>. When we see NULL, we know that the list is over.
                  </>,
                  <>
                    This is a <b className="red">linked list</b>: a linear list of nodes, where each node stores data and the address of the next node.
                  </>,
                ])}
              </div>
              <div className="bt-fig-area">
                <FarFig step={step} />
              </div>
            </div>
          ))}

        {slide.id === 'node' &&
          (showVideo ? (
            <StackNodeExplainerVideo />
          ) : (
            <div className="bt-grid">
            <div>
              <h2>What is inside a node?</h2>
              {renderPoints([
                <>
                  A node has two parts. <b className="grn">data</b> stores the value. <b className="blu">next</b> stores the address of the next node.
                </>,
                <>
                  In C we write it as a structure:<br />
                  <code>{'struct node { int data; struct node *next; };'}</code>
                </>,
                <>We do not make all the nodes at the start. When a new item comes, malloc gives us memory for one node.</>,
                <>
                  For a stack, the pointer <b className="red">top</b> stores the address of the first node. From there we can reach all the other nodes.
                </>,
                <>
                  We push and pop at the first node, because top already has its address. At the last node, we would have to go through the whole list every time.
                </>,
              ])}
            </div>
            <div className="bt-fig-area">
              {step < 3 ? (
                <svg viewBox="0 0 540 210" className="bt-svg" role="img" aria-label="Single node anatomy">
                  <text x="175" y="38" textAnchor="middle" className="bt-node-txt grn">data</text>
                  <text x="345" y="38" textAnchor="middle" className="bt-node-txt blu">next</text>
                  <rect x="90" y="54" width="170" height="86" rx="8" className="bt-box bt-box-grn" />
                  <rect x="260" y="54" width="170" height="86" rx="8" className="bt-box bt-box-blu" />
                  <text x="175" y="108" textAnchor="middle" className="bt-val grn">30</text>
                  <text x="345" y="106" textAnchor="middle" className="bt-idx blu" style={{ fontSize: 22 }}>
                    3120
                  </text>
                  <text x="260" y="172" textAnchor="middle" className="bt-idx">
                    address of this node: 1480
                  </text>
                </svg>
              ) : (
                <LinkedFig
                  nodes={[
                    { id: 'a', v: 30, ad: 1480, next: 'b', cls: 'g', x: 0, y: 0 },
                    { id: 'b', v: 20, ad: 3120, next: 'c', x: 1, y: 0 },
                    { id: 'c', v: 10, ad: 2000, next: null, x: 2, y: 0 },
                  ]}
                  ptr={{ top: 'a' }}
                />
              )}
            </div>
          </div>
          ))}

        {slide.id === 'num' && (
          <div className="bt-run-grid">
            <div className="bt-run-left">
              <div className="bt-run-meta">
                <span><b>Do these:</b></span>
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
                {curNum ? curNum.say : 'top = NULL means the stack is empty.'}
              </div>
              <div className="bt-run-calc">{curNum?.calc ?? '\u00a0'}</div>
              <div className="bt-fig-area">
                <LinkedFig
                  nodes={curNum ? curNum.nodes : []}
                  ptr={curNum ? curNum.ptr : { top: null }}
                />
              </div>
              {numRows.length > 0 && (
                <div className="bt-log" style={{ maxHeight: 160 }}>
                  <table className="bt-table small">
                    <thead>
                      <tr>
                        <th>Step</th>
                        <th>top has</th>
                        <th>Stack, top first</th>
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
              )}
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
                      setPlayView((v) => ({ ...v, say: 'Type a number first, like 25.', tone: 'red' }))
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
                <button
                  className="bt-btn"
                  onClick={() => {
                    const num = 10 + Math.floor(Math.random() * 89)
                    const op: StackOp = Math.random() < 0.6 ? { k: 'push', raw: `push ${num}`, arg: num } : { k: 'pop', raw: 'pop' }
                    runPlayOp(op)
                  }}
                >
                  Random
                </button>
              </div>
              <div className={`bt-run-say ${playView.tone ?? ''}`}>{playView.say}</div>
              <div className="bt-run-calc">{playView.calc}</div>
              <div className="bt-fig-area">
                <LinkedFig nodes={playView.nodes} ptr={playView.ptr} />
              </div>
            </div>
            <div className="bt-run-right">
              <span className="bt-tag">C code, running ({playView.fn})</span>
              <div className="bt-code">
                {STACK_CODE[playView.fn].map((line, i) => {
                  const isHot = playView.hot.includes(i)
                  const note = playView.note[i]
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
            <StackLinkedTimeExplainerVideo />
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
                    ['Push', 'There is no loop. We only set two addresses.', 'O(1)'],
                    ['Pop', 'There is no loop. We only move top.', 'O(1)'],
                    ['Print all', 'We go through all n nodes.', 'O(n)'],
                    ['Space', 'There are n nodes, and each one also stores an address.', 'O(n)'],
                    ['Extra space', 'One push makes only one node.', 'O(1)'],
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
                One push makes one node and sets two addresses. This work is the same for any n, so <b className="red">T = O(1)</b>.
              </div>
              <div className={'bt-exam-block' + (step >= 1 ? ' in' : '')}>
                <span className="bt-tag">2. Make the recurrence</span>
                <div className="bt-point in">Now find the time to print the whole stack. After printing 1 node, n-1 nodes are left.</div>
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
                So printing takes O(n), but push and pop take only O(1).
              </div>
              <div className={'bt-exam-block' + (step >= 6 ? ' in' : '')}>
                <span className="bt-tag">5. Space</span>
                <div className="bt-point in">
                  For n items we need n nodes, so space is O(n). Each node also stores one address, which an array does not need.
                </div>
              </div>
            </div>
          </div>
        )}

        {slide.id === 'cmp' &&
          (showVideo ? (
            <StackCompareExplainerVideo />
          ) : (
            <div className="bt-single bt-cmp-single">
            <h2>Stack: array or linked list?</h2>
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
                  ['Overflow', 'when top = MAX - 1', 'only when the computer has no free memory'],
                  ['Memory', 'stores only the data', 'stores the data and one address in every node'],
                  ['Empty stack', 'top == -1', 'top == NULL'],
                ].map(([pt, arr, ll]) => (
                  <tr key={pt} className="in">
                    <td className="b">{pt}</td>
                    <td>{arr}</td>
                    <td>{ll}</td>
                  </tr>
                ))}
                <tr className="in">
                  <td className="b">Push and pop</td>
                  <td><b className="red">O(1)</b></td>
                  <td><b className="red">O(1)</b></td>
                </tr>
                <tr className="in">
                  <td className="b">When to use</td>
                  <td>when we know the maximum size</td>
                  <td>when we do not know the size</td>
                </tr>
              </tbody>
            </table>
          </div>
          ))}

        {slide.id === 'prog' &&
          (showVideo ? (
            <StackLinkedProgramExplainerVideo />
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
              <span className="bt-prog-out">Output: <code>Underflow 30 20 40</code></span>
            </div>
            <pre className="bt-prg">{FULL_PROGRAM}</pre>
          </div>
          ))}

        {slide.id === 'exam' && (
          <div className="bt-grid">
            <div>
              <span className="bt-tag">Definition</span>
              <div className="bt-point in">
                In linked representation, the stack is kept as a singly linked list. The top pointer holds the address of the first node, and push and pop are done at that node.
              </div>
              <div className={'bt-exam-block' + (step >= 1 ? ' in' : '')}>
                <span className="bt-tag">Points to write</span>
                <ul>
                  <li>Each node has data and next. The stack is empty when top = NULL.</li>
                  <li>Push: make a node p, then p-&gt;next = top, then top = p.</li>
                  <li>Pop: p = top, then top = top-&gt;next, then free(p).</li>
                  <li>There is no fixed size. Overflow happens only when malloc returns NULL.</li>
                  <li>Push and pop take O(1) time.</li>
                  <li>In push, the order is important. If we write top = p first, we lose the address of the old list.</li>
                </ul>
              </div>
            </div>
            <div className={'bt-exam-side bt-exam-block' + (step >= 2 ? ' in' : '')}>
              <span className="bt-tag">Practice questions</span>
              <ol>
                <li>Write C functions for push and pop on a linked stack.</li>
                <li>Draw the linked stack after push 5, push 9, pop, push 7.</li>
                <li>Compare array and linked representation of a stack.</li>
                <li>Why do we insert at the beginning and not at the end?</li>
                <li>What happens if we write top = p before p-&gt;next = top?</li>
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

      {opsModal && (
        <div className="bt-modal-backdrop" role="dialog" aria-modal="true" aria-label="Change linked stack operations">
          <form className="bt-modal" onSubmit={applyOps}>
            <h3>Change question</h3>
            <p>Write the steps, separated by commas. Allowed: push num, pop (max 12 steps).</p>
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
