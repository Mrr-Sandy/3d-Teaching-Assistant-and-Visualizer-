import { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react'
import {
  pointerSwapChapters,
  pointerSwapDuration,
  pointerSwapStory,
  type PointerSwapBeat,
} from './pointerSwapStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, Connector, phase } from './motion'
import './dataVideo.css'

const SWAP_LINES = [
  'int m = 10, n = 20;',
  'swap(&m, &n);',
  '  int t = *x;',
  '  *x = *y;',
  '  *y = t;',
  'printf("%d %d", m, n);',
] as const

function SwapBlock({
  x,
  y,
  value,
  topFill,
  sideFill,
  frontFill,
  stroke,
  textColor,
  selected = false,
}: {
  x: number
  y: number
  value?: string | number
  topFill: string
  sideFill: string
  frontFill: string
  stroke: string
  textColor: string
  selected?: boolean
}) {
  const w = 78
  const h = 54
  const d = 11
  const sw = selected ? 2.4 : 1.7
  return (
    <g>
      <polygon
        points={`${x},${y} ${x + d},${y - d * 0.7} ${x + w + d},${y - d * 0.7} ${x + w},${y}`}
        fill={topFill}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <polygon
        points={`${x + w},${y} ${x + w + d},${y - d * 0.7} ${x + w + d},${y + h - d * 0.7} ${x + w},${y + h}`}
        fill={sideFill}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect x={x} y={y} width={w} height={h} rx={3} fill={frontFill} stroke={stroke} strokeWidth={sw} />
      {value !== undefined && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 6}
          textAnchor="middle"
          fontSize={String(value).length >= 4 ? 17 : 21}
          fontWeight="800"
          fill={textColor}
        >
          {value}
        </text>
      )}
    </g>
  )
}

function SwapScene({ stepIdx, t }: { stepIdx: number; t: number }) {
  const inFn = stepIdx >= 1 && stepIdx <= 4
  const mVal = stepIdx >= 3 ? 20 : 10
  const nVal = stepIdx >= 4 ? 10 : 20
  const tVal = stepIdx >= 2 ? 10 : '?'
  const linkProgress = stepIdx === 1 ? phase(t, 340, 560) : inFn ? 1 : 0
  const outText = stepIdx >= 5 ? '20 10' : '—'

  return (
    <div className="dv-split" style={{ alignItems: 'center' }}>
      <div
        style={{
          background: '#ffffff',
          border: '1.5px solid #cbd5e1',
          borderRadius: 10,
          padding: '12px 14px',
        }}
      >
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: '#64748b',
            marginBottom: 8,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}
        >
          Call by Address
        </div>
        {SWAP_LINES.map((line, i) => {
          const active = i === stepIdx
          const seen = i <= stepIdx
          return (
            <div
              key={line}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '4px 8px',
                borderRadius: 6,
                background: active ? '#eff6ff' : 'transparent',
                borderLeft: active ? '3px solid #3b69d9' : '3px solid transparent',
                opacity: seen ? 1 : 0.38,
                fontFamily: "ui-monospace, 'Cascadia Mono', Consolas, monospace",
                fontSize: 13.5,
                fontWeight: active ? 700 : 500,
                color: active ? '#1e3a8a' : '#1d2740',
              }}
            >
              <span style={{ color: '#94a3b8', fontSize: 12, minWidth: 16 }}>{i + 1}</span>
              <code>{line}</code>
            </div>
          )
        })}
        <div
          style={{
            marginTop: 10,
            paddingTop: 8,
            borderTop: '1px dashed #cbd5e1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: "ui-monospace, 'Cascadia Mono', Consolas, monospace",
            fontSize: 13,
          }}
        >
          <span style={{ color: '#64748b', fontWeight: 700 }}>Output:</span>
          <strong style={{ color: '#065f46', fontSize: 15 }}>{outText}</strong>
        </div>
      </div>

      <svg
        viewBox="0 0 460 220"
        style={{ width: '100%', maxWidth: 480, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="3D memory blocks for main variables m, n and swap pointers x, y, t"
      >
        {/* Top row: main() variables m & n */}
        <text x="112" y="20" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d2740">
          m
        </text>
        <SwapBlock
          x={73}
          y={32}
          value={mVal}
          topFill={stepIdx === 3 || stepIdx === 5 ? '#d1fae5' : '#f8fafc'}
          sideFill={stepIdx === 3 || stepIdx === 5 ? '#6ee7b7' : '#cbd5e1'}
          frontFill={stepIdx === 3 || stepIdx === 5 ? '#ecfdf5' : '#ffffff'}
          stroke={stepIdx === 3 || stepIdx === 5 ? '#0e7c66' : '#1d2740'}
          textColor={stepIdx === 3 || stepIdx === 5 ? '#065f46' : '#1d2740'}
          selected={stepIdx === 3 || stepIdx === 5}
        />
        <text x="112" y="104" textAnchor="middle" fontSize="13" fontWeight="800" fill="#3b69d9">
          2000
        </text>

        <text x="276" y="20" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d2740">
          n
        </text>
        <SwapBlock
          x={237}
          y={32}
          value={nVal}
          topFill={stepIdx === 4 || stepIdx === 5 ? '#d1fae5' : '#f8fafc'}
          sideFill={stepIdx === 4 || stepIdx === 5 ? '#6ee7b7' : '#cbd5e1'}
          frontFill={stepIdx === 4 || stepIdx === 5 ? '#ecfdf5' : '#ffffff'}
          stroke={stepIdx === 4 || stepIdx === 5 ? '#0e7c66' : '#1d2740'}
          textColor={stepIdx === 4 || stepIdx === 5 ? '#065f46' : '#1d2740'}
          selected={stepIdx === 4 || stepIdx === 5}
        />
        <text x="276" y="104" textAnchor="middle" fontSize="13" fontWeight="800" fill="#3b69d9">
          2004
        </text>

        {/* Bottom row: swap() x, y, t */}
        {inFn && (
          <g style={{ opacity: stepIdx === 1 ? phase(t, 120, 420) : 1 }}>
            <text x="112" y="132" textAnchor="middle" fontSize="14" fontWeight="800" fill="#3b69d9">
              x
            </text>
            <SwapBlock
              x={73}
              y={142}
              value={2000}
              topFill="#dbeafe"
              sideFill="#93c5fd"
              frontFill="#eff6ff"
              stroke="#3b69d9"
              textColor="#1e40af"
              selected={stepIdx === 1}
            />
            <text x="112" y="212" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">
              5000
            </text>

            <text x="276" y="132" textAnchor="middle" fontSize="14" fontWeight="800" fill="#3b69d9">
              y
            </text>
            <SwapBlock
              x={237}
              y={142}
              value={2004}
              topFill="#dbeafe"
              sideFill="#93c5fd"
              frontFill="#eff6ff"
              stroke="#3b69d9"
              textColor="#1e40af"
              selected={stepIdx === 1}
            />
            <text x="276" y="212" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">
              5008
            </text>

            <text x="396" y="132" textAnchor="middle" fontSize="14" fontWeight="800" fill="#b45309">
              t
            </text>
            <SwapBlock
              x={357}
              y={142}
              value={tVal}
              topFill={stepIdx === 2 ? '#fef3c7' : '#f8fafc'}
              sideFill={stepIdx === 2 ? '#fcd34d' : '#cbd5e1'}
              frontFill={stepIdx === 2 ? '#fffbeb' : '#ffffff'}
              stroke={stepIdx === 2 ? '#d97706' : '#1d2740'}
              textColor="#92400e"
              selected={stepIdx === 2}
            />
            <text x="396" y="212" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">
              5016
            </text>

            {/* Pointer arrows x -> m and y -> n */}
            <Connector from={{ x: 70, y: 168 }} to={{ x: 70, y: 60 }} p={linkProgress} color="#3b69d9" />
            <Connector from={{ x: 234, y: 168 }} to={{ x: 234, y: 60 }} p={linkProgress} color="#3b69d9" />
          </g>
        )}
      </svg>
    </div>
  )
}

function SwapQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>m = 10, n = 20 · swap(m, n) vs swap(&amp;m, &amp;n)</span>
      </div>
      <ChoiceCheck
        label="Choose what happens without &"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="If we call swap(m, n) with values only (no &), what will m and n be in main?"
        choices={[
          {
            id: 'same',
            label: 'Still 10 and 20 (unchanged)',
            correct: true,
            feedback: 'Correct! Without &amp;, swap only exchanges its own local copies, leaving m and n in main untouched.',
          },
          {
            id: 'swapped',
            label: '20 and 10 (swapped)',
            correct: false,
            feedback: 'Call by value only changes local copies inside swap. Pointers (&m, &n) are needed to change main.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: PointerSwapBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.stepIdx === 'quiz') {
    return (
      <SwapQuiz
        stop={() => {
          if (playing) toggle()
        }}
      />
    )
  }
  return <SwapScene stepIdx={beat.stepIdx} t={t} />
}

export function PointerSwapExplainerVideo() {
  const p = useStoryPlayer(pointerSwapStory, pointerSwapDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Swap with pointers — Explanatory Video"
      lang="en"
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).closest('input,select')) return
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          if (e.key === 'ArrowLeft') previous()
          else next()
        }
      }}
    >
      <VideoStage toggle={p.toggle}>
        <h2>{beat.question}</h2>
        <div className="dv-scene">{renderScene(beat, t, playing, p.toggle)}</div>
      </VideoStage>

      <div className="dv-controls">
        <button
          className="dv-play"
          aria-label={playing ? 'Pause video' : p.finished ? 'Replay video' : 'Play video'}
          onClick={p.toggle}
        >
          {playing ? <Pause /> : p.finished ? <RotateCcw /> : <Play />}
          {playing ? 'Pause' : p.finished ? 'Replay' : 'Play'}
        </button>
        <button aria-label="Previous cue" title="Previous cue" disabled={!step} onClick={previous}>
          <ChevronLeft />
        </button>
        <button
          aria-label="Next cue"
          title="Next cue"
          disabled={step === pointerSwapStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + pointerSwapStory.length + ' · ' + beat.question}
          min={0}
          max={pointerSwapStory.length - 1}
          value={step}
          onChange={(e) => go(Number(e.target.value), false)}
        />
        <button title="Replay from start" aria-label="Replay from start" onClick={() => go(0, true)}>
          <RotateCcw />
        </button>
        <button
          title={p.voice ? 'Mute narration' : 'Enable English narration'}
          aria-label="English voice"
          aria-pressed={p.voice}
          onClick={() => p.setVoice(!p.voice)}
        >
          {p.voice && !p.unavailable ? <Volume2 /> : <VolumeX />}
          <span>{!p.voice ? 'Muted' : p.unavailable ? 'No voice' : 'Voice'}</span>
        </button>
        <select
          aria-label="Video speed"
          value={p.speed}
          onChange={(e) => p.setSpeed(Number(e.target.value))}
        >
          {[0.5, 1, 1.1, 1.5, 2].map((n) => (
            <option key={n} value={n}>
              {n}×
            </option>
          ))}
        </select>
      </div>

      <div className="dv-chapters" role="group" aria-label="Video chapters">
        {pointerSwapChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                pointerSwapStory.findIndex((b) => b.chapter === c),
                playing,
              )
            }
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  )
}
