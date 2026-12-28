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
  queueArrayChapters,
  queueArrayDuration,
  queueArrayStory,
  type QueueArrayBeat,
} from './queueArrayStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

function QBlock3D({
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
  fontSize = 15,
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
  fontSize?: number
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
        fontSize={fontSize}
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

function CounterScene({ t }: { t: number }) {
  const p = phase(t, 200, 3200)
  const joinOffset = Math.round((1 - p) * 56)

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Ticket counter line: new person joins at the back, front gets ticket first">
      {/* 3D Ticket Booth */}
      <QBlock3D
        x={70}
        y={64}
        w={112}
        h={126}
        d={16}
        top="#fde68a"
        side="#f59e0b"
        front="#fef3c7"
        stroke="#b45309"
        label="TICKETS"
        sub="Counter"
        color="#78350f"
        fontSize={14}
      />

      {/* Queue lane */}
      <polygon points="205,190 228,174 610,174 588,190" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.6" />
      <rect x="205" y="190" width="383" height="12" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.6" />

      {/* 3 People blocks */}
      <QBlock3D x={228} y={122} w={74} h={58} d={11} top="#bbf7d0" side="#4ade80" front="#dcfce7" stroke="#15803d" label="#1" sub="Served 1st" color="#14532d" />
      <QBlock3D x={332} y={122} w={74} h={58} d={11} top="#dbeafe" side="#93c5fd" front="#eff6ff" stroke="#1d4ed8" label="#2" sub="Waiting" color="#1e3a8a" />
      <QBlock3D x={436 + joinOffset} y={122} w={74} h={58} d={11} top="#fed7aa" side="#fb923c" front="#ffedd5" stroke="#c2410c" label="#3" sub="Joins back" color="#7c2d12" />

      <rect x="65" y="222" width="550" height="36" rx="10" fill="#fef3c7" stroke="#b45309" strokeWidth="1.8" />
      <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#78350f">
        Join at the back → Leave from the front (Ticket counter rule)
      </text>
    </svg>
  )
}

function FifoScene({ t }: { t: number }) {
  const p = phase(t, 200, 3200)
  const slideOut = p > 0.55 ? Math.round((p - 0.55) * 120) : 0

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="FIFO: First In, First Out">
      {/* 3D Channel */}
      <polygon points="150,180 175,164 545,164 520,180" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.6" />
      <rect x="150" y="180" width="370" height="12" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.6" />

      {/* First In -> First Out block */}
      <QBlock3D
        x={170 - slideOut}
        y={110}
        w={78}
        h={60}
        d={12}
        top="#fecaca"
        side="#f87171"
        front="#fee2e2"
        stroke="#b91c1c"
        label="10"
        sub="1st In"
        color="#7f1d1d"
        fontSize={18}
      />
      <QBlock3D x={274} y={110} w={78} h={60} d={12} top="#dbeafe" side="#93c5fd" front="#eff6ff" stroke="#1d4ed8" label="20" sub="2nd In" color="#1e3a8a" fontSize={18} />
      <QBlock3D x={378} y={110} w={78} h={60} d={12} top="#dbeafe" side="#93c5fd" front="#eff6ff" stroke="#1d4ed8" label="30" sub="3rd In" color="#1e3a8a" fontSize={18} />

      <text x="115" y="90" textAnchor="middle" fontSize="13" fontWeight="800" fill="#b91c1c">
        OUT 1st ←
      </text>
      <text x="545" y="90" textAnchor="middle" fontSize="13" fontWeight="800" fill="#15803d">
        ← IN
      </text>

      <rect x="60" y="222" width="560" height="36" rx="10" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.8" />
      <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#7f1d1d">
        FIFO = First In, First Out (10 entered first, 10 leaves first)
      </text>
    </svg>
  )
}

function EndsScene({ t }: { t: number }) {
  const p = phase(t, 200, 3000)
  const slots = ['10', '20', '30', '']

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Queue has front for delete and rear for insert">
      {slots.map((val, i) => (
        <QBlock3D
          key={i}
          x={145 + i * 102}
          y={114}
          w={82}
          h={58}
          d={12}
          top={val ? '#dbeafe' : '#f1f5f9'}
          side={val ? '#93c5fd' : '#cbd5e1'}
          front={val ? '#eff6ff' : '#ffffff'}
          stroke={val ? '#1d4ed8' : '#94a3b8'}
          label={val || 'empty'}
          sub={`index ${i}`}
          color={val ? '#1e3a8a' : '#64748b'}
          fontSize={val ? 17 : 12}
        />
      ))}

      {/* FRONT pointer */}
      <g style={{ opacity: p > 0.2 ? 1 : 0.3 }}>
        <rect x="138" y="42" width="96" height="30" rx="8" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.6" />
        <text x="186" y="62" textAnchor="middle" fontSize="13" fontWeight="800" fill="#7f1d1d">
          FRONT (0)
        </text>
        <path d="M 186 72 L 186 102" stroke="#b91c1c" strokeWidth="2.5" />
        <polygon points="186,106 180,96 192,96" fill="#b91c1c" />
      </g>

      {/* REAR pointer */}
      <g style={{ opacity: p > 0.45 ? 1 : 0.3 }}>
        <rect x="342" y="42" width="96" height="30" rx="8" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
        <text x="390" y="62" textAnchor="middle" fontSize="13" fontWeight="800" fill="#14532d">
          REAR (2)
        </text>
        <path d="M 390 72 L 390 102" stroke="#15803d" strokeWidth="2.5" />
        <polygon points="390,106 384,96 396,96" fill="#15803d" />
      </g>

      <rect x="75" y="218" width="530" height="38" rx="10" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.8" />
      <text x="340" y="242" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1e3a8a">
        Delete at FRONT (index 0) • Insert at REAR (index 2 → 3)
      </text>
    </svg>
  )
}

