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
  stackLinkedChapters,
  stackLinkedDuration,
  stackLinkedStory,
  type StackLinkedBeat,
} from './stackLinkedStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, Connector, phase } from './motion'
import './dataVideo.css'

const SCATTERED = [
  { x: 64, y: 42, val: 10, ad: 2000, next: '3400' },
  { x: 356, y: 34, val: 20, ad: 3400, next: '1480' },
  { x: 204, y: 120, val: 30, ad: 1480, next: 'NULL' },
]

function GapScene({ t }: { t: number }) {
  const shake = phase(t, 360, 560)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 560 184"
        style={{ width: '100%', maxWidth: 600, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Free memory is split into small gaps so a big contiguous array cannot fit"
      >
        {/* Memory strip with used blocks & scattered free gaps */}
        {[
          { x: 32, w: 68, used: false, label: 'free' },
          { x: 104, w: 96, used: true, label: 'used' },
          { x: 204, w: 68, used: false, label: 'free' },
          { x: 276, w: 112, used: true, label: 'used' },
          { x: 392, w: 68, used: false, label: 'free' },
          { x: 464, w: 64, used: true, label: 'used' },
        ].map((slot, i) => (
          <g key={i}>
            <rect
              x={slot.x}
              y="108"
              width={slot.w}
              height="48"
              rx="6"
              fill={slot.used ? '#e2e8f0' : '#ecfdf5'}
              stroke={slot.used ? '#94a3b8' : '#0e7c66'}
              strokeWidth="1.8"
              strokeDasharray={slot.used ? undefined : '5 4'}
            />
            <text
              x={slot.x + slot.w / 2}
              y="137"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill={slot.used ? '#64748b' : '#065f46'}
            >
              {slot.label}
            </text>
          </g>
        ))}

        {/* Big array trying to fit */}
        <g style={{ opacity: 0.4 + 0.6 * shake }}>
          <rect
            x="110"
            y="28"
            width="280"
            height="48"
            rx="8"
            fill="#fef2f2"
            stroke="#cf2f2a"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />
          <text x="250" y="57" textAnchor="middle" fontSize="15" fontWeight="800" fill="#cf2f2a">
            int a[3] (needs 1 big block ✕)
          </text>
        </g>
      </svg>
    </div>
  )
}

function ScatteredNodesScene({ beat, t }: { beat: StackLinkedBeat; t: number }) {
  const showLinks = beat.view === 'link' || beat.view === 'null' || beat.view === 'def'
  const showNull = beat.view === 'null' || beat.view === 'def'
  const link1 = beat.view === 'link' ? phase(t, 280, 520) : 1
  const link2 = beat.view === 'link' ? phase(t, 820, 520) : 1
  const nullHi = beat.view === 'null' ? phase(t, 360, 480) : 0

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 560 202"
        style={{ width: '100%', maxWidth: 600, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Scattered linked list nodes at 2000, 3400, 1480 connected by next addresses"
      >
        {SCATTERED.map((n, i) => {
          const reveal = beat.view === 'anywhere' ? phase(t, 120 + i * 260, 420) : 1
          const isLast = i === 2
          const highlightNull = isLast && showNull && (beat.view !== 'null' || nullHi > 0.3)
          return (
            <g key={n.ad} style={{ opacity: reveal }}>
              {/* Data + Next compartments */}
              <rect x={n.x} y={n.y} width="64" height="48" rx="6" fill="#ffffff" stroke="#1d2740" strokeWidth="2" />
              <text x={n.x + 32} y={n.y + 31} textAnchor="middle" fontSize="20" fontWeight="800" fill="#1d2740">
                {n.val}
              </text>

              {showLinks && (
                <g>
                  <rect
                    x={n.x + 64}
                    y={n.y}
                    width="68"
                    height="48"
                    rx="6"
                    fill={highlightNull ? '#fef2f2' : '#eff6ff'}
                    stroke={highlightNull ? '#cf2f2a' : '#3b69d9'}
                    strokeWidth="2"
                  />
                  <text
                    x={n.x + 98}
                    y={n.y + 30}
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="800"
                    fill={isLast ? '#cf2f2a' : '#1e40af'}
                  >
                    {n.next}
                  </text>
                </g>
              )}

              <text x={n.x + (showLinks ? 66 : 32)} y={n.y + 68} textAnchor="middle" fontSize="13" fontWeight="800" fill="#3b69d9">
                {n.ad}
              </text>
            </g>
          )
        })}

        {showLinks && (
          <g>
            <Connector from={{ x: 198, y: 66 }} to={{ x: 350, y: 58 }} p={link1} color="#3b69d9" />
            <Connector from={{ x: 422, y: 84 }} to={{ x: 342, y: 142 }} p={link2} color="#0e7c66" />
          </g>
        )}

        {beat.view === 'null' && (
          <text
            x="456"
            y="150"
            textAnchor="middle"
            className="dv-hand"
            fontSize="20"
            fontWeight="700"
            fill="#cf2f2a"
            style={{ opacity: nullHi }}
          >
            ← List ends here!
          </text>
        )}
      </svg>
    </div>
  )
}

function LinkedQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>[10 | 3400] (at 2000) → [20 | 1480] (at 3400) → [30 | NULL]</span>
      </div>
      <ChoiceCheck
        label="Choose why nodes store next address"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="Why does every node in a linked list store the address of the next node?"
        choices={[
          {
            id: 'scattered',
            label: 'Because nodes are scattered in memory, not side by side',
            correct: true,
            feedback: 'Correct! Storing the next address lets us jump from one scattered node to the next.',
          },
          {
            id: 'index',
            label: 'Because arrays do not have addresses',
            correct: false,
            feedback: 'Arrays have addresses too, but their boxes are side by side so C can compute them without storing links.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: StackLinkedBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.view === 'gap') return <GapScene t={t} />
  if (beat.view === 'quiz') {
    return (
      <LinkedQuiz
        stop={() => {
          if (playing) toggle()
        }}
      />
    )
  }
  return <ScatteredNodesScene beat={beat} t={t} />
}

export function StackLinkedExplainerVideo() {
  const p = useStoryPlayer(stackLinkedStory, stackLinkedDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="What is a linked list — Explanatory Video"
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
          disabled={step === stackLinkedStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + stackLinkedStory.length + ' · ' + beat.question}
          min={0}
          max={stackLinkedStory.length - 1}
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
        {stackLinkedChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                stackLinkedStory.findIndex((b) => b.chapter === c),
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
