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
  circularProgramChapters,
  circularProgramDuration,
  circularProgramStory,
  type CircularProgramBeat,
} from './circularProgramStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

/** 4-slot 3D Ring Carousel */
function RingCarousel({
  slots,
  front,
  rear,
  highlightIdx,
}: {
  slots: (string | null)[]
  front: number
  rear: number
  highlightIdx?: number
}) {
  const pos = [
    { cx: 340, cy: 56 },
    { cx: 486, cy: 118 },
    { cx: 340, cy: 178 },
    { cx: 194, cy: 118 },
  ]
  return (
    <g>
      <ellipse cx="340" cy="120" rx="146" ry="62" fill="none" stroke="#cbd5e1" strokeWidth="12" />
      {pos.map((pt, i) => {
        const val = slots[i]
        const isHi = highlightIdx === i
        const fill = isHi ? '#dcfce7' : val ? '#eff6ff' : '#f8fafc'
        const side = isHi ? '#4ade80' : val ? '#93c5fd' : '#cbd5e1'
        const stroke = isHi ? '#15803d' : val ? '#1d4ed8' : '#94a3b8'
        const color = isHi ? '#14532d' : val ? '#1e3a8a' : '#64748b'
        return (
          <g key={i}>
            <ellipse cx={pt.cx} cy={pt.cy + 8} rx="34" ry="20" fill={side} stroke={stroke} strokeWidth="1.8" />
            <ellipse cx={pt.cx} cy={pt.cy} rx="34" ry="20" fill={fill} stroke={stroke} strokeWidth="1.8" />
            <text x={pt.cx} y={pt.cy + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={color}>
              {val ?? `q[${i}]`}
            </text>
            {front === i && (
              <text x={pt.cx - 46} y={pt.cy + 4} textAnchor="end" fontSize="11" fontWeight="800" fill="#dc2626">
                F
              </text>
            )}
            {rear === i && (
              <text x={pt.cx + 46} y={pt.cy + 4} textAnchor="start" fontSize="11" fontWeight="800" fill="#15803d">
                R
              </text>
            )}
          </g>
        )
      })}
    </g>
  )
}

function FillScene({ t }: { t: number }) {
  const p = phase(t, 200, 2800)
  const count = Math.max(1, Math.min(4, Math.ceil(p * 4)))
  const vals = ['10', '20', '30', '40'].map((v, i) => (i < count ? v : null))

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="insert 10, 20, 30, 40 fills the circular ring">
      <RingCarousel slots={vals} front={0} rear={count - 1} highlightIdx={count - 1} />
      <rect x="115" y="224" width="450" height="36" rx="10" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.8" />
      <text x="340" y="247" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1e3a8a">
        insert(10..40) → F = 0, R = {count - 1}
      </text>
    </svg>
  )
}

function DeletesScene({ t }: { t: number }) {
  const p = phase(t, 200, 2600)
  const d = p > 0.5 ? 2 : 1
  const slots = [null, d === 2 ? null : '20', '30', '40']
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Two deletes print 10 and 20, moving front to 2">
      <RingCarousel slots={slots} front={d} rear={3} />
      <rect x="105" y="224" width="470" height="36" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.8" />
      <text x="340" y="247" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#14532d">
        del() printed: {d === 1 ? '10' : '10  20'} • F moved to {d}, slots 0 &amp; 1 free!
      </text>
    </svg>
  )
}

function WrapScene({ t }: { t: number }) {
  const p = phase(t, 200, 2800)
  const two = p > 0.5
  const slots = ['50', two ? '60' : null, '30', '40']
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="insert 50 and 60 wrap into slots 0 and 1">
      <RingCarousel slots={slots} front={2} rear={two ? 1 : 0} highlightIdx={two ? 1 : 0} />
      <rect x="85" y="224" width="510" height="36" rx="10" fill="#fef3c7" stroke="#b45309" strokeWidth="1.8" />
      <text x="340" y="247" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#78350f">
        50 wraps to q[0], 60 wraps to q[1] → R = {two ? 1 : 0}
      </text>
    </svg>
  )
}

