import { LessonTabs } from '../../../../shared/lesson/LessonTabs'
import { useNextTopic } from '../../../../nextTopic'
import { boardNavigation } from '../../../../boardNavigation'
import { ProgramCode } from '../../../../shared/lesson/ProgramCode'
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Copy, Pause, Play } from 'lucide-react'
import { DemoControlsShutter, type DemoControlProps } from '../../../../DemoControlsShutter'
import { PointerIdeaExplainerVideo } from './scenes/PointerIdeaExplainerVideo'
import { PointerNumExplainerVideo } from './scenes/PointerNumExplainerVideo'
import { PointerSwapExplainerVideo } from './scenes/PointerSwapExplainerVideo'
import { PointerStructExplainerVideo } from './scenes/PointerStructExplainerVideo'
import { PointerKindsExplainerVideo } from './scenes/PointerKindsExplainerVideo'
import { PointerProgramExplainerVideo } from './scenes/PointerProgramExplainerVideo'
import '../../../../basicTerminologyDemo.css'

type Cell = { n: string; v: string | number; ad: number; cls?: 'r' | 'g' | 'b' }
type MemArrow = [number, number, string?]
type RunStep = {
  fn: 'main' | 'swap'
  hot: number[]
  note: Partial<Record<number, string>>
  say: string
  calc: string
  tone?: 'red' | 'blu' | 'grn'
  view: React.ReactNode
}

const SLIDES = [
  { id: 'idea', tab: 'Idea', max: 4, hint: (s: number) => ['normal variable', 'pointer', 'example', 'two signs'][s] ?? '' },
  { id: 'num', tab: 'Numerical', max: 6, hint: (s: number) => (s < 6 ? 'next step' : '') },
  { id: 'addr', tab: 'Address math', max: 5, hint: (s: number) => (s < 5 ? 'next step' : '') },
  { id: 'swap', tab: 'Swap', max: 6, hint: (s: number) => (s < 6 ? 'next step' : '') },
  { id: 'struct', tab: 'To structure', max: 4, hint: (s: number) => ['write it in C', 'reach the data', 'the arrow sign', 'next'][s] ?? '' },
  { id: 'kinds', tab: 'Kinds', max: 5, hint: (s: number) => (s < 4 ? 'next row' : s === 4 ? 'what to remember' : '') },
  { id: 'prog', tab: 'Program', max: 0, hint: () => '' },
  { id: 'exam', tab: 'Exam', max: 2, hint: (s: number) => ['points to write', 'practice questions'][s] ?? '' },
]

function MemFig({ cells, arrows = [], w = 132, gap = 30 }: { cells: Cell[]; arrows?: MemArrow[]; w?: number; gap?: number }) {
  const totalW = 28 + cells.length * (w + gap) - gap
  const h = arrows.length ? 196 : 140
  return (
    <svg viewBox={`0 0 ${totalW} ${h}`} className="bt-svg" role="img" aria-label="Memory diagram">
      {cells.map((m, i) => {
        const x = 14 + i * (w + gap)
        const cls =
          m.cls === 'r' ? 'bt-box bt-box-red' : m.cls === 'g' ? 'bt-box bt-box-grn' : m.cls === 'b' ? 'bt-box bt-box-blu' : 'bt-box'
        const tc = m.cls === 'r' ? 'red' : m.cls === 'g' ? 'grn' : m.cls === 'b' ? 'blu' : ''
        return (
          <g key={i} className="bt-pop">
            {m.n && (
              <text x={x + w / 2} y={24} textAnchor="middle" className={`bt-node-txt ${tc}`}>
                {m.n}
              </text>
            )}
            <rect x={x} y={36} width={w} height={68} rx="8" className={cls} />
            <text x={x + w / 2} y={80} textAnchor="middle" className={`bt-val ${tc}`}>
              {m.v}
            </text>
            <text x={x + w / 2} y={126} textAnchor="middle" className="bt-idx">
              {m.ad}
            </text>
          </g>
        )
      })}
      {arrows.map(([from, to, color = '#cf2f2a'], i) => {
        const x1 = 14 + from * (w + gap) + w / 2
        const x2 = 14 + to * (w + gap) + w / 2
        const y = 136
        return (
          <g key={i}>
            <path d={`M ${x1} ${y} C ${x1} ${y + 46}, ${x2} ${y + 46}, ${x2} ${y + 2}`} fill="none" stroke={color} strokeWidth="2.8" />
            <path d={`M ${x2 - 6} ${y + 10} L ${x2} ${y + 1} L ${x2 + 6} ${y + 10}`} fill="none" stroke={color} strokeWidth="2.8" />
          </g>
        )
      })}
    </svg>
  )
}

