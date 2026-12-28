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
  queueProblemChapters,
  queueProblemDuration,
  queueProblemStory,
  type QueueProblemBeat,
} from './queueProblemStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

function ProbCube3D({
  x,
  y,
  w,
  h,
  d = 12,
  top,
  side,
  front,
  stroke,
  label,
  sub,
  color = '#0f172a',
}: {
  x: number
  y: number
  w: number
  h: number
  d?: number
  top: string
  side: string
  front: string
  stroke: string
  label: string
  sub?: string
  color?: string
}) {
  return (
    <g>
      <polygon
        points={`${x},${y} ${x + d},${y - d * 0.65} ${x + w + d},${y - d * 0.65} ${x + w},${y}`}
        fill={top}
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon
        points={`${x + w},${y} ${x + w + d},${y - d * 0.65} ${x + w + d},${y + h - d * 0.65} ${x + w},${y + h}`}
        fill={side}
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x={x} y={y} width={w} height={h} rx="2" fill={front} stroke={stroke} strokeWidth="1.8" />
      <text
        x={x + w / 2}
        y={y + h / 2 + (sub ? 0 : 5)}
        textAnchor="middle"
        fontSize={label === 'free' ? 12 : 17}
        fontWeight="800"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fill={color}
      >
        {label}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h - 6} textAnchor="middle" fontSize="10" fontWeight="700" fill={color} opacity="0.82">
          {sub}
        </text>
      )}
    </g>
  )
}

function FrontMovesScene({ t }: { t: number }) {
  const p = phase(t, 200, 2600)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Deleting 10 and 20 leaves boxes 0 and 1 empty">
      {['free', 'free', '30', '40'].map((val, i) => (
        <ProbCube3D
          key={i}
          x={135 + i * 106}
          y={112}
          w={86}
          h={62}
          top={val === 'free' ? '#f1f5f9' : '#dbeafe'}
          side={val === 'free' ? '#cbd5e1' : '#93c5fd'}
          front={val === 'free' ? '#ffffff' : '#eff6ff'}
          stroke={val === 'free' ? '#94a3b8' : '#1d4ed8'}
          label={val}
          sub={`box ${i}`}
          color={val === 'free' ? '#64748b' : '#1e3a8a'}
        />
      ))}
      <g style={{ opacity: p > 0.25 ? 1 : 0.4 }}>
        <rect x="342" y="42" width="96" height="30" rx="8" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.6" />
        <text x="390" y="62" textAnchor="middle" fontSize="13" fontWeight="800" fill="#7f1d1d">
          front = 2
        </text>
        <rect x="448" y="42" width="96" height="30" rx="8" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
        <text x="496" y="62" textAnchor="middle" fontSize="13" fontWeight="800" fill="#14532d">
          rear = 3
        </text>
      </g>
      <rect x="105" y="218" width="470" height="38" rx="10" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.8" />
      <text x="340" y="242" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e3a8a">
        2 deletes moved front to box 2 → boxes 0 &amp; 1 are empty!
      </text>
    </svg>
  )
}

function OverflowScene({ t }: { t: number }) {
  const p = phase(t, 200, 2800)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="rear == MAX-1 causes false Overflow even when boxes 0 and 1 are empty">
      {['free!', 'free!', '30', '40'].map((val, i) => (
        <ProbCube3D
          key={i}
          x={135 + i * 106}
          y={112}
          w={86}
          h={62}
          top={i < 2 ? '#fecaca' : '#dbeafe'}
          side={i < 2 ? '#f87171' : '#93c5fd'}
          front={i < 2 ? '#fee2e2' : '#eff6ff'}
          stroke={i < 2 ? '#dc2626' : '#1d4ed8'}
          label={val}
          sub={`box ${i}`}
          color={i < 2 ? '#991b1b' : '#1e3a8a'}
        />
      ))}
      <g style={{ opacity: p > 0.35 ? 1 : 0.3 }}>
        <rect x="442" y="42" width="120" height="32" rx="8" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.8" />
        <text x="502" y="63" textAnchor="middle" fontSize="13" fontWeight="800" fill="#991b1b">
          rear == MAX-1!
        </text>
      </g>
      <rect x="95" y="218" width="490" height="38" rx="10" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.8" />
      <text x="340" y="242" textAnchor="middle" fontSize="14" fontWeight="800" fill="#991b1b">
        insert(50) → OVERFLOW! Even with 2 free boxes at front
      </text>
    </svg>
  )
}

