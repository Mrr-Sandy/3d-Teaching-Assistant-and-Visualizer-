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
  stackTimeCodeChapters,
  stackTimeCodeDuration,
  stackTimeCodeStory,
  type StackTimeCodeBeat,
} from './stackTimeCodeStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

function PushConstantScene({ t }: { t: number }) {
  const pulse = phase(t, 280, 560)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 182"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Push takes 1 step on both a small stack of 4 and a large stack of 1000"
      >
        {/* Small stack n=4 */}
        <text x="125" y="22" textAnchor="middle" fontSize="14" fontWeight="800" fill="#475569">
          n = 4 items
        </text>
        <rect x="75" y="34" width="100" height="84" rx="8" fill="#f8fafc" stroke="#1d2740" strokeWidth="2" />
        <rect
          x="83"
          y={44 - (1 - pulse) * 14}
          width="84"
          height="24"
          rx="5"
          fill="#ecfdf5"
          stroke="#0e7c66"
          strokeWidth="2.2"
          style={{ opacity: pulse }}
        />
        <text x="125" y="142" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0e7c66">
          1 step · O(1)
        </text>

        {/* Huge stack n=1000 */}
        <text x="395" y="22" textAnchor="middle" fontSize="14" fontWeight="800" fill="#475569">
          n = 1000 items
        </text>
        <rect x="345" y="34" width="100" height="84" rx="8" fill="#f8fafc" stroke="#1d2740" strokeWidth="2" />
        <line x1="355" y1="78" x2="435" y2="78" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 4" />
        <line x1="355" y1="92" x2="435" y2="92" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 4" />
        <line x1="355" y1="106" x2="435" y2="106" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 4" />
        <rect
          x="353"
          y={44 - (1 - pulse) * 14}
          width="84"
          height="24"
          rx="5"
          fill="#ecfdf5"
          stroke="#0e7c66"
          strokeWidth="2.2"
          style={{ opacity: pulse }}
        />
        <text x="395" y="142" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0e7c66">
          1 step · O(1)
        </text>

        <text x="260" y="172" textAnchor="middle" className="dv-hand" fontSize="20" fontWeight="700" fill="#0e7c66">
          No loop — always touches only top!
        </text>
      </svg>
    </div>
  )
}

function PopPeekScene({ t }: { t: number }) {
  const focus = phase(t, 240, 520)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 182"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Pop and Peek both touch only the top box in O(1) time"
      >
        {/* Pop card */}
        <g transform="translate(38, 26)">
          <rect x="0" y="0" width="204" height="120" rx="10" fill="#ffffff" stroke="#3b69d9" strokeWidth="2.2" />
          <text x="102" y="28" textAnchor="middle" fontSize="16" fontWeight="800" fill="#3b69d9">
            Pop · O(1)
          </text>
          <rect x="52" y={46 - focus * 8} width="100" height="30" rx="6" fill="#eff6ff" stroke="#3b69d9" strokeWidth="2" />
          <text x="102" y={66 - focus * 8} textAnchor="middle" fontSize="15" fontWeight="800" fill="#1e40af">
            read &amp; top--
          </text>
          <text x="102" y="104" textAnchor="middle" className="dv-hand" fontSize="17" fontWeight="700" fill="#475569">
            No loop · 1 box
          </text>
        </g>

        {/* Peek card */}
        <g transform="translate(298, 26)">
          <rect x="0" y="0" width="204" height="120" rx="10" fill="#ffffff" stroke="#0e7c66" strokeWidth="2.2" />
          <text x="102" y="28" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0e7c66">
            Peek · O(1)
          </text>
          <rect x="52" y="46" width="100" height="30" rx="6" fill="#ecfdf5" stroke="#0e7c66" strokeWidth="2" />
          <text x="102" y="66" textAnchor="middle" fontSize="15" fontWeight="800" fill="#065f46">
            stack[top]
          </text>
          <text x="102" y="104" textAnchor="middle" className="dv-hand" fontSize="17" fontWeight="700" fill="#475569">
            Reads 1 box only
          </text>
        </g>
      </svg>
    </div>
  )
}