function PtrArrayFig({ ptr, cls = {} }: { ptr?: number; cls?: Record<number, 'r' | 'g'> }) {
  const vals = [5, 10, 15, 20]
  const ads = [1000, 1004, 1008, 1012]
  const z = 82
  const w = 28 + vals.length * z
  return (
    <svg viewBox={`0 0 ${w} 172`} className="bt-svg" role="img" aria-label="Pointer arithmetic array">
      {vals.map((v, i) => {
        const x = 14 + i * z
        const c = cls[i] === 'r' ? 'bt-box bt-box-red' : cls[i] === 'g' ? 'bt-box bt-box-grn' : 'bt-box'
        return (
          <g key={i}>
            <text x={x + z / 2} y={18} textAnchor="middle" className="bt-idx">{ads[i]}</text>
            <rect x={x} y={26} width={z} height={68} rx="5" className={c} />
            <text x={x + z / 2} y={70} textAnchor="middle" className="bt-val">{v}</text>
            <text x={x + z / 2} y={114} textAnchor="middle" className="bt-idx">{i}</text>
          </g>
        )
      })}
      {ptr !== undefined && (
        <g>
          <line x1={14 + ptr * z + z / 2} y1={146} x2={14 + ptr * z + z / 2} y2={122} stroke="#cf2f2a" strokeWidth="2.6" />
          <path d={`M ${14 + ptr * z + z / 2 - 6} 129 L ${14 + ptr * z + z / 2} 121 L ${14 + ptr * z + z / 2 + 6} 129`} fill="none" stroke="#cf2f2a" strokeWidth="2.6" />
          <text x={14 + ptr * z + z / 2} y={166} textAnchor="middle" className="bt-ptr-txt">p</text>
        </g>
      )}
    </svg>
  )
}

function StructNodeFig() {
  return (
    <svg viewBox="0 0 460 154" className="bt-svg" role="img" aria-label="Pointer to linked structure nodes">
      <text x="64" y="24" textAnchor="middle" className="bt-ptr-txt">p</text>
      <line x1="64" y1="30" x2="64" y2="52" stroke="#cf2f2a" strokeWidth="2.6" />
      <path d="M 58 45 L 64 53 L 70 45" fill="none" stroke="#cf2f2a" strokeWidth="2.6" />

      <rect x="24" y="56" width="80" height="58" rx="6" className="bt-box" />
      <rect x="104" y="56" width="76" height="58" rx="6" className="bt-box" />
      <text x="64" y="94" textAnchor="middle" className="bt-val">10</text>
      <text x="142" y="92" textAnchor="middle" className="bt-idx">3120</text>
      <text x="102" y="136" textAnchor="middle" className="bt-idx">2000</text>

      <line x1="180" y1="85" x2="248" y2="85" stroke="#1a5cbf" strokeWidth="2.8" />
      <path d="M 240 78 L 249 85 L 240 92" fill="none" stroke="#1a5cbf" strokeWidth="2.8" />

      <rect x="254" y="56" width="80" height="58" rx="6" className="bt-box" />
      <rect x="334" y="56" width="76" height="58" rx="6" className="bt-box" />
      <text x="294" y="94" textAnchor="middle" className="bt-val">20</text>
      <text x="372" y="92" textAnchor="middle" className="bt-idx red">NULL</text>
      <text x="332" y="136" textAnchor="middle" className="bt-idx">3120</text>
    </svg>
  )
}

