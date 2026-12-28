import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import {
  algoChapters,
  algoDuration,
  algoInput,
  algoStory,
  biggestTrace,
  type AlgoBeat,
} from './algoStory'
import { useStoryPlayer } from './useDataPlayer'
import { ChoiceCheck, Connector, MemoryRow, phase } from './motion'
import './dataVideo.css'

type Pose = { beat: AlgoBeat; t: number }

function PipelineScene({ beat, t }: Pose) {
  const isIO = beat.view === 'io'
  const s1 = phase(t, 260, 520)
  const s2 = phase(t, 640, 520)

  return (
    <div className="dv-tree">
      <div className="dv-tree-compact">
        <div>
          <strong>{isIO ? 'Input: [7, 3, 9, 5]' : '1. Input'}</strong>
          {isIO ? '0 or more values' : 'Problem values'}
        </div>
        <div>
          <strong>{isIO ? '2. Algorithm' : '2. Clear steps'}</strong>
          {isIO ? 'Compare each item' : 'Step-by-step plan'}
        </div>
        <div>
          <strong>{isIO ? 'Output: 9' : '3. Output'}</strong>
          {isIO ? 'At least 1 result' : 'Solved answer'}
        </div>
      </div>

      <svg
        viewBox="0 0 600 185"
        className="dv-wsvg"
        role="img"
        aria-label="Pipeline from Input through Clear Steps to Output"
      >
        <text x="300" y="24" textAnchor="middle" className="dv-wsvg-cap">
          {isIO ? 'INPUT (0+)  →  PROCESS  →  OUTPUT (1+)' : 'STEP-BY-STEP PLAN'}
        </text>
        <Connector from={{ x: 185, y: 84 }} to={{ x: 245, y: 84 }} p={s1} color="#79e5ca" />
        <Connector from={{ x: 355, y: 84 }} to={{ x: 415, y: 84 }} p={s2} color="#79e5ca" />

        {[
          { title: isIO ? '[7,3,9,5]' : 'Input', sub: isIO ? '0+ values' : 'Given data', p: 1 },
          { title: 'Steps', sub: isIO ? 'Find max' : 'Clear rules', p: s1 },
          { title: isIO ? '9' : 'Output', sub: isIO ? '1+ result' : 'Answer', p: s2 },
        ].map((box, i) => {
          const x = 65 + i * 175
          return (
            <g key={box.title} style={{ opacity: Math.max(0.25, box.p) }}>
              <rect x={x} y="54" width="120" height="60" rx="10" fill="#fffbed" stroke="#8ee2ff" strokeWidth="2" />
              <text x={x + 60} y="86" textAnchor="middle" className="dv-wsvg-val" style={{ fontSize: 20 }}>
                {box.title}
              </text>
              <text x={x + 60} y="138" textAnchor="middle" className="dv-wsvg-sub">
                {box.sub}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function TraceScene({ beat, t }: Pose) {
  const stepP = phase(t, 240, 2200)
  const idx = Math.min(biggestTrace.length - 1, Math.floor(stepP * biggestTrace.length))
  const cur = biggestTrace[idx]

  return (
    <div className="dv-tree">
      <MemoryRow
        before={[...algoInput]}
        after={[...algoInput]}
        p={1}
        active={algoInput[cur.bestIndex].id}
        cursor={{ index: cur.index, label: `biggest = ${cur.bestValue}` }}
        label={`Check index ${cur.index}: biggest is ${cur.bestValue}`}
      />
      <div className="dv-result" role="status">
        {cur.index === 0
          ? `Start: biggest = ${cur.bestValue}`
          : cur.updated
            ? `${cur.value} > previous biggest → update biggest = ${cur.bestValue}`
            : `${cur.value} ≤ ${cur.bestValue} → keep biggest = ${cur.bestValue}`}
      </div>
      {beat.code && (
        <div className="dv-line" style={{ justifyContent: 'center', marginTop: 6 }}>
          <code>{beat.code}</code>
        </div>
      )}
    </div>
  )
}

function RulesScene({ beat, t }: Pose) {
  const sweep = phase(t, 240, 1500)
  const reveal = phase(t, 240, 560)
  const isEff = beat.view === 'effective'
  const doneSteps = Math.max(1, Math.round(sweep * 4))

  return (
    <div className="dv-split">
      <div className="dv-lane" style={{ padding: '14px 16px', textAlign: 'left' }}>
        <div className="dv-label" style={{ marginBottom: 10 }}>
          {isEff ? 'Hand-traceable step' : 'Finite termination (4 steps → Stop)'}
        </div>

        {isEff ? (
          <div style={{ display: 'grid', gap: 10, padding: '6px 0', opacity: reveal }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="dv-id">9 &gt; 7</span>
              <span style={{ color: '#79e5ca', fontWeight: 700 }}>→ true</span>
              <span style={{ color: '#f2cf8a', fontWeight: 700 }}>→ biggest = 9</span>
            </div>
            <small style={{ color: '#a9bfd8' }}>
              Single comparison + single assignment — easy with pen and paper.
            </small>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 10, padding: '6px 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
              {['0', '1', '2', '3', 'STOP'].map((lbl, i) => {
                const on = i < doneSteps || (lbl === 'STOP' && sweep > 0.9)
                const isStop = lbl === 'STOP'
                return (
                  <div
                    key={lbl}
                    style={{
                      height: 34,
                      borderRadius: 7,
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 700,
                      fontSize: 12,
                      background: isStop && on ? '#79e5ca' : on ? '#2a4d70' : '#182e47',
                      color: isStop && on ? '#101e36' : on ? '#f4f8ff' : '#6c87a6',
                      border: `1px solid ${on ? '#79e5ca' : '#355270'}`,
                    }}
                  >
                    {lbl}
                  </div>
                )
              })}
            </div>
            <small style={{ color: '#a9bfd8' }}>
              Exact rule at every step, guaranteed to halt after 4 checks.
            </small>
          </div>
        )}
      </div>

      <div className="dv-note" style={{ opacity: Math.max(0.25, reveal) }}>
        <div className="dv-label">{isEff ? 'Effectiveness' : 'Definite & Finite'}</div>
        <div className="dv-answer">{isEff ? 'Doable by hand' : 'Clear + terminates'}</div>
        <div>
          {isEff
            ? 'Each comparison and assignment is simple enough to trace with pen and paper.'
            : 'No vague words and no infinite loops—every run reaches a clear end.'}
        </div>
      </div>
    </div>
  )
}

function AlgoQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState('')
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="Choose the instruction that breaks Definiteness"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="Which instruction is too vague to be a valid algorithm step?"
        choices={[
          {
            id: 'init',
            label: 'Set biggest = a[0]',
            correct: false,
            feedback: 'This has one exact meaning: copy the first element into biggest.',
          },
          {
            id: 'vague',
            label: 'Add a few bonus marks',
            correct: true,
            feedback: 'Correct! "A few" is ambiguous—Definiteness requires one exact meaning.',
          },
          {
            id: 'stop',
            label: 'Stop after index 3',
            correct: false,
            feedback: 'Stopping at a known index is exact and ensures finiteness.',
          },
        ]}
      />
    </div>
  )
}

export function AlgoExplainerVideo() {
  const p = useStoryPlayer(algoStory, algoDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false),
    next = () => go(step + 1, false)

  return (
    <div
      className="dv"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Algorithm — Explanatory Video"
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
            Algorithm <span> / Worked example</span>
          </span>
        </div>
        <h2>{beat.question}</h2>
        <div className="dv-scene">
          {beat.view === 'quiz' ? (
            <AlgoQuiz
              stop={() => {
                if (playing) p.toggle()
              }}
            />
          ) : beat.view === 'trace' ? (
            <TraceScene beat={beat} t={t} />
          ) : beat.view === 'rules' || beat.view === 'effective' ? (
            <RulesScene beat={beat} t={t} />
          ) : (
            <PipelineScene beat={beat} t={t} />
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
          disabled={step === algoStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + algoStory.length + ' · ' + beat.question}
          min={0}
          max={algoStory.length - 1}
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
        {algoChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                algoStory.findIndex((b) => b.chapter === c),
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
