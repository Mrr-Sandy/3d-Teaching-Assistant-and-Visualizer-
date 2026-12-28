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
  exprIdeaChapters,
  exprIdeaDuration,
  exprIdeaStory,
  type ExprIdeaBeat,
} from './exprIdeaStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

function TokenTile({
  x,
  y,
  label,
  isOp = false,
  accent = '#3b69d9',
}: {
  x: number
  y: number
  label: string
  isOp?: boolean
  accent?: string
}) {
  if (isOp) {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <circle cx="34" cy="34" r="30" fill="#eff6ff" stroke={accent} strokeWidth="2.8" />
        <text x="34" y="43" textAnchor="middle" fontSize="28" fontWeight="800" fill={accent}>
          {label}
        </text>
      </g>
    )
  }
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="0" y="0" width="68" height="68" rx="14" fill="#ffffff" stroke="#1d2740" strokeWidth="2.2" />
      <text x="34" y="43" textAnchor="middle" fontSize="26" fontWeight="800" fill="#1d2740">
        {label}
      </text>
    </g>
  )
}

function PositionScene({ mode, t }: { mode: 'infix' | 'prefix' | 'postfix'; t: number }) {
  const slide = phase(t, 260, 560)
  // Smoothly interpolate operator + position across the 3 slots: 112, 236, 360
  const opX = mode === 'infix' ? 236 : mode === 'prefix' ? 236 - 124 * slide : 236 + 124 * slide
  const aX = mode === 'prefix' ? 112 + 124 * slide : 112
  const bX = mode === 'postfix' ? 360 - 124 * slide : 360
  const tag =
    mode === 'infix'
      ? 'Operator BETWEEN operands'
      : mode === 'prefix'
        ? 'Operator BEFORE · Polish notation'
        : 'Operator AFTER · Reverse Polish'

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 176"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label={`${mode} expression token arrangement`}
      >
        {/* Guide track */}
        <line x1="90" y1="78" x2="450" y2="78" stroke="#e2e8f0" strokeWidth="3" strokeDasharray="6 6" />

        <TokenTile x={aX} y={44} label="A" />
        <TokenTile x={bX} y={44} label="B" />
        <TokenTile x={opX} y={44} label="+" isOp accent={mode === 'postfix' ? '#0e7c66' : '#3b69d9'} />

        <text
          x="270"
          y="150"
          textAnchor="middle"
          className="dv-hand"
          fontSize="21"
          fontWeight="700"
          fill={mode === 'postfix' ? '#0e7c66' : '#3b69d9'}
        >
          {tag}
        </text>
      </svg>
    </div>
  )
}

function HardInfixScene({ t }: { t: number }) {
  const pulse = phase(t, 280, 560)
  const tokens = ['A', '+', 'B', '*', 'C']
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 184"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Infix A + B * C requires priority and bracket checks"
      >
        {tokens.map((tok, i) => {
          const x = 68 + i * 84
          const isOp = tok === '+' || tok === '*'
          return <TokenTile key={tok} x={x} y={54} label={tok} isOp={isOp} accent={tok === '*' ? '#cf2f2a' : '#3b69d9'} />
        })}

        {/* Tangled priority arcs */}
        <g style={{ opacity: pulse }}>
          <path d="M 186 48 Q 228 14 270 48" fill="none" stroke="#94a3b8" strokeWidth="2.2" strokeDasharray="4 4" />
          <text x="228" y="24" textAnchor="middle" fontSize="14" fontWeight="800" fill="#64748b">
            1st?
          </text>
          <path d="M 354 48 Q 396 10 438 48" fill="none" stroke="#cf2f2a" strokeWidth="2.6" />
          <text x="396" y="22" textAnchor="middle" fontSize="14" fontWeight="800" fill="#cf2f2a">
            * has higher priority!
          </text>
        </g>

        <text x="270" y="162" textAnchor="middle" className="dv-hand" fontSize="20" fontWeight="700" fill="#cf2f2a">
          Must check brackets &amp; priority first
        </text>
      </svg>
    </div>
  )
}

function FastPostfixScene({ t }: { t: number }) {
  const scan = phase(t, 180, 1400)
  const tokens = ['A', 'B', 'C', '*', '+']
  const activeIdx = Math.min(4, Math.floor(scan * 5))

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 184"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Postfix A B C * + solved in one left-to-right scan"
      >
        {tokens.map((tok, i) => {
          const x = 68 + i * 84
          const isOp = tok === '+' || tok === '*'
          const visited = i <= activeIdx
          return (
            <g key={tok} style={{ opacity: visited ? 1 : 0.45 }}>
              <TokenTile x={x} y={48} label={tok} isOp={isOp} accent="#0e7c66" />
            </g>
          )
        })}

        {/* Smooth left-to-right rail */}
        <line x1="76" y1="138" x2="454" y2="138" stroke="#0e7c66" strokeWidth="2.8" />
        <polygon points="452,132 466,138 452,144" fill="#0e7c66" />
        <text x="270" y="168" textAnchor="middle" className="dv-hand" fontSize="20" fontWeight="700" fill="#0e7c66">
          No brackets · No priority · 1 left-to-right pass!
        </text>
      </svg>
    </div>
  )
}

function ExprIdeaQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>Expression: A B +</span>
      </div>
      <ChoiceCheck
        label="Choose the notation for A B +"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="In A B +, the operator + sits after both operands. What is this notation called?"
        choices={[
          {
            id: 'postfix',
            label: 'Postfix (Reverse Polish notation)',
            correct: true,
            feedback: 'Correct! Postfix places the operator after the operands (A B +).',
          },
          {
            id: 'infix',
            label: 'Infix (A + B)',
            correct: false,
            feedback: 'Infix puts the operator between operands (A + B), not after them.',
          },
          {
            id: 'prefix',
            label: 'Prefix (+ A B)',
            correct: false,
            feedback: 'Prefix puts the operator before operands (+ A B), not after them.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: ExprIdeaBeat, t: number, playing: boolean, toggle: () => void) {
  switch (beat.view) {
    case 'infix':
    case 'prefix':
    case 'postfix':
      return <PositionScene mode={beat.view} t={t} />
    case 'hard':
      return <HardInfixScene t={t} />
    case 'fast':
      return <FastPostfixScene t={t} />
    case 'quiz':
      return (
        <ExprIdeaQuiz
          stop={() => {
            if (playing) toggle()
          }}
        />
      )
  }
}

export function ExprIdeaExplainerVideo() {
  const p = useStoryPlayer(exprIdeaStory, exprIdeaDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Infix, prefix and postfix — Explanatory Video"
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
          disabled={step === exprIdeaStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + exprIdeaStory.length + ' · ' + beat.question}
          min={0}
          max={exprIdeaStory.length - 1}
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
        {exprIdeaChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                exprIdeaStory.findIndex((b) => b.chapter === c),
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
