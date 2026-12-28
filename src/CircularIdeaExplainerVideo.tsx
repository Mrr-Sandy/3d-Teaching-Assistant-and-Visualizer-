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
  circularIdeaChapters,
  circularIdeaDuration,
  circularIdeaStory,
  type CircularIdeaBeat,
} from './circularIdeaStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

/** 3D Ring Node (cylindrical 3D puck) */
function RingPuck3D({
  cx,
  cy,
  r = 30,
  top,
  side,
  stroke,
  label,
  sub,
  color = '#0f172a',
}: {
  cx: number
  cy: number
  r?: number
  top: string
  side: string
  stroke: string
  label: string
  sub?: string
  color?: string
}) {
  return (
    <g>
      {/* 3D Cylinder depth */}
      <ellipse cx={cx} cy={cy + 10} rx={r} ry={r * 0.62} fill={side} stroke={stroke} strokeWidth="1.8" />
      <rect x={cx - r} y={cy} width={r * 2} height="10" fill={side} />
      <line x1={cx - r} y1={cy} x2={cx - r} y2={cy + 10} stroke={stroke} strokeWidth="1.8" />
      <line x1={cx + r} y1={cy} x2={cx + r} y2={cy + 10} stroke={stroke} strokeWidth="1.8" />
      {/* Top cap */}
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.62} fill={top} stroke={stroke} strokeWidth="1.8" />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={color}>
        {label}
      </text>
      {sub && (
        <text x={cx} y={cy + r * 0.62 + 26} textAnchor="middle" fontSize="12" fontWeight="800" fill={color}>
          {sub}
        </text>
      )}
    </g>
  )
}

function WhyScene({ t }: { t: number }) {
  const p = phase(t, 200, 3000)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Circular queue connects box 3 back to box 0">
      {/* 3D Ring track */}
      <ellipse cx="340" cy="120" rx="180" ry="62" fill="none" stroke="#cbd5e1" strokeWidth="14" />
      <ellipse cx="340" cy="116" rx="180" ry="62" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 5" />

      <RingPuck3D cx={340} cy={54} r={32} top="#dcfce7" side="#4ade80" stroke="#15803d" label="Box 0" sub="Reused!" color="#14532d" />
      <RingPuck3D cx={516} cy={116} r={32} top="#eff6ff" side="#93c5fd" stroke="#1d4ed8" label="Box 1" color="#1e3a8a" />
      <RingPuck3D cx={340} cy={176} r={32} top="#eff6ff" side="#93c5fd" stroke="#1d4ed8" label="Box 2" color="#1e3a8a" />
      <RingPuck3D cx={164} cy={116} r={32} top="#fef3c7" side="#f59e0b" stroke="#b45309" label="Box 3" color="#78350f" />

      {/* Wrap arrow from Box 3 -> Box 0 */}
      <g style={{ opacity: p > 0.25 ? 1 : 0.3 }}>
        <path d="M 184 88 C 215 48, 275 44, 302 50" fill="none" stroke="#15803d" strokeWidth="3.5" />
        <polygon points="306,51 294,44 296,56" fill="#15803d" />
      </g>

      <rect x="75" y="224" width="530" height="36" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.8" />
      <text x="340" y="247" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#14532d">
        Last box connects back to Box 0 → Zero wasted space!
      </text>
    </svg>
  )
}

function ClockScene({ t }: { t: number }) {
  const p = phase(t, 200, 3200)
  const angle = -90 + p * 360
  const rad = (angle * Math.PI) / 180
  const hx = 340 + Math.cos(rad) * 58
  const hy = 114 + Math.sin(rad) * 58

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Clock dial wrapping from 3 back to 0">
      {/* 3D Clock Bezel */}
      <ellipse cx="340" cy="122" rx="92" ry="88" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
      <circle cx="340" cy="114" r="88" fill="#f8fafc" stroke="#1d4ed8" strokeWidth="3" />
      <circle cx="340" cy="114" r="6" fill="#1d4ed8" />
      <line x1="340" y1="114" x2={hx} y2={hy} stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />

      <text x="340" y="48" textAnchor="middle" fontSize="16" fontWeight="800" fill="#15803d">
        0
      </text>
      <text x="408" y="120" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1e3a8a">
        1
      </text>
      <text x="340" y="186" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1e3a8a">
        2
      </text>
      <text x="272" y="120" textAnchor="middle" fontSize="16" fontWeight="800" fill="#b45309">
        3
      </text>

      <rect x="75" y="224" width="530" height="36" rx="10" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.8" />
      <text x="340" y="247" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1e3a8a">
        Just like 12 → 1 on a clock, rear wraps 3 → 0: (rear + 1) % MAX
      </text>
    </svg>
  )
}

