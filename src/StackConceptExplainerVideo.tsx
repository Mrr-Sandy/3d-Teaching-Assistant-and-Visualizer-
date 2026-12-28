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
  stackConceptChapters,
  stackConceptDuration,
  stackConceptStory,
  type StackConceptBeat,
} from './stackConceptStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

function PlatesScene({ t, isLifo }: { t: number; isLifo: boolean }) {
  const drop = phase(t, 280, 620)
  const lift = isLifo ? phase(t, 720, 640) : 0
  const plates = [
    { y: 138, label: 'Plate 1', color: '#e2e8f0' },
    { y: 112, label: 'Plate 2', color: '#cbd5e1' },
    { y: 86 - lift * 36, label: 'Plate 3 (last in)', color: '#dbeafe' },
  ]

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 500 184"
        style={{ width: '100%', maxWidth: 540, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Stack of plates showing Last In First Out"
      >
        {/* Table surface */}
        <line x1="120" y1="164" x2="380" y2="164" stroke="#1d2740" strokeWidth="3" strokeLinecap="round" />

        {plates.map((pl, i) => {
          const isTop = i === 2
          const yPos = isTop && !isLifo ? pl.y - (1 - drop) * 34 : pl.y
          const op = isTop && !isLifo ? drop : 1
          return (
            <g key={pl.label} style={{ opacity: op }}>
              <ellipse
                cx="250"
                cy={yPos}
                rx="88"
                ry="14"
                fill={pl.color}
                stroke={isTop ? '#3b69d9' : '#1d2740'}
                strokeWidth={isTop ? 2.4 : 1.8}
              />
              <ellipse
                cx="250"
                cy={yPos - 2}
                rx="64"
                ry="8"
                fill="#ffffff"
                stroke={isTop ? '#93c5fd' : '#cbd5e1'}
                strokeWidth="1.2"
              />
              <text
                x="356"
                y={yPos + 4}
                fontSize="13"
                fontWeight="700"
                fill={isTop ? '#3b69d9' : '#64748b'}
              >
                {pl.label}
              </text>
            </g>
          )
        })}

        {isLifo && (
          <g style={{ opacity: lift }}>
            <path d="M 250 38 V 12" stroke="#0e7c66" strokeWidth="2.8" />
            <polygon points="243,16 250,4 257,16" fill="#0e7c66" />
            <text x="112" y="42" textAnchor="middle" className="dv-hand" fontSize="22" fontWeight="700" fill="#0e7c66">
              First out! (LIFO)
            </text>
          </g>
        )}
      </svg>
    </div>
  )
}

function TopTubeScene({ t }: { t: number }) {
  const ptrIn = phase(t, 380, 520)
  const items = [10, 20, 30]
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 460 192"
        style={{ width: '100%', maxWidth: 500, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Open-top vertical stack container with top pointer at 30"
      >
        {/* Closed bottom, open top container */}
        <path
          d="M 164 26 V 170 H 296 V 26"
          fill="#f8fafc"
          stroke="#1d2740"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {items.map((val, i) => {
          const y = 128 - i * 42
          const isTop = i === items.length - 1
          return (
            <g key={val}>
              <rect
                x="176"
                y={y}
                width="108"
                height="34"
                rx="6"
                fill={isTop ? '#eff6ff' : '#ffffff'}
                stroke={isTop ? '#3b69d9' : '#1d2740'}
                strokeWidth={isTop ? 2.4 : 1.8}
              />
              <text
                x="230"
                y={y + 23}
                textAnchor="middle"
                fontSize="18"
                fontWeight="800"
                fill={isTop ? '#1e40af' : '#1d2740'}
              >
                {val}
              </text>
            </g>
          )
        })}

        {/* top pointer */}
        <g style={{ opacity: ptrIn }}>
          <line x1="354" y1="61" x2="306" y2="61" stroke="#cf2f2a" strokeWidth="2.8" />
          <polygon points="310,54 298,61 310,68" fill="#cf2f2a" />
          <text x="364" y="66" fontSize="16" fontWeight="800" fill="#cf2f2a">
            top
          </text>
        </g>

        <text x="92" y="164" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#64748b">
          Closed bottom
        </text>
        <text x="92" y="42" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#0e7c66">
          Open top →
        </text>
      </svg>
    </div>
  )
}

function OpsInteractiveScene({ t }: { t: number }) {
  const [op, setOp] = useState<'push' | 'pop' | 'peek'>('push')
  const items = op === 'pop' ? [10, 20] : op === 'push' ? [10, 20, 30, 40] : [10, 20, 30]
  const anim = phase(t, 160, 480)

  return (
    <div className="dv-trace">
      <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 6 }}>
        {(
          [
            ['push', 'Push 40', '#3b69d9'],
            ['pop', 'Pop', '#cf2f2a'],
            ['peek', 'Peek', '#0e7c66'],
          ] as const
        ).map(([id, label, color]) => (
          <button
            key={id}
            type="button"
            className="bt-btn"
            style={{
              minHeight: 32,
              padding: '0 14px',
              borderColor: op === id ? color : undefined,
              color,
            }}
            onClick={() => setOp(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <svg
        viewBox="0 0 460 186"
        style={{ width: '100%', maxWidth: 500, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Interactive push, pop, and peek stack operations"
      >
        <path
          d="M 164 16 V 172 H 296 V 16"
          fill="#f8fafc"
          stroke="#1d2740"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {items.map((val, i) => {
          const baseY = 132 - i * 36
          const isTop = i === items.length - 1
          const y = op === 'push' && isTop ? baseY - (1 - anim) * 20 : baseY
          const fill =
            op === 'peek' && isTop ? '#ecfdf5' : op === 'push' && isTop ? '#eff6ff' : '#ffffff'
          const stroke =
            op === 'peek' && isTop ? '#0e7c66' : op === 'push' && isTop ? '#3b69d9' : '#1d2740'
          return (
            <g key={`${val}-${i}`}>
              <rect x="176" y={y} width="108" height="30" rx="5" fill={fill} stroke={stroke} strokeWidth={isTop ? 2.4 : 1.6} />
              <text x="230" y={y + 21} textAnchor="middle" fontSize="16" fontWeight="800" fill="#1d2740">
                {val}
              </text>
            </g>
          )
        })}

        <text x="368" y="88" textAnchor="middle" className="dv-hand" fontSize="20" fontWeight="700" fill="#1d2740">
          {op === 'push' ? 'Adds 40 on top' : op === 'pop' ? 'Removed 30!' : 'Reads 30 (stays)'}
        </text>
      </svg>
    </div>
  )
}

function BoundsScene({ t }: { t: number }) {
  const show = phase(t, 240, 520)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 188"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Stack overflow when full and underflow when empty"
      >
        {/* Left: Overflow */}
        <text x="135" y="22" textAnchor="middle" fontSize="15" fontWeight="800" fill="#cf2f2a">
          Overflow (Full)
        </text>
        <path d="M 85 40 V 164 H 185 V 40" fill="#fef2f2" stroke="#cf2f2a" strokeWidth="2.4" />
        {[10, 20, 30, 40].map((v, i) => (
          <g key={v}>
            <rect x="93" y={132 - i * 28} width="84" height="24" rx="4" fill="#ffffff" stroke="#cf2f2a" strokeWidth="1.6" />
            <text x="135" y={149 - i * 28} textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d2740">
              {v}
            </text>
          </g>
        ))}
        <text
          x="135"
          y="182"
          textAnchor="middle"
          className="dv-hand"
          fontSize="17"
          fontWeight="700"
          fill="#cf2f2a"
          style={{ opacity: show }}
        >
          No space for 50!
        </text>

        {/* Right: Underflow */}
        <text x="405" y="22" textAnchor="middle" fontSize="15" fontWeight="800" fill="#b45309">
          Underflow (Empty)
        </text>
        <path d="M 355 40 V 164 H 455 V 40" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" strokeDasharray="5 4" />
        <text x="405" y="108" textAnchor="middle" fontSize="14" fontWeight="700" fill="#92400e">
          (empty)
        </text>
        <text
          x="405"
          y="182"
          textAnchor="middle"
          className="dv-hand"
          fontSize="17"
          fontWeight="700"
          fill="#b45309"
          style={{ opacity: show }}
        >
          Nothing to pop!
        </text>
      </svg>
    </div>
  )
}

function StackQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>push(10) → push(20) → push(30) → pop()</span>
      </div>
      <ChoiceCheck
        label="Choose what pop() removes"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="After pushing 10, 20, and 30 onto an empty stack, what does one pop() remove?"
        choices={[
          {
            id: '30',
            label: '30 (Last In, First Out)',
            correct: true,
            feedback: 'Correct! 30 was pushed last, so it sits on top and pops out first.',
          },
          {
            id: '10',
            label: '10 (First In, First Out)',
            correct: false,
            feedback: '10 is at the bottom of the stack. First In, First Out is a queue, not a stack.',
          },
          {
            id: '20',
            label: '20 (middle item)',
            correct: false,
            feedback: 'A stack only removes from the top, where 30 is sitting.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: StackConceptBeat, t: number, playing: boolean, toggle: () => void) {
  switch (beat.view) {
    case 'plates':
      return <PlatesScene t={t} isLifo={false} />
    case 'lifo':
      return <PlatesScene t={t} isLifo />
    case 'top':
      return <TopTubeScene t={t} />
    case 'ops':
      return <OpsInteractiveScene t={t} />
    case 'bounds':
      return <BoundsScene t={t} />
    case 'quiz':
      return (
        <StackQuiz
          stop={() => {
            if (playing) toggle()
          }}
        />
      )
  }
}

export function StackConceptExplainerVideo() {
  const p = useStoryPlayer(stackConceptStory, stackConceptDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="What is a stack — Explanatory Video"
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
          disabled={step === stackConceptStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + stackConceptStory.length + ' · ' + beat.question}
          min={0}
          max={stackConceptStory.length - 1}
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
        {stackConceptChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                stackConceptStory.findIndex((b) => b.chapter === c),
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
