import { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react'
import {
  stackArrayChapters,
  stackArrayDuration,
  stackArrayStory,
  type StackArrayBeat,
} from './stackArrayStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

const MARKS = [72, 45, 91, 30, 64]
const ADDRS = [1000, 1004, 1008, 1012, 1016]

function ArrayScene({ beat, t }: { beat: StackArrayBeat; t: number }) {
  const showIdx = beat.view !== 'name'
  const showAddrs = beat.view === 'side' || beat.view === 'jump'
  const isJump = beat.view === 'jump'
  const isFixed = beat.view === 'fixed'
  const jumpProgress = phase(t, 420, 680)
  const lockIn = phase(t, 520, 480)

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 600 198"
        style={{ width: '100%', maxWidth: 640, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Array of 5 student marks with indices and contiguous memory addresses"
      >
        {/* Group bracket under one name: a */}
        <path
          d="M 52 44 V 32 H 492 V 44"
          fill="none"
          stroke="#3b69d9"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <rect x="242" y="14" width="60" height="24" rx="12" fill="#eff6ff" stroke="#3b69d9" strokeWidth="1.6" />
        <text x="272" y="31" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e40af">
          a[5]
        </text>

        {/* Contiguous array slots */}
        {MARKS.map((val, i) => {
          const x = 52 + i * 88
          const reveal = beat.view === 'name' ? phase(t, 120 + i * 180, 380) : 1
          const isTarget = isJump && i === 3 && jumpProgress > 0.65
          const isSkipped = isJump && i < 3
          return (
            <g key={i} style={{ opacity: reveal * (isSkipped ? 0.45 : 1) }}>
              {/* 3D top & side rim */}
              <polygon
                points={`${x},54 ${x + 8},47 ${x + 96},47 ${x + 88},54`}
                fill={isTarget ? '#d1fae5' : '#f1f5f9'}
                stroke={isTarget ? '#0e7c66' : '#1d2740'}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              {i === 4 && (
                <polygon
                  points={`${x + 88},54 ${x + 96},47 ${x + 96},113 ${x + 88},120`}
                  fill="#cbd5e1"
                  stroke="#1d2740"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              )}
              <rect
                x={x}
                y={54}
                width={88}
                height={66}
                fill={isTarget ? '#ecfdf5' : '#ffffff'}
                stroke={isTarget ? '#0e7c66' : '#1d2740'}
                strokeWidth={isTarget ? 2.6 : 1.8}
              />
              <text
                x={x + 44}
                y={95}
                textAnchor="middle"
                fontSize="22"
                fontWeight="800"
                fill={isTarget ? '#065f46' : '#1d2740'}
              >
                {val}
              </text>

              {showIdx && (
                <text
                  x={x + 44}
                  y={142}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="800"
                  fill={isTarget ? '#0e7c66' : '#475569'}
                >
                  [{i}]
                </text>
              )}

              {showAddrs && (
                <text
                  x={x + 44}
                  y={166}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill={isTarget ? '#0e7c66' : '#3b69d9'}
                >
                  {ADDRS[i]}
                </text>
              )}
            </g>
          )
        })}

        {/* Direct jump arc from base 1000 to a[3] (1012) */}
        {isJump && (
          <g style={{ opacity: jumpProgress }}>
            <path
              d="M 96 176 Q 228 202 356 176"
              fill="none"
              stroke="#0e7c66"
              strokeWidth="2.6"
              strokeDasharray="6 4"
            />
            <polygon points="354,170 366,174 358,184" fill="#0e7c66" />
            <text x="228" y="196" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#0e7c66">
              1000 + 3×4 = 1012 (direct!)
            </text>
          </g>
        )}

        {/* Fixed size lock on 6th slot */}
        {isFixed && (
          <g style={{ opacity: lockIn }} transform="translate(508, 54)">
            <rect
              x="0"
              y="0"
              width="72"
              height="66"
              rx="6"
              fill="#fef2f2"
              stroke="#cf2f2a"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <Lock x="24" y="14" width="24" height="24" color="#cf2f2a" />
            <text x="36" y="54" textAnchor="middle" fontSize="12" fontWeight="800" fill="#cf2f2a">
              Fixed!
            </text>
          </g>
        )}
      </svg>
    </div>
  )
}

function ArrayQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>a[0]=1000 · a[1]=1004 · a[2]=1008 · a[3]=1012</span>
      </div>
      <ChoiceCheck
        label="Choose why a[3] is direct"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="Why can C jump straight to a[3] without checking a[0], a[1], and a[2]?"
        choices={[
          {
            id: 'side',
            label: 'Boxes sit side by side in memory (1000 + 3×4)',
            correct: true,
            feedback: 'Correct! Contiguous addresses let C compute 1012 directly in one step.',
          },
          {
            id: 'scan',
            label: 'C checks each box one by one from a[0]',
            correct: false,
            feedback: 'Scanning one by one happens in linked lists, not arrays.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: StackArrayBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.view === 'quiz') {
    return (
      <ArrayQuiz
        stop={() => {
          if (playing) toggle()
        }}
      />
    )
  }
  return <ArrayScene beat={beat} t={t} />
}

export function StackArrayExplainerVideo() {
  const p = useStoryPlayer(stackArrayStory, stackArrayDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="What is an array — Explanatory Video"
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
          disabled={step === stackArrayStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + stackArrayStory.length + ' · ' + beat.question}
          min={0}
          max={stackArrayStory.length - 1}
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
        {stackArrayChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                stackArrayStory.findIndex((b) => b.chapter === c),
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
