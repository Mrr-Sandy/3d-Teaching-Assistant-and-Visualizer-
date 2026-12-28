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
  queueProgramChapters,
  queueProgramDuration,
  queueProgramStory,
  type QueueProgramBeat,
} from './queueProgramStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

/** Scene 1: Empty open-ended tray + Underflow alert */
function UnderflowScene({ t }: { t: number }) {
  const p = phase(t, 200, 2200)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Calling del() on an empty queue prints Underflow">
      {/* Open-ended horizontal queue pipe */}
      <line x1="120" y1="92" x2="560" y2="92" stroke="#64748b" strokeWidth="3" />
      <line x1="120" y1="164" x2="560" y2="164" stroke="#64748b" strokeWidth="3" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect
            x={145 + i * 102}
            y="102"
            width="84"
            height="52"
            rx="10"
            fill="#f8fafc"
            stroke="#cbd5e1"
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />
          <text x={187 + i * 102} y="133" textAnchor="middle" fontSize="12" fontWeight="700" fill="#94a3b8">
            q[{i}]
          </text>
        </g>
      ))}

      {/* Gauge badges */}
      <rect x="170" y="38" width="145" height="32" rx="16" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.6" />
      <text x="242" y="59" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1e3a8a">
        front = -1
      </text>
      <rect x="365" y="38" width="145" height="32" rx="16" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.6" />
      <text x="437" y="59" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1e3a8a">
        rear = -1
      </text>

      {/* Underflow stamp */}
      <g style={{ opacity: p > 0.3 ? 1 : 0.25 }}>
        <rect x="175" y="198" width="330" height="44" rx="22" fill="#fee2e2" stroke="#dc2626" strokeWidth="2.2" />
        <text x="340" y="225" textAnchor="middle" fontSize="15" fontWeight="800" fill="#991b1b">
          del() → Prints: Underflow!
        </text>
      </g>
    </svg>
  )
}

/** Scene 2: Circular tokens rolling onto a conveyor rail */
function FillScene({ t }: { t: number }) {
  const p = phase(t, 200, 3000)
  const vals = [10, 20, 30, 40]
  const count = Math.max(1, Math.min(4, Math.ceil(p * 4)))

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="insert(10..40) fills the 4-slot queue">
      {/* Conveyor track */}
      <rect x="115" y="156" width="450" height="14" rx="7" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.6" />
      {[0, 1, 2, 3].map((i) => {
        const filled = i < count
        const cx = 185 + i * 102
        return (
          <g key={i}>
            <circle
              cx={cx}
              cy="120"
              r="32"
              fill={filled ? '#dbeafe' : '#ffffff'}
              stroke={filled ? '#1d4ed8' : '#cbd5e1'}
              strokeWidth={filled ? '2.5' : '1.8'}
              strokeDasharray={filled ? undefined : '5 4'}
            />
            <text
              x={cx}
              y="126"
              textAnchor="middle"
              fontSize={filled ? '18' : '12'}
              fontWeight="800"
              fill={filled ? '#1e3a8a' : '#94a3b8'}
            >
              {filled ? vals[i] : `q[${i}]`}
            </text>
          </g>
        )
      })}

      {/* Pointers */}
      <rect x="135" y="42" width="100" height="28" rx="14" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
      <text x="185" y="61" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#14532d">
        front = 0
      </text>
      <rect
        x={135 + (count - 1) * 102}
        y="42"
        width="100"
        height="28"
        rx="14"
        fill="#fef3c7"
        stroke="#b45309"
        strokeWidth="1.6"
      />
      <text x={185 + (count - 1) * 102} y="61" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#78350f">
        rear = {count - 1}
      </text>

      <rect x="145" y="204" width="390" height="40" rx="12" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.8" />
      <text x="340" y="229" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e3a8a">
        insert(10, 20, 30, 40) → Queue Full (rear = 3)
      </text>
    </svg>
  )
}

/** Scene 3: Exit chute popping 10 & 20 into an output strip */
function DeletesScene({ t }: { t: number }) {
  const p = phase(t, 200, 2800)
  const delCount = p > 0.5 ? 2 : 1

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Two del() calls remove 10 and 20 and print them">
      {/* Queue lane */}
      {[10, 20, 30, 40].map((v, i) => {
        const gone = i < delCount
        const cx = 185 + i * 102
        return (
          <g key={v} style={{ opacity: gone ? 0.35 : 1 }}>
            <rect
              x={cx - 34}
              y="92"
              width="68"
              height="52"
              rx="12"
              fill={gone ? '#fee2e2' : '#dbeafe'}
              stroke={gone ? '#dc2626' : '#1d4ed8'}
              strokeWidth="2"
              strokeDasharray={gone ? '4 4' : undefined}
            />
            <text x={cx} y="124" textAnchor="middle" fontSize="17" fontWeight="800" fill={gone ? '#991b1b' : '#1e3a8a'}>
              {gone ? '—' : v}
            </text>
          </g>
        )
      })}

      {/* Printed strip below */}
      <path d="M 185 150 L 185 186" stroke="#15803d" strokeWidth="2.5" strokeDasharray="4 3" />
      {delCount === 2 && <path d="M 287 150 L 287 186" stroke="#15803d" strokeWidth="2.5" strokeDasharray="4 3" />}

      <rect x="130" y="196" width="420" height="44" rx="12" fill="#dcfce7" stroke="#15803d" strokeWidth="1.8" />
      <text x="340" y="223" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#14532d">
        del() printed: {delCount === 1 ? '10' : '10  20'} (front is now {delCount})
      </text>
    </svg>
  )
}