function OverflowCountScene({ t }: { t: number }) {
  const p = phase(t, 200, 2800)
  const afterDel = p > 0.5
  const slots = ['50', '60', afterDel ? null : '30', '40']
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="70 overflows, del prints 30, count is 3">
      <RingCarousel slots={slots} front={afterDel ? 3 : 2} rear={1} />
      <rect x="65" y="224" width="550" height="36" rx="10" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.8" />
      <text x="340" y="247" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#991b1b">
        {afterDel ? 'del() prints 30 → 3 items left (40, 50, 60)' : 'insert(70) → (1+1)%4 == 2 → Overflow!'}
      </text>
    </svg>
  )
}

function OutputScene({ t }: { t: number }) {
  const p = phase(t, 150, 2200)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Terminal output 10 20 Overflow 30 3">
      <rect x="95" y="42" width="490" height="162" rx="14" fill="#0f172a" stroke="#334155" strokeWidth="2" />
      <rect x="95" y="42" width="490" height="32" rx="14" fill="#1e293b" />
      <circle cx="118" cy="58" r="5" fill="#ef4444" />
      <circle cx="136" cy="58" r="5" fill="#f59e0b" />
      <circle cx="154" cy="58" r="5" fill="#22c55e" />
      <text x="340" y="62" textAnchor="middle" fontSize="12" fontWeight="700" fill="#94a3b8">
        stdout — circular_queue.c
      </text>
      <text x="124" y="112" fontSize="14" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#94a3b8">
        $ ./circular_queue
      </text>
      <text x="124" y="156" fontSize="22" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#4ade80">
        {p > 0.4 ? '10 20 Overflow 30 3' : '10 20 Overflow ...'}
      </text>
      <rect x="135" y="222" width="410" height="36" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
      <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#14532d">
        Exact output: 10 20 Overflow 30 3
      </text>
    </svg>
  )
}

function ProgramQuiz({ stop }: { stop: () => void }) {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="At the end of main(), front = 3, rear = 1, MAX = 4. What does (rear - front + MAX) % MAX + 1 give?"
        prompt="Compute the number of items:"
        selected={picked}
        onChoose={(id) => {
          stop()
          setPicked(id)
        }}
        choices={[
          {
            id: 'a',
            label: '3 — (1 - 3 + 4) % 4 + 1 = 2 + 1 = 3 items (40, 50, 60).',
            correct: true,
            feedback: 'Exact! The + MAX handles the wrapped case where rear < front.',
          },
          {
            id: 'b',
            label: '2 — because rear - front is negative.',
            correct: false,
            feedback: 'Adding MAX (4) turns -2 into +2 before taking % 4, then +1 gives 3.',
          },
          {
            id: 'c',
            label: '4 — the queue is still completely full.',
            correct: false,
            feedback: '30 was deleted right before printing the count, so 3 items remain.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: CircularProgramBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.view === 'fill') return <FillScene t={t} />
  if (beat.view === 'deletes') return <DeletesScene t={t} />
  if (beat.view === 'wrap') return <WrapScene t={t} />
  if (beat.view === 'overflow') return <OverflowCountScene t={t} />
  if (beat.view === 'output') return <OutputScene t={t} />
  return (
    <ProgramQuiz
      stop={() => {
        if (playing) toggle()
      }}
    />
  )
}

export function CircularProgramExplainerVideo() {
  const p = useStoryPlayer(circularProgramStory, circularProgramDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Circular Queue Program Explainer Video"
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
          disabled={step === circularProgramStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + circularProgramStory.length + ' · ' + beat.question}
          min={0}
          max={circularProgramStory.length - 1}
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
        {circularProgramChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                circularProgramStory.findIndex((b) => b.chapter === c),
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
