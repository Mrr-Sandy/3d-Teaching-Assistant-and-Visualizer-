import { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react'
import {
  stackCompareChapters,
  stackCompareDuration,
  stackCompareStory,
  type StackCompareBeat,
} from './stackCompareStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, Connector, phase } from './motion'
import './dataVideo.css'

function SizeVisualScene({ t }: { t: number }) {
  const grow = phase(t, 360, 680)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 580 194"
        style={{ width: '100%', maxWidth: 620, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Array stack hits a fixed wall at MAX=4 while linked stack grows a new node"
      >
        {/* Left: Array fixed MAX=4 */}
        <text x="135" y="22" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d2740">
          Array (Fixed MAX = 4)
        </text>
        <rect x="28" y="42" width="184" height="58" rx="6" fill="#f8fafc" stroke="#1d2740" strokeWidth="2.4" />
        {[10, 20, 30, 40].map((v, i) => (
          <g key={v}>
            <line x1={28 + i * 46} y1="42" x2={28 + i * 46} y2="100" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x={51 + i * 46} y="78" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1d2740">
              {v}
            </text>
          </g>
        ))}
        {/* Solid wall + Lock */}
        <line x1="216" y1="34" x2="216" y2="108" stroke="#cf2f2a" strokeWidth="4" strokeLinecap="round" />
        <g transform="translate(226, 48)" style={{ opacity: grow }}>
          <circle cx="16" cy="22" r="16" fill="#fef2f2" stroke="#cf2f2a" strokeWidth="1.8" strokeDasharray="3 3" />
          <text x="16" y="27" textAnchor="middle" fontSize="13" fontWeight="800" fill="#cf2f2a">
            50✕
          </text>
        </g>
        <text x="122" y="142" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#cf2f2a">
          Locked at MAX
        </text>

        <line x1="286" y1="20" x2="286" y2="174" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="5 5" />

        {/* Right: Linked list growing */}
        <text x="435" y="22" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0e7c66">
          Linked List (Grows!)
        </text>
        <g style={{ opacity: grow, transform: `translateY(${(1 - grow) * -14}px)` }}>
          <circle cx="332" cy="72" r="22" fill="#ecfdf5" stroke="#0e7c66" strokeWidth="2.4" />
          <text x="332" y="77" textAnchor="middle" fontSize="15" fontWeight="800" fill="#065f46">
            40
          </text>
          <Connector from={{ x: 356, y: 72 }} to={{ x: 388, y: 72 }} p={grow} color="#0e7c66" />
        </g>
        {[30, 20, 10].map((v, i) => {
          const cx = 414 + i * 64
          return (
            <g key={v}>
              <circle cx={cx} cy="72" r="20" fill="#ffffff" stroke="#1d2740" strokeWidth="2" />
              <text x={cx} y="77" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1d2740">
                {v}
              </text>
              {i < 2 && <Connector from={{ x: cx + 22, y: 72 }} to={{ x: cx + 42, y: 72 }} p={1} color="#64748b" />}
            </g>
          )
        })}
        <text x="435" y="142" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#0e7c66">
          Snaps on new nodes
        </text>
      </svg>
    </div>
  )
}

function MemoryVisualScene({ t }: { t: number }) {
  const hi = phase(t, 320, 560)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 580 190"
        style={{ width: '100%', maxWidth: 620, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Array stores data only; linked list stores data plus next address in each node"
      >
        <text x="135" y="24" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d2740">
          Array: Data only
        </text>
        {[10, 20, 30].map((v, i) => (
          <g key={v}>
            <rect x={54 + i * 54} y="56" width="54" height="54" fill="#ffffff" stroke="#1d2740" strokeWidth="2" />
            <text x={81 + i * 54} y="90" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1d2740">
              {v}
            </text>
          </g>
        ))}
        <text x="135" y="144" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#475569">
          No pointer overhead
        </text>

        <line x1="274" y1="20" x2="274" y2="170" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="5 5" />

        <text x="430" y="24" textAnchor="middle" fontSize="14" fontWeight="800" fill="#3b69d9">
          Linked List: Data + Address
        </text>
        {[
          { x: 304, d: 30, n: '3120' },
          { x: 444, d: 20, n: '2000' },
        ].map((node) => (
          <g key={node.n}>
            <rect x={node.x} y="56" width="52" height="54" rx="5" fill="#ffffff" stroke="#1d2740" strokeWidth="2" />
            <text x={node.x + 26} y="89" textAnchor="middle" fontSize="17" fontWeight="800" fill="#1d2740">
              {node.d}
            </text>
            <rect
              x={node.x + 52}
              y="56"
              width="58"
              height="54"
              rx="5"
              fill={hi > 0.3 ? '#eff6ff' : '#ffffff'}
              stroke="#3b69d9"
              strokeWidth="2.2"
            />
            <text x={node.x + 81} y="88" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1e40af">
              {node.n}
            </text>
          </g>
        ))}
        <Connector from={{ x: 416, y: 83 }} to={{ x: 440, y: 83 }} p={1} color="#3b69d9" />
        <text x="430" y="144" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#3b69d9">
          Extra address per node
        </text>
      </svg>
    </div>
  )
}

function EmptyVisualScene({ t }: { t: number }) {
  const show = phase(t, 240, 480)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 580 186"
        style={{ width: '100%', maxWidth: 620, height: 'auto', display: 'block', margin: '0 auto', opacity: show }}
        role="img"
        aria-label="Empty array stack has top == -1; empty linked stack has top == NULL"
      >
        <text x="135" y="24" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d2740">
          Empty Array Stack
        </text>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={68 + i * 44} y="52" width="44" height="48" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3" />
            <text x={90 + i * 44} y="118" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">
              [{i}]
            </text>
          </g>
        ))}
        <g transform="translate(36, 54)">
          <polygon points="24,22 14,16 14,28" fill="#cf2f2a" />
          <text x="8" y="64" textAnchor="middle" fontSize="14" fontWeight="800" fill="#cf2f2a">
            top = -1
          </text>
        </g>

        <line x1="284" y1="20" x2="284" y2="166" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="5 5" />

        <text x="430" y="24" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0e7c66">
          Empty Linked Stack
        </text>
        <circle cx="364" cy="76" r="28" fill="#eff6ff" stroke="#3b69d9" strokeWidth="2.2" />
        <text x="364" y="81" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e40af">
          top
        </text>
        <line x1="396" y1="76" x2="454" y2="76" stroke="#cf2f2a" strokeWidth="2.6" />
        <line x1="454" y1="56" x2="454" y2="96" stroke="#cf2f2a" strokeWidth="3" strokeLinecap="round" />
        <text x="488" y="82" textAnchor="middle" fontSize="15" fontWeight="800" fill="#cf2f2a">
          NULL
        </text>
        <text x="430" y="142" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#0e7c66">
          top == NULL
        </text>
      </svg>
    </div>
  )
}