const C_NUM = [
  'int a = 10;',
  'int *p;',
  'p = &a;',
  'printf("%d ", *p);',
  '*p = 20;',
  'printf("%d ", a);',
]
const NUM_STEPS: RunStep[] = [
  { fn: 'main', hot: [0], note: { 0: 'a = 10' }, say: 'C makes a box named a and stores 10 in it.', calc: 'Suppose this box is at address 2000.', view: <MemFig cells={[{ n: 'a', v: 10, ad: 2000, cls: 'r' }, { n: 'p', v: '', ad: 3000 }]} /> },
  { fn: 'main', hot: [1], note: { 1: 'empty now' }, say: 'p is also a box, but it will store an address.', calc: 'In this line, * tells C that p is a pointer to an int.', view: <MemFig cells={[{ n: 'a', v: 10, ad: 2000 }, { n: 'p', v: '?', ad: 3000, cls: 'r' }]} /> },
  { fn: 'main', hot: [2], note: { 2: 'p = 2000' }, say: 'Now p stores the address of a.', calc: '&a means address of a = 2000', tone: 'blu', view: <MemFig cells={[{ n: 'a', v: 10, ad: 2000 }, { n: 'p', v: '2000', ad: 3000, cls: 'r' }]} arrows={[[1, 0]]} /> },
  { fn: 'main', hot: [3], note: { 3: 'prints 10' }, say: '*p goes to the address in p and reads the value there.', calc: 'p = 2000, box 2000 holds 10, so *p = 10', tone: 'grn', view: <MemFig cells={[{ n: 'a', v: 10, ad: 2000, cls: 'g' }, { n: 'p', v: '2000', ad: 3000 }]} arrows={[[1, 0]]} /> },
  { fn: 'main', hot: [4], note: { 4: 'a = 20' }, say: 'We can also change a through p.', calc: 'p has 2000, so *p = 20 stores 20 in box 2000.', tone: 'red', view: <MemFig cells={[{ n: 'a', v: 20, ad: 2000, cls: 'r' }, { n: 'p', v: '2000', ad: 3000 }]} arrows={[[1, 0]]} /> },
  { fn: 'main', hot: [5], note: { 5: 'prints 20' }, say: 'The value of a has changed to 20.', calc: 'This is because a and *p are the same box.', tone: 'grn', view: <MemFig cells={[{ n: 'a', v: 20, ad: 2000, cls: 'g' }, { n: 'p', v: '2000', ad: 3000 }]} arrows={[[1, 0]]} /> },
]

const C_ADDR = [
  'int a[4] = {5, 10, 15, 20};',
  'int *p = a;',
  'p = p + 1;',
  'printf("%d ", *p);',
  'printf("%d ", *(p + 2));',
]
const ADDR_STEPS: RunStep[] = [
  { fn: 'main', hot: [0], note: { 0: 'starts at 1000' }, say: 'Four integers are stored side by side.', calc: 'One int takes 4 bytes, so the addresses are 1000, 1004, 1008, 1012.', view: <PtrArrayFig /> },
  { fn: 'main', hot: [1], note: { 1: 'p = 1000' }, say: 'The array name gives the address of the first box.', calc: 'So a means &a[0], which is 1000.', tone: 'blu', view: <PtrArrayFig ptr={0} cls={{ 0: 'r' }} /> },
  { fn: 'main', hot: [2], note: { 2: 'p = 1004' }, say: 'p + 1 goes to the next box, not to the next byte.', calc: '1000 + 1 × 4 = 1004', tone: 'red', view: <PtrArrayFig ptr={1} cls={{ 1: 'r' }} /> },
  { fn: 'main', hot: [3], note: { 3: 'prints 10' }, say: 'Now *p reads the box at 1004.', calc: 'The value there is 10.', tone: 'grn', view: <PtrArrayFig ptr={1} cls={{ 1: 'g' }} /> },
  { fn: 'main', hot: [4], note: { 4: 'prints 20' }, say: 'p + 2 goes two boxes ahead of p.', calc: '1004 + 2 × 4 = 1012, box 1012 holds 20', tone: 'grn', view: <PtrArrayFig ptr={1} cls={{ 3: 'g' }} /> },
]

