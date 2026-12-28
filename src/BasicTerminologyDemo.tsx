import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Box, ChevronDown, ChevronUp, CircleHelp, Download, Film, Grid2X2, Layers, LayoutGrid, Maximize2, Minimize2, Presentation, Settings2, ZoomIn, ZoomOut } from 'lucide-react'
import {RecordExercise} from './RecordExercise'
import { Block } from './Model'
import { SlideExplainerVideo } from './SlideExplainerVideo'
import { WordsExplainerVideo } from './WordsExplainerVideo'
import { TypesExplainerVideo } from './TypesExplainerVideo'
import { OpsExplainerVideo } from './OpsExplainerVideo'
import { AlgoExplainerVideo } from './AlgoExplainerVideo'
import { AdtExplainerVideo } from './AdtExplainerVideo'
import { TimeExplainerVideo } from './TimeExplainerVideo'
import './basicTerminologyDemo.css'

type Paint = 'plain' | 'active' | 'visited' | 'found'

interface SlideMeta {
  id: string
  tab: string
  max: number
  hint: (step: number) => string
}

const SLIDES: SlideMeta[] = [
  {
    id: 'data',
    tab: 'Data',
    max: 4,
    hint: (s) => ['what is information', 'the problem', 'the definition', 'why there are many'][s] ?? '',
  },
  {
    id: 'words',
    tab: 'Words',
    max: 5,
    hint: (s) => ['elementary and group item', 'field', 'record', 'file', 'primary key'][s] ?? '',
  },
  {
    id: 'types',
    tab: 'Types',
    max: 5,
    hint: (s) => ['primitive', 'non-primitive', 'linear', 'non-linear', 'static and dynamic'][s] ?? '',
  },
  {
    id: 'ops',
    tab: 'Operations',
    max: 5,
    hint: (s) => ['search', 'insert', 'delete', 'sort', 'merge'][s] ?? '',
  },
  {
    id: 'algo',
    tab: 'Algorithm',
    max: 4,
    hint: (s) =>
      ['an example', 'input and output', 'definiteness and finiteness', 'effectiveness'][s] ?? '',
  },
  {
    id: 'adt',
    tab: 'ADT',
    max: 4,
    hint: (s) => ['the meaning', 'example', 'how we build it', 'plan and building'][s] ?? '',
  },
  {
    id: 'time',
    tab: 'Time',
    max: 3,
    hint: (s) => (s < 2 ? 'next row' : s === 2 ? 'what to remember' : ''),
  },
  {
    id: 'exam',
    tab: 'Exam',
    max: 2,
    hint: (s) => ['points to write', 'practice questions'][s] ?? '',
  },
]

function ArrayBoxes({
  values,
  paints = {},
  pointer,
  showIndex = true,
  is3D,
  cellW = 68,
}: {
  values: (number | string)[]
  paints?: Record<number, Paint>
  pointer?: { label: string; index: number }
  showIndex?: boolean
  is3D: boolean
  cellW?: number
}) {
  const gap = is3D ? 12 : 0
  const totalW = Math.max(280, 32 + values.length * (cellW + gap) - gap)
  const h = pointer ? 168 : showIndex ? 124 : 100
  return (
    <svg
      viewBox={`0 0 ${totalW} ${h}`}
      className="bt-svg"
      style={{ maxWidth: Math.min(520, totalW * 1.18), margin: '0 auto' }}
      role="img"
      aria-label={`Values ${values.join(', ')}`}
    >
      {values.map((val, i) => {
        const cx = 16 + i * (cellW + gap) + cellW / 2
        const cy = 52
        const paint = paints[i] ?? 'plain'
        const isNum = typeof val === 'number'
        if (is3D && isNum) {
          return (
            <g key={i} className="bt-pop" transform={`translate(${cx} ${cy})`}>
              <Block w={cellW - 8} h={56} angle={0.42} tilt={0.32} value={val} paint={paint} />
              {showIndex && (
                <text x={0} y={52} textAnchor="middle" className="bt-idx">
                  {i}
                </text>
              )}
            </g>
          )
        }
        const cls =
          paint === 'active'
            ? 'bt-box bt-box-red'
            : paint === 'found'
              ? 'bt-box bt-box-grn'
              : paint === 'visited'
                ? 'bt-box bt-box-blu'
                : 'bt-box'
        return (
          <g key={i} className="bt-pop">
            <rect
              x={16 + i * (cellW + gap)}
              y={20}
              width={cellW}
              height={58}
              rx={is3D ? 8 : 4}
              className={cls}
            />
            <text x={cx} y={56} textAnchor="middle" className="bt-val">
              {val}
            </text>
            {showIndex && (
              <text x={cx} y={100} textAnchor="middle" className="bt-idx">
                {i}
              </text>
            )}
          </g>
        )
      })}
      {pointer && pointer.index >= 0 && pointer.index < values.length && (() => {
        const px = 16 + pointer.index * (cellW + gap) + cellW / 2
        const topY = showIndex ? 114 : 88
        return (
          <g className="bt-ptr">
            <line x1={px} y1={topY + 24} x2={px} y2={topY + 4} stroke="#cf2f2a" strokeWidth="2.4" />
            <path d={`M ${px - 6} ${topY + 11} L ${px} ${topY + 3} L ${px + 6} ${topY + 11}`} fill="none" stroke="#cf2f2a" strokeWidth="2.4" />
            <text x={px} y={topY + 44} textAnchor="middle" className="bt-ptr-txt">
              {pointer.label}
            </text>
          </g>
        )
      })()}
    </svg>
  )
}

