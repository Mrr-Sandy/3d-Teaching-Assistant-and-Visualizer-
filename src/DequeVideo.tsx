import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react'
import { useStoryPlayer } from './useDataPlayer'
import { ChoiceCheck, phase } from './motion'
import { type DQFrame, DQ_SPEC, trace } from './dequeTrace'
import { parseOps } from './lessonPrimitives'
import { DequeVisual, Instruction, ManualVisual } from './DequeVisual'

export const worked =
  'insertRear 10, insertRear 20, insertFront 5, insertFront 2, insertRear 30, deleteRear, deleteFront'
export function simulateDQ(s: string) {
  return trace(parseOps(DQ_SPEC, s))
}
// The program and video delete once more than the HTML numerical exercise.
const example = simulateDQ(worked + ', deleteFront')
export const pair = example.frames.filter((f) => f.opIdx === 1).at(-1)!.state
export const wrapFrames = example.frames.filter((f) => f.opIdx === 2 || f.opIdx === 3)
const last = trace(parseOps(DQ_SPEC, 'deleteFront'), example.state).frames
const chapters = ['Start', 'Wrap', 'Full', 'Remove', 'Your turn']
function cue(frame: DQFrame, chapter: number, text = frame.say, view = 'trace') {
  return { frame, chapter, text, view }
}
const beats = [
  cue(
    example.frames[0],
    0,
    'A double-ended queue lets us add or remove at either end. Start with four empty slots.',
  ),
  ...example.frames.slice(1).map((frame) => {
    const i = frame.opIdx
    if (i === 2 && frame.stage === 'check')
      return cue(frame, 1, 'We want five before ten. Which slot comes just before zero?')
    if (i === 2 && frame.stage === 'move')
      return cue(
        frame,
        1,
        'Subtract one, then add four before taking the remainder. Front wraps to slot three.',
      )
    if (i === 2 && frame.stage === 'write')
      return cue(
        frame,
        1,
        'Five comes first. Read slots three, zero, then one. Ten and twenty stayed put.',
      )
    if (i === 3 && frame.stage === 'write')
      return cue(frame, 2, 'Two takes the last free slot. Can we still insert thirty at the rear?')
    if (i === 5 && frame.stage === 'release')
      return cue(frame, 3, 'The dash means unused. The code moves rear without erasing the old bytes.')
    if (i === 6 && frame.stage === 'release')
      return cue(
        frame,
        3,
        'Follow the front marker. Only the index moves. The old slot is now free to reuse.',
      )
    return cue(frame, i < 2 ? 0 : i < 4 ? 1 : i === 4 ? 2 : 3)
  }),
  cue(
    last[1],
    4,
    'Both ends point to ten. After removing it, where should both indices point?',
    'quiz',
  ),
]
const duration = (beat: (typeof beats)[number]) => Math.max(2450, beat.text.split(' ').length * 365)

function Check({ stop }: { stop: () => void }) {
  const [answer, set] = useState('')
  const frame = answer === 'reset' ? last[2] : last[1]
  return (
    <>
      <ManualVisual frame={frame} initial={example.state} />
      <div className="dq-quiz">
        <h2>Remove the last 10. What happens to the indices?</h2>
        <ChoiceCheck
          label="Empty deque"
          selected={answer}
          onChoose={(id) => {
            stop()
            set(id)
          }}
          prompt="Here front and rear both point to an item."
          choices={[
            {
              id: 'stay',
              label: 'Both 0',
              correct: false,
              feedback: 'Equal, valid indices still mean one item. How do we signal empty?',
            },
            {
              id: 'reset',
              label: 'Both −1',
              correct: true,
              feedback: 'Yes. Both become −1. Another delete stops before reading the array.',
            },
            {
              id: 'move',
              label: 'Front 1, rear 0',
              correct: false,
              feedback: 'That would pass the full test. The slot after rear would be front.',
            },
          ]}
        />
        <code>{frame.calc}</code>
      </div>
    </>
  )
}