function OpsScene({ t }: { t: number }) {
  const p = phase(t, 200, 3400)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Enqueue inserts at rear; Dequeue deletes at front">
      <QBlock3D
        x={76}
        y={86}
        w={148}
        h={86}
        d={12}
        top="#fecaca"
        side="#f87171"
        front="#fee2e2"
        stroke="#b91c1c"
        label="DEQUEUE"
        sub="Delete at front"
        color="#7f1d1d"
        fontSize={16}
      />
      <path d="M 244 130 L 210 130" stroke="#b91c1c" strokeWidth="3" />

      <QBlock3D
        x={260}
        y={96}
        w={160}
        h={68}
        d={12}
        top="#dbeafe"
        side="#93c5fd"
        front="#eff6ff"
        stroke="#1d4ed8"
        label="10 | 20 | 30"
        sub="Queue"
        color="#1e3a8a"
        fontSize={15}
      />

      <g style={{ opacity: p > 0.35 ? 1 : 0.3 }}>
        <QBlock3D
          x={456}
          y={86}
          w={148}
          h={86}
          d={12}
          top="#bbf7d0"
          side="#4ade80"
          front="#dcfce7"
          stroke="#15803d"
          label="ENQUEUE"
          sub="Insert at rear"
          color="#14532d"
          fontSize={16}
        />
      </g>

      <rect x="75" y="218" width="530" height="38" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.8" />
      <text x="340" y="242" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#14532d">
        Enqueue = insert at rear • Dequeue = delete from front
      </text>
    </svg>
  )
}

function TypesScene({ t }: { t: number }) {
  const p = phase(t, 200, 3400)
  const items = [
    { name: 'Simple', sub: 'Linear', x: 74, top: '#bbf7d0', side: '#4ade80', front: '#dcfce7', stroke: '#15803d', color: '#14532d' },
    { name: 'Circular', sub: 'Wraps around', x: 214, top: '#dbeafe', side: '#93c5fd', front: '#eff6ff', stroke: '#1d4ed8', color: '#1e3a8a' },
    { name: 'D-queue', sub: 'Both ends', x: 354, top: '#fde68a', side: '#f59e0b', front: '#fef3c7', stroke: '#b45309', color: '#78350f' },
    { name: 'Priority', sub: 'By priority', x: 494, top: '#ddd6fe', side: '#a78bfa', front: '#f5f3ff', stroke: '#6d28d9', color: '#4c1d95' },
  ]
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Four queue types: Simple, Circular, D-queue, Priority">
      {items.map((it, i) => (
        <g key={it.name} style={{ opacity: p > i * 0.2 ? 1 : 0.25 }}>
          <QBlock3D
            x={it.x}
            y={94}
            w={112}
            h={92}
            d={12}
            top={it.top}
            side={it.side}
            front={it.front}
            stroke={it.stroke}
            label={it.name}
            sub={it.sub}
            color={it.color}
            fontSize={15}
          />
        </g>
      ))}
      <rect x="115" y="222" width="450" height="36" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
      <text x="340" y="245" textAnchor="middle" fontSize="14" fontWeight="800" fill="#14532d">
        4 Queue Types — we start with the Simple Queue
      </text>
    </svg>
  )
}

function QueueQuiz({ stop }: { stop: () => void }) {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="In a simple queue, where do enqueue (insert) and dequeue (delete) happen?"
        prompt="Pick the right rule:"
        selected={picked}
        onChoose={(id) => {
          stop()
          setPicked(id)
        }}
        choices={[
          {
            id: 'a',
            label: 'Insert (enqueue) at the rear, and delete (dequeue) from the front.',
            correct: true,
            feedback: 'Correct! That gives FIFO (First In, First Out) behavior.',
          },
          {
            id: 'b',
            label: 'Both insert and delete happen at the top (same end).',
            correct: false,
            feedback: 'That is a Stack (LIFO), not a Queue (FIFO).',
          },
          {
            id: 'c',
            label: 'Insert at the front, and delete from the rear.',
            correct: false,
            feedback: 'In a standard queue, new items join at the rear and leave from the front.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: QueueArrayBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.view === 'counter') return <CounterScene t={t} />
  if (beat.view === 'fifo') return <FifoScene t={t} />
  if (beat.view === 'ends') return <EndsScene t={t} />
  if (beat.view === 'ops') return <OpsScene t={t} />
  if (beat.view === 'types') return <TypesScene t={t} />
  return (
    <QueueQuiz
      stop={() => {
        if (playing) toggle()
      }}
    />
  )
}

export function QueueArrayExplainerVideo() {
  const p = useStoryPlayer(queueArrayStory, queueArrayDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="What is a Queue Explainer Video"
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
          disabled={step === queueArrayStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + queueArrayStory.length + ' · ' + beat.question}
          min={0}
          max={queueArrayStory.length - 1}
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
        {queueArrayChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                queueArrayStory.findIndex((b) => b.chapter === c),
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