function DataDiagram({ step, is3D }: { step: number; is3D: boolean }) {
  if (step < 3) {
    const items = [
      { x: 64, y: 66, t: '72', hi: step === 1 },
      { x: 224, y: 54, t: 'Ravi', hi: step === 1 },
      { x: 358, y: 108, t: '91', hi: false },
      { x: 112, y: 168, t: 'Asha', hi: false },
      { x: 274, y: 204, t: '64', hi: false },
      { x: 378, y: 220, t: 'Kabir', hi: false },
    ]
    return (
      <svg viewBox="0 0 440 260" className="bt-svg" aria-hidden="true">
        {step === 1 && (
          <path
            d="M 94 56 C 128 24, 158 24, 186 42"
            fill="none"
            stroke="#cf2f2a"
            strokeWidth="3"
            className="bt-draw"
          />
        )}
        {items.map((it) => (
          <text
            key={it.t}
            x={it.x}
            y={it.y}
            textAnchor="middle"
            className={'bt-scatter' + (it.hi ? ' red' : '')}
          >
            {it.t}
          </text>
        ))}
        {step === 2 && (
          <text x="220" y="246" textAnchor="middle" className="bt-caption-red">
            Loose pile = slow to search
          </text>
        )}
      </svg>
    )
  }
  return <RecordExercise is3D={is3D} />
}

