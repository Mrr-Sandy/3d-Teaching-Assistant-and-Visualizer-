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
  circularTimeCodeChapters,
  circularTimeCodeDuration,
  circularTimeCodeStory,
  type CircularTimeCodeBeat,
} from './circularTimeCodeStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

function DialCylinder3D({
  cx,
  cy,
  r = 46,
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
      <ellipse cx={cx} cy={cy + 12} rx={r} ry={r * 0.6} fill={side} stroke={stroke} strokeWidth="1.8" />
      <rect x={cx - r} y={cy} width={r * 2} height="12" fill={side} />
      <line x1={cx - r} y1={cy} x2={cx - r} y2={cy + 12} stroke={stroke} strokeWidth="1.8" />
      <line x1={cx + r} y1={cy} x2={cx + r} y2={cy + 12} stroke={stroke} strokeWidth="1.8" />
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.6} fill={top} stroke={stroke} strokeWidth="1.8" />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={color}>
        {label}
      </text>
      {sub && (
        <text x={cx} y={cy + r * 0.6 + 26} textAnchor="middle" fontSize="11.5" fontWeight="800" fill={color}>
          {sub}
        </text>
      )}
    </g>
  )
}

function InsertO1Scene({ t }: { t: number }) {
  const p = phase(t, 200, 2600)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Circular insert uses one % step in O(1)">
      <DialCylinder3D cx={145} cy={108} r={64} top="#eff6ff" side="#93c5fd" stroke="#1d4ed8" label="(rear+1)%MAX" sub="1 math op" color="#1e3a8a" />
      <path d="M 220 108 L 264 108" stroke="#1d4ed8" strokeWidth="3" />
      <polygon points="268,108 256,102 256,114" fill="#1d4ed8" />
      <g style={{ opacity: p > 0.3 ? 1 : 0.35 }}>
        <DialCylinder3D cx={340} cy={108} r={60} top="#dcfce7" side="#4ade80" stroke="#15803d" label="q[rear] = x" sub="1 write" color="#14532d" />
      </g>
      <path d="M 412 108 L 460 108" stroke="#15803d" strokeWidth="3" />
      <polygon points="464,108 452,102 452,114" fill="#15803d" />
      <g style={{ opacity: p > 0.6 ? 1 : 0.35 }}>
        <DialCylinder3D cx={535} cy={108} r={52} top="#fef3c7" side="#f59e0b" stroke="#b45309" label="O(1)" sub="No loop!" color="#78350f" />
      </g>

      <rect x="85" y="222" width="510" height="36" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.8" />
      <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#14532d">
        One % calculation + one write → always O(1)
      </text>
    </svg>
  )
}

function DeleteO1Scene({ t }: { t: number }) {
  const p = phase(t, 200, 2600)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Circular delete uses one % step in O(1)">
      <DialCylinder3D cx={145} cy={108} r={60} top="#fee2e2" side="#f87171" stroke="#dc2626" label="x = q[front]" sub="1 read" color="#991b1b" />
      <path d="M 216 108 L 260 108" stroke="#dc2626" strokeWidth="3" />
      <polygon points="264,108 252,102 252,114" fill="#dc2626" />
      <g style={{ opacity: p > 0.3 ? 1 : 0.35 }}>
        <DialCylinder3D cx={340} cy={108} r={66} top="#eff6ff" side="#93c5fd" stroke="#1d4ed8" label="(front+1)%MAX" sub="1 math op" color="#1e3a8a" />
      </g>
      <path d="M 418 108 L 460 108" stroke="#1d4ed8" strokeWidth="3" />
      <polygon points="464,108 452,102 452,114" fill="#1d4ed8" />
      <g style={{ opacity: p > 0.6 ? 1 : 0.35 }}>
        <DialCylinder3D cx={535} cy={108} r={52} top="#fef3c7" side="#f59e0b" stroke="#b45309" label="O(1)" sub="No loop!" color="#78350f" />
      </g>

      <rect x="85" y="222" width="510" height="36" rx="10" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.8" />
      <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#991b1b">
        No shifting needed → del() is also O(1)
      </text>
    </svg>
  )
}

function PrintOnScene({ t }: { t: number }) {
  const p = phase(t, 200, 3000)
  const items = ['30', '40', '50', '60']
  const active = Math.min(items.length - 1, Math.floor(p * items.length))
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Printing all n items around the ring takes O(n)">
      {items.map((v, i) => (
        <DialCylinder3D
          key={v}
          cx={160 + i * 120}
          cy={i === active ? 104 : 114}
          r={42}
          top={i <= active ? '#dcfce7' : '#f1f5f9'}
          side={i <= active ? '#4ade80' : '#cbd5e1'}
          stroke={i <= active ? '#15803d' : '#64748b'}
          label={v}
          sub={i <= active ? 'printed' : ''}
          color={i <= active ? '#14532d' : '#334155'}
        />
      ))}

      <rect x="95" y="222" width="490" height="36" rx="10" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.8" />
      <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1e3a8a">
        Print all walks around the ring once → O(n)
      </text>
    </svg>
  )
}

function SpaceScene({ t }: { t: number }) {
  const p = phase(t, 200, 2600)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Ring array uses O(n) space; extra space is O(1)">
      <DialCylinder3D cx={205} cy={112} r={74} top="#f5f3ff" side="#a78bfa" stroke="#6d28d9" label="q[MAX] = n" sub="Array Space: O(n)" color="#4c1d95" />
      <g style={{ opacity: p > 0.35 ? 1 : 0.35 }}>
        <DialCylinder3D cx={475} cy={112} r={74} top="#dcfce7" side="#4ade80" stroke="#15803d" label="front, rear" sub="Extra Space: O(1)" color="#14532d" />
      </g>

      <rect x="75" y="222" width="530" height="36" rx="10" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="1.8" />
      <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#4c1d95">
        Ring holds n items O(n) • No shifting → Extra space O(1)
      </text>
    </svg>
  )
}

function TimeCodeQuiz({ stop }: { stop: () => void }) {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="Does using (rear + 1) % MAX in circular insert() make it slower than O(1)?"
        prompt="Pick the right answer:"
        selected={picked}
        onChoose={(id) => {
          stop()
          setPicked(id)
        }}
        choices={[
          {
            id: 'a',
            label: 'No — % is a single arithmetic step, so insert() stays O(1).',
            correct: true,
            feedback: 'Correct! There is no loop, so insert() and del() both run in O(1) constant time.',
          },
          {
            id: 'b',
            label: 'Yes — % has to shift every element in the array, taking O(n).',
            correct: false,
            feedback: 'Circular queue avoids shifting completely! That is why it is O(1).',
          },
          {
            id: 'c',
            label: 'Yes — % takes O(n²) when rear wraps to 0.',
            correct: false,
            feedback: 'Modulo (%) is always a single O(1) CPU operation.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: CircularTimeCodeBeat, t: number, playing: boolean, toggle: () => void) {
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

export function CircularTimeCodeExplainerVideo() {
  const p = useStoryPlayer(circularTimeCodeStory, circularTimeCodeDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Circular Queue Time Complexity Explainer Video"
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
          disabled={step === circularTimeCodeStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + circularTimeCodeStory.length + ' · ' + beat.question}
          min={0}
          max={circularTimeCodeStory.length - 1}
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
        {circularTimeCodeChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                circularTimeCodeStory.findIndex((b) => b.chapter === c),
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