/** Scene 4: Token 50 blocked at rear == 3 barrier while front slots sit empty */
function ProgOverflowScene({ t }: { t: number }) {
  const p = phase(t, 200, 2800)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="insert(50) hits rear == 3 barrier and prints Overflow, then del() prints 30">
      {/* Slots */}
      {['empty', 'empty', '30', '40'].map((v, i) => (
        <g key={i}>
          <rect
            x={110 + i * 96}
            y="96"
            width="78"
            height="54"
            rx="10"
            fill={v === 'empty' ? '#f8fafc' : i === 2 && p > 0.5 ? '#dcfce7' : '#eff6ff'}
            stroke={v === 'empty' ? '#94a3b8' : i === 2 && p > 0.5 ? '#15803d' : '#2563eb'}
            strokeWidth="2"
            strokeDasharray={v === 'empty' ? '5 4' : undefined}
          />
          <text
            x={149 + i * 96}
            y="128"
            textAnchor="middle"
            fontSize={v === 'empty' ? '12' : '17'}
            fontWeight="800"
            fill={v === 'empty' ? '#64748b' : i === 2 && p > 0.5 ? '#14532d' : '#1e3a8a'}
          >
            {v}
          </text>
        </g>
      ))}

      {/* Red barrier at rear = 3 */}
      <line x1="494" y1="76" x2="494" y2="168" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" />
      <circle cx="556" cy="123" r="28" fill="#fef3c7" stroke="#b45309" strokeWidth="2.2" />
      <text x="556" y="129" textAnchor="middle" fontSize="17" fontWeight="800" fill="#78350f">
        50
      </text>
      <text x="556" y="84" textAnchor="middle" fontSize="12" fontWeight="800" fill="#dc2626">
        Blocked!
      </text>

      <rect x="80" y="204" width="520" height="42" rx="12" fill="#fff7ed" stroke="#c2410c" strokeWidth="1.8" />
      <text x="340" y="230" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#7c2d12">
        rear == 3 → insert(50) prints Overflow • final del() prints 30
      </text>
    </svg>
  )
}

/** Scene 5: Clean dark terminal window showing stdout */
function OutputScene({ t }: { t: number }) {
  const p = phase(t, 150, 2200)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Terminal output Underflow 10 20 Overflow 30">
      <rect x="95" y="42" width="490" height="162" rx="14" fill="#0f172a" stroke="#334155" strokeWidth="2" />
      {/* Window header */}
      <rect x="95" y="42" width="490" height="32" rx="14" fill="#1e293b" />
      <circle cx="118" cy="58" r="5" fill="#ef4444" />
      <circle cx="136" cy="58" r="5" fill="#f59e0b" />
      <circle cx="154" cy="58" r="5" fill="#22c55e" />
      <text x="340" y="62" textAnchor="middle" fontSize="12" fontWeight="700" fill="#94a3b8">
        stdout — queue_array.c
      </text>

      <text
        x="124"
        y="112"
        fontSize="14"
        fontWeight="700"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fill="#94a3b8"
      >
        $ ./queue_array
      </text>
      <text
        x="124"
        y="156"
        fontSize="21"
        fontWeight="800"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fill="#4ade80"
      >
        {p > 0.4 ? 'Underflow 10 20 Overflow 30' : 'Underflow 10 20 ...'}
      </text>

      <rect x="135" y="222" width="410" height="36" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
      <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#14532d">
        Exact output: Underflow 10 20 Overflow 30
      </text>
    </svg>
  )
}

function ProgramQuiz({ stop }: { stop: () => void }) {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="In main(), why did insert(50) print Overflow even after two del() calls?"
        prompt="Pick the exact reason:"
        selected={picked}
        onChoose={(id) => {
          stop()
          setPicked(id)
        }}
        choices={[
          {
            id: 'a',
            label: 'Because rear stayed at MAX - 1 (3), and simple queue does not wrap around.',
            correct: true,
            feedback: 'Spot on! del() only moves front forward; rear never moves back in a simple queue.',
          },
          {
            id: 'b',
            label: 'Because del() failed to remove 10 and 20.',
            correct: false,
            feedback: 'del() did remove 10 and 20 and printed them.',
          },
          {
            id: 'c',
            label: 'Because 50 is larger than MAX.',
            correct: false,
            feedback: 'MAX is the array size (4), not a limit on the value 50.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: QueueProgramBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.view === 'underflow') return <UnderflowScene t={t} />
  if (beat.view === 'fill') return <FillScene t={t} />
  if (beat.view === 'deletes') return <DeletesScene t={t} />
  if (beat.view === 'overflow') return <ProgOverflowScene t={t} />
  if (beat.view === 'output') return <OutputScene t={t} />
  return (
    <ProgramQuiz
      stop={() => {
        if (playing) toggle()
      }}
    />
  )
}

export function QueueProgramExplainerVideo() {
  const p = useStoryPlayer(queueProgramStory, queueProgramDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Queue Array Program Explainer Video"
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
          disabled={step === queueProgramStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + queueProgramStory.length + ' · ' + beat.question}
          min={0}
          max={queueProgramStory.length - 1}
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
        {queueProgramChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                queueProgramStory.findIndex((b) => b.chapter === c),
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
