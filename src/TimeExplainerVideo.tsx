import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import {
  countSteps,
  timeChapters,
  timeDuration,
  timeStory,
  type ComplexityKind,
  type TimeBeat,
} from './timeStory'
import { useStoryPlayer } from './useDataPlayer'
import { ChoiceCheck, Stroke, phase } from './motion'
import './dataVideo.css'

type Pose = { beat: TimeBeat; t: number }

function GrowthCompareScene({ beat, t }: Pose) {
  const activeKind: ComplexityKind =
    beat.view === 'constant' ? 'O(1)' : beat.view === 'linear' ? 'O(n)' : 'O(n²)'
  const sweep = phase(t, 220, 1800)
  const curveP = phase(t, 250, 950)

  const litLinear = Math.max(1, Math.round(sweep * 5))
  const litGrid = Math.max(1, Math.round(sweep * 25))

  return (
    <div className="dv-split">
      {/* Left: Dynamic execution visual for n = 5 */}
      <div className="dv-lane" style={{ textAlign: 'left', padding: '12px 14px' }}>
        <div className="dv-label" style={{ marginBottom: 8 }}>
          Live execution (n = 5) · {activeKind}
        </div>

        {activeKind === 'O(1)' && (
          <div style={{ display: 'grid', gap: 10, padding: '10px 0' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span
                style={{
                  padding: '6px 14px',
                  borderRadius: 8,
                  background: '#79e5ca',
                  color: '#101e36',
                  fontWeight: 700,
                }}
              >
                Step 1: return marks[0]
              </span>
              <span style={{ color: '#8ee2ff', fontSize: 13 }}>Done immediately</span>
            </div>
            <small style={{ color: '#a9bfd8' }}>
              Even if n grows from 5 to 100, only 1 step runs.
            </small>
          </div>
        )}

        {activeKind === 'O(n)' && (
          <div style={{ display: 'grid', gap: 10, padding: '8px 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
              {Array.from({ length: 5 }, (_, i) => {
                const on = i < litLinear
                return (
                  <div
                    key={i}
                    style={{
                      height: 36,
                      borderRadius: 7,
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 700,
                      fontSize: 14,
                      background: on ? '#79e5ca' : '#182e47',
                      color: on ? '#101e36' : '#6c87a6',
                      border: '1px solid #355270',
                    }}
                  >
                    {i + 1}
                  </div>
                )
              })}
            </div>
            <small style={{ color: '#a9bfd8' }}>
              Step {litLinear} of 5 · For n = 100, runs 100 steps.
            </small>
          </div>
        )}

        {activeKind === 'O(n²)' && (
          <div style={{ display: 'grid', gap: 8, padding: '4px 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, maxWidth: 210 }}>
              {Array.from({ length: 25 }, (_, i) => {
                const on = i < litGrid
                return (
                  <div
                    key={i}
                    style={{
                      height: 22,
                      borderRadius: 4,
                      background: on ? '#f2cf8a' : '#182e47',
                      border: '1px solid #355270',
                    }}
                  />
                )
              })}
            </div>
            <small style={{ color: '#a9bfd8' }}>
              5 × 5 grid: {litGrid} of 25 steps · For n = 100, 10,000 steps.
            </small>
          </div>
        )}

        {beat.code && (
          <div className="dv-line" style={{ marginTop: 8 }}>
            <code>{beat.code}</code>
          </div>
        )}
      </div>

      {/* Right: SVG Growth Curve */}
      <div style={{ display: 'grid', gap: 8 }}>
        <svg
          viewBox="0 0 280 165"
          className="dv-wsvg"
          role="img"
          aria-label="Growth curves comparing O(1) flat, O(n) linear, and O(n squared) steep"
        >
          <line x1="34" y1="136" x2="262" y2="136" stroke="#466079" strokeWidth="1.5" />
          <line x1="34" y1="16" x2="34" y2="136" stroke="#466079" strokeWidth="1.5" />
          <text x="148" y="156" textAnchor="middle" fill="#a9bfd8" fontSize="11">
            Input size (n) →
          </text>
          <text x="14" y="78" textAnchor="middle" fill="#a9bfd8" fontSize="11" transform="rotate(-90 14 78)">
            Steps
          </text>

          {/* O(1) */}
          <Stroke
            d="M 38 126 L 254 126"
            p={activeKind === 'O(1)' ? curveP : 1}
            color={activeKind === 'O(1)' ? '#79e5ca' : '#466079'}
            width={activeKind === 'O(1)' ? 3.2 : 1.6}
          />
          <text x="230" y="120" fill={activeKind === 'O(1)' ? '#79e5ca' : '#6c87a6'} fontSize="11" fontWeight="700">
            O(1)
          </text>

          {/* O(n) */}
          <Stroke
            d="M 38 128 L 254 74"
            p={activeKind === 'O(n)' ? curveP : 1}
            color={activeKind === 'O(n)' ? '#8ee2ff' : '#466079'}
            width={activeKind === 'O(n)' ? 3.2 : 1.6}
          />
          <text x="228" y="68" fill={activeKind === 'O(n)' ? '#8ee2ff' : '#6c87a6'} fontSize="11" fontWeight="700">
            O(n)
          </text>

          {/* O(n²) */}
          <Stroke
            d="M 38 132 Q 150 120 242 20"
            p={activeKind === 'O(n²)' ? curveP : 1}
            color={activeKind === 'O(n²)' ? '#f2cf8a' : '#466079'}
            width={activeKind === 'O(n²)' ? 3.2 : 1.6}
          />
          <text x="214" y="24" fill={activeKind === 'O(n²)' ? '#f2cf8a' : '#6c87a6'} fontSize="11" fontWeight="700">
            O(n²)
          </text>
        </svg>

        <div className="dv-note">
          <div className="dv-answer" style={{ margin: 0 }}>
            {countSteps(activeKind, 5)} → {countSteps(activeKind, 100).toLocaleString()} steps
          </div>
          <div style={{ fontSize: 13 }}>
            {activeKind === 'O(1)'
              ? 'Flat curve: steps stay constant as n grows.'
              : activeKind === 'O(n)'
                ? 'Straight line: steps grow proportionally with n.'
                : 'Steep curve: steps explode as n grows.'}
          </div>
        </div>
      </div>
    </div>
  )
}

function CasesScene({ t }: { t: number }) {
  const sweep = phase(t, 250, 1500)
  const tracks = [
    { label: 'Best case', desc: 'Found at index 0 (1 check)', checks: 1, color: '#79e5ca' },
    { label: 'Average case', desc: 'Found near middle (~3 checks)', checks: Math.max(1, Math.round(sweep * 3)), color: '#8ee2ff' },
    { label: 'Worst case', desc: 'Last slot or missing (5 checks)', checks: Math.max(1, Math.round(sweep * 5)), color: '#f2cf8a' },
  ]

  return (
    <div className="dv-split">
      <div style={{ display: 'grid', gap: 10 }}>
        {tracks.map((tr) => (
          <div key={tr.label} className="dv-lane" style={{ padding: '8px 12px', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
              <strong style={{ color: tr.color }}>{tr.label}</strong>
              <span style={{ color: '#c2d2e6' }}>{tr.desc}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 5 }}>
              {Array.from({ length: 5 }, (_, i) => {
                const checked = i < tr.checks
                const found = i === tr.checks - 1 && tr.label !== 'Worst case'
                return (
                  <div
                    key={i}
                    style={{
                      height: 22,
                      borderRadius: 5,
                      background: found ? tr.color : checked ? '#2e4e6e' : '#162940',
                      border: `1px solid ${checked ? tr.color : '#355270'}`,
                    }}
                  />
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="dv-note">
        <div className="dv-label">Time & Space</div>
        <div className="dv-answer">Steps vs Memory</div>
        <div>
          Time complexity tracks how operations grow with n; space complexity tracks extra memory used as n grows.
        </div>
      </div>
    </div>
  )
}

function TimeQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState('')
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="Does faster hardware change O(n) step count"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="An O(n) loop runs on a 2× faster computer for n = 100. Does the step count change?"
        choices={[
          {
            id: 'same',
            label: 'No — still 100 steps',
            correct: true,
            feedback: 'Correct! Complexity counts operations relative to n, independent of hardware or playback speed.',
          },
          {
            id: 'half',
            label: 'Yes — 50 steps',
            correct: false,
            feedback: 'The computer finishes those 100 steps sooner in seconds, but it still executes 100 steps.',
          },
          {
            id: 'const',
            label: 'Yes — becomes O(1)',
            correct: false,
            feedback: 'Hardware speed scales clock time, not the growth rate with n.',
          },
        ]}
      />
    </div>
  )
}

export function TimeExplainerVideo() {
  const p = useStoryPlayer(timeStory, timeDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false),
    next = () => go(step + 1, false)

  return (
    <div
      className="dv"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Time — Explanatory Video"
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
            Time <span> / Complexity</span>
          </span>
        </div>
        <h2>{beat.question}</h2>
        <div className="dv-scene">
          {beat.view === 'quiz' ? (
            <TimeQuiz
              stop={() => {
                if (playing) p.toggle()
              }}
            />
          ) : beat.view === 'cases' ? (
            <CasesScene t={t} />
          ) : (
            <GrowthCompareScene beat={beat} t={t} />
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
          disabled={step === timeStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + timeStory.length + ' · ' + beat.question}
          min={0}
          max={timeStory.length - 1}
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
        {timeChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                timeStory.findIndex((b) => b.chapter === c),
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
