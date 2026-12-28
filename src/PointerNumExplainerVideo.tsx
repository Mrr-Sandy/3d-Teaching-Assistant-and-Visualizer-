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
  pointerNumChapters,
  pointerNumDuration,
  pointerNumStory,
  type PointerNumBeat,
} from './pointerNumStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, Connector, phase } from './motion'
import './dataVideo.css'

const NUM_LINES = [
  'int a = 10;',
  'int *p;',
  'p = &a;',
  'printf("%d ", *p);',
  '*p = 20;',
  'printf("%d ", a);',
] as const

function NumBlock({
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
  const w = 98
  const h = 66
  const d = 14
  const sw = selected ? 2.4 : 1.8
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
          y={y + h / 2 + 7}
          textAnchor="middle"
          fontSize={String(value).length >= 4 ? 19 : 24}
          fontWeight="800"
          fill={textColor}
        >
          {value}
        </text>
      )}
    </g>
  )
}

function NumericalScene({ stepIdx, t }: { stepIdx: number; t: number }) {
  const showPtr = stepIdx >= 1
  const hasAddr = stepIdx >= 2
  const isChanged = stepIdx >= 4
  const aVal = isChanged ? 20 : 10
  const pVal = hasAddr ? 2000 : '?'
  const outText = stepIdx >= 5 ? '10 20' : stepIdx >= 3 ? '10' : '—'

  const linkProgress = stepIdx === 2 ? phase(t, 380, 560) : hasAddr ? 1 : 0
  const valPulse = phase(t, 280, 480)
  const isWriteA = stepIdx === 0 || stepIdx === 4
  const isReadA = stepIdx === 3 || stepIdx === 5
  const isPtrFocus = stepIdx === 1 || stepIdx === 2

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
          C Dry Run
        </div>
        {NUM_LINES.map((line, i) => {
          const active = i === stepIdx
          const seen = i <= stepIdx
          return (
            <div
              key={line}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '5px 8px',
                borderRadius: 6,
                background: active ? '#eff6ff' : 'transparent',
                borderLeft: active ? '3px solid #3b69d9' : '3px solid transparent',
                opacity: seen ? 1 : 0.38,
                fontFamily: "ui-monospace, 'Cascadia Mono', Consolas, monospace",
                fontSize: 14,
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
        viewBox="0 0 430 164"
        style={{ width: '100%', maxWidth: 460, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="3D memory blocks for a and p during dry run"
      >
        {/* Block a */}
        <text x="104" y="22" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1d2740">
          a
        </text>
        <g style={{ opacity: stepIdx === 4 ? 0.55 + 0.45 * valPulse : 1 }}>
          <NumBlock
            x={55}
            y={40}
            value={aVal}
            topFill={isReadA ? '#d1fae5' : isWriteA ? '#fef3c7' : '#f8fafc'}
            sideFill={isReadA ? '#6ee7b7' : isWriteA ? '#fcd34d' : '#cbd5e1'}
            frontFill={isReadA ? '#ecfdf5' : isWriteA ? '#fffbeb' : '#ffffff'}
            stroke={isReadA ? '#0e7c66' : isWriteA ? '#d97706' : '#1d2740'}
            textColor={isReadA ? '#065f46' : '#1d2740'}
            selected={isReadA || isWriteA}
          />
        </g>
        <text x="104" y="142" textAnchor="middle" fontSize="14" fontWeight="800" fill="#3b69d9">
          2000
        </text>

        {/* Block p */}
        {showPtr && (
          <g style={{ opacity: stepIdx === 1 ? phase(t, 120, 420) : 1 }}>
            <text x="326" y="22" textAnchor="middle" fontSize="16" fontWeight="800" fill="#3b69d9">
              p
            </text>
            <NumBlock
              x={277}
              y={40}
              value={pVal}
              topFill={isPtrFocus ? '#dbeafe' : '#f8fafc'}
              sideFill={isPtrFocus ? '#93c5fd' : '#cbd5e1'}
              frontFill={isPtrFocus ? '#eff6ff' : '#ffffff'}
              stroke={isPtrFocus ? '#3b69d9' : '#1d2740'}
              textColor={hasAddr ? '#1e40af' : '#64748b'}
              selected={isPtrFocus}
            />
            <text x="326" y="142" textAnchor="middle" fontSize="14" fontWeight="700" fill="#64748b">
              3000
            </text>
          </g>
        )}

        {hasAddr && (
          <Connector from={{ x: 273, y: 73 }} to={{ x: 169, y: 73 }} p={linkProgress} color="#3b69d9" />
        )}
      </svg>
    </div>
  )
}

function NumericalQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>a = 10 · p = &amp;a · *p = 20</span>
      </div>
      <ChoiceCheck
        label="Choose what a prints"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="After running *p = 20, what does printf(&quot;%d&quot;, a) print?"
        choices={[
          {
            id: '20',
            label: '20',
            correct: true,
            feedback: 'Correct! p holds 2000, so *p = 20 writes 20 directly into box a at 2000.',
          },
          {
            id: '10',
            label: '10 (unchanged)',
            correct: false,
            feedback: 'a and *p share the exact same box (2000), so changing *p also changes a.',
          },
          {
            id: '2000',
            label: '2000',
            correct: false,
            feedback: '2000 is the address stored in p, not the value inside a.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: PointerNumBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.stepIdx === 'quiz') {
    return (
      <NumericalQuiz
        stop={() => {
          if (playing) toggle()
        }}
      />
    )
  }
  return <NumericalScene stepIdx={beat.stepIdx} t={t} />
}

export function PointerNumExplainerVideo() {
  const p = useStoryPlayer(pointerNumStory, pointerNumDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Pointers Numerical — Explanatory Video"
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
          disabled={step === pointerNumStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + pointerNumStory.length + ' · ' + beat.question}
          min={0}
          max={pointerNumStory.length - 1}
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
        {pointerNumChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                pointerNumStory.findIndex((b) => b.chapter === c),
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
