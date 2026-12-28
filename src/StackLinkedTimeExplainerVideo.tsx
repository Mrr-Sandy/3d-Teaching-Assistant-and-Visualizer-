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
  stackLinkedTimeChapters,
  stackLinkedTimeDuration,
  stackLinkedTimeStory,
  type StackLinkedTimeBeat,
} from './stackLinkedTimeStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, Connector, phase } from './motion'
import './dataVideo.css'

function PushScene({ t }: { t: number }) {
  const linkIn = phase(t, 280, 560)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 176"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Linked push creates 1 node and updates 2 addresses at top in O(1)"
      >
        <rect x="46" y="52" width="106" height="54" rx="8" fill="#ecfdf5" stroke="#0e7c66" strokeWidth="2.4" />
        <text x="99" y="85" textAnchor="middle" fontSize="18" fontWeight="800" fill="#065f46">
          new node
        </text>

        <Connector from={{ x: 156, y: 79 }} to={{ x: 224, y: 79 }} p={linkIn} color="#3b69d9" />

        <rect x="230" y="52" width="96" height="54" rx="8" fill="#ffffff" stroke="#1d2740" strokeWidth="1.8" />
        <text x="278" y="85" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1d2740">
          20
        </text>

        <Connector from={{ x: 330, y: 79 }} to={{ x: 392, y: 79 }} p={1} color="#94a3b8" />

        <rect x="398" y="52" width="96" height="54" rx="8" fill="#ffffff" stroke="#1d2740" strokeWidth="1.8" />
        <text x="446" y="85" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1d2740">
          10
        </text>

        <text x="270" y="148" textAnchor="middle" className="dv-hand" fontSize="20" fontWeight="700" fill="#0e7c66">
          2 address updates only → O(1)
        </text>
      </svg>
    </div>
  )
}

function PopScene({ t }: { t: number }) {
  const move = phase(t, 280, 560)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 176"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Linked pop moves top to top->next and frees the old first node in O(1)"
      >
        <g style={{ opacity: 1 - move * 0.65 }}>
          <rect x="52" y="52" width="106" height="54" rx="8" fill="#fef2f2" stroke="#cf2f2a" strokeWidth="2" strokeDasharray="5 4" />
          <text x="105" y="85" textAnchor="middle" fontSize="16" fontWeight="800" fill="#cf2f2a">
            free(p)
          </text>
        </g>

        <rect x="234" y="52" width="106" height="54" rx="8" fill="#eff6ff" stroke="#3b69d9" strokeWidth="2.4" />
        <text x="287" y="85" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1e40af">
          new top
        </text>

        <Connector from={{ x: 344, y: 79 }} to={{ x: 404, y: 79 }} p={1} color="#64748b" />

        <rect x="410" y="52" width="90" height="54" rx="8" fill="#ffffff" stroke="#1d2740" strokeWidth="1.8" />
        <text x="455" y="85" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1d2740">
          10
        </text>

        <text x="270" y="148" textAnchor="middle" className="dv-hand" fontSize="20" fontWeight="700" fill="#3b69d9">
          top = top-&gt;next · free(p) → O(1)
        </text>
      </svg>
    </div>
  )
}

function PrintScene({ t }: { t: number }) {
  const scan = phase(t, 180, 1400)
  const activeIdx = Math.min(3, Math.floor(scan * 4))
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 176"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Print all walks every node until NULL in O(n) time"
      >
        {[40, 30, 20, 10].map((v, i) => {
          const x = 44 + i * 124
          const visited = i <= activeIdx
          return (
            <g key={v}>
              <rect
                x={x}
                y="46"
                width="82"
                height="54"
                rx="8"
                fill={visited ? '#fef2f2' : '#ffffff'}
                stroke={visited ? '#cf2f2a' : '#1d2740'}
                strokeWidth={i === activeIdx ? 2.6 : 1.8}
              />
              <text x={x + 41} y="80" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1d2740">
                {v}
              </text>
              {i < 3 && <Connector from={{ x: x + 84, y: 73 }} to={{ x: x + 120, y: 73 }} p={1} color="#cf2f2a" />}
            </g>
          )
        })}
        <text x="270" y="148" textAnchor="middle" className="dv-hand" fontSize="20" fontWeight="700" fill="#cf2f2a">
          Follows next across all n nodes → O(n)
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
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto', opacity: show }}
        role="img"
        aria-label="Total space O(n) plus next pointers; extra space O(1) per push"
      >
        <rect x="34" y="28" width="220" height="116" rx="10" fill="#ffffff" stroke="#1d2740" strokeWidth="2" />
        <text x="144" y="58" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1d2740">
          Total Space · O(n)
        </text>
        <text x="144" y="92" textAnchor="middle" fontSize="14" fontWeight="700" fill="#3b69d9">
          n nodes × [data | next]
        </text>
        <text x="144" y="124" textAnchor="middle" fontSize="12" fontWeight="600" fill="#64748b">
          Extra pointer per node
        </text>

        <rect x="286" y="28" width="220" height="116" rx="10" fill="#ffffff" stroke="#0e7c66" strokeWidth="2.2" />
        <text x="396" y="58" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0e7c66">
          Extra Space · O(1)
        </text>
        <text x="396" y="92" textAnchor="middle" fontSize="14" fontWeight="700" fill="#065f46">
          1 node per push
        </text>
        <text x="396" y="124" textAnchor="middle" fontSize="12" fontWeight="600" fill="#64748b">
          No array resizing needed
        </text>
      </svg>
    </div>
  )
}

function LinkedTimeQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>100 nodes in linked stack → push(99)</span>
      </div>
      <ChoiceCheck
        label="Choose how many nodes push touches"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="When pushing onto a 100-node linked stack, how many existing nodes does Push need to walk through?"
        choices={[
          {
            id: '0',
            label: 'None — only updates top in O(1)',
            correct: true,
            feedback: 'Correct! Push attaches the new node straight at top without walking the 100 nodes.',
          },
          {
            id: '100',
            label: 'All 100 nodes in O(n)',
            correct: false,
            feedback: 'We push at top, not at the tail, so we never walk the 100 nodes.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: StackLinkedTimeBeat, t: number, playing: boolean, toggle: () => void) {
  switch (beat.view) {
    case 'push':
      return <PushScene t={t} />
    case 'pop':
      return <PopScene t={t} />
    case 'print':
      return <PrintScene t={t} />
    case 'space':
      return <SpaceScene t={t} />
    case 'quiz':
      return (
        <LinkedTimeQuiz
          stop={() => {
            if (playing) toggle()
          }}
        />
      )
  }
}

export function StackLinkedTimeExplainerVideo() {
  const p = useStoryPlayer(stackLinkedTimeStory, stackLinkedTimeDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Linked stack time complexity — Explanatory Video"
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
          disabled={step === stackLinkedTimeStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + stackLinkedTimeStory.length + ' · ' + beat.question}
          min={0}
          max={stackLinkedTimeStory.length - 1}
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
        {stackLinkedTimeChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                stackLinkedTimeStory.findIndex((b) => b.chapter === c),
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
