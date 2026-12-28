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
  queueTimeCodeChapters,
  queueTimeCodeDuration,
  queueTimeCodeStory,
  type QueueTimeCodeBeat,
} from './queueTimeCodeStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

function TCube3D({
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
        fontSize="15"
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

function InsertO1Scene({ t }: { t: number }) {
  const p = phase(t, 200, 2600)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="insert() runs in O(1) with no loop">
      <TCube3D x={100} y={96} w={132} h={72} top="#dbeafe" side="#93c5fd" front="#eff6ff" stroke="#1d4ed8" label="rear++" sub="1 step" color="#1e3a8a" />
      <path d="M 250 132 L 288 132" stroke="#1d4ed8" strokeWidth="3" />
      <polygon points="292,132 280,126 280,138" fill="#1d4ed8" />
      <g style={{ opacity: p > 0.3 ? 1 : 0.3 }}>
        <TCube3D x={300} y={96} w={140} h={72} top="#bbf7d0" side="#4ade80" front="#dcfce7" stroke="#15803d" label="q[rear]=x" sub="1 step" color="#14532d" />
      </g>
      <g style={{ opacity: p > 0.6 ? 1 : 0.3 }}>
        <TCube3D x={476} y={96} w={104} h={72} top="#fde68a" side="#f59e0b" front="#fef3c7" stroke="#b45309" label="O(1)" sub="No loop!" color="#78350f" />
      </g>
      <rect x="115" y="218" width="450" height="38" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.8" />
      <text x="340" y="242" textAnchor="middle" fontSize="14" fontWeight="800" fill="#14532d">
        Insert: direct jump to q[rear] → always O(1)
      </text>
    </svg>
  )
}

function DeleteO1Scene({ t }: { t: number }) {
  const p = phase(t, 200, 2600)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="delete() runs in O(1) with no loop">
      <TCube3D x={100} y={96} w={142} h={72} top="#fecaca" side="#f87171" front="#fee2e2" stroke="#b91c1c" label="x=q[front]" sub="1 step" color="#7f1d1d" />
      <path d="M 260 132 L 298 132" stroke="#b91c1c" strokeWidth="3" />
      <polygon points="302,132 290,126 290,138" fill="#b91c1c" />
      <g style={{ opacity: p > 0.3 ? 1 : 0.3 }}>
        <TCube3D x={310} y={96} w={132} h={72} top="#dbeafe" side="#93c5fd" front="#eff6ff" stroke="#1d4ed8" label="front++" sub="1 step" color="#1e3a8a" />
      </g>
      <g style={{ opacity: p > 0.6 ? 1 : 0.3 }}>
        <TCube3D x={476} y={96} w={104} h={72} top="#fde68a" side="#f59e0b" front="#fef3c7" stroke="#b45309" label="O(1)" sub="No loop!" color="#78350f" />
      </g>
      <rect x="115" y="218" width="450" height="38" rx="10" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.8" />
      <text x="340" y="242" textAnchor="middle" fontSize="14" fontWeight="800" fill="#7f1d1d">
        Delete: direct read at q[front] → always O(1)
      </text>
    </svg>
  )
}

function PrintOnScene({ t }: { t: number }) {
  const p = phase(t, 200, 3000)
  const items = ['10', '20', '30', '40', '50']
  const active = Math.min(items.length - 1, Math.floor(p * items.length))
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Printing all items loops through n elements in O(n)">
      {items.map((v, i) => (
        <TCube3D
          key={v}
          x={115 + i * 94}
          y={i === active ? 102 : 112}
          w={72}
          h={56}
          top={i <= active ? '#bbf7d0' : '#f1f5f9'}
          side={i <= active ? '#4ade80' : '#cbd5e1'}
          front={i <= active ? '#dcfce7' : '#ffffff'}
          stroke={i <= active ? '#15803d' : '#64748b'}
          label={v}
          sub={i <= active ? 'printed' : ''}
          color={i <= active ? '#14532d' : '#334155'}
        />
      ))}
      <rect x="115" y="218" width="450" height="38" rx="10" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.8" />
      <text x="340" y="242" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e3a8a">
        Print all: 1 loop through n items → O(n)
      </text>
    </svg>
  )
}

function SpaceScene({ t }: { t: number }) {
  const p = phase(t, 200, 2600)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Array space is O(n), extra space per operation is O(1)">
      <TCube3D x={100} y={84} w={210} h={104} top="#ddd6fe" side="#a78bfa" front="#f5f3ff" stroke="#6d28d9" label="q[MAX] = n" sub="Array Space: O(n)" color="#4c1d95" />
      <g style={{ opacity: p > 0.35 ? 1 : 0.3 }}>
        <TCube3D x={360} y={84} w={210} h={104} top="#bbf7d0" side="#4ade80" front="#dcfce7" stroke="#15803d" label="front, rear, x" sub="Extra Space: O(1)" color="#14532d" />
      </g>
      <rect x="105" y="218" width="470" height="38" rx="10" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="1.8" />
      <text x="340" y="242" textAnchor="middle" fontSize="14" fontWeight="800" fill="#4c1d95">
        Array holds n boxes O(n) • Insert/Delete extra space O(1)
      </text>
    </svg>
  )
}

function TimeCodeQuiz({ stop }: { stop: () => void }) {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="In an array queue, which operation takes O(n) time instead of O(1)?"
        prompt="Select the O(n) operation:"
        selected={picked}
        onChoose={(id) => {
          stop()
          setPicked(id)
        }}
        choices={[
          {
            id: 'a',
            label: 'Print all (displaying every item from front to rear).',
            correct: true,
            feedback: 'Correct! Printing visits all n items with a loop, while insert and delete are O(1).',
          },
          {
            id: 'b',
            label: 'insert(x) at the rear.',
            correct: false,
            feedback: 'insert(x) has no loop and runs in O(1) constant time.',
          },
          {
            id: 'c',
            label: 'del() from the front.',
            correct: false,
            feedback: 'del() has no loop and runs in O(1) constant time.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: QueueTimeCodeBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.view === 'insert') return <InsertO1Scene t={t} />
  if (beat.view === 'delete') return <DeleteO1Scene t={t} />
  if (beat.view === 'print') return <PrintOnScene t={t} />
  if (beat.view === 'space') return <SpaceScene t={t} />
  return (
    <TimeCodeQuiz
      stop={() => {
        if (playing) toggle()
      }}
    />
  )
}

export function QueueTimeCodeExplainerVideo() {
  const p = useStoryPlayer(queueTimeCodeStory, queueTimeCodeDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Queue Array Time Complexity Explainer Video"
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
          disabled={step === queueTimeCodeStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + queueTimeCodeStory.length + ' · ' + beat.question}
          min={0}
          max={queueTimeCodeStory.length - 1}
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
        {queueTimeCodeChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                queueTimeCodeStory.findIndex((b) => b.chapter === c),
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