const C_SWAP_FN = [
  'void swap(int *x, int *y) {',
  '  int t = *x;',
  '  *x = *y;',
  '  *y = t;',
  '}',
]
const C_SWAP_MAIN = [
  'int m = 10, n = 20;',
  'swap(&m, &n);',
  'printf("%d %d", m, n);',
]
const SWAP_STEPS: RunStep[] = [
  { fn: 'main', hot: [0], note: { 0: 'm = 10, n = 20' }, say: 'We want to exchange the values of m and n.', calc: 'm = 10, n = 20', view: <MemFig w={118} gap={24} cells={[{ n: 'm', v: 10, ad: 2000 }, { n: 'n', v: 20, ad: 2004 }]} /> },
  { fn: 'main', hot: [1], note: { 1: 'send 2000, 2004' }, say: 'We send the addresses of m and n to the function.', calc: 'x gets 2000, y gets 2004', tone: 'blu', view: <MemFig w={98} gap={18} cells={[{ n: 'm', v: 10, ad: 2000 }, { n: 'n', v: 20, ad: 2004 }, { n: 'x', v: '2000', ad: 5000, cls: 'b' }, { n: 'y', v: '2004', ad: 5008, cls: 'b' }, { n: 't', v: '', ad: 5016 }]} arrows={[[2, 0, '#1a5cbf'], [3, 1, '#1a5cbf']]} /> },
  { fn: 'swap', hot: [1], note: { 1: 't = 10' }, say: 'First keep the value of m safe in t.', calc: '*x is box 2000 = 10', view: <MemFig w={98} gap={18} cells={[{ n: 'm', v: 10, ad: 2000 }, { n: 'n', v: 20, ad: 2004 }, { n: 'x', v: '2000', ad: 5000, cls: 'b' }, { n: 'y', v: '2004', ad: 5008, cls: 'b' }, { n: 't', v: 10, ad: 5016, cls: 'r' }]} arrows={[[2, 0, '#1a5cbf'], [3, 1, '#1a5cbf']]} /> },
  { fn: 'swap', hot: [2], note: { 2: 'm = 20' }, say: 'Now copy the value of n into m.', calc: 'box 2000 gets 20', tone: 'red', view: <MemFig w={98} gap={18} cells={[{ n: 'm', v: 20, ad: 2000, cls: 'r' }, { n: 'n', v: 20, ad: 2004 }, { n: 'x', v: '2000', ad: 5000, cls: 'b' }, { n: 'y', v: '2004', ad: 5008, cls: 'b' }, { n: 't', v: 10, ad: 5016 }]} arrows={[[2, 0, '#1a5cbf'], [3, 1, '#1a5cbf']]} /> },
  { fn: 'swap', hot: [3], note: { 3: 'n = 10' }, say: 'Now copy the saved value from t into n.', calc: 'box 2004 gets 10', tone: 'red', view: <MemFig w={98} gap={18} cells={[{ n: 'm', v: 20, ad: 2000 }, { n: 'n', v: 10, ad: 2004, cls: 'r' }, { n: 'x', v: '2000', ad: 5000, cls: 'b' }, { n: 'y', v: '2004', ad: 5008, cls: 'b' }, { n: 't', v: 10, ad: 5016 }]} arrows={[[2, 0, '#1a5cbf'], [3, 1, '#1a5cbf']]} /> },
  { fn: 'main', hot: [2], note: { 2: '20 10' }, say: 'm and n are exchanged.', calc: 'If we send only the values, the function changes its own copies, not m and n.', tone: 'grn', view: <MemFig w={118} gap={24} cells={[{ n: 'm', v: 20, ad: 2000, cls: 'g' }, { n: 'n', v: 10, ad: 2004, cls: 'g' }]} /> },
]

const FULL_PROGRAM = `#include <stdio.h>
void swap(int *x, int *y) {
  int t = *x;
  *x = *y;
  *y = t;
}
int main() {
  int a = 10, m = 10, n = 20;
  int b[4] = {5, 10, 15, 20};
  int *p;
  p = &a;
  printf("%d ", *p);
  *p = 20;
  printf("%d ", a);
  p = b;
  p = p + 1;
  printf("%d %d ", *p, *(p + 2));
  swap(&m, &n);
  printf("%d %d", m, n);
  return 0;
}`

