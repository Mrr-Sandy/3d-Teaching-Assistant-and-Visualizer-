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
  exprPriorityChapters,
  exprPriorityDuration,
  exprPriorityStory,
  type ExprPriorityBeat,
} from './exprPriorityStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

/** 3D Isometric Pedestal Step */
function Step3D({
  x,
  y,
  w,
  h,
  d = 14,
  label,
  rank,
  active,
  topFill,
  sideFill,
  frontFill,
  stroke,
  textColor,
}: {
  x: number
  y: number
  w: number
  h: number
  d?: number
  label: string
  rank: string
  active: boolean
  topFill: string
  sideFill: string
  frontFill: string
  stroke: string
  textColor: string
}) {
  const sw = active ? 2.5 : 1.7
  return (
    <g style={{ opacity: active ? 1 : 0.36 }}>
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
      <rect x={x} y={y} width={w} height={h} fill={frontFill} stroke={stroke} strokeWidth={sw} />
      <text x={x + w / 2} y={y + h / 2 + 2} textAnchor="middle" fontSize="16" fontWeight="800" fill={textColor}>
        {label}
      </text>
      <text x={x + w / 2} y={y - 14} textAnchor="middle" fontSize="11" fontWeight="800" fill={textColor}>
        {rank}
      </text>
    </g>
  )
}

function PriorityTowerScene({ view, t }: { view: Exclude<ExprPriorityBeat['view'], 'quiz'>; t: number }) {
  const focus = phase(t, 240, 520)

  const example =
    view === 'brackets'
      ? { expr: '( ( 2 + 3 ) * 4 )', rule: 'Inner bracket first → 5 * 4', dir: 'SOLVED FIRST' }
      : view === 'power'
        ? { expr: '2 ^ ( 3 ^ 2 ) = 512', rule: 'Same priority → Right to Left ←', dir: 'RIGHT → LEFT' }
        : view === 'muldiv'
          ? { expr: '( 12 / 3 ) * 2 = 8', rule: 'Same priority → Left to Right →', dir: 'LEFT → RIGHT' }
          : { expr: '( 9 - 4 ) + 2 = 7', rule: 'Same priority → Left to Right →', dir: 'LEFT → RIGHT' }

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 580 198"
        style={{ width: '100%', maxWidth: 620, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="3D Precedence staircase showing operator priority"
      >
        {/* 4 ascending 3D steps */}
        <Step3D
          x={26}
          y={132}
          w={104}
          h={46}
          label="+  -"
          rank="1 (lowest)"
          active={view === 'addsub'}
          topFill="#d1fae5"
          sideFill="#6ee7b7"
          frontFill="#ecfdf5"
          stroke="#0e7c66"
          textColor="#065f46"
        />
        <Step3D
          x={146}
          y={104}
          w={104}
          h={74}
          label="*  /  %"
          rank="2"
          active={view === 'muldiv'}
          topFill="#dbeafe"
          sideFill="#93c5fd"
          frontFill="#eff6ff"
          stroke="#3b69d9"
          textColor="#1e40af"
        />
        <Step3D
          x={266}
          y={74}
          w={104}
          h={104}
          label="^ power"
          rank="3 (highest)"
          active={view === 'power'}
          topFill="#fee2e2"
          sideFill="#fca5a5"
          frontFill="#fef2f2"
          stroke="#cf2f2a"
          textColor="#991b1b"
        />
        <Step3D
          x={386}
          y={44}
          w={104}
          h={134}
          label="(  )"
          rank="always 1st"
          active={view === 'brackets'}
          topFill="#e2e8f0"
          sideFill="#94a3b8"
          frontFill="#ffffff"
          stroke="#1d2740"
          textColor="#1d2740"
        />

        {/* Live example callout pill at top-left */}
        <g style={{ opacity: focus }}>
          <rect x="26" y="14" width="320" height="50" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.6" />
          <text x="42" y="36" fontSize="15" fontWeight="800" fill="#1d2740">
            {example.expr}
          </text>
          <text x="42" y="55" className="dv-hand" fontSize="16" fontWeight="700" fill="#3b69d9">
            {example.rule}
          </text>
        </g>
      </svg>
    </div>
  )
}

function PriorityQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>Expression: 2 ^ 3 ^ 2</span>
      </div>
      <ChoiceCheck
        label="Choose which power solves first"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="Since ^ goes from right to left, which part of 2 ^ 3 ^ 2 is solved first?"
        choices={[
          {
            id: 'right',
            label: '3 ^ 2 = 9 first (Right to Left → 2 ^ 9 = 512)',
            correct: true,
            feedback: 'Correct! Power is right-associative, so 3 ^ 2 = 9 runs first, giving 2 ^ 9 = 512.',
          },
          {
            id: 'left',
            label: '2 ^ 3 = 8 first (Left to Right → 8 ^ 2 = 64)',
            correct: false,
            feedback: 'Left to right applies to * / % and + -, not to power (^).',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: ExprPriorityBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.view === 'quiz') {
    return (
      <PriorityQuiz
        stop={() => {
          if (playing) toggle()
        }}
      />
    )
  }
  return <PriorityTowerScene view={beat.view} t={t} />
}

export function ExprPriorityExplainerVideo() {
  const p = useStoryPlayer(exprPriorityStory, exprPriorityDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Operator priority — Explanatory Video"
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
          disabled={step === exprPriorityStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + exprPriorityStory.length + ' · ' + beat.question}
          min={0}
          max={exprPriorityStory.length - 1}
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
        {exprPriorityChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                exprPriorityStory.findIndex((b) => b.chapter === c),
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
