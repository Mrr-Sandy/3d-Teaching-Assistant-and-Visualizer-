import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import {
  linearTypes,
  nonLinearTypes,
  primitiveTypes,
  sampleMarks,
  typesChapters,
  typesDuration,
  typesStory,
  type TypesBeat,
} from './typesStory'
import { useStoryPlayer } from './useDataPlayer'
import { ChoiceCheck, Connector, NetworkMotion, phase } from './motion'
import './dataVideo.css'

type Pose = { beat: TypesBeat; t: number }

function PrimitiveSplitScene({ beat, t }: Pose) {
  const isPrim = beat.view === 'primitive'
  const reveal = phase(t, 240, 560)
  const joinP = phase(t, 420, 620)

  return (
    <div className="dv-split">
      <div className="dv-lane" style={{ padding: '14px 16px', textAlign: 'left' }}>
        <div className="dv-label" style={{ marginBottom: 10 }}>
          {isPrim ? 'Built-in primitive (1 slot)' : 'Non-primitive (joined primitives)'}
        </div>

        {isPrim ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', opacity: reveal }}>
            <div
              style={{
                padding: '10px 18px',
                borderRadius: 10,
                background: '#fffbed',
                color: '#101e36',
                fontWeight: 750,
                fontSize: 22,
                boxShadow: '0 3px #c5bead',
              }}
            >
              91
            </div>
            <div style={{ display: 'grid', gap: 2 }}>
              <strong style={{ color: '#79e5ca' }}>int mark = 91;</strong>
              <small style={{ color: '#a9bfd8' }}>1 variable → 1 value</small>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 10, padding: '6px 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {sampleMarks.map((val, i) => {
                const slotP = phase(t, 180 + i * 220, 460)
                return (
                  <div
                    key={i}
                    style={{
                      opacity: slotP,
                      transform: `translateY(${(1 - slotP) * 8}px)`,
                      padding: '8px 6px',
                      borderRadius: 9,
                      background: '#fffbed',
                      color: '#101e36',
                      textAlign: 'center',
                      boxShadow: '0 3px #c5bead',
                    }}
                  >
                    <div style={{ fontSize: 11, color: '#486079', fontWeight: 700 }}>[{i}]</div>
                    <div style={{ fontSize: 20, fontWeight: 750 }}>{val}</div>
                  </div>
                )
              })}
            </div>
            <small style={{ color: '#8ee2ff', opacity: joinP }}>
              3 primitives joined into 1 structure
            </small>
          </div>
        )}

        {beat.code && (
          <div className="dv-line" style={{ marginTop: 8 }}>
            <code>{beat.code}</code>
          </div>
        )}
      </div>

      <div className="dv-note" style={{ opacity: Math.max(0.25, reveal) }}>
        <div className="dv-label">{isPrim ? 'Primitive types' : 'Non-primitive types'}</div>
        <div className="dv-answer">{isPrim ? 'int · char · float' : 'Grouped structure'}</div>
        <div>
          {isPrim
            ? `Built-in examples: ${primitiveTypes.join(', ')}. Each variable holds a single value.`
            : 'Joining primitives together lets one structure store and organize many values.'}
        </div>
      </div>
    </div>
  )
}

function LinearScene({ t }: { t: number }) {
  const step1 = phase(t, 260, 520)
  const step2 = phase(t, 640, 520)

  return (
    <div className="dv-tree">
      <div className="dv-tree-compact">
        <div>
          <strong>Linear sequence</strong>
          {sampleMarks.join(' → ')}
        </div>
        <div>
          <strong>Examples</strong>
          {linearTypes.join(' · ')}
        </div>
      </div>

      <svg
        viewBox="0 0 600 185"
        className="dv-wsvg"
        role="img"
        aria-label="Linear sequence connecting 72 to 91 to 64 in one line."
      >
        <text x="300" y="24" textAnchor="middle" className="dv-wsvg-cap">
          LINEAR · ONE AFTER ANOTHER
        </text>

        <Connector from={{ x: 185, y: 84 }} to={{ x: 245, y: 84 }} p={step1} color="#79e5ca" />
        <Connector from={{ x: 355, y: 84 }} to={{ x: 415, y: 84 }} p={step2} color="#79e5ca" />

        {sampleMarks.map((val, i) => {
          const x = 75 + i * 170
          const show = i === 0 ? 1 : i === 1 ? step1 : step2
          return (
            <g key={val} style={{ opacity: Math.max(0.25, show) }}>
              <rect x={x} y="56" width="110" height="56" rx="10" fill="#fffbed" stroke="#8ee2ff" strokeWidth="2" />
              <text x={x + 55} y="92" textAnchor="middle" className="dv-wsvg-val">
                {val}
              </text>
            </g>
          )
        })}

        <text x="300" y="156" textAnchor="middle" className="dv-wsvg-sub">
          {linearTypes.join('  ·  ')}
        </text>
      </svg>
    </div>
  )
}