function CodePanel({ lines, hot, note, seen, showAll }: { lines: string[]; hot: number[]; note: Partial<Record<number, string>>; seen: Set<number>; showAll: boolean }) {
  return (
    <div className="bt-code">
      {lines.map((line, i) => {
        const visible = showAll || i === 0 || seen.has(i) || line.trim() === '}' || line.trim() === ''
        const isHot = hot.includes(i)
        return visible ? (
          <div key={i} className={'bt-cl' + (isHot ? ' hot' : seen.has(i) || showAll ? '' : ' off')}>
            <span>{line || ' '}</span>
            {note[i] && <i>{note[i]}</i>}
          </div>
        ) : (
          <div key={i} className="bt-cl gh">
            <span style={{ width: `${Math.max(4, line.trim().length * 0.56)}em` }} />
          </div>
        )
      })}
    </div>
  )
}

function PointersNavBackdrop({ slideId }: { slideId: string }) {
  return (
    <div className={`bt-nav-backdrop is-${slideId}`} aria-hidden="true">
      {slideId === 'idea' && (
        <svg viewBox="0 0 560 52" preserveAspectRatio="xMaxYMid meet">
          <rect x="270" y="13" width="60" height="26" rx="6" className="m-box" />
          <circle cx="300" cy="26" r="4.5" className="m-node m-n1" />
          <path d="M406 26 H336" className="m-arrow" />
          <rect x="410" y="13" width="60" height="26" rx="6" className="m-cell m-c2" />
          <circle cx="440" cy="26" r="4" className="m-node m-n2" />
          <circle cx="406" cy="26" r="3.5" className="m-pulse" />
        </svg>
      )}
      {slideId === 'num' && (
        <svg viewBox="0 0 560 52" preserveAspectRatio="xMaxYMid meet">
          <rect x="240" y="15" width="44" height="22" rx="5" className="m-cell m-c1" />
          <path d="M294 26 H314 M304 16 V36" className="m-axis" />
          <rect x="324" y="15" width="44" height="22" rx="5" className="m-cell m-c2" />
          <path d="M378 22 H396 M378 30 H396" className="m-axis" />
          <rect x="406" y="13" width="64" height="26" rx="6" className="m-box" />
          <circle cx="262" cy="26" r="3.5" className="m-pulse" />
        </svg>
      )}
      {slideId === 'addr' && (
        <svg viewBox="0 0 560 52" preserveAspectRatio="xMaxYMid meet">
          <rect x="248" y="18" width="46" height="22" rx="4" className="m-cell" />
          <rect x="302" y="18" width="46" height="22" rx="4" className="m-cell" />
          <rect x="356" y="18" width="46" height="22" rx="4" className="m-cell" />
          <rect x="410" y="18" width="46" height="22" rx="4" className="m-cell" />
          <path d="M271 16 Q298 4 325 16 M325 16 Q352 4 379 16 M379 16 Q406 4 433 16" className="m-arrow" />
          <circle cx="271" cy="10" r="3.5" className="m-cursor" />
        </svg>
      )}
      {slideId === 'swap' && (
        <svg viewBox="0 0 560 52" preserveAspectRatio="xMaxYMid meet">
          <rect x="256" y="14" width="56" height="24" rx="6" className="m-box" />
          <rect x="402" y="14" width="56" height="24" rx="6" className="m-box" />
          <path d="M316 18 Q359 2 398 18" className="m-arrow" />
          <path d="M398 34 Q359 50 316 34" className="m-arrow" />
          <circle cx="284" cy="26" r="4" className="m-node m-n1" />
          <circle cx="430" cy="26" r="4" className="m-node m-n3" />
        </svg>
      )}
      {slideId === 'struct' && (
        <svg viewBox="0 0 560 52" preserveAspectRatio="xMaxYMid meet">
          <rect x="242" y="14" width="50" height="24" rx="6" className="m-cell m-c2" />
          <path d="M294 26 H344" className="m-arrow" />
          <rect x="348" y="10" width="124" height="32" rx="6" className="m-frame" />
          <line x1="410" y1="10" x2="410" y2="42" className="m-line" />
          <circle cx="267" cy="26" r="3.5" className="m-pulse" />
        </svg>
      )}
      {slideId === 'kinds' && (
        <svg viewBox="0 0 560 52" preserveAspectRatio="xMaxYMid meet">
          <path d="M362 12 L272 38 M362 12 L332 38 M362 12 L392 38 M362 12 L452 38" className="m-edge" />
          <circle cx="362" cy="12" r="5" className="m-node m-n1" />
          <circle cx="272" cy="38" r="4.5" className="m-node m-n2" />
          <circle cx="332" cy="38" r="4.5" className="m-node m-n2" />
          <circle cx="392" cy="38" r="4.5" className="m-node m-n3" />
          <circle cx="452" cy="38" r="4.5" className="m-node m-n3" />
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

export function PointersDemo({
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
  const [slideIdx, setSlideIdx] = useState(0)
  const [stepMap, setStepMap] = useState<Record<number, number>>({})
  const [auto, setAuto] = useState(false)
  const [copied, setCopied] = useState(false)
  const [boardZoom, setBoardZoom] = useState(1)
  const [showVideo, setShowVideo] = useState(false)

  const slide = SLIDES[slideIdx]
  const step = stepMap[slideIdx] ?? 0
  const hasVideo = slide.id === 'idea' || slide.id === 'num' || slide.id === 'swap' || slide.id === 'struct' || slide.id === 'kinds' || slide.id === 'prog'
  const isRun = !showVideo && (slide.id === 'num' || slide.id === 'addr' || slide.id === 'swap')

  const setStep = (next: number) =>
    setStepMap((prev) => ({ ...prev, [slideIdx]: Math.max(0, Math.min(slide.max, next)) }))

  const goNext = () => {
    setAuto(false)
    if (!showVideo && step < slide.max) setStep(step + 1)
    else if (hasVideo && !showVideo) setShowVideo(true)
    else if (slideIdx < SLIDES.length - 1) {
      setShowVideo(false)
      setSlideIdx(slideIdx + 1)
    } else nextTopic?.()
  }
  const goBack = () => {
    setAuto(false)
    if (showVideo) setShowVideo(false)
    else if (step > 0) setStep(step - 1)
    else if (slideIdx > 0) {
      setShowVideo(false)
      setSlideIdx(slideIdx - 1)
    }
  }

  useEffect(() => {
    if (!auto || !isRun) return
    if (step >= slide.max) {
      setAuto(false)
      return
    }
    const id = window.setTimeout(() => setStep(step + 1), 1750)
    return () => clearTimeout(id)
  }, [auto, isRun, step, slide.max])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || (e.target as Element)?.closest('.dv')) return
      if ((e.target as HTMLElement)?.closest('input,select,textarea,dialog')) return
      if (e.key === 'PageDown') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'PageUp') {
        e.preventDefault()
        goBack()
      } else if (e.key === ' ' && !(e.target as HTMLElement)?.closest('button')) {
        e.preventDefault()
        goNext()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const renderRun = (title: string, steps: RunStep[], codeLines: string[], fnName: 'main' | 'swap', initialView: React.ReactNode) => {
    const current = step > 0 ? steps[step - 1] : undefined
    const seen = new Set<number>()
    steps.slice(0, step).forEach((st) => {
      if (st.fn === (current?.fn ?? fnName)) st.hot.forEach((ln) => seen.add(ln))
    })
    const activeLines = current?.fn === 'swap' ? C_SWAP_FN : codeLines
    return (
      <div className="bt-run-grid">
        <div className="bt-run-left">
          <div className="bt-run-title">{title}</div>
          <div className={'bt-run-say ' + (current?.tone ?? '')}>{current?.say}</div>
          <div className="bt-run-calc">{current?.calc ?? '\u00a0'}</div>
          <div className="bt-fig">{current?.view ?? initialView}</div>
        </div>
        <div className="bt-run-right">
          <span className="bt-tag">C code, written as it runs</span>
          <CodePanel
            lines={activeLines}
            hot={current?.hot ?? []}
            note={current?.note ?? {}}
            seen={seen}
            showAll={step === steps.length}
          />
        </div>
      </div>
    )
  }

  const renderPoints = (items: React.ReactNode[]) =>
    items.map((node, i) => (
      <div key={i} className={'bt-point' + (step >= i ? ' in' : '') + (step === i ? ' fresh' : '')}>
        {node}
      </div>
    ))

  return (
    <div className="bt-demo" role="region" aria-label="Pointers classroom lesson">
      <div className={`bt-head bt-head-${slide.id}`}>
        <PointersNavBackdrop slideId={slide.id} />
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
        {slide.id === 'idea' && (
          showVideo ? (
            <PointerIdeaExplainerVideo />
          ) : (
          <div className="bt-grid">
            <div>
              <h2>What is a pointer?</h2>
              {renderPoints([
                <>Computer memory is like a long row of boxes. Every box has its own number. This number is called its <b className="blu">address</b>.</>,
                <>When we write int a = 10, C takes a free box, say number 2000, and keeps 10 in it. So a normal variable stores a <b className="grn">value</b>.</>,
                <>A <b className="red">pointer</b> is a variable that stores the <b className="blu">address</b> of another variable. Here p stores 2000, so p takes us to a.</>,
                <>It is like a room number written on paper. The paper is not the room, but it helps you reach the room.</>,
                <>We use two operators. <code>&amp;</code> gives the address of a variable. <code>*</code> goes to the address stored in a pointer.</>,
              ])}
            </div>
            <div className="bt-fig">
              <MemFig
                w={150}
                cells={[
                  { n: 'a', v: 10, ad: 2000, cls: step === 1 ? 'g' : undefined },
                  step >= 2 ? { n: 'p', v: '2000', ad: 3000, cls: 'r' } : { n: '', v: '', ad: 2004 },
                ]}
                arrows={step >= 2 ? [[1, 0]] : []}
              />
            </div>
          </div>
          )
        )}

        {slide.id === 'num' &&
          (showVideo ? (
            <PointerNumExplainerVideo />
          ) : (
            renderRun(
              'Dry run:',
              NUM_STEPS,
              C_NUM,
              'main',
              <MemFig cells={[{ n: 'a', v: '', ad: 2000 }, { n: 'p', v: '', ad: 3000 }]} />,
            )
          ))}

        {slide.id === 'addr' &&
          renderRun('Rule: p + i = address + i × size of one item', ADDR_STEPS, C_ADDR, 'main', <PtrArrayFig />)}

        {slide.id === 'swap' &&
          (showVideo ? (
            <PointerSwapExplainerVideo />
          ) : (
            renderRun(
              'Call by address:',
              SWAP_STEPS,
              C_SWAP_MAIN,
              'main',
              <MemFig w={118} gap={24} cells={[{ n: 'm', v: 10, ad: 2000 }, { n: 'n', v: 20, ad: 2004 }]} />,
            )
          ))}

        {slide.id === 'struct' &&
          (showVideo ? (
            <PointerStructExplainerVideo />
          ) : (
            <div className="bt-grid">
              <div>
                <h2>Pointer to a structure</h2>
                {renderPoints([
                  <>A <b className="red">structure</b> keeps different values together in one box. This one keeps a number and an address.</>,
                  <><code>struct node {'{'} int data; struct node *next; {'}'};</code></>,
                  <>If pointer p stores the address of this box, then *p is the box, and <code>(*p).data</code> is the number inside it.</>,
                  <>Writing this again and again is long. So C gives a short form: <b className="red"><code>p-&gt;data</code></b>. Both have the same meaning.</>,
                  <>The second part, next, stores the address of another box of the same type. So from one box we can reach the next one. This is how a linked list is made.</>,
                ])}
              </div>
              <div className="bt-fig">
                <StructNodeFig />
              </div>
            </div>
          ))}

        {slide.id === 'kinds' &&
          (showVideo ? (
            <PointerKindsExplainerVideo />
          ) : (
            <div className="bt-single">
              <h2>Kinds of pointers</h2>
              <table className="bt-time-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Meaning</th>
                    <th>Example</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['NULL pointer', 'It points to nothing. We can check for it before using the pointer.', 'int *p = NULL;'],
                    ['Wild pointer', 'We never gave it an address, so it may point anywhere.', 'int *p;'],
                    ['Dangling pointer', 'It still has the address of memory that is already freed.', 'free(p);'],
                    ['Void pointer', 'It can store the address of any type. We must cast it before use.', 'void *p;'],
                    ['Double pointer', 'It stores the address of another pointer.', 'int **q = &p;'],
                  ].map(([name, meaning, ex], i) => (
                    <tr key={name} className={step >= i ? 'in' : ''}>
                      <td className="b">{name}</td>
                      <td>{meaning}</td>
                      <td><code>{ex}</code></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className={'bt-point bt-summary' + (step >= 5 ? ' in fresh' : '')}>
                When a pointer has nothing to point to, set it to <b className="red">NULL</b>. Then the program can check it safely.
              </div>
            </div>
          ))}

        {slide.id === 'prog' &&
          (showVideo ? (
            <PointerProgramExplainerVideo />
          ) : (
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
                <span className="bt-prog-out">Output: <code>10 20 10 20 20 10</code></span>
              </div>
              <ProgramCode code={FULL_PROGRAM} />
            </div>
          ))}

        {slide.id === 'exam' && (
          <div className="bt-grid">
            <div>
              <span className="bt-tag">Definition</span>
              <div className="bt-point in">
                A pointer is a variable that stores the memory address of another variable of the same type.
              </div>
              <div className={'bt-exam-block' + (step >= 1 ? ' in' : '')}>
                <span className="bt-tag">Points to write</span>
                <ul>
                  <li>&amp; is the address operator and * is the dereference operator.</li>
                  <li>p + i moves ahead by i × sizeof(type) bytes.</li>
                  <li>The array name gives the address of its first element, so a[i] is the same as *(a + i).</li>
                  <li>In call by address, the function gets addresses, so it can change the real variables.</li>
                  <li>Pointers are used in dynamic memory, linked lists, trees and passing arrays to functions.</li>
                  <li>If two pointers point into the same array, their difference is the number of elements between them.</li>
                </ul>
              </div>
            </div>
            <div className={'bt-exam-side bt-exam-block' + (step >= 2 ? ' in' : '')}>
              <span className="bt-tag">Practice questions</span>
              <ol>
                <li>Define pointer. Explain &amp; and * with a memory diagram.</li>
                <li>If int a[5] starts at 1000 and int takes 4 bytes, find the address of a[3].</li>
                <li>Write a C program to swap two numbers using pointers.</li>
                <li>Differentiate between call by value and call by address.</li>
                <li>What are NULL, void, wild and dangling pointers?</li>
                <li>Explain pointer arithmetic with an example.</li>
              </ol>
            </div>
          </div>
        )}
      </div>

      <div className="bt-foot">
        {onSwitchPart && (
          <div className="bt-part-switch" role="group" aria-label="Topic part">
            <button aria-pressed="true" onClick={() => onSwitchPart('pointers')}>
              Pointers
            </button>
            <button aria-pressed="false" onClick={() => onSwitchPart('dma')}>
              Dynamic memory
            </button>
          </div>
        )}
        <div className="bt-nav">
          {isRun && (
            <button
              className="bt-btn"
              onClick={() => {
                if (!auto && step >= slide.max) setStep(0)
                setAuto((v) => !v)
              }}
            >
              {auto ? <Pause /> : <Play />} {auto ? 'Pause' : 'Auto play'}
            </button>
          )}
          <button data-board-step="back" className="bt-btn" disabled={!showVideo && slideIdx === 0 && step === 0} onClick={goBack}>
            <ArrowLeft /> Back
          </button>
          <button data-board-step="next" className="bt-btn main" disabled={!nextTopic && slideIdx === SLIDES.length - 1 && step >= slide.max} onClick={goNext}>
            {nextTopic && slideIdx === SLIDES.length - 1 && step >= slide.max ? 'Next topic' : 'Next'} <ArrowRight />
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
    </div>
  )
}