function WordsDiagram({ step }: { step: number }) {
  const mode = [0, 0, 1, 2, 3, 4][step]
  const rows = [
    ['1', 'Ravi', '72'],
    ['2', 'Asha', '91'],
    ['3', 'Kabir', '64'],
  ]
  const labels = ['one value', 'a field: one column', 'a record: one row', 'a file: all records', 'key: finds one record']
  return (
    <div className="bt-rec-wrap">
      <table className="bt-rec-table">
        <thead>
          <tr>
            {['Roll', 'Name', 'Marks'].map((h, j) => (
              <th key={h} className={(mode === 1 && j === 2) || (mode === 4 && j === 0) ? 'bt-hl-red' : ''}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r[0]}>
              {r.map((cell, j) => {
                const hi =
                  (mode === 0 && i === 1 && j === 2) ||
                  (mode === 1 && j === 2) ||
                  (mode === 2 && i === 1) ||
                  (mode === 4 && j === 0)
                const grn = mode === 3
                return (
                  <td key={j} className={grn ? 'bt-cell-grn' : hi ? 'bt-cell-red' : ''}>
                    {cell}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="bt-rec-note">{labels[mode]}</div>
    </div>
  )
}

function TypesDiagram({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 600 315" className="bt-svg" aria-hidden="true">
      {step >= 1 && <line x1="300" y1="54" x2="140" y2="96" className="bt-edge" />}
      {step >= 2 && <line x1="300" y1="54" x2="430" y2="96" className="bt-edge" />}
      {step >= 3 && <line x1="430" y1="142" x2="335" y2="184" className="bt-edge" />}
      {step >= 4 && <line x1="430" y1="142" x2="520" y2="184" className="bt-edge" />}

      <g className="bt-pop">
        <rect x="200" y="10" width="200" height="44" rx="8" className="bt-box" />
        <text x="300" y="39" textAnchor="middle" className="bt-node-txt">Data structure</text>
      </g>

      {step >= 1 && (
        <g className="bt-pop">
          <rect x="65" y="96" width="150" height="46" rx="8" className="bt-box bt-box-blu" />
          <text x="140" y="126" textAnchor="middle" className="bt-node-txt blu">Primitive</text>
          {['int', 'char', 'float', 'pointer'].map((t, i) => (
            <text key={t} x="140" y={176 + i * 28} textAnchor="middle" className="bt-leaf">
              {t}
            </text>
          ))}
        </g>
      )}

      {step >= 2 && (
        <g className="bt-pop">
          <rect x="340" y="96" width="180" height="46" rx="8" className="bt-box bt-box-blu" />
          <text x="430" y="126" textAnchor="middle" className="bt-node-txt blu">Non-primitive</text>
        </g>
      )}

      {step >= 3 && (
        <g className="bt-pop">
          <rect x="275" y="184" width="120" height="44" rx="8" className="bt-box bt-box-grn" />
          <text x="335" y="213" textAnchor="middle" className="bt-node-txt grn">Linear</text>
          {['array', 'stack', 'queue', 'linked list'].map((t, i) => (
            <text key={t} x="335" y={256 + i * 21} textAnchor="middle" className="bt-leaf sm">
              {t}
            </text>
          ))}
        </g>
      )}

      {step >= 4 && (
        <g className="bt-pop">
          <rect x="450" y="184" width="140" height="44" rx="8" className="bt-box bt-box-grn" />
          <text x="520" y="213" textAnchor="middle" className="bt-node-txt grn">Non-linear</text>
          {['tree', 'graph'].map((t, i) => (
            <text key={t} x="520" y={256 + i * 24} textAnchor="middle" className="bt-leaf sm">
              {t}
            </text>
          ))}
        </g>
      )}
    </svg>
  )
}

function ArrayStrip({
  values,
  paints = {},
  pointer,
  label,
}: {
  values: number[]
  paints?: Record<number, Paint>
  pointer?: { label: string; index: number }
  label?: string
}) {
  return (
    <div style={{ display: 'grid', gap: 8, justifyItems: 'center', width: '100%' }}>
      {label && (
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#4b5b73' }}>
          {label}
        </div>
      )}
      <ArrayBoxes
        values={values}
        paints={paints}
        pointer={pointer}
        is3D={false}
        cellW={64}
      />
    </div>
  )
}

function OperationsDiagram({ step }: { step: number; is3D: boolean }) {
  if (step === 0)
    return (
      <ArrayStrip
        label="1. Traverse: visit index 0 → 3"
        values={[7, 3, 9, 5]}
        paints={{ 0: 'active', 1: 'visited', 2: 'visited', 3: 'visited' }}
        pointer={{ label: 'visit [0..3]', index: 0 }}
      />
    )
  if (step === 1)
    return (
      <ArrayStrip
        label="2. Search: target = 9"
        values={[7, 3, 9, 5]}
        paints={{ 0: 'visited', 1: 'visited', 2: 'found' }}
        pointer={{ label: 'found 9', index: 2 }}
      />
    )
  if (step === 2)
    return (
      <ArrayStrip
        label="3. Insert 8 at [2] → shift 9, 5 right"
        values={[7, 3, 8, 9, 5]}
        paints={{ 2: 'found', 3: 'visited', 4: 'visited' }}
        pointer={{ label: 'inserted 8', index: 2 }}
      />
    )
  if (step === 3)
    return (
      <ArrayStrip
        label="4. Delete 9 → shift 5 left"
        values={[7, 3, 8, 5]}
        paints={{ 3: 'active' }}
        pointer={{ label: '5 shifted', index: 3 }}
      />
    )
  if (step === 4)
    return (
      <ArrayStrip
        label="5. Sort: ascending order"
        values={[3, 5, 7, 8]}
        paints={{ 0: 'found', 1: 'found', 2: 'found', 3: 'found' }}
      />
    )
  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'center', width: '100%' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, auto))', gap: 16, alignItems: 'center' }}>
        <ArrayStrip label="Sorted List A" values={[3, 7]} paints={{ 0: 'visited', 1: 'visited' }} />
        <ArrayStrip label="Sorted List B" values={[5, 8]} paints={{ 0: 'active', 1: 'active' }} />
      </div>
      <ArrayStrip
        label="6. Merged Sorted Array"
        values={[3, 5, 7, 8]}
        paints={{ 0: 'found', 1: 'found', 2: 'found', 3: 'found' }}
      />
    </div>
  )
}

function AlgorithmDiagram({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 460 190" className="bt-svg" aria-hidden="true">
      {['Input', 'Steps', 'Output'].map((t, i) => {
        const x = 16 + i * 156
        const cls = i === 0 ? 'bt-box bt-box-blu' : i === 1 ? 'bt-box bt-box-red' : 'bt-box bt-box-grn'
        return (
          <g key={t} className="bt-pop">
            <rect x={x} y={46} width={118} height={64} rx="10" className={cls} />
            <text x={x + 59} y={85} textAnchor="middle" className="bt-node-txt">
              {t}
            </text>
            {i > 0 && (
              <g>
                <line x1={x - 32} y1={78} x2={x - 6} y2={78} stroke="#1d2740" strokeWidth="2.8" />
                <path d={`M ${x - 13} 71 L ${x - 5} 78 L ${x - 13} 85`} fill="none" stroke="#1d2740" strokeWidth="2.8" />
              </g>
            )}
          </g>
        )
      })}
      {step >= 3 && (
        <text x="230" y="154" textAnchor="middle" className="bt-caption-red">
          the steps must end
        </text>
      )}
    </svg>
  )
}

function AdtDiagram({ step }: { step: number }) {
  if (step < 2) {
    return (
      <svg viewBox="0 0 440 245" className="bt-svg" aria-hidden="true">
        <rect x="44" y="14" width="352" height="94" rx="12" className="bt-box bt-box-grn" />
        <text x="220" y="54" textAnchor="middle" className="bt-node-txt grn">Withdraw, Balance</text>
        <text x="220" y="88" textAnchor="middle" className="bt-sub">what you can do</text>
        <rect x="44" y="128" width="352" height="94" rx="12" className={step ? 'bt-box bt-box-blu' : 'bt-box'} />
        <text x="220" y="168" textAnchor="middle" className={'bt-node-txt' + (step ? ' blu' : '')}>Machine inside</text>
        <text x="220" y="202" textAnchor="middle" className="bt-sub">how it is done, hidden</text>
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 460 250" className="bt-svg" aria-hidden="true">
      <rect x="115" y="14" width="230" height="76" rx="10" className="bt-box bt-box-grn" />
      <text x="230" y="48" textAnchor="middle" className="bt-node-txt grn">Stack ADT</text>
      <text x="230" y="76" textAnchor="middle" className="bt-sub">push, pop, peek</text>
      {step >= 3 && (
        <g className="bt-pop">
          <line x1="175" y1="90" x2="115" y2="146" className="bt-edge" />
          <line x1="285" y1="90" x2="345" y2="146" className="bt-edge" />
          <rect x="28" y="146" width="174" height="76" rx="10" className="bt-box bt-box-blu" />
          <text x="115" y="179" textAnchor="middle" className="bt-node-txt blu">array</text>
          <text x="115" y="206" textAnchor="middle" className="bt-sub">one way to build it</text>
          <rect x="258" y="146" width="174" height="76" rx="10" className="bt-box bt-box-blu" />
          <text x="345" y="179" textAnchor="middle" className="bt-node-txt blu">linked list</text>
          <text x="345" y="206" textAnchor="middle" className="bt-sub">another way</text>
        </g>
      )}
    </svg>
  )
}

function NavSlideBackdrop({ slideId }: { slideId: string }) {
  return (
    <div className={`bt-nav-backdrop bt-motif-${slideId}`} aria-hidden="true" key={slideId}>
      {slideId === 'data' && (
        <svg viewBox="0 0 320 52" preserveAspectRatio="xMaxYMid meet">
          <path d="M98 26 H112 M150 26 H164 M202 26 H216" className="m-edge" />
          <rect className="m-cell m-c1" x="60" y="13" width="38" height="26" rx="6" />
          <rect className="m-cell m-c2" x="112" y="13" width="38" height="26" rx="6" />
          <rect className="m-cell m-c3" x="164" y="13" width="38" height="26" rx="6" />
          <rect className="m-cell m-c1" x="216" y="13" width="38" height="26" rx="6" />
        </svg>
      )}
      {slideId === 'words' && (
        <svg viewBox="0 0 320 52" preserveAspectRatio="xMaxYMid meet">
          <rect x="64" y="9" width="216" height="34" rx="5" className="m-frame" />
          <line x1="64" y1="20" x2="280" y2="20" className="m-line" />
          <line x1="132" y1="9" x2="132" y2="43" className="m-line" />
          <line x1="206" y1="9" x2="206" y2="43" className="m-line" />
          <rect className="m-row-scan" x="68" y="22" width="208" height="9" rx="2.5" />
        </svg>
      )}
      {slideId === 'types' && (
        <svg viewBox="0 0 320 52" preserveAspectRatio="xMaxYMid meet">
          <path d="M180 13 L126 37 M180 13 L234 37" className="m-edge" />
          <circle cx="180" cy="13" r="5" className="m-node m-n1" />
          <circle cx="126" cy="37" r="4.5" className="m-node m-n2" />
          <circle cx="234" cy="37" r="4.5" className="m-node m-n3" />
        </svg>
      )}
      {slideId === 'ops' && (
        <svg viewBox="0 0 320 52" preserveAspectRatio="xMaxYMid meet">
          <rect x="76" y="18" width="30" height="22" rx="4" className="m-cell" />
          <rect x="114" y="18" width="30" height="22" rx="4" className="m-cell" />
          <rect x="152" y="18" width="30" height="22" rx="4" className="m-cell" />
          <rect x="190" y="18" width="30" height="22" rx="4" className="m-cell" />
          <rect x="228" y="18" width="30" height="22" rx="4" className="m-cell" />
          <circle cx="91" cy="10" r="3.5" className="m-cursor" />
        </svg>
      )}
      {slideId === 'algo' && (
        <svg viewBox="0 0 320 52" preserveAspectRatio="xMaxYMid meet">
          <path d="M84 26 H146 M192 26 H254" className="m-edge" />
          <circle cx="78" cy="26" r="5" className="m-node m-n1" />
          <rect x="146" y="16" width="46" height="20" rx="6" className="m-cell m-c2" />
          <circle cx="260" cy="26" r="5" className="m-node m-n3" />
          <circle cx="84" cy="26" r="3.5" className="m-pulse" />
        </svg>
      )}
      {slideId === 'adt' && (
        <svg viewBox="0 0 320 52" preserveAspectRatio="xMaxYMid meet">
          <path d="M62 26 H112 M224 26 H274" className="m-arrow" />
          <rect x="116" y="11" width="104" height="30" rx="8" className="m-box" />
          <circle cx="168" cy="26" r="4" className="m-node m-n2" />
        </svg>
      )}
      {slideId === 'time' && (
        <svg viewBox="0 0 320 52" preserveAspectRatio="xMaxYMid meet">
          <path d="M72 41 H272 M72 41 V11" className="m-axis" />
          <path d="M76 39 Q174 37 266 11" className="m-curve" />
        </svg>
      )}
      {(slideId === 'space' || slideId === 'exam') && (
        <svg viewBox="0 0 320 52" preserveAspectRatio="xMaxYMid meet">
          <rect x="96" y="26" width="26" height="16" rx="4" className="m-bar m-b1" />
          <rect x="136" y="18" width="26" height="24" rx="4" className="m-bar m-b2" />
          <rect x="176" y="11" width="26" height="31" rx="4" className="m-bar m-b3" />
          <rect x="216" y="20" width="26" height="22" rx="4" className="m-bar m-b2" />
        </svg>
      )}
    </div>
  )
}

export function BasicTerminologyDemo({
  isFullscreen,
  onToggleFullscreen,
  onSwitchToClassic,
  onOpenSyllabus,
  onOpenAdvancedUnit1,
  gridOn,
  onToggleGrid,
  onOpenGuide,
  onOpenUnits,
  onExport,
  onSettings,
}: {
  isFullscreen: boolean
  onToggleFullscreen: () => void
  onSwitchToClassic: () => void
  onOpenSyllabus?: () => void
  onOpenAdvancedUnit1?: () => void
  gridOn?: boolean
  onToggleGrid?: () => void
  onOpenGuide?: () => void
  onOpenUnits?: () => void
  onExport?: () => void
  onSettings?: () => void
}) {
  const [slideIdx, setSlideIdx] = useState(0)
  const [stepMap, setStepMap] = useState<Record<number, number>>({})
  const [is3D, setIs3D] = useState(true)
  const [showVideo, setShowVideo] = useState(false)
  const [boardZoom, setBoardZoom] = useState(1)
  const [controlsOpen, setControlsOpen] = useState(false)

  const slide = SLIDES[slideIdx]
  const step = stepMap[slideIdx] ?? 0
  const hasVideo = slide.id === 'data' || slide.id === 'words' || slide.id === 'types' || slide.id === 'ops' || slide.id === 'algo' || slide.id === 'adt' || slide.id === 'time'
  const toggleVideo = () => {
    setShowVideo((v) => !v)
    setControlsOpen(false)
  }
  const setStep = (next: number) =>
    setStepMap((prev) => ({ ...prev, [slideIdx]: Math.max(0, Math.min(slide.max, next)) }))

  const goNext = () => {
    if (!showVideo && step < slide.max) setStep(step + 1)
    else if (hasVideo && !showVideo) setShowVideo(true)
    else if (slideIdx < SLIDES.length - 1) {
      setShowVideo(false)
      setSlideIdx(slideIdx + 1)
    }
  }
  const goBack = () => {
    if (showVideo) setShowVideo(false)
    else if (step > 0) setStep(step - 1)
    else if (slideIdx > 0) {
      setShowVideo(false)
      setSlideIdx(slideIdx - 1)
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input,select,textarea,dialog,.dv')) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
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

  const boardPress = useRef<{ x: number; y: number } | null>(null)
  const show3DToggle = !showVideo && slide.id === 'data'

  const renderPoints = (items: React.ReactNode[]) =>
    items.map((node, i) => (
      <div key={i} className={'bt-point' + (step >= i ? ' in' : '') + (step === i ? ' fresh' : '')}>
        {node}
      </div>
    ))

  return (
    <div className="bt-demo" role="region" aria-label="Basic terminology classroom lesson">
      <div className={`bt-head bt-head-${slide.id}`}>
        <NavSlideBackdrop slideId={slide.id} />
        <div className="bt-tabs" role="tablist" aria-label="Lesson slides">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={i === slideIdx}
              onClick={() => {
                setShowVideo(false)
                setSlideIdx(i)
              }}
            >
              {i + 1}. {s.tab}
            </button>
          ))}
        </div>
      </div>

      <div
        className="bt-body"
        style={{ zoom: boardZoom }}
        onPointerDown={(event) => {
          boardPress.current = event.isPrimary && event.button === 0
            ? { x: event.clientX, y: event.clientY }
            : null
        }}
        onPointerCancel={() => { boardPress.current = null }}
        onClick={(event) => {
          const start = boardPress.current
          boardPress.current = null
          if (!start || !event.detail || event.defaultPrevented || controlsOpen) return
          if ((event.target as Element).closest(".dv, button, a, input, select, textarea, [role=button], [contenteditable], canvas")) return
          if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8 || window.getSelection()?.toString()) return
          const rect = event.currentTarget.getBoundingClientRect()
          const target = slideIdx + (event.clientX < rect.left + rect.width / 2 ? -1 : 1)
          if (target < 0 || target >= SLIDES.length) return
          setShowVideo(false)
          setSlideIdx(target)
        }}
      >
        {(showVideo && hasVideo) || slide.id === 'data' ? (
          slide.id === 'words' ? (
            <WordsExplainerVideo />
          ) : slide.id === 'types' ? (
            <TypesExplainerVideo />
          ) : slide.id === 'ops' ? (
            <OpsExplainerVideo />
          ) : slide.id === 'algo' ? (
            <AlgoExplainerVideo />
          ) : slide.id === 'adt' ? (
            <AdtExplainerVideo />
          ) : slide.id === 'time' ? (
            <TimeExplainerVideo />
          ) : (
            <SlideExplainerVideo />
          )
        ) : (
          <>
            {false && slide.id === 'data' && (
          <div className="bt-grid">
            <div>
              <h2>What is a data structure?</h2>
              {renderPoints([
                <>Suppose a teacher writes 72, 91 and 64 on paper. These are only raw values. We call them <b className="blu">data</b>.</>,
                <>Now we add names: Ravi got 72 and Asha got 91. The same values now tell us something useful. This is <b className="blu">information</b>.</>,
                <>If a college has 5000 students, finding one student in a loose pile of papers is very slow. So we must keep the data in some order.</>,
                <>A <b className="red">data structure</b> is a way to arrange and store data in memory, so that we can find it and change it easily.</>,
                <>Different work needs a different arrangement. That is why this subject has many data structures.</>,
              ])}
            </div>
            <div className="bt-fig">
              <DataDiagram step={step} is3D={is3D} />
            </div>
          </div>
        )}

        {slide.id === 'words' && (
          <div className="bt-grid">
            <div>
              <h2>Terms we will use in every chapter</h2>
              {renderPoints([
                <>This table keeps the marks of three students. Each single value in it, like 91, is a <b className="red">data item</b>.</>,
                <>A value we cannot divide further, like 91, is an <b className="blu">elementary item</b>. A value we can divide, like a full name into first and last name, is a <b className="blu">group item</b>.</>,
                <>Each column stores one property of the students. It is called a <b className="red">field</b> or attribute.</>,
                <>Each row stores all the details of one student. It is called a <b className="red">record</b>. The student is the <b className="blu">entity</b>.</>,
                <>All the records together make a <b className="red">file</b>.</>,
                <>Two students can have the same name, but not the same roll number. So the roll number finds exactly one record. Such a field is a <b className="red">primary key</b>.</>,
              ])}
            </div>
            <div className="bt-fig">
              <WordsDiagram step={step} />
            </div>
          </div>
        )}

        {slide.id === 'types' && (
          <div className="bt-grid bt-grid-tree">
            <div>
              <h2>Types of data structures</h2>
              {renderPoints([
                <>We divide data structures into two groups by asking one question: does C already give it, or do we have to build it?</>,
                <><b className="blu">Primitive</b>: C already gives these types, like int and char. One variable holds one value.</>,
                <><b className="blu">Non-primitive</b>: we build these by joining primitive types. One structure can hold many values.</>,
                <><b className="grn">Linear</b>: the items come one after another, like people standing in a line.</>,
                <><b className="grn">Non-linear</b>: one item can be joined to many items, like a family tree.</>,
                <>One more difference: an array has a fixed size, so it is <b className="red">static</b>. A linked list can grow while the program runs, so it is <b className="red">dynamic</b>.</>,
              ])}
            </div>
            <div className="bt-fig">
              <TypesDiagram step={step} />
            </div>
          </div>
        )}

        {slide.id === 'ops' && (
          <div className="bt-grid">
            <div>
              <h2>Six operations on data</h2>
              {renderPoints([
                <><b className="red">Traversing</b> means going to every item once. Example: print all the marks.</>,
                <><b className="red">Searching</b> means finding the place of an item. Example: where is 9?</>,
                <><b className="red">Inserting</b> means adding a new item. Example: a new student joins, so we add 8.</>,
                <><b className="red">Deleting</b> means removing an item. Example: the student with 9 leaves.</>,
                <><b className="red">Sorting</b> means keeping the items in order, from small to big or from big to small.</>,
                <><b className="red">Merging</b> means joining two sorted lists into one sorted list.</>,
              ])}
            </div>
            <div className="bt-fig">
              <OperationsDiagram step={step} is3D={is3D} />
            </div>
          </div>
        )}

        {slide.id === 'algo' && (
          <div className="bt-grid">
            <div>
              <h2>What is an algorithm?</h2>
              {renderPoints([
                <>An <b className="red">algorithm</b> is a list of clear steps to solve a problem. We first write the steps, and then we write the C program.</>,
                <>Example: to find the biggest number, take the first number as the biggest. Compare it with each next number. If the next one is bigger, keep that one.</>,
                <>A correct algorithm has five properties. <b className="blu">Input</b>: it takes zero or more values. <b className="blu">Output</b>: it gives at least one result.</>,
                <><b className="blu">Definiteness</b>: every step has only one meaning. <b className="blu">Finiteness</b>: it ends after some steps.</>,
                <><b className="blu">Effectiveness</b>: every step is simple enough to be done with pen and paper.</>,
              ])}
            </div>
            <div className="bt-fig">
              <AlgorithmDiagram step={step} />
            </div>
          </div>
        )}

        {slide.id === 'adt' && (
          <div className="bt-grid">
            <div>
              <h2>What is an abstract data type (ADT)?</h2>
              {renderPoints([
                <>Think of an ATM. You know what it can do: withdraw money and show the balance. You do not know how it works inside, and you can still use it.</>,
                <>An <b className="red">abstract data type (ADT)</b> is the same idea for data. It tells us <b className="grn">which operations we can do</b>. It hides <b className="blu">how they are done inside</b>.</>,
                <>Example: the stack ADT gives three operations. Push adds an item, pop removes an item, and peek shows the top item.</>,
                <>To write a stack in C, we must decide how to store its items. We can use an array or a linked list. This choice is the <b className="red">data structure</b>.</>,
                <>In both cases the user still calls push and pop. So the ADT is the plan, and the data structure is how we build that plan.</>,
              ])}
            </div>
            <div className="bt-fig">
              <AdtDiagram step={step} />
            </div>
          </div>
        )}

        {slide.id === 'time' && (
          <div className="bt-single">
            <h2>How do we compare two solutions?</h2>
            <table className="bt-time-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Runs for n = 5</th>
                  <th>Runs for n = 100</th>
                  <th>We write</th>
                </tr>
              </thead>
              <tbody>
                <tr className={step >= 0 ? 'in' : ''}>
                  <td className="b">No loop</td>
                  <td>1</td>
                  <td>1</td>
                  <td className="b red">O(1)</td>
                </tr>
                <tr className={step >= 1 ? 'in' : ''}>
                  <td className="b">One loop</td>
                  <td>5</td>
                  <td>100</td>
                  <td className="b red">O(n)</td>
                </tr>
                <tr className={step >= 2 ? 'in' : ''}>
                  <td className="b">Loop inside a loop</td>
                  <td>25</td>
                  <td>10000</td>
                  <td className="b red">O(n²)</td>
                </tr>
              </tbody>
            </table>
            <div className={'bt-point bt-summary' + (step >= 3 ? ' in fresh' : '')}>
              <b className="blu">Time complexity</b> tells how the number of steps grows when n grows.{' '}
              <b className="blu">Space complexity</b> tells how the extra memory grows when n grows.
              <br />
              Suppose we search for a name in a list. <b className="grn">Best case</b>: it is the first name.{' '}
              <b className="grn">Worst case</b>: it is the last name, or it is not there.{' '}
              <b className="grn">Average case</b>: it is somewhere in the middle.
            </div>
          </div>
        )}

        {slide.id === 'exam' && (
          <div className="bt-grid">
            <div>
              <span className="bt-tag">Definition</span>
              <div className="bt-point in">
                A data structure is a way of organising data items in memory, along with the relation between them, so that operations on the data can be done efficiently.
              </div>
              <div className={'bt-exam-block' + (step >= 1 ? ' in' : '')}>
                <span className="bt-tag">Points to write</span>
                <ul>
                  <li>Explain data, information, field, record, file, entity and primary key with one student table.</li>
                  <li>Draw the tree: primitive and non-primitive, then linear and non-linear.</li>
                  <li>Explain the six operations: traversing, searching, inserting, deleting, sorting, merging.</li>
                  <li>An ADT tells which operations are possible. A data structure tells how the data is stored to do them.</li>
                  <li>Write the five properties of an algorithm.</li>
                  <li>Compare solutions by time complexity and space complexity.</li>
                </ul>
              </div>
            </div>
            <div className={'bt-exam-side bt-exam-block' + (step >= 2 ? ' in' : '')}>
              <span className="bt-tag">Practice questions</span>
              <ol>
                <li>What is a data structure? Classify data structures with a neat diagram.</li>
                <li>Explain field, record, file and primary key with an example.</li>
                <li>Differentiate between linear and non-linear data structures.</li>
                <li>What is an ADT? Explain with stack as an example.</li>
                <li>What are the characteristics of an algorithm?</li>
                <li>What is the difference between time and space complexity?</li>
              </ol>
            </div>
          </div>
        )}
          </>
        )}
      </div>

      <div className="bt-foot">
        <div className="bt-nav">
          <button
            className="bt-btn"
            disabled={!showVideo && slideIdx === 0 && step === 0}
            onClick={goBack}
          >
            <ArrowLeft /> Back
          </button>
          <button
            className="bt-btn main"
            disabled={slideIdx === SLIDES.length - 1 && step >= slide.max}
            onClick={goNext}
          >
            Next <ArrowRight />
          </button>
        </div>
      </div>

      <div className={'bt-bottom-shutter' + (controlsOpen ? '' : ' closed')}>
        <button
          type="button"
          className="bt-shutter-tab"
          aria-expanded={controlsOpen}
          onClick={() => setControlsOpen((o) => !o)}
          title={controlsOpen ? 'Hide controls' : 'Show controls, syllabus & Advanced DSA'}
        >
          {controlsOpen ? <ChevronDown /> : <ChevronUp />}
          <span>Controls</span>
        </button>
        <div className="bt-bottom-shutter-inner" role="region" aria-label="Board and syllabus controls">
          <nav className="bt-shutter-nav" aria-label="Board controls">
            <strong>Controls</strong>
            <button
              type="button"
              onClick={() => setBoardZoom((z) => Math.max(0.8, Number((z - 0.1).toFixed(2))))}
              title="Zoom out"
            >
              <ZoomOut />
              <span>Zoom -</span>
            </button>
            <button
              type="button"
              onClick={() => setBoardZoom(1)}
              title="Reset zoom"
            >
              <span>{Math.round(boardZoom * 100)}%</span>
            </button>
            <button
              type="button"
              onClick={() => setBoardZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(2))))}
              title="Zoom in"
            >
              <ZoomIn />
              <span>Zoom +</span>
            </button>
            <button
              type="button"
              onClick={onToggleFullscreen}
              title={isFullscreen ? 'Exit full screen' : 'Full screen'}
            >
              {isFullscreen ? <Minimize2 /> : <Maximize2 />}
              <span>{isFullscreen ? 'Exit full' : 'Full screen'}</span>
            </button>
            {hasVideo && (
              <button
                type="button"
                className={showVideo ? 'active' : ''}
                onClick={toggleVideo}
                title="Play or close explanatory video for this slide"
              >
                <Film />
                <span>{showVideo ? 'Slides' : 'Video'}</span>
              </button>
            )}
            {show3DToggle && (
              <button
                type="button"
                className={is3D ? 'active' : ''}
                onClick={() => setIs3D((v) => !v)}
                title="Toggle 3D isometric blocks"
              >
                <Box />
                <span>{is3D ? '3D' : '2D'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onSwitchToClassic}
              title="Open classic interactive board"
            >
              <Presentation />
              <span>Classic</span>
            </button>
            {onOpenSyllabus && (
              <button
                type="button"
                onClick={() => {
                  setControlsOpen(false)
                  onOpenSyllabus()
                }}
                title="Open Syllabus"
              >
                <BookOpen />
                <span>Syllabus</span>
              </button>
            )}
            {onOpenAdvancedUnit1 && (
              <button
                type="button"
                onClick={() => {
                  setControlsOpen(false)
                  onOpenAdvancedUnit1()
                }}
                title="Open Advanced DSA Unit 1"
              >
                <Layers />
                <span>Advanced DSA · Unit 1</span>
              </button>
            )}
            {onToggleGrid && (
              <button
                type="button"
                className={gridOn ? 'active' : ''}
                onClick={onToggleGrid}
                title="Toggle dotted grid"
              >
                <Grid2X2 />
                <span>Grid</span>
              </button>
            )}
            {onOpenGuide && (
              <button
                type="button"
                onClick={() => {
                  setControlsOpen(false)
                  onOpenGuide()
                }}
                title="Board guide & help"
              >
                <CircleHelp />
                <span>Help</span>
              </button>
            )}
            {onOpenUnits && (
              <button
                type="button"
                onClick={() => {
                  setControlsOpen(false)
                  onOpenUnits()
                }}
                title="Browse Basic DSA units"
              >
                <LayoutGrid />
                <span>Units</span>
              </button>
            )}
            {onExport && (
              <button
                type="button"
                onClick={() => {
                  setControlsOpen(false)
                  onExport()
                }}
                title="Export session"
              >
                <Download />
                <span>Export</span>
              </button>
            )}
            {onSettings && (
              <button
                type="button"
                onClick={() => {
                  setControlsOpen(false)
                  onSettings()
                }}
                title="Board settings"
              >
                <Settings2 />
                <span>Settings</span>
              </button>
            )}
          </nav>
        </div>
      </div>
    </div>
  )
}
