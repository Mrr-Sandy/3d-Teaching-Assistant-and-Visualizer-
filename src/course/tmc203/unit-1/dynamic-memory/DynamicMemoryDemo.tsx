import { useLessonNavigation } from '../../../../shared/lesson/useLessonNavigation'
import { LessonTabs } from '../../../../shared/lesson/LessonTabs'
import { StoryVideo } from '../ClassFilm'
import { useNextTopic } from '../../../../nextTopic'
import { boardNavigation } from '../../../../boardNavigation'
import { ProgramCode } from '../../../../shared/lesson/ProgramCode'
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Copy, Pause, Play } from 'lucide-react'
import { DemoControlsShutter, type DemoControlProps } from '../../../../DemoControlsShutter'
import '../../../../basicTerminologyDemo.css'

type CellCls = 'r' | 'g' | 'b'
type RunFrame = {
  hot: number[]
  note: Partial<Record<number, string>>
  say: string
  calc: string
  tone?: 'red' | 'blu' | 'grn'
  values: (string | number)[] | null
  ptr: string | number
  pHot?: boolean
  free?: boolean
  cls?: Record<number, CellCls>
}

const SLIDES = [
  { id: 'why', tab: 'Why', max: 4, hint: (s: number) => ['too big', 'too small', 'the answer', 'where it comes from'][s] ?? '' },
  { id: 'num', tab: 'Numerical', max: 0, hint: () => 'next step' },
  { id: 'funcs', tab: 'Functions', max: 4, hint: (s: number) => (s < 3 ? 'next row' : s === 3 ? 'what to remember' : '') },
  { id: 'compare', tab: 'Compare', max: 4, hint: (s: number) => (s < 4 ? 'next row' : '') },
  { id: 'mistakes', tab: 'Mistakes', max: 2, hint: (s: number) => (s < 2 ? 'next row' : '') },
  { id: 'prog', tab: 'Program', max: 0, hint: () => '' },
  { id: 'exam', tab: 'Exam', max: 2, hint: (s: number) => ['points to write', 'practice questions'][s] ?? '' },
]

const CODE_LINES = [
  'int n, m, i;',
  'int *p;',
  'scanf("%d %d", &n, &m);',
  'p = (int*)malloc(n * sizeof(int));',
  'if (p == NULL) return 1;',
  'for (i = 0; i < n; i++)',
  '  p[i] = (i + 1) * 10;',
  'p = (int*)realloc(p, m * sizeof(int));',
  'free(p);',
  'p = NULL;',
]

const FULL_PROGRAM = `#include <stdio.h>
#include <stdlib.h>
int main() {
  int n = 3, m = 5, i;
  int *p;
  p = (int*)malloc(n * sizeof(int));
  if (p == NULL) return 1;
  for (i = 0; i < n; i++)
    p[i] = (i + 1) * 10;
  p = (int*)realloc(p, m * sizeof(int));
  if (p == NULL) return 1;
  for (i = n; i < m; i++)
    p[i] = (i + 1) * 10;
  for (i = 0; i < m; i++)
    printf("%d ", p[i]);
  free(p);
  p = NULL;
  return 0;
}`

function ArrFig({ values, cls = {}, caption }: { values: (string | number)[]; cls?: Record<number, CellCls>; caption?: string }) {
  const z = 72
  const x0 = 14
  const y = 10
  const w = x0 * 2 + z * values.length
  return (
    <div className="bt-stack-figs">
      <svg viewBox={`0 0 ${w} ${y + z + 34}`} className="bt-svg" role="img" aria-label="Static array diagram">
        {values.map((v, i) => {
          const x = x0 + i * z
          const c = cls[i] === 'r' ? 'bt-box bt-box-red' : cls[i] === 'g' ? 'bt-box bt-box-grn' : cls[i] === 'b' ? 'bt-box bt-box-blu' : 'bt-box'
          const tc = cls[i] === 'r' ? 'red' : cls[i] === 'g' ? 'grn' : cls[i] === 'b' ? 'blu' : ''
          return (
            <g key={i} className="bt-pop">
              <rect x={x} y={y} width={z} height={z} rx="6" className={c} />
              {v !== '' && (
                <text x={x + z / 2} y={y + z * 0.65} textAnchor="middle" className={`bt-val ${tc}`}>
                  {v}
                </text>
              )}
              <text x={x + z / 2} y={y + z + 22} textAnchor="middle" className="bt-idx">
                {i}
              </text>
            </g>
          )
        })}
      </svg>
      {caption && <div className="bt-point in red" style={{ margin: 0, textAlign: 'center' }}>{caption}</div>}
    </div>
  )
}