const treeBefore = {
  nodes: [
    { id: 'R', label: 'Root', x: 280, y: 42 },
    { id: 'L', label: 'Left', x: 165, y: 128 },
    { id: 'G', label: 'Right', x: 395, y: 128 },
  ],
  links: [
    ['R', 'L'],
    ['R', 'G'],
  ] as [string, string][],
}

const treeAfter = {
  nodes: [
    ...treeBefore.nodes,
    { id: 'A', label: 'Leaf 1', x: 325, y: 218 },
    { id: 'B', label: 'Leaf 2', x: 465, y: 218 },
  ],
  links: [...treeBefore.links, ['G', 'A'], ['G', 'B']] as [string, string][],
}

function NonLinearScene({ t }: { t: number }) {
  const p = phase(t, 320, 680)
  return (
    <div className="dv-split">
      <div className="dv-tree">
        <div className="dv-tree-compact">
          <div>
            <strong>Root</strong>
            ↳ Left · Right
          </div>
          <div style={{ opacity: Math.max(0.35, p) }}>
            <strong>Right</strong>
            ↳ Leaf 1 · Leaf 2
          </div>
        </div>
        <NetworkMotion
          before={treeBefore}
          after={treeAfter}
          p={p}
          directed
          focus="G"
          label="Branching non-linear structure from Root to children"
        />
      </div>
      <div className="dv-note">
        <div className="dv-label">Non-linear</div>
        <div className="dv-answer">One to many</div>
        <div>
          Examples: {nonLinearTypes.join(' and ')}. A single node can branch to multiple neighbors instead of a single line.
        </div>
      </div>
    </div>
  )
}

function MemoryScene({ t }: { t: number }) {
  const grow = phase(t, 450, 650)
  return (
    <div className="dv-compare">
      <div className="dv-lane">
        <div className="dv-label">Static · Array (size 3)</div>
        <div className="dv-queue">
          {sampleMarks.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
        <small>Fixed size — cannot grow past 3 slots</small>
      </div>
      <div className="dv-lane">
        <div className="dv-label">Dynamic · Linked list</div>
        <div className="dv-queue">
          {sampleMarks.map((m) => (
            <span key={m}>{m}</span>
          ))}
          <span style={{ opacity: grow, transform: `scale(${0.8 + 0.2 * grow})` }}>85</span>
        </div>
        <small>Allocates a new node at runtime</small>
      </div>
    </div>
  )
}

function TypesQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState('')
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="Choose the dynamic non-primitive structure"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="You do not know how many students will join today. Which structure grows as needed?"
        choices={[
          {
            id: 'int',
            label: 'int (primitive)',
            correct: false,
            feedback: 'int holds only one value. You need a non-primitive structure.',
          },
          {
            id: 'array',
            label: 'Array (static)',
            correct: false,
            feedback: 'An array has a fixed size once created. Which structure grows dynamically?',
          },
          {
            id: 'linked-list',
            label: 'Linked list (dynamic)',
            correct: true,
            feedback: 'Correct! A linked list is non-primitive, linear, and grows dynamically at runtime.',
          },
        ]}
      />
    </div>
  )
}

export function TypesExplainerVideo() {
  const p = useStoryPlayer(typesStory, typesDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false),
    next = () => go(step + 1, false)

  return (
    <div
      className="dv"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Types — Explanatory Video"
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
            Types <span> / Classification</span>
          </span>
        </div>
        <h2>{beat.question}</h2>
        <div className="dv-scene">
          {beat.view === 'quiz' ? (
            <TypesQuiz
              stop={() => {
                if (playing) p.toggle()
              }}
            />
          ) : beat.view === 'linear' ? (
            <LinearScene t={t} />
          ) : beat.view === 'non-linear' ? (
            <NonLinearScene t={t} />
          ) : beat.view === 'memory' ? (
            <MemoryScene t={t} />
          ) : (
            <PrimitiveSplitScene beat={beat} t={t} />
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
          disabled={step === typesStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + typesStory.length + ' · ' + beat.question}
          min={0}
          max={typesStory.length - 1}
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
        {typesChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                typesStory.findIndex((b) => b.chapter === c),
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
