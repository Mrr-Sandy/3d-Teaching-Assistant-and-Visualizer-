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
  stackNodeChapters,
  stackNodeDuration,
  stackNodeStory,
  type StackNodeBeat,
} from './stackNodeStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, Connector, phase } from './motion'
import './dataVideo.css'

function PartsScene({ t }: { t: number }) {
  const leftHi = phase(t, 200, 480)
  const rightHi = phase(t, 840, 480)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 500 182"
        style={{ width: '100%', maxWidth: 540, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Node anatomy: data 30 and next address 3120 at address 1480"
      >
        <text x="190" y="34" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0e7c66">
          data
        </text>
        <text x="310" y="34" textAnchor="middle" fontSize="14" fontWeight="800" fill="#3b69d9">
          next
        </text>

        <rect
          x="130"
          y="46"
          width="120"
          height="74"
          rx="8"
          fill={leftHi > 0.3 ? '#ecfdf5' : '#ffffff'}
          stroke="#0e7c66"
          strokeWidth="2.4"
        />
        <text x="190" y="92" textAnchor="middle" fontSize="26" fontWeight="800" fill="#065f46">
          30
        </text>

        <rect
          x="250"
          y="46"
          width="120"
          height="74"
          rx="8"
          fill={rightHi > 0.3 ? '#eff6ff' : '#ffffff'}
          stroke="#3b69d9"
          strokeWidth="2.4"
        />
        <text x="310" y="90" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1e40af">
          3120
        </text>

        <text x="250" y="148" textAnchor="middle" fontSize="13" fontWeight="800" fill="#64748b">
          node address: 1480
        </text>
        <text x="68" y="88" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#0e7c66" style={{ opacity: leftHi }}>
          value →
        </text>
        <text x="434" y="88" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#3b69d9" style={{ opacity: rightHi }}>
          ← address
        </text>
      </svg>
    </div>
  )
}

function MallocScene({ t }: { t: number }) {
  const n1 = phase(t, 120, 400)
  const n2 = phase(t, 640, 400)
  const n3 = phase(t, 1160, 400)
  const items = [
    { x: 64, val: 10, ad: 2000, p: n1 },
    { x: 214, val: 20, ad: 3120, p: n2 },
    { x: 364, val: 30, ad: 1480, p: n3 },
  ]
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 176"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Nodes allocated one by one on demand using malloc"
      >
        {items.map((it) => (
          <g key={it.ad} style={{ opacity: it.p, transform: `translateY(${(1 - it.p) * 14}px)` }}>
            <rect x={it.x} y="38" width="112" height="58" rx="8" fill="#ecfdf5" stroke="#0e7c66" strokeWidth="2.2" />
            <text x={it.x + 56} y="74" textAnchor="middle" fontSize="22" fontWeight="800" fill="#065f46">
              {it.val}
            </text>
            <text x={it.x + 56} y="118" textAnchor="middle" fontSize="13" fontWeight="700" fill="#3b69d9">
              malloc → {it.ad}
            </text>
          </g>
        ))}
        <text x="270" y="156" textAnchor="middle" className="dv-hand" fontSize="20" fontWeight="700" fill="#0e7c66">
          1 new item = 1 new node (on demand)
        </text>
      </svg>
    </div>
  )
}

function TopScene({ t, showEnd }: { t: number; showEnd: boolean }) {
  const ptrIn = phase(t, 240, 460)
  const warnIn = showEnd ? phase(t, 760, 480) : 0
  const nodes = [
    { x: 140, val: 30, next: '3120', ad: 1480 },
    { x: 288, val: 20, next: '2000', ad: 3120 },
    { x: 436, val: 10, next: 'NULL', ad: 2000 },
  ]
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 580 184"
        style={{ width: '100%', maxWidth: 620, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="top pointer holds 1480 pointing to the first node"
      >
        <g style={{ opacity: ptrIn }}>
          <circle cx="56" cy="76" r="32" fill="#eff6ff" stroke="#3b69d9" strokeWidth="2.4" />
          <text x="56" y="70" textAnchor="middle" fontSize="13" fontWeight="800" fill="#3b69d9">
            top
          </text>
          <text x="56" y="89" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e40af">
            1480
          </text>
          <Connector from={{ x: 90, y: 76 }} to={{ x: 134, y: 76 }} p={ptrIn} color="#3b69d9" />
        </g>

        {nodes.map((n, i) => (
          <g key={n.ad}>
            <rect
              x={n.x}
              y="50"
              width="52"
              height="50"
              rx="5"
              fill={i === 0 ? '#ecfdf5' : '#ffffff'}
              stroke={i === 0 ? '#0e7c66' : '#1d2740'}
              strokeWidth={i === 0 ? 2.4 : 1.8}
            />
            <rect x={n.x + 52} y="50" width="54" height="50" rx="5" fill="#f8fafc" stroke="#1d2740" strokeWidth="1.8" />
            <text x={n.x + 26} y="82" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1d2740">
              {n.val}
            </text>
            <text x={n.x + 79} y="80" textAnchor="middle" fontSize="12" fontWeight="800" fill="#3b69d9">
              {n.next}
            </text>
            <text x={n.x + 53} y="120" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">
              {n.ad}
            </text>
            {i < 2 && <Connector from={{ x: n.x + 108, y: 75 }} to={{ x: nodes[i + 1].x - 4, y: 75 }} p={1} color="#64748b" />}
          </g>
        ))}

        {showEnd ? (
          <g style={{ opacity: warnIn }}>
            <text x="193" y="156" textAnchor="middle" className="dv-hand" fontSize="19" fontWeight="700" fill="#0e7c66">
              Instant O(1) here!
            </text>
            <text x="488" y="156" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#cf2f2a">
              Slow O(n) walk ✕
            </text>
          </g>
        ) : null}
      </svg>
    </div>
  )
}

function NodeQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>top → [30 | 3120] → [20 | 2000] → [10 | NULL]</span>
      </div>
      <ChoiceCheck
        label="Choose why push/pop happen at top"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="Why do we push and pop at the first node instead of the last node?"
        choices={[
          {
            id: 'first',
            label: 'top already stores the first node address (instant O(1))',
            correct: true,
            feedback: 'Correct! top points directly to the first node, so no list traversal is needed.',
          },
          {
            id: 'last',
            label: 'The last node has no address in memory',
            correct: false,
            feedback: 'The last node has an address too, but reaching it requires walking the entire list.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: StackNodeBeat, t: number, playing: boolean, toggle: () => void) {
  switch (beat.view) {
    case 'parts':
      return <PartsScene t={t} />
    case 'malloc':
      return <MallocScene t={t} />
    case 'top':
      return <TopScene t={t} showEnd={false} />
    case 'firstnode':
      return <TopScene t={t} showEnd />
    case 'quiz':
      return (
        <NodeQuiz
          stop={() => {
            if (playing) toggle()
          }}
        />
      )
  }
}

export function StackNodeExplainerVideo() {
  const p = useStoryPlayer(stackNodeStory, stackNodeDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="What is inside a node — Explanatory Video"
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
          disabled={step === stackNodeStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + stackNodeStory.length + ' · ' + beat.question}
          min={0}
          max={stackNodeStory.length - 1}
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
        {stackNodeChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                stackNodeStory.findIndex((b) => b.chapter === c),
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