function WhenVisualScene({ t }: { t: number }) {
  const show = phase(t, 200, 480)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 580 186"
        style={{ width: '100%', maxWidth: 620, height: 'auto', display: 'block', margin: '0 auto', opacity: show }}
        role="img"
        aria-label="Choose Array when max size is known; choose Linked list when size is unknown"
      >
        <g transform="translate(36, 26)">
          <rect x="0" y="0" width="224" height="130" rx="12" fill="#f8fafc" stroke="#1d2740" strokeWidth="2" />
          <Lock x="98" y="16" width="28" height="28" color="#3b69d9" />
          <text x="112" y="66" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1d2740">
            Use Array
          </text>
          <text x="112" y="92" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#3b69d9">
            Max size is known
          </text>
          <text x="112" y="116" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0e7c66">
            Push &amp; Pop: O(1)
          </text>
        </g>

        <g transform="translate(320, 26)">
          <rect x="0" y="0" width="224" height="130" rx="12" fill="#ecfdf5" stroke="#0e7c66" strokeWidth="2.2" />
          <circle cx="88" cy="30" r="10" fill="#ffffff" stroke="#0e7c66" strokeWidth="2" />
          <line x1="98" y1="30" x2="124" y2="30" stroke="#0e7c66" strokeWidth="2" />
          <circle cx="134" cy="30" r="10" fill="#ffffff" stroke="#0e7c66" strokeWidth="2" />
          <text x="112" y="66" textAnchor="middle" fontSize="16" fontWeight="800" fill="#065f46">
            Use Linked List
          </text>
          <text x="112" y="92" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#0e7c66">
            Size is unknown
          </text>
          <text x="112" y="116" textAnchor="middle" fontSize="12" fontWeight="700" fill="#065f46">
            Push &amp; Pop: O(1)
          </text>
        </g>
      </svg>
    </div>
  )
}

function CompareQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>Array (fixed MAX) vs Linked List (dynamic nodes)</span>
      </div>
      <ChoiceCheck
        label="Choose best stack for unknown size"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="If you do not know the maximum number of items in advance, which stack is better?"
        choices={[
          {
            id: 'linked',
            label: 'Linked list stack (grows as items arrive)',
            correct: true,
            feedback: 'Correct! A linked list allocates nodes on demand without a fixed MAX limit.',
          },
          {
            id: 'array',
            label: 'Array stack (fixed MAX size)',
            correct: false,
            feedback: 'An array stack has a fixed MAX size, so it can overflow or waste space if the size is unknown.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: StackCompareBeat, t: number, playing: boolean, toggle: () => void) {
  switch (beat.view) {
    case 'size':
      return <SizeVisualScene t={t} />
    case 'memory':
      return <MemoryVisualScene t={t} />
    case 'empty':
      return <EmptyVisualScene t={t} />
    case 'when':
      return <WhenVisualScene t={t} />
    case 'quiz':
      return (
        <CompareQuiz
          stop={() => {
            if (playing) toggle()
          }}
        />
      )
  }
}

export function StackCompareExplainerVideo() {
  const p = useStoryPlayer(stackCompareStory, stackCompareDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Stack comparison — Explanatory Video"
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
          disabled={step === stackCompareStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + stackCompareStory.length + ' · ' + beat.question}
          min={0}
          max={stackCompareStory.length - 1}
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
        {stackCompareChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                stackCompareStory.findIndex((b) => b.chapter === c),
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