function ModScene({ t }: { t: number }) {
  const p = phase(t, 200, 2800)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="(3 + 1) % 4 = 0 wraps rear to box 0">
      <RingPuck3D cx={155} cy={112} r={54} top="#fef3c7" side="#f59e0b" stroke="#b45309" label="rear = 3" color="#78350f" />
      <text x="234" y="118" textAnchor="middle" fontSize="20" fontWeight="800" fill="#334155">
        →
      </text>
      <g style={{ opacity: p > 0.25 ? 1 : 0.35 }}>
        <RingPuck3D cx={340} cy={112} r={62} top="#eff6ff" side="#93c5fd" stroke="#1d4ed8" label="(3+1) % 4" color="#1e3a8a" />
      </g>
      <text x="434" y="118" textAnchor="middle" fontSize="20" fontWeight="800" fill="#334155">
        =
      </text>
      <g style={{ opacity: p > 0.55 ? 1 : 0.35 }}>
        <RingPuck3D cx={520} cy={112} r={54} top="#dcfce7" side="#4ade80" stroke="#15803d" label="Box 0" color="#14532d" />
      </g>

      <rect x="85" y="222" width="510" height="36" rx="10" fill="#fef3c7" stroke="#b45309" strokeWidth="1.8" />
      <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#78350f">
        % remainder keeps rear inside 0..3: (3 + 1) % 4 = 0
      </text>
    </svg>
  )
}

function FullEmptyScene({ t }: { t: number }) {
  const p = phase(t, 200, 2800)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Full when (rear+1)%MAX == front; Empty when front == -1">
      <RingPuck3D cx={195} cy={100} r={66} top="#fee2e2" side="#f87171" stroke="#dc2626" label="FULL" sub="(rear + 1) % MAX == front" color="#991b1b" />
      <g style={{ opacity: p > 0.35 ? 1 : 0.35 }}>
        <RingPuck3D cx={485} cy={100} r={66} top="#f1f5f9" side="#cbd5e1" stroke="#64748b" label="EMPTY" sub="front == -1" color="#334155" />
      </g>

      <rect x="70" y="222" width="540" height="36" rx="10" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.8" />
      <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1e3a8a">
        Full: next slot after rear is front • Empty: front == -1
      </text>
    </svg>
  )
}

function IdeaQuiz({ stop }: { stop: () => void }) {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="If MAX = 4 and rear = 3, what is the next index (rear + 1) % MAX?"
        prompt="Pick the next index:"
        selected={picked}
        onChoose={(id) => {
          stop()
          setPicked(id)
        }}
        choices={[
          {
            id: 'a',
            label: '0 — (3 + 1) % 4 = 0, so rear wraps back to box 0.',
            correct: true,
            feedback: 'Correct! Remainder of 4 divided by 4 is 0.',
          },
          {
            id: 'b',
            label: '4 — rear moves out of the array.',
            correct: false,
            feedback: 'The % operator wraps 4 back to 0 so it never leaves 0..3.',
          },
          {
            id: 'c',
            label: '-1 — the queue resets to empty.',
            correct: false,
            feedback: '-1 only happens when deleting the last item.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: CircularIdeaBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.view === 'why') return <WhyScene t={t} />
  if (beat.view === 'clock') return <ClockScene t={t} />
  if (beat.view === 'mod') return <ModScene t={t} />
  if (beat.view === 'fullEmpty') return <FullEmptyScene t={t} />
  return (
    <IdeaQuiz
      stop={() => {
        if (playing) toggle()
      }}
    />
  )
}

export function CircularIdeaExplainerVideo() {
  const p = useStoryPlayer(circularIdeaStory, circularIdeaDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Circular Queue Idea Explainer Video"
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
          disabled={step === circularIdeaStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + circularIdeaStory.length + ' · ' + beat.question}
          min={0}
          max={circularIdeaStory.length - 1}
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
        {circularIdeaChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                circularIdeaStory.findIndex((b) => b.chapter === c),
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
