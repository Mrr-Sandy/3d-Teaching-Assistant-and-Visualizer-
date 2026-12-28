import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import {
  adtChapters,
  adtDuration,
  adtSampleResult,
  adtStory,
  type AdtBeat,
} from './adtStory'
import { useStoryPlayer } from './useDataPlayer'
import { ChoiceCheck, Connector, phase } from './motion'
import './dataVideo.css'

type Pose = { beat: AdtBeat; t: number }

function AtmOrMeaningScene({ beat, t }: Pose) {
  const isAtm = beat.view === 'atm'
  const reveal = phase(t, 240, 560)
  const pulseP = phase(t, 420, 700)

  return (
    <div className="dv-split">
      <div style={{ display: 'grid', gap: 10 }}>
        <div className="dv-lane" style={{ borderColor: '#79e5ca', padding: '12px 14px', textAlign: 'left' }}>
          <div className="dv-label" style={{ color: '#79e5ca', marginBottom: 6 }}>
            {isAtm ? 'Public ATM buttons (Visible)' : 'Public ADT operations (Visible)'}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', opacity: reveal }}>
            {(isAtm ? ['Withdraw', 'Balance'] : ['push()', 'pop()', 'peek()']).map((btn) => (
              <span
                key={btn}
                style={{
                  padding: '5px 12px',
                  borderRadius: 8,
                  background: '#79e5ca',
                  color: '#101e36',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                {btn}
              </span>
            ))}
          </div>
        </div>

        <div
          className="dv-lane"
          style={{
            background: '#14263c',
            borderStyle: 'dashed',
            padding: '12px 14px',
            textAlign: 'left',
            opacity: Math.max(0.45, pulseP),
          }}
        >
          <div className="dv-label" style={{ color: '#8ee2ff', marginBottom: 4 }}>
            {isAtm ? 'Machine inside (Hidden)' : 'Internal storage (Hidden)'}
          </div>
          <small style={{ color: '#a9bfd8' }}>
            {isAtm
              ? 'Cash rollers, sensors & vaults stay hidden behind the screen.'
              : 'Array or linked list details stay hidden from the caller.'}
          </small>
        </div>
      </div>

      <div className="dv-note" style={{ opacity: Math.max(0.25, reveal) }}>
        <div className="dv-label">{isAtm ? 'Everyday analogy' : 'Abstract Data Type'}</div>
        <div className="dv-answer">{isAtm ? 'Use without internals' : 'What, not how'}</div>
        <div>
          {isAtm
            ? 'You press Withdraw or Balance without knowing how the cash rollers work inside.'
            : 'An ADT defines the public operations and hides the underlying implementation details.'}
        </div>
      </div>
    </div>
  )
}

function StackContractScene({ beat, t }: Pose) {
  const pushP = phase(t, 280, 620)
  const popP = phase(t, 1200, 620)
  const items = popP > 0.5 ? adtSampleResult.stack : [10, 20, 30]

  return (
    <div className="dv-split">
      <div className="dv-lane">
        <div className="dv-label">Stack ADT · push, peek, pop</div>
        <div className="dv-stack">
          {items.map((v, i) => (
            <span
              key={v}
              style={{
                opacity: i === 2 ? Math.max(0.25, pushP) : 1,
              }}
            >
              {v}
            </span>
          ))}
        </div>
        <small>{popP > 0.5 ? 'pop() returned 30 · top is 20' : 'push(30) → top is 30'}</small>
      </div>

      <div className="dv-note">
        <div className="dv-label">Operations</div>
        <div className="dv-answer">push · pop · peek</div>
        <div>The caller only relies on LIFO behavior: the last item pushed is the first item popped.</div>
        {beat.code && (
          <div className="dv-line" style={{ marginTop: 8 }}>
            <code>{beat.code}</code>
          </div>
        )}
      </div>
    </div>
  )
}

function ImplementationsScene({ t }: { t: number }) {
  const branchP = phase(t, 320, 640)

  return (
    <div className="dv-tree">
      <div className="dv-tree-compact">
        <div>
          <strong>Stack ADT (Plan)</strong>
          push, pop, peek
        </div>
        <div style={{ opacity: Math.max(0.35, branchP) }}>
          <strong>Built with</strong>
          Array (fixed slots) · Linked list (dynamic nodes)
        </div>
      </div>

      <svg
        viewBox="0 0 600 205"
        className="dv-wsvg"
        role="img"
        aria-label="Stack ADT plan implemented by either an Array or a Linked list"
      >
        <rect x="200" y="16" width="200" height="52" rx="10" fill="#fffbed" stroke="#79e5ca" strokeWidth="2.5" />
        <text x="300" y="42" textAnchor="middle" className="dv-wsvg-val" style={{ fontSize: 19 }}>
          Stack ADT (Plan)
        </text>
        <text x="300" y="60" textAnchor="middle" className="dv-wsvg-part" style={{ fontSize: 12 }}>
          push · pop · peek
        </text>

        <Connector from={{ x: 255, y: 68 }} to={{ x: 165, y: 120 }} p={branchP} color="#8ee2ff" />
        <Connector from={{ x: 345, y: 68 }} to={{ x: 435, y: 120 }} p={branchP} color="#8ee2ff" />

        <g style={{ opacity: Math.max(0.25, branchP) }}>
          <rect x="75" y="122" width="180" height="56" rx="10" fill="#e4f0ff" />
          <text x="165" y="148" textAnchor="middle" className="dv-wsvg-part">
            Array
          </text>
          <text x="165" y="168" textAnchor="middle" className="dv-wsvg-part" style={{ fontSize: 12, fontWeight: 500 }}>
            Contiguous slots
          </text>

          <rect x="345" y="122" width="180" height="56" rx="10" fill="#e4f0ff" />
          <text x="435" y="148" textAnchor="middle" className="dv-wsvg-part">
            Linked list
          </text>
          <text x="435" y="168" textAnchor="middle" className="dv-wsvg-part" style={{ fontSize: 12, fontWeight: 500 }}>
            Dynamic nodes
          </text>
        </g>
      </svg>
    </div>
  )
}

function AdtQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState('')
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="Can pop reveal array vs linked list"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="You call push(10), push(20), pop() and get 20. Can you tell from pop() alone which data structure is inside?"
        choices={[
          {
            id: 'no',
            label: 'No — both return 20',
            correct: true,
            feedback: 'Correct! Both implementations honor the same Stack ADT, so the caller sees identical results.',
          },
          {
            id: 'array',
            label: 'Yes — arrays return 10',
            correct: false,
            feedback: 'A stack built on an array still follows LIFO and returns 20.',
          },
          {
            id: 'list',
            label: 'Yes — linked lists cannot pop',
            correct: false,
            feedback: 'A linked list easily supports push and pop at the head.',
          },
        ]}
      />
    </div>
  )
}

export function AdtExplainerVideo() {
  const p = useStoryPlayer(adtStory, adtDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false),
    next = () => go(step + 1, false)

  return (
    <div
      className="dv"
      {...useVideoControls(playing)}
      role="region"
      aria-label="ADT — Explanatory Video"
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
        <div className="dv-top">
          <span className="dv-label">
            ADT <span> / Plan vs implementation</span>
          </span>
        </div>
        <h2>{beat.question}</h2>
        <div className="dv-scene">
          {beat.view === 'quiz' ? (
            <AdtQuiz
              stop={() => {
                if (playing) p.toggle()
              }}
            />
          ) : beat.view === 'stack' ? (
            <StackContractScene beat={beat} t={t} />
          ) : beat.view === 'implementations' ? (
            <ImplementationsScene t={t} />
          ) : (
            <AtmOrMeaningScene beat={beat} t={t} />
          )}
        </div>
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
          disabled={step === adtStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + adtStory.length + ' · ' + beat.question}
          min={0}
          max={adtStory.length - 1}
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
        {adtChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                adtStory.findIndex((b) => b.chapter === c),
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