export function DequeVideo({ close, next }: { close: () => void; next: () => void }) {
  const player = useStoryPlayer(beats, duration)
  const { beat, step, playing, go, toggle } = player
  const { frame } = beat
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    panel.current?.focus()
  }, [])
  return (
    <div
      className="dq-video"
      role="region"
      aria-label="D-queue video"
      tabIndex={-1}
      ref={panel}
      lang="en"
      onKeyDown={(event) => {
        if (event.key === 'Escape') close()
        if ((event.target as HTMLElement).closest('select,input')) return
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          go(step + (event.key === 'ArrowLeft' ? -1 : 1), false)
        }
        if (event.key === ' ' && event.target === event.currentTarget) {
          event.preventDefault()
          toggle()
        }
      }}
    >
      <div className="dq-bar">
        <strong>
          Worked example · {step + 1}/{beats.length}
        </strong>
        <div className="dq-chapters" role="group" aria-label="Video chapters">
          {chapters.map((name, i) => (
            <button
              key={name}
              aria-pressed={beat.chapter === i}
              onClick={() =>
                go(
                  beats.findIndex((b) => b.chapter === i),
                  playing,
                )
              }
            >
              {name}
            </button>
          ))}
        </div>
        <button onClick={next}>Numerical →</button>
        <button onClick={close} aria-label="Close video">
          <X /> Close
        </button>
      </div>
      <div
        className="dq-screen"
        onClick={(e) => {
          if (
            !(e.target as Element).closest('button,select,input') &&
            beat.view !== 'quiz' &&
            window.getSelection()?.isCollapsed
          )
            toggle()
        }}
      >
        <div className="dq-split">
          {beat.view === 'quiz' ? (
            <Check
              stop={() => {
                if (playing) toggle()
              }}
            />
          ) : (
            <>
              <DequeVisual
                frame={frame}
                state={frame.state}
                before={frame.before}
                focus={frame.focus}
                p={phase(player.time, 250, 1100)}
              />
              <Instruction frame={frame} />
            </>
          )}
        </div>
        {beat.view !== 'quiz' && (
          <div className="dq-caption" aria-live="polite">
            <strong>{beat.text}</strong>
            <span>{frame.calc}</span>
          </div>
        )}
      </div>
      <div className="dq-controls">
        <button
          aria-label={playing ? 'Pause video' : player.finished ? 'Replay video' : 'Play video'}
          onClick={toggle}
        >
          {playing ? <Pause /> : player.finished ? <RotateCcw /> : <Play />}
        </button>
        <button aria-label="Previous cue" disabled={step === 0} onClick={() => go(step - 1, false)}>
          <ChevronLeft />
        </button>
        <button
          aria-label="Next cue"
          disabled={step === beats.length - 1}
          onClick={() => go(step + 1, false)}
        >
          <ChevronRight />
        </button>
        <input
          aria-label="Video timeline"
          type="range"
          min="0"
          max={beats.length - 1}
          value={step}
          aria-valuetext={
            step + 1 + ' of ' + beats.length + ' · ' + frame.command + ' · ' + frame.stage
          }
          onChange={(e) => go(Number(e.target.value), false)}
        />
        <button aria-label="Replay from start" onClick={() => go(0, true)}>
          <RotateCcw />
        </button>
        <button
          aria-label="English voice"
          aria-pressed={player.voice}
          onClick={() => player.setVoice(!player.voice)}
        >
          {player.voice && !player.unavailable ? <Volume2 /> : <VolumeX />}
          {player.voice ? (player.unavailable ? 'No voice' : 'Voice') : 'Muted'}
        </button>
        <select
          aria-label="Video speed"
          value={player.speed}
          onChange={(e) => player.setSpeed(Number(e.target.value))}
        >
          {[0.5, 1, 1.1, 1.5, 2].map((n) => (
            <option key={n} value={n}>
              {n}×
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
