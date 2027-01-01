import { ConsoleBar } from '../../../../../../shared/visuals/ConsoleBar'
import { StoryControls } from '../../../../../../shared/video/StoryControls'
import { useState } from 'react'
import {
  stackLinkedProgramChapters,
  stackLinkedProgramDuration,
  stackLinkedProgramStory,
  type StackLinkedProgramBeat,
} from '../stories'
import { useStoryPlayer } from '../../../../../../useDataPlayer'
import { useVideoControls } from '../../../../../../useVideoControls'
import { VideoStage } from '../../../../../../VideoStage'
import { ChoiceCheck, Connector, phase } from '../../../../../../motion'
import '../../../../../../dataVideo.css'

const recording = { lesson: 4, video: 5 }

function LinkedProgramScene({ beat, t }: { beat: StackLinkedProgramBeat; t: number }) {
  const anim = phase(t, 240, 560)
  const nodes =
    beat.view === 'underflow'
      ? []
      : beat.view === 'pushes'
        ? [30, 20, 10]
        : beat.view === 'pop'
          ? [20, 10]
          : [40, 20, 10]

  const outText =
    beat.view === 'underflow'
      ? 'Underflow'
      : beat.view === 'pushes'
        ? 'Underflow'
        : beat.view === 'pop'
          ? 'Underflow 30'
          : 'Underflow 30 20 40'

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 166"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Linked stack state across main() program calls"
      >
        {nodes.length === 0 ? (
          <g>
            <circle cx="190" cy="82" r="30" fill="#fef2f2" stroke="#cf2f2a" strokeWidth="2.2" />
            <text x="190" y="87" textAnchor="middle" fontSize="14" fontWeight="800" fill="#cf2f2a">
              top
            </text>
            <line x1="224" y1="82" x2="292" y2="82" stroke="#cf2f2a" strokeWidth="2.4" />
            <text x="336" y="87" textAnchor="middle" fontSize="16" fontWeight="800" fill="#cf2f2a">
              NULL (empty)
            </text>
          </g>
        ) : (
          <g style={{ opacity: beat.view === 'pushes' ? 0.4 + 0.6 * anim : 1 }}>
            <circle cx="54" cy="82" r="28" fill="#eff6ff" stroke="#3b69d9" strokeWidth="2.2" />
            <text x="54" y="87" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e40af">
              top
            </text>
            <Connector from={{ x: 84, y: 82 }} to={{ x: 126, y: 82 }} p={1} color="#3b69d9" />

            {nodes.map((val, i) => {
              const x = 132 + i * 134
              const isTop = i === 0
              return (
                <g key={`${val}-${i}`}>
                  <rect
                    x={x}
                    y="54"
                    width="90"
                    height="54"
                    rx="8"
                    fill={isTop ? '#ecfdf5' : '#ffffff'}
                    stroke={isTop ? '#0e7c66' : '#1d2740'}
                    strokeWidth={isTop ? 2.4 : 1.8}
                  />
                  <text x={x + 45} y="88" textAnchor="middle" fontSize="22" fontWeight="800" fill="#1d2740">
                    {val}
                  </text>
                  {i < nodes.length - 1 ? (
                    <Connector from={{ x: x + 92, y: 82 }} to={{ x: x + 130, y: 82 }} p={1} color="#64748b" />
                  ) : (
                    <text x={x + 114} y="87" textAnchor="middle" fontSize="13" fontWeight="700" fill="#64748b">
                      NULL
                    </text>
                  )}
                </g>
              )
            })}
          </g>
        )}
      </svg>
      <ConsoleBar out={outText} />
    </div>
  )
}

function LinkedProgramQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>push(10, 20, 30) → pop() → push(40)</span>
      </div>
      <ChoiceCheck
        label="Choose which node top points to"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="At the end of main(), which value is at top?"
        choices={[
          {
            id: '40',
            label: '40 (newest node pushed at front)',
            correct: true,
            feedback: 'Correct! push(40) placed 40 at the front, so top points to 40.',
          },
          {
            id: '30',
            label: '30',
            correct: false,
            feedback: '30 was already popped and freed before push(40) ran.',
          },
          {
            id: '10',
            label: '10',
            correct: false,
            feedback: '10 was pushed first, so it sits at the end before NULL.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: StackLinkedProgramBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.view === 'quiz') {
    return (
      <LinkedProgramQuiz
        stop={() => {
          if (playing) toggle()
        }}
      />
    )
  }
  return <LinkedProgramScene beat={beat} t={t} />
}

export function StackLinkedProgramExplainerVideo() {
  const p = useStoryPlayer(stackLinkedProgramStory, stackLinkedProgramDuration, true, recording)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Full linked stack program — Explanatory Video"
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

      <StoryControls player={p} story={stackLinkedProgramStory} chapters={stackLinkedProgramChapters} beat={beat} />
    </div>
  )
}