function ShiftScene({ t }: { t: number }) {
  const p = phase(t, 200, 3000)
  const shiftX = Math.round(p * 212)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Shifting items left takes O(n) loop time">
      {['', '', '', ''].map((_, i) => (
        <rect
          key={i}
          x={135 + i * 106}
          y={112}
          width="86"
          height="62"
          rx="4"
          fill="#f8fafc"
          stroke="#94a3b8"
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />
      ))}
      <ProbCube3D x={347 - shiftX} y={112} w={86} h={62} top="#fde68a" side="#f59e0b" front="#fef3c7" stroke="#b45309" label="30" sub="shift ←" color="#78350f" />
      <ProbCube3D x={453 - shiftX} y={112} w={86} h={62} top="#fde68a" side="#f59e0b" front="#fef3c7" stroke="#b45309" label="40" sub="shift ←" color="#78350f" />

      <rect x="110" y="218" width="460" height="38" rx="10" fill="#fef3c7" stroke="#b45309" strokeWidth="1.8" />
      <text x="340" y="242" textAnchor="middle" fontSize="14" fontWeight="800" fill="#78350f">
        Shifting all items left needs a loop → O(n) per delete
      </text>
    </svg>
  )
}

function CircularScene({ t }: { t: number }) {
  const p = phase(t, 200, 3200)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Circular queue wraps rear back to box 0 in O(1)">
      {['50', 'free', '30', '40'].map((val, i) => (
        <ProbCube3D
          key={i}
          x={135 + i * 106}
          y={116}
          w={86}
          h={60}
          top={i === 0 ? '#bbf7d0' : val === 'free' ? '#f1f5f9' : '#dbeafe'}
          side={i === 0 ? '#4ade80' : val === 'free' ? '#cbd5e1' : '#93c5fd'}
          front={i === 0 ? '#dcfce7' : val === 'free' ? '#ffffff' : '#eff6ff'}
          stroke={i === 0 ? '#15803d' : val === 'free' ? '#94a3b8' : '#1d4ed8'}
          label={val}
          sub={`box ${i}`}
          color={i === 0 ? '#14532d' : val === 'free' ? '#64748b' : '#1e3a8a'}
        />
      ))}
      <g style={{ opacity: p > 0.25 ? 1 : 0.3 }}>
        <path d="M 496 104 C 496 42, 178 42, 178 104" fill="none" stroke="#15803d" strokeWidth="3" strokeDasharray="6 4" />
        <polygon points="178,108 172,96 184,96" fill="#15803d" />
        <rect x="255" y="38" width="170" height="30" rx="8" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
        <text x="340" y="58" textAnchor="middle" fontSize="13" fontWeight="800" fill="#14532d">
          Wrap rear → box 0!
        </text>
      </g>
      <rect x="105" y="218" width="470" height="38" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.8" />
      <text x="340" y="242" textAnchor="middle" fontSize="14" fontWeight="800" fill="#14532d">
        Circular Queue reuses empty front boxes in O(1) time
      </text>
    </svg>
  )
}

function ProblemQuiz({ stop }: { stop: () => void }) {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="How do we fix false Overflow in a simple array queue without O(n) shifting?"
        prompt="Choose the best solution:"
        selected={picked}
        onChoose={(id) => {
          stop()
          setPicked(id)
        }}
        choices={[
          {
            id: 'a',
            label: 'Use a circular queue so rear wraps back to box 0 in O(1) time.',
            correct: true,
            feedback: 'Correct! Wrapping around reuses empty front slots in O(1) without shifting.',
          },
          {
            id: 'b',
            label: 'Shift every item left after each delete in O(1) time.',
            correct: false,
            feedback: 'Shifting items requires a loop, which takes O(n) time, not O(1).',
          },
          {
            id: 'c',
            label: 'Delete items from the rear instead of the front.',
            correct: false,
            feedback: 'That would turn the queue into a stack (LIFO), breaking FIFO order.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: QueueProblemBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.view === 'frontMoves') return <FrontMovesScene t={t} />
  if (beat.view === 'overflow') return <OverflowScene t={t} />
  if (beat.view === 'shift') return <ShiftScene t={t} />
  if (beat.view === 'circular') return <CircularScene t={t} />
  return (
    <ProblemQuiz
      stop={() => {
        if (playing) toggle()
      }}
    />
  )
}

export function QueueProblemExplainerVideo() {
  const p = useStoryPlayer(queueProblemStory, queueProblemDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Simple Queue Drawback Explainer Video"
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
          disabled={step === queueProblemStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + queueProblemStory.length + ' · ' + beat.question}
          min={0}
          max={queueProblemStory.length - 1}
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
        {queueProblemChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                queueProblemStory.findIndex((b) => b.chapter === c),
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