function HeapFig({
  values,
  ptr,
  pHot,
  free,
  cls = {},
}: {
  values: (string | number)[] | null
  ptr: string | number
  pHot?: boolean
  free?: boolean
  cls?: Record<number, CellCls>
}) {
  const count = Math.max(values?.length ?? 0, 3)
  const cellW = 92
  const gap = 6
  const heapX = 210
  const heapW = Math.max(360, count * (cellW + gap) + 46)
  const totalW = heapX + heapW + 14
  return (
    <svg viewBox={`0 0 ${totalW} 186`} className="bt-svg" role="img" aria-label="Stack pointer and heap memory diagram">
      <text x="80" y="28" textAnchor="middle" className="bt-ptr-txt">p</text>
      <rect x="14" y="40" width="132" height="74" rx="8" className={pHot ? 'bt-box bt-box-red' : 'bt-box'} />
      <text x="80" y="88" textAnchor="middle" className={`bt-val ${pHot ? 'red' : ''}`}>
        {ptr}
      </text>
      <text x="80" y="146" textAnchor="middle" className="bt-idx">stack area</text>

      <rect
        x={heapX}
        y="8"
        width={heapW}
        height="168"
        rx="10"
        fill="none"
        stroke="#9aa6b1"
        strokeWidth="2.4"
        strokeDasharray="8 8"
      />
      <text x={heapX + heapW - 14} y="162" textAnchor="end" className="bt-idx">heap area</text>

      {values &&
        values.map((v, i) => {
          const x = heapX + 24 + i * (cellW + gap)
          const c = free
            ? 'bt-box'
            : cls[i] === 'r'
              ? 'bt-box bt-box-red'
              : cls[i] === 'g'
                ? 'bt-box bt-box-grn'
                : cls[i] === 'b'
                  ? 'bt-box bt-box-blu'
                  : 'bt-box'
          const tc = free ? '' : cls[i] === 'r' ? 'red' : cls[i] === 'g' ? 'grn' : cls[i] === 'b' ? 'blu' : ''
          return (
            <g key={i} className="bt-pop">
              <text x={x + cellW / 2} y="34" textAnchor="middle" className="bt-idx">
                {2000 + i * 4}
              </text>
              <rect x={x} y="44" width={cellW} height="74" rx="6" className={c} />
              {v !== '' && (
                <text x={x + cellW / 2} y="92" textAnchor="middle" className={`bt-val ${tc}`}>
                  {v}
                </text>
              )}
            </g>
          )
        })}

      {values && free && (
        <line
          x1={heapX + 16}
          y1="126"
          x2={heapX + 24 + values.length * (cellW + gap)}
          y2="38"
          stroke="#cf2f2a"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}

      {ptr === 2000 && values && (
        <g>
          <line x1="150" y1="78" x2={heapX + 18} y2="78" stroke="#cf2f2a" strokeWidth="3" />
          <path d={`M ${heapX + 10} 71 L ${heapX + 19} 78 L ${heapX + 10} 85`} fill="none" stroke="#cf2f2a" strokeWidth="3" />
        </g>
      )}
    </svg>
  )
}

function buildFrames(n: number, m: number): RunFrame[] {
  const frames: RunFrame[] = []
  const v: (string | number)[] = Array(n).fill('')

  frames.push({
    hot: [0, 1],
    note: { 1: 'no address yet' },
    say: 'We make a pointer p.',
    calc: 'It has no address yet, and there is no memory for the numbers.',
    values: null,
    ptr: '?',
    pHot: true,
  })
  frames.push({
    hot: [2],
    note: { 2: `n = ${n}, m = ${m}` },
    say: `The user wants to store ${n} numbers.`,
    calc: 'We know this only when the program is running.',
    values: null,
    ptr: '?',
  })
  frames.push({
    hot: [3],
    note: { 3: `${n * 4} bytes` },
    say: `malloc gives us one block of ${n * 4} bytes.`,
    calc: `n × size of int = ${n} × 4 = ${n * 4} bytes. It returns the first address, 2000.`,
    tone: 'blu',
    values: [...v],
    ptr: 2000,
    pHot: true,
  })
  frames.push({
    hot: [4],
    note: { 4: '2000, not NULL' },
    say: 'Check that we really got the memory.',
    calc: 'If there is no free memory, malloc returns NULL.',
    values: [...v],
    ptr: 2000,
  })
  for (let i = 0; i < n; i++) {
    v[i] = (i + 1) * 10
    frames.push({
      hot: [5, 6],
      note: { 5: `i = ${i}`, 6: `p[${i}] = ${v[i]}` },
      say: `We use the block like an array: p[${i}] = ${v[i]}`,
      calc: `address 2000 + ${i} × 4 = ${2000 + i * 4}`,
      values: [...v],
      ptr: 2000,
      cls: { [i]: 'r' },
    })
  }
  const grown = v.concat(Array(m - n).fill(''))
  const grownCls: Record<number, CellCls> = {}
  grown.forEach((_, i) => {
    grownCls[i] = i < n ? 'g' : 'b'
  })
  frames.push({
    hot: [7],
    note: { 7: `${m * 4} bytes` },
    say: `Now we need ${m} numbers, so realloc makes it bigger.`,
    calc: `${m} × 4 = ${m * 4} bytes. The old values stay. The block may move to a new address.`,
    tone: 'blu',
    values: grown,
    ptr: 2000,
    cls: grownCls,
  })
  frames.push({
    hot: [8],
    note: { 8: 'heap block gone' },
    say: 'The work is over, so we return the memory.',
    calc: 'If we forget free, the memory stays blocked. This is a memory leak.',
    tone: 'red',
    values: grown,
    ptr: 2000,
    free: true,
  })
  frames.push({
    hot: [9],
    note: { 9: 'safe' },
    say: 'p still has the old address, so set it to NULL.',
    calc: 'A pointer to freed memory is called a dangling pointer.',
    tone: 'grn',
    values: null,
    ptr: 'NULL',
    pHot: true,
  })
  return frames
}

function DmaNavBackdrop({ slideId }: { slideId: string }) {
  return (
    <div className={`bt-nav-backdrop is-${slideId}`} aria-hidden="true">
      {slideId === 'why' && (
        <svg viewBox="0 0 560 52" preserveAspectRatio="xMaxYMid meet">
          <rect x="246" y="16" width="32" height="22" rx="4" className="m-cell" />
          <rect x="284" y="16" width="32" height="22" rx="4" className="m-cell" />
          <path d="M326 27 H364" className="m-arrow" />
          <rect x="370" y="12" width="104" height="28" rx="6" className="m-box" />
        </svg>
      )}
      {slideId === 'num' && (
        <svg viewBox="0 0 560 52" preserveAspectRatio="xMaxYMid meet">
          <rect x="248" y="16" width="42" height="22" rx="5" className="m-cell m-c2" />
          <path d="M296 27 H342" className="m-arrow" />
          <rect x="348" y="12" width="126" height="28" rx="6" className="m-frame" />
          <circle cx="298" cy="27" r="3.5" className="m-pulse" />
        </svg>
      )}
      {slideId === 'funcs' && (
        <svg viewBox="0 0 560 52" preserveAspectRatio="xMaxYMid meet">
          <rect x="244" y="15" width="46" height="22" rx="5" className="m-cell m-c1" />
          <rect x="298" y="15" width="46" height="22" rx="5" className="m-cell m-c2" />
          <rect x="352" y="15" width="46" height="22" rx="5" className="m-cell m-c3" />
          <rect x="406" y="15" width="46" height="22" rx="5" className="m-box" />
        </svg>
      )}
      {slideId === 'compare' && (
        <svg viewBox="0 0 560 52" preserveAspectRatio="xMaxYMid meet">
          <rect x="246" y="10" width="224" height="32" rx="5" className="m-frame" />
          <line x1="358" y1="10" x2="358" y2="42" className="m-line" />
          <rect className="m-row-scan" x="254" y="18" width="96" height="10" rx="2.5" />
        </svg>
      )}
      {slideId === 'mistakes' && (
        <svg viewBox="0 0 560 52" preserveAspectRatio="xMaxYMid meet">
          <path d="M254 26 H328" className="m-arrow" />
          <rect x="338" y="13" width="60" height="26" rx="6" className="m-box" />
          <circle cx="434" cy="26" r="6" className="m-node m-n3" />
        </svg>
      )}
      {slideId === 'prog' && (
        <svg viewBox="0 0 560 52" preserveAspectRatio="xMaxYMid meet">
          <rect x="246" y="9" width="224" height="34" rx="5" className="m-frame" />
          <rect className="m-row-scan" x="256" y="16" width="204" height="8" rx="2.5" />
          <line x1="256" y1="32" x2="412" y2="32" className="m-line" />
        </svg>
      )}
      {slideId === 'exam' && (
        <svg viewBox="0 0 560 52" preserveAspectRatio="xMaxYMid meet">
          <rect x="284" y="26" width="28" height="16" rx="4" className="m-bar m-b1" />
          <rect x="328" y="18" width="28" height="24" rx="4" className="m-bar m-b2" />
          <rect x="372" y="11" width="28" height="31" rx="4" className="m-bar m-b3" />
          <rect x="416" y="20" width="28" height="22" rx="4" className="m-bar m-b2" />
        </svg>
      )}
    </div>
  )
}

export function DynamicMemoryDemo({
  isFullscreen,
  onToggleFullscreen,
  onSwitchPart,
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
  onSwitchPart?: (part: 'pointers' | 'dma') => void
}) {
  const nextTopic = useNextTopic()
  const [showVideo, setShowVideo] = useState(false)
  const [slideIdx, setSlideIdx] = useState(0)
  const [step, setStep] = useState(0)
  const [auto, setAuto] = useState(false)
  const [copied, setCopied] = useState(false)
  const [boardZoom, setBoardZoom] = useState(1)
  const [sizes, setSizes] = useState<[number, number]>([3, 5])
  const [askOpen, setAskOpen] = useState(false)
  const [draftN, setDraftN] = useState('3')
  const [draftM, setDraftM] = useState('5')
  const [askErr, setAskErr] = useState('')

  const frames = useMemo(() => buildFrames(sizes[0], sizes[1]), [sizes])
  const slide = SLIDES[slideIdx]
  const slideMax = slide.id === 'num' ? frames.length : slide.max
  const isRun = slide.id === 'num'

  useEffect(() => {
    setStep(0)
    setAuto(false)
  }, [slideIdx])

  const { goNext, goBack } = useLessonNavigation({
    auto, isRun, step, slideMax, slideIdx, slideCount: SLIDES.length, showVideo,
    hasVideo: slideIdx === 0, setAuto, setStep, setShowVideo, setSlideIdx, nextTopic,
  })

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (askOpen || e.defaultPrevented) return
      const target = e.target as HTMLElement | null
      if (target && target.closest('input,select,textarea,dialog')) return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'PageDown') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'PageUp') {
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

  const renderPoints = (items: React.ReactNode[]) =>
    items.map((node, i) => (
      <div key={i} className={'bt-point' + (step >= i ? ' in' : '') + (step === i ? ' fresh' : '')}>
        {node}
      </div>
    ))

  const curFrame = step > 0 ? frames[Math.min(frames.length - 1, step - 1)] : null
  const seen = new Set<number>()
  if (isRun) {
    frames.slice(0, step).forEach((fr) => fr.hot.forEach((ln) => seen.add(ln)))
  }
  const maxSeen = seen.size ? Math.max(...seen) : -1

  function applySizes(e: React.FormEvent) {
    e.preventDefault()
    const nStr = draftN.trim()
    const mStr = draftM.trim()
    if (!/^[1-6]$/.test(nStr) || !/^[1-6]$/.test(mStr)) {
      setAskErr('Write two numbers from 1 to 6, like 3 and 5.')
      return
    }
    const n = Number(nStr)
    const m = Number(mStr)
    if (m <= n) {
      setAskErr('The second number should be bigger, because realloc grows the block here.')
      return
    }
    setSizes([n, m])
    setStep(0)
    setAuto(false)
    setAskErr('')
    setAskOpen(false)
  }

  return (
    <div className="bt-demo" role="region" aria-label="Dynamic memory allocation classroom lesson">
      <div className={`bt-head bt-head-${slide.id}`}>
        <DmaNavBackdrop slideId={slide.id} />
        <LessonTabs
          slides={SLIDES}
          current={slideIdx}
          onSelect={(index) => {
            setAuto(false)
            setShowVideo(false)
            setSlideIdx(index)
          }}
        />
      </div>

      <div ref={boardNavigation} className="bt-body" style={{ zoom: boardZoom }}>
        {slideIdx === 0 && showVideo && <MemoryFilm />}
        {slide.id === 'why' && !showVideo && (
          <div className="bt-grid">
            <div>
              <h2>Why do we need dynamic memory?</h2>
              {renderPoints([
                <>
                  <code>int a[8];</code> asks for 8 boxes. We decide this size while writing the program, before we know how many numbers will come.
                </>,
                <>
                  If only 3 numbers come, the other 5 boxes stay empty. <b className="red">This memory is wasted.</b>
                </>,
                <>
                  If 10 numbers come, only 8 can be stored. <b className="red">There is no place for the last 2.</b>
                </>,
                <>
                  So it is better to ask for memory while the program is running, when we know the exact number. This is <b className="blu">dynamic memory allocation</b>.
                </>,
                <>
                  This memory comes from an area called the <b className="grn">heap</b>. We keep its address in a pointer, and we return the memory with free when the work is over.
                </>,
              ])}
            </div>
            <div className="bt-fig-area">
              {step === 0 && <ArrFig values={Array(8).fill('')} />}
              {step === 1 && (
                <ArrFig
                  values={[4, 9, 2, '', '', '', '', '']}
                  cls={{ 3: 'r', 4: 'r', 5: 'r', 6: 'r', 7: 'r' }}
                />
              )}
              {step === 2 && (
                <ArrFig
                  values={[4, 9, 2, 7, 1, 8, 3, 6]}
                  caption="5 and 0 are left outside"
                />
              )}
              {step >= 3 && (
                <HeapFig values={[4, 9, 2]} ptr={2000} cls={{ 0: 'g', 1: 'g', 2: 'g' }} />
              )}
            </div>
          </div>
        )}

        {slide.id === 'num' && (
          <div className="bt-run-grid">
            <div className="bt-run-left">
              <div className="bt-run-meta">
                <span>
                  <b>Dry run:</b> numbers now = {sizes[0]}, numbers later = {sizes[1]}
                </span>
                <button
                  className="bt-pill-btn"
                  onClick={() => {
                    setAuto(false)
                    setDraftN(String(sizes[0]))
                    setDraftM(String(sizes[1]))
                    setAskErr('')
                    setAskOpen(true)
                  }}
                >
                  Change question
                </button>
              </div>
              <div className={`bt-run-say ${curFrame?.tone ?? ''}`}>
                {curFrame?.say}
              </div>
              <div className="bt-run-calc">{curFrame?.calc ?? '\u00a0'}</div>
              <div className="bt-fig-area">
                {curFrame ? (
                  <HeapFig
                    values={curFrame.values}
                    ptr={curFrame.ptr}
                    pHot={curFrame.pHot}
                    free={curFrame.free}
                    cls={curFrame.cls}
                  />
                ) : (
                  <HeapFig values={null} ptr="" />
                )}
              </div>
            </div>
            <div className="bt-run-right">
              <span className="bt-tag">C code, written as it runs</span>
              <div className="bt-code">
                {CODE_LINES.map((line, i) => {
                  const isHot = !!curFrame?.hot.includes(i)
                  const isAux = i === 0 || (line.startsWith('for (') && maxSeen > i)
                  const isOn = seen.has(i) || isAux || step === frames.length
                  const note = curFrame?.note[i]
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

        {slide.id === 'funcs' && (
          <div className="bt-single">
            <h2>Four functions in stdlib.h</h2>
            <table className="bt-table small">
              <thead>
                <tr>
                  <th>Function</th>
                  <th>What it does</th>
                  <th>First values</th>
                  <th>How to write</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['malloc', 'gives one block of the size we ask', 'garbage values', 'p = (int*)malloc(n * sizeof(int));'],
                  ['calloc', 'gives memory for n items', 'all are 0', 'p = (int*)calloc(n, sizeof(int));'],
                  ['realloc', 'makes the old block bigger or smaller', 'old values stay', 'p = (int*)realloc(p, m * sizeof(int));'],
                  ['free', 'returns the memory', 'none', 'free(p);'],
                ].map(([fn, what, init, code], i) => (
                  <tr key={fn} className={step >= i ? 'in' : ''}>
                    <td className="b">{fn}</td>
                    <td>{what}</td>
                    <td>{init}</td>
                    <td><code>{code}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={'bt-point bt-summary' + (step >= 4 ? ' in fresh' : '')}>
              If there is no free memory, malloc, calloc and realloc return <b className="red">NULL</b>. So we always check the pointer before using it.
            </div>
          </div>
        )}

        {slide.id === 'compare' && (
          <div className="bt-single">
            <h2>Static and dynamic memory</h2>
            <table className="bt-table">
              <thead>
                <tr>
                  <th>Point</th>
                  <th>Static</th>
                  <th>Dynamic</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['When is the size decided?', 'before the program runs (compile time)', 'while the program runs (run time)'],
                  ['Where is the memory?', 'stack or data area', 'heap area'],
                  ['Can the size change?', 'no, it is fixed', 'yes, with realloc'],
                  ['Who returns the memory?', 'it is returned automatically', 'the programmer, with free'],
                ].map(([pt, st, dy], i) => (
                  <tr key={pt} className={step >= i ? 'in' : ''}>
                    <td className="b">{pt}</td>
                    <td>{st}</td>
                    <td>{dy}</td>
                  </tr>
                ))}
                <tr className={step >= 4 ? 'in' : ''}>
                  <td className="b">Example</td>
                  <td><code>int a[50];</code></td>
                  <td><code>malloc(n * sizeof(int))</code></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {slide.id === 'mistakes' && (
          <div className="bt-single">
            <h2>Three common mistakes</h2>
            <table className="bt-table">
              <thead>
                <tr>
                  <th>Mistake</th>
                  <th>What goes wrong</th>
                  <th>Fix</th>
                </tr>
              </thead>
              <tbody>
                <tr className={step >= 0 ? 'in' : ''}>
                  <td className="b">Memory leak</td>
                  <td>We forget to free a block, so that memory stays blocked and cannot be used again.</td>
                  <td>Call free when the work is over.</td>
                </tr>
                <tr className={step >= 1 ? 'in' : ''}>
                  <td className="b">Dangling pointer</td>
                  <td>We free the block but still use the old address.</td>
                  <td>Write <code>p = NULL;</code> after free.</td>
                </tr>
                <tr className={step >= 2 ? 'in' : ''}>
                  <td className="b">No NULL check</td>
                  <td>malloc fails and gives NULL, and the program crashes when we use it.</td>
                  <td>Check <code>if (p == NULL)</code> after malloc.</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {slide.id === 'prog' && (
          <div className="program-page">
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
              <span className="bt-prog-out">Output: <code>10 20 30 40 50</code></span>
            </div>
            <ProgramCode code={FULL_PROGRAM} />
          </div>
        )}

        {slide.id === 'exam' && (
          <div className="bt-grid">
            <div>
              <span className="bt-tag">Definition</span>
              <div className="bt-point in">
                Dynamic memory allocation is the process of getting memory from the heap at run time, using malloc, calloc and realloc, and returning it with free.
              </div>
              <div className={'bt-exam-block' + (step >= 1 ? ' in' : '')}>
                <span className="bt-tag">Points to write</span>
                <ul>
                  <li>These functions are in the header file stdlib.h, and they return a void pointer.</li>
                  <li>Bytes needed = number of items × sizeof(type).</li>
                  <li>malloc leaves garbage values in the block. calloc sets every value to 0.</li>
                  <li>realloc keeps the old values, but it may move the block to a new address.</li>
                  <li>Check for NULL after every allocation, and call free when the work is over.</li>
                  <li>Linked lists, trees and graphs are built with dynamic memory.</li>
                </ul>
              </div>
            </div>
            <div className={'bt-exam-side bt-exam-block' + (step >= 2 ? ' in' : '')}>
              <span className="bt-tag">Practice questions</span>
              <ol>
                <li>What is dynamic memory allocation? Why is it needed?</li>
                <li>Differentiate between malloc and calloc.</li>
                <li>Explain realloc and free with syntax and example.</li>
                <li>Compare static and dynamic memory allocation.</li>
                <li>What are memory leak and dangling pointer?</li>
                <li>Write a C program to read n numbers in a dynamic array and print their sum.</li>
              </ol>
            </div>
          </div>
        )}
      </div>

      <div className="bt-foot">
        {onSwitchPart && (
          <div className="bt-part-switch" role="group" aria-label="Topic part">
            <button aria-pressed="false" onClick={() => onSwitchPart('pointers')}>
              Pointers
            </button>
            <button aria-pressed="true" onClick={() => onSwitchPart('dma')}>
              Dynamic memory
            </button>
          </div>
        )}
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
          <button data-board-step="back" className="bt-btn" disabled={!showVideo && slideIdx === 0 && step === 0} onClick={goBack}>
            <ArrowLeft /> Back
          </button>
          <button data-board-step="next"
            className="bt-btn main"
            disabled={!nextTopic && slideIdx === SLIDES.length - 1 && step >= slideMax}
            onClick={goNext}
          >
            {nextTopic && slideIdx === SLIDES.length - 1 && step >= slideMax ? 'Next topic' : 'Next'} <ArrowRight />
          </button>
        </div>
      </div>
      <DemoControlsShutter
        hasVideo={slideIdx === 0} showVideo={showVideo} onToggleVideo={() => setShowVideo(v => !v)}
        boardZoom={boardZoom}
        onZoomChange={setBoardZoom}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
        onOpenSyllabus={onOpenSyllabus}
        onOpenAdvancedUnit1={onOpenAdvancedUnit1}
        gridOn={gridOn}
        onToggleGrid={onToggleGrid}
        onOpenGuide={onOpenGuide}
        onOpenUnits={onOpenUnits}
        onExport={onExport}
        onSettings={onSettings}
      />

      {askOpen && (
        <div className="bt-modal-backdrop" role="dialog" aria-modal="true" aria-label="Change dynamic memory question">
          <form className="bt-modal" onSubmit={applySizes}>
            <h3>Change question</h3>
            <p>Two numbers: how many numbers now, how many later (each 1–6, second bigger).</p>
            <div className="bt-num-ask">
              <label>
                <span>Now (n)</span>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={draftN}
                  onChange={(e) => {
                    setDraftN(e.target.value)
                    setAskErr('')
                  }}
                />
              </label>
              <label>
                <span>Later (m)</span>
                <input
                  type="number"
                  min={2}
                  max={6}
                  value={draftM}
                  onChange={(e) => {
                    setDraftM(e.target.value)
                    setAskErr('')
                  }}
                />
              </label>
            </div>
            {askErr && <p className="bt-modal-err" role="alert">{askErr}</p>}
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

const recording = { lesson: 2, video: 7 }

function MemoryFilm() {
  return <StoryVideo recording={recording} name="Dynamic memory" story={[
    { chapter: 'Capacity', question: 'How many boxes will we use?', view: 'lesson',
      text: 'We reserved eight integers. Three values arrived, leaving five boxes unused.',
      draw: t => <ArrFig values={[4, 9, 2, '', '', '', '', ''].map((v,i) => t > i * 450 ? v : '')} cls={t > 1500 ? {3:'r',4:'r',5:'r',6:'r',7:'r'} : {}} /> },
    { chapter: 'Allocate', question: 'What if we wait until we know the size?', view: 'lesson',
      text: 'Ask for three integers. Check that malloc succeeded before writing to the block.',
      draw: t => <><HeapFig ptr={2000} values={[4,9,2].map((v,i) => t > 1000 + i * 550 ? v : '')} /><code>int *p = malloc(3 * sizeof *p);</code></> },
    { chapter: 'Resize', question: 'Can we keep the first three values?', view: 'lesson',
      text: 'On success, realloc preserves the first three integers. The address may change. If it fails, p still owns the old block.',
      draw: t => <><HeapFig ptr={t < 1800 ? 2000 : 3100} values={t < 1800 ? [4,9,2] : [4,9,2,'','']} /><code>int *q = realloc(p, 5 * sizeof *p); if (q) p = q;</code></> },
    { chapter: 'Free', question: 'Who returns the memory?', view: 'lesson',
      text: 'After the last use, free the block and clear the pointer. We must not read the old block again.',
      draw: t => <><HeapFig ptr={t < 1600 ? 3100 : 'NULL'} values={t < 1600 ? [4,9,2,7,1] : null} free={t >= 1600} /><code>free(p); p = NULL;</code></> },
  ]} />
}
