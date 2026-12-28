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
  stackProgramChapters,
  stackProgramDuration,
  stackProgramStory,
  type StackProgramBeat,
} from './stackProgramStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

function ConsoleBar({ out }: { out: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#1e293b',
        color: '#e2e8f0',
        borderRadius: 8,
        padding: '8px 14px',
        fontFamily: "ui-monospace, 'Cascadia Mono', Consolas, monospace",
        fontSize: 13.5,
        marginTop: 8,
      }}
    >
      <span style={{ color: '#94a3b8', fontSize: 12, fontWeight: 700 }}>CONSOLE OUTPUT</span>
      <strong style={{ color: '#6ee7b7', letterSpacing: '0.03em' }}>{out}</strong>
    </div>
  )
}

function ProgramScene({ beat, t }: { beat: StackProgramBeat; t: number }) {
  const fillStep = beat.view === 'fill' ? phase(t, 120, 1200) : 1
  const popAnim = beat.view === 'poppeek' ? phase(t, 300, 620) : 0
  const overflowBounce = beat.view === 'overflow' ? phase(t, 280, 600) : 0

  const slots: (number | null)[] =
    beat.view === 'underflow'
      ? [null, null, null, null]
      : beat.view === 'fill'
        ? [10, 20, 30, 40].map((v, i) => (fillStep >= (i + 0.5) / 4 ? v : null))
        : beat.view === 'overflow'
          ? [10, 20, 30, 40]
          : popAnim > 0.5
            ? [10, 20, 30, null]
            : [10, 20, 30, 40]

  const topIdx =
    beat.view === 'underflow'
      ? -1
      : beat.view === 'fill'
        ? Math.min(3, Math.floor(fillStep * 4) - 1)
        : beat.view === 'poppeek' && popAnim > 0.5
          ? 2
          : 3

  const outText =
    beat.view === 'underflow'
      ? 'Underflow · -1'
      : beat.view === 'fill'
        ? 'Underflow · -1'
        : beat.view === 'overflow'
          ? 'Underflow · -1 · Overflow'
          : popAnim > 0.5
            ? 'Underflow · -1 · Overflow · 40 30'
            : 'Underflow · -1 · Overflow · 40'

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 176"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Stack array state across main() program calls"
      >
        {/* 4-slot horizontal stack array */}
        {slots.map((val, i) => {
          const x = 66 + i * 98
          const isTop = i === topIdx
          const isPeek = beat.view === 'poppeek' && popAnim > 0.5 && i === 2
          const isOverflow = beat.view === 'overflow' && i === 3
          return (
            <g key={i}>
              <rect
                x={x}
                y="46"
                width="86"
                height="64"
                rx="8"
                fill={isPeek ? '#ecfdf5' : isOverflow ? '#fef2f2' : isTop ? '#eff6ff' : '#ffffff'}
                stroke={isPeek ? '#0e7c66' : isOverflow ? '#cf2f2a' : isTop ? '#3b69d9' : '#1d2740'}
                strokeWidth={isTop || isPeek || isOverflow ? 2.6 : 1.8}
              />
              {val !== null && (
                <text x={x + 43} y="86" textAnchor="middle" fontSize="22" fontWeight="800" fill="#1d2740">
                  {val}
                </text>
              )}
              <text x={x + 43} y="130" textAnchor="middle" fontSize="13" fontWeight="700" fill="#64748b">
                [{i}]
              </text>
            </g>
          )
        })}

        {/* top pointer */}
        {topIdx >= 0 ? (
          <g transform={`translate(${109 + topIdx * 98}, 148)`}>
            <polygon points="0,-10 -6,-1 6,-1" fill="#3b69d9" />
            <text x="0" y="13" textAnchor="middle" fontSize="14" fontWeight="800" fill="#3b69d9">
              top = {topIdx}
            </text>
          </g>
        ) : (
          <text x="260" y="160" textAnchor="middle" fontSize="14" fontWeight="800" fill="#cf2f2a">
            top = -1 (empty)
          </text>
        )}

        {/* Overflow 50 badge */}
        {beat.view === 'overflow' && (
          <g style={{ opacity: overflowBounce }} transform="translate(468, 46)">
            <rect x="0" y="8" width="58" height="44" rx="8" fill="#fef2f2" stroke="#cf2f2a" strokeWidth="2" strokeDasharray="4 3" />
            <text x="29" y="36" textAnchor="middle" fontSize="18" fontWeight="800" fill="#cf2f2a">
              50 ✕
            </text>
          </g>
        )}

        {/* Popped 40 floating out */}
        {beat.view === 'poppeek' && popAnim > 0.2 && popAnim < 0.95 && (
          <text x="403" y={34 - popAnim * 16} textAnchor="middle" fontSize="15" fontWeight="800" fill="#3b69d9">
            pop → 40
          </text>
        )}
      </svg>
      <ConsoleBar out={outText} />
    </div>
  )
}

function ProgramQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>push(10, 20, 30, 40) → pop() → peek()</span>
      </div>
      <ChoiceCheck
        label="Choose what peek() prints"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="After 40 is popped from [10, 20, 30, 40], what does peek() print?"
        choices={[
          {
            id: '30',
            label: '30',
            correct: true,
            feedback: 'Correct! Removing 40 moves top down to slot 2, where 30 sits.',
          },
          {
            id: '40',
            label: '40',
            correct: false,
            feedback: '40 was already removed by the pop() right before peek().',
          },
          {
            id: '10',
            label: '10',
            correct: false,
            feedback: '10 is at the bottom (slot 0), not at top.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: StackProgramBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.view === 'quiz') {
    return (
      <ProgramQuiz
        stop={() => {
          if (playing) toggle()
        }}
      />
    )
  }
  return <ProgramScene beat={beat} t={t} />
}

export function StackProgramExplainerVideo() {
  const p = useStoryPlayer(stackProgramStory, stackProgramDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Full stack program — Explanatory Video"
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
          disabled={step === stackProgramStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + stackProgramStory.length + ' · ' + beat.question}
          min={0}
          max={stackProgramStory.length - 1}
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
        {stackProgramChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                stackProgramStory.findIndex((b) => b.chapter === c),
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