function PrintLoopScene({ t }: { t: number }) {
  const scan = phase(t, 180, 1400)
  const activeIdx = Math.min(4, Math.floor(scan * 5))
  const items = [10, 20, 30, 40, 50]

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 560 176"
        style={{ width: '100%', maxWidth: 600, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Print all loops through all n items in O(n) time"
      >
        {items.map((v, i) => {
          const x = 60 + i * 90
          const visited = i <= activeIdx
          return (
            <g key={v}>
              <rect
                x={x}
                y="42"
                width="78"
                height="58"
                rx="8"
                fill={visited ? '#fef2f2' : '#ffffff'}
                stroke={visited ? '#cf2f2a' : '#1d2740'}
                strokeWidth={i === activeIdx ? 2.6 : 1.8}
              />
              <text x={x + 39} y="78" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1d2740">
                {v}
              </text>
              <text x={x + 39} y="122" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">
                step {i + 1}
              </text>
            </g>
          )
        })}

        <path d="M 80 144 H 480" stroke="#cf2f2a" strokeWidth="2.4" strokeDasharray="5 4" />
        <polygon points="478,138 492,144 478,150" fill="#cf2f2a" />
        <text x="280" y="168" textAnchor="middle" className="dv-hand" fontSize="20" fontWeight="700" fill="#cf2f2a">
          1 loop × n items = O(n)
        </text>
      </svg>
    </div>
  )
}

function SpaceScene({ t }: { t: number }) {
  const show = phase(t, 220, 480)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 176"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Total space is O(n) for the array; extra space for push is O(1)"
      >
        <g style={{ opacity: show }}>
          {/* Total Space O(n) */}
          <rect x="34" y="28" width="220" height="116" rx="10" fill="#ffffff" stroke="#1d2740" strokeWidth="2" />
          <text x="144" y="56" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1d2740">
            Total Space · O(n)
          </text>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={56 + i * 44} y="74" width="38" height="32" rx="4" fill="#eff6ff" stroke="#3b69d9" strokeWidth="1.6" />
          ))}
          <text x="144" y="128" textAnchor="middle" fontSize="13" fontWeight="700" fill="#475569">
            Array holds n boxes
          </text>

          {/* Extra Space O(1) */}
          <rect x="286" y="28" width="220" height="116" rx="10" fill="#ffffff" stroke="#0e7c66" strokeWidth="2.2" />
          <text x="396" y="56" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0e7c66">
            Extra Space · O(1)
          </text>
          <rect x="358" y="74" width="76" height="32" rx="6" fill="#ecfdf5" stroke="#0e7c66" strokeWidth="1.8" />
          <text x="396" y="95" textAnchor="middle" fontSize="14" fontWeight="800" fill="#065f46">
            top
          </text>
          <text x="396" y="128" textAnchor="middle" fontSize="13" fontWeight="700" fill="#475569">
            No new array created
          </text>
        </g>
      </svg>
    </div>
  )
}

function TimeCodeQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>Push · Pop · Peek · Print all</span>
      </div>
      <ChoiceCheck
        label="Choose the O(n) operation"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="Which stack operation takes O(n) time instead of O(1)?"
        choices={[
          {
            id: 'print',
            label: 'Print all (uses a loop over n items)',
            correct: true,
            feedback: 'Correct! Print all loops through all n items, so it takes O(n) time.',
          },
          {
            id: 'push',
            label: 'Push',
            correct: false,
            feedback: 'Push has no loop — it only writes at top + 1 in O(1) time.',
          },
          {
            id: 'pop',
            label: 'Pop',
            correct: false,
            feedback: 'Pop has no loop — it only reads stack[top] and decrements top in O(1) time.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: StackTimeCodeBeat, t: number, playing: boolean, toggle: () => void) {
  switch (beat.view) {
    case 'push':
      return <PushConstantScene t={t} />
    case 'pop':
      return <PopPeekScene t={t} />
    case 'print':
      return <PrintLoopScene t={t} />
    case 'space':
      return <SpaceScene t={t} />
    case 'quiz':
      return (
        <TimeCodeQuiz
          stop={() => {
            if (playing) toggle()
          }}
        />
      )
  }
}

export function StackTimeCodeExplainerVideo() {
  const p = useStoryPlayer(stackTimeCodeStory, stackTimeCodeDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Stack time complexity — Explanatory Video"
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
          disabled={step === stackTimeCodeStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + stackTimeCodeStory.length + ' · ' + beat.question}
          min={0}
          max={stackTimeCodeStory.length - 1}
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
        {stackTimeCodeChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                stackTimeCodeStory.findIndex((b) => b.chapter === c),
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
