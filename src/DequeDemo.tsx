import { boardNavigation } from './boardNavigation'
import { useEffect, useMemo, useState, useRef } from 'react'
import { Play } from 'lucide-react'
import {
  AskModal,
  DemoFooter,
  DemoHeader,
  ExamView,
  ProgramView,
  CodeBox,
  parseOps,
  type SlideMeta,
} from './lessonPrimitives'
import { ChoiceCheck } from './motion'
import { DQ_CODE, DQ_SPEC, FULL_PROG, empty, trace, type Operation, type DQFrame } from './dequeTrace'
import { DequeVideo, pair, worked, simulateDQ, wrapFrames } from './DequeVideo'
import { Caption, Instruction, ManualVisual } from './DequeVisual'
import './deque.css'

const SLIDES: SlideMeta[] = [
  { n: 'Idea', max: 4 },
  { n: 'Numerical', max: 0 },
  { n: 'Play', max: 0 },
  { n: 'Going back', max: 5 },
  { n: 'Time: code', max: 5 },
  { n: 'Time: math', max: 2 },
  { n: 'Program', max: 0 },
  { n: 'Exam', max: 2 },
]

const intro = [
  [
    'Can 5 go before 10?',
    'A deque (say “deck”) lets you add or remove at either end. Dequeue is a removal operation.',
  ],
  [
    'Move front first',
    'From slot 0, one step back lands at slot 3. The other values stay where they are.',
  ],
  ['Write 5 into slot 3', 'Read from front to rear. Follow slots 3 → 0 → 1 to get 5 → 10 → 20.'],
  [
    'Only one way in',
    'An input-restricted deque can accept inserts at the rear and allow removal from either end.',
  ],
  [
    'Only one way out',
    'An output-restricted deque can accept inserts at either end and allow removal only at the front.',
  ],
]
const modes = ['Both ends', 'Input restricted', 'Output restricted']
const operations: Operation[] = ['insertFront', 'insertRear', 'deleteFront', 'deleteRear']
const labels = ['Insert front', 'Insert rear', 'Delete front', 'Delete rear']
const allowed = (mode: number, fn: Operation) =>
  !((mode === 1 && fn === 'insertFront') || (mode === 2 && fn === 'deleteRear'))

function LineCost({ step }: { step: number }) {
  const [full, setFull] = useState(false)
  const prefix = full ? 'insertRear 1, insertRear 2, insertRear 3, insertRear 4, ' : 'insertRear 10, '
  const frames = simulateDQ(prefix + 'insertFront 5').frames.filter((f) => f.fn === 'insertFront')
  const executed = frames.flatMap((f) => f.hot)
  const notes: Record<number, string> = {}
  for (const i of executed) notes[i] = '1×'
  return (
    <div className="dq-split">
      <div>
        <strong>C · insertFront(5)</strong>
        <CodeBox code={DQ_CODE.insertFront} all seen={new Set()} hot={executed} note={notes} />
      </div>
      <div className="dq-intro">
        <h2>How much work per call?</h2>
        <button className="bt-btn main" onClick={() => setFull(!full)}>
          {full ? 'Try with space' : 'Try a full deque'}
        </button>
        <p>
          {full
            ? 'Full. The guard stops this call before a write.'
            : 'Space available. This call writes one slot.'}{' '}
          Each marked instruction runs once.
        </p>
        {[
          'Insert at either end in O(1). No shifts are needed.',
          'Delete at either end in O(1). Read one slot and update the indices.',
          'Printing all n items takes O(n).',
          'The array takes O(MAX) space.',
          'Each call uses O(1) extra space.',
        ]
          .slice(0, step)
          .map((line) => (
            <p key={line}>{line}</p>
          ))}
      </div>
    </div>
  )
}

function Cost({ step }: { step: number }) {
  const [n, setN] = useState(3)
  const run = simulateDQ(
    Array.from({ length: n }, (_, i) => (i % 2 ? 'deleteRear' : 'insertFront ' + (i + 1))).join(','),
  )
  return (
    <div className="dq-split">
      <div className="dq-intro">
        <h2>Does a longer run make each call slower?</h2>
        <label>
          Number of calls · {n}
          <input
            type="range"
            aria-label="Number of calls"
            min={1}
            max={12}
            value={n}
            onChange={(e) => setN(+e.target.value)}
          />
        </label>
        <p>Each successful call reads or writes one slot. No other item needs to shift.</p>
        {step >= 1 && (
          <p>
            Count one slot access per call here. T(n) = T(n − 1) + 1. Starting at zero, {n} calls make{' '}
            {run.frames.filter((f) => f.stage === 'read' || f.stage === 'write').length} accesses. Total
            time is Θ(n).
          </p>
        )}
        {step >= 2 && (
          <p>
            Each end operation takes O(1) time and O(1) extra space. The array reserves MAX slots, even
            when empty.
          </p>
        )}
      </div>
      <div className="dq-cost">
        <strong>Accesses to q · {n}</strong>
        {run.frames
          .filter((f) => f.stage === 'read' || f.stage === 'write')
          .map((f) => (
            <div key={f.opIdx}>
              {f.command} <b>{f.calc}</b>
            </div>
          ))}
      </div>
    </div>
  )
}

export function DequeDemo({
  isFullscreen,
  onToggleFullscreen,
  onSwitchToClassic,
}: {
  isFullscreen: boolean
  onToggleFullscreen: () => void
  onSwitchToClassic: () => void
}) {
  const [slide, setSlide] = useState(0)
  const [steps, setSteps] = useState<Record<number, number>>({})
  const [autoPlay, setAutoPlay] = useState(false)
  const [copied, setCopied] = useState(false)

  const [numStr, setNumStr] = useState(worked)
  const [video, setVideo] = useState(false)
  const watch = useRef<HTMLButtonElement>(null)
  const [answer, choose] = useState('')
  const [mode, setMode] = useState(0)
  const [playVal, setPlayVal] = useState('25')
  const [error, setError] = useState('')
  const [run, setRun] = useState<DQFrame[]>([])
  const [cursor, setCursor] = useState(0)
  const [paused, setPaused] = useState(false)
  const current = run[cursor]
  const busy = cursor < run.length - 1
  const playState = current?.state ?? pair
  const [askOpen, setAskOpen] = useState(false)
  const [askInput, setAskInput] = useState('')
  const [askErr, setAskErr] = useState('')

  const numSim = useMemo(() => simulateDQ(numStr), [numStr])
  const curMax = slide === 1 ? numSim.frames.length : SLIDES[slide].max
  const step = Math.min(steps[slide] ?? 0, curMax)

  useEffect(() => {
    if (!autoPlay || slide !== 1) return
    if (step >= curMax) {
      setAutoPlay(false)
      return
    }
    const id = setTimeout(() => {
      setSteps((p) => ({ ...p, [1]: Math.min(curMax, (p[1] ?? 0) + 1) }))
    }, 1800)
    return () => clearTimeout(id)
  }, [autoPlay, slide, step, curMax])

  useEffect(() => {
    if (slide !== 2 || !busy || paused) return
    const id = setTimeout(() => setCursor((i) => i + 1), 1450)
    return () => clearTimeout(id)
  }, [slide, busy, paused, cursor])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (askOpen || video) return
      if ((e.target as HTMLElement).closest('input,select,textarea,button')) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault()
        setAutoPlay(false)
        if (step < curMax) setSteps((p) => ({ ...p, [slide]: (p[slide] ?? 0) + 1 }))
        else if (slide < SLIDES.length - 1) setSlide((s) => s + 1)
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        setAutoPlay(false)
        if (step > 0) setSteps((p) => ({ ...p, [slide]: Math.max(0, (p[slide] ?? 0) - 1) }))
        else if (slide > 0) setSlide((s) => s - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [askOpen, video, slide, step, curMax])

  const goNext = () => {
    if (step < curMax) setSteps((p) => ({ ...p, [slide]: (p[slide] ?? 0) + 1 }))
    else if (slide < SLIDES.length - 1) setSlide((s) => s + 1)
  }
  const goBack = () => {
    if (step > 0) setSteps((p) => ({ ...p, [slide]: Math.max(0, (p[slide] ?? 0) - 1) }))
    else if (slide > 0) setSlide((s) => s - 1)
  }

  function trigger(fn: Operation, value = playVal.trim()) {
    if (busy || !allowed(mode, fn)) return
    if (fn.startsWith('insert') && !/^-?\d{1,3}$/.test(value)) {
      setError('Enter a whole number from −999 to 999.')
      return
    }
    setError('')
    const command = fn + (fn.startsWith('insert') ? ' ' + value : '')
    setRun(trace(parseOps(DQ_SPEC, command), playState).frames)
    setCursor(0)
    setPaused(false)
  }

  const runNumFrame = slide === 1 && step > 0 ? numSim.frames[step - 1] : null
  const runSeen = useMemo(() => {
    const set = new Set<number>()
    if (slide !== 1) return set
    const fn = runNumFrame?.fn ?? 'insertRear'
    numSim.frames.slice(0, step).forEach((fr) => {
      if (fr.fn === fn) fr.hot.forEach((l) => set.add(l))
    })
    return set
  }, [slide, step, numSim, runNumFrame])

  const hintText =
    step < curMax
      ? 'Tap Next for the next step.'
      : slide < SLIDES.length - 1
        ? `Next: ${SLIDES[slide + 1].n}`
        : 'End of D-queue'

  return (
    <div className="bt-demo dq">
      <DemoHeader
        title="D-queue"
        slides={SLIDES}
        slide={slide}
        onSelectSlide={(idx) => {
          setAutoPlay(false)
          setVideo(false)
          setSlide(idx)
        }}
        viewLabel="D-queue view"
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
        onSwitchToClassic={onSwitchToClassic}
      />

      {video ? (
        <DequeVideo
          close={() => {
            setVideo(false)
            requestAnimationFrame(() => watch.current?.focus())
          }}
        />
      ) : (
        <div key={slide} ref={boardNavigation} className="bt-stage">
          {slide === 0 && (
            <div className="dq-split">
              <div className="dq-intro">
                <button className="bt-btn main" ref={watch} onClick={() => setVideo(true)}>
                  <Play /> Watch video
                </button>
                <h2>{intro[step][0]}</h2>
                <p>{intro[step][1]}</p>
                {step === 0 ? (
                  <div className="dq-quiz">
                    <strong>Which slot will insertFront(5) use?</strong>
                    <ChoiceCheck
                      label="Predict the slot"
                      selected={answer}
                      onChoose={choose}
                      prompt="Front is at 0. Take one step back."
                      choices={[
                        {
                          id: '0',
                          label: 'Slot 0',
                          correct: false,
                          feedback: 'Slot 0 holds 10. Keep it there and step back once.',
                        },
                        {
                          id: '2',
                          label: 'Slot 2',
                          correct: false,
                          feedback: 'That slot comes after rear. We need the slot before front.',
                        },
                        {
                          id: '3',
                          label: 'Slot 3',
                          correct: true,
                          feedback: 'Yes. Slot 3 comes before 0. Press Next to watch front wrap.',
                        },
                      ]}
                    />
                  </div>
                ) : step < 3 ? (
                  <code>{wrapFrames[step].calc}</code>
                ) : (
                  <>
                    <p>
                      Use the same end for a stack. Insert at rear and remove at front for a FIFO queue.
                    </p>
                    <button
                      className="bt-btn main"
                      onClick={() => {
                        setMode(step - 2)
                        setSlide(2)
                      }}
                    >
                      Try {modes[step - 2].toLowerCase()} mode
                    </button>
                  </>
                )}
              </div>
              <ManualVisual frame={step ? wrapFrames[Math.min(step, 2)] : undefined} initial={pair} />
            </div>
          )}
          {slide === 1 && (
            <>
              <div className="dq-bar">
                <button
                  className="bt-btn"
                  onClick={() => {
                    setAutoPlay(false)
                    setAskInput(numStr)
                    setAskErr('')
                    setAskOpen(true)
                  }}
                >
                  Change question
                </button>
                <div className="bt-ops-bar">
                  {numSim.ops.map((op, i) => (
                    <button
                      key={i}
                      aria-pressed={i === runNumFrame?.opIdx}
                      onClick={() => {
                        setAutoPlay(false)
                        setSteps((p) => ({
                          ...p,
                          1: numSim.frames.findIndex((f) => f.opIdx === i) + 1,
                        }))
                      }}
                    >
                      {op.raw}
                    </button>
                  ))}
                </div>
              </div>
              <div className="dq-split">
                <ManualVisual key={numStr} frame={runNumFrame ?? undefined} initial={empty} />
                <Instruction
                  frame={runNumFrame ?? undefined}
                  seen={step === curMax ? undefined : runSeen}
                />
              </div>
              {runNumFrame ? (
                <Caption frame={runNumFrame} />
              ) : (
                <p>Start empty with both indices at −1. Choose a call or press Next.</p>
              )}
              <details data-no-board-tap="">
                <summary>Completed calls · {numSim.frames[step]?.opIdx ?? numSim.rows.length}</summary>
                <table className="bt-table">
                  <thead>
                    <tr>
                      <th>Call</th>
                      <th>Front</th>
                      <th>Rear</th>
                      <th>Queue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {numSim.rows
                      .slice(0, numSim.frames[step]?.opIdx ?? numSim.rows.length)
                      .map((row, i) => (
                        <tr key={i}>
                          {row.map((v, j) => (
                            <td key={j}>{v}</td>
                          ))}
                        </tr>
                      ))}
                  </tbody>
                </table>
              </details>
            </>
          )}
          {slide === 2 && (
            <>
              <div className="bt-play-bar">
                <select
                  aria-label="Deque rules"
                  value={mode}
                  disabled={busy}
                  onChange={(e) => setMode(+e.target.value)}
                >
                  {modes.map((s, i) => (
                    <option key={s} value={i}>
                      {s}
                    </option>
                  ))}
                </select>
                <label>
                  Value{' '}
                  <input
                    value={playVal}
                    aria-invalid={!!error}
                    onChange={(e) => {
                      setPlayVal(e.target.value)
                      setError('')
                    }}
                  />
                </label>
                {operations.map((fn, i) => (
                  <button
                    className="bt-btn"
                    key={fn}
                    disabled={busy || !allowed(mode, fn)}
                    onClick={() => trigger(fn)}
                  >
                    {labels[i]}
                  </button>
                ))}
                <button
                  className="bt-btn"
                  disabled={busy}
                  onClick={() => {
                    const choices = operations.filter((fn) => allowed(mode, fn))
                    trigger(
                      choices[Math.floor(Math.random() * choices.length)],
                      String(Math.floor(Math.random() * 90) + 10),
                    )
                  }}
                >
                  Random
                </button>
                <button
                  className="bt-btn"
                  onClick={() => {
                    setRun([])
                    setCursor(0)
                    setPaused(false)
                    setError('')
                  }}
                >
                  Reset
                </button>
              </div>
              {error && <p role="alert">{error}</p>}
              <div className="dq-split">
                <ManualVisual frame={current} initial={pair} />
                <Instruction frame={current} />
              </div>
              <Caption frame={current} />
              <div className="dq-bar">
                {mode > 0 && (
                  <strong>
                    {mode === 1
                      ? 'Insert at rear only. Remove at either end.'
                      : 'Remove at front only. Insert at either end.'}
                  </strong>
                )}
                {current && (
                  <>
                    <button
                      className="bt-btn"
                      disabled={!cursor}
                      onClick={() => {
                        setPaused(true)
                        setCursor(cursor - 1)
                      }}
                    >
                      Previous line
                    </button>
                    <button
                      className="bt-btn"
                      onClick={() => {
                        if (!busy) {
                          setCursor(0)
                          setPaused(false)
                        } else setPaused(!paused)
                      }}
                    >
                      {busy ? (paused ? 'Resume call' : 'Pause call') : 'Replay call'}
                    </button>
                    <button
                      className="bt-btn"
                      disabled={!busy}
                      onClick={() => {
                        setPaused(true)
                        setCursor(cursor + 1)
                      }}
                    >
                      Next line
                    </button>
                  </>
                )}
              </div>
            </>
          )}
          {slide === 3 && (
            <>
              <div className="dq-split">
                <ManualVisual frame={wrapFrames[step]} initial={pair} />
                <div className="dq-intro">
                  <h2>Why add MAX?</h2>
                  <p>
                    In C, −1 % 4 gives −1. Add 4 before taking the remainder to keep the index in range.
                  </p>
                  <code>front = (front − 1 + MAX) % MAX</code>
                  <p>Try two steps back from 0. The same calculation moves rear back on deletion.</p>
                </div>
              </div>
              <Caption frame={wrapFrames[step]} />
            </>
          )}
          {slide === 4 && <LineCost step={step} />}

          {slide === 5 && <Cost step={step} />}
          {slide === 6 && (
            <>
              <p>
                Delete prints an error on underflow. A returned −1 alone is ambiguous because −1 is also
                valid data.
              </p>
              <ProgramView
                program={FULL_PROG}
                output={'Overflow\n20 2 5'}
                copied={copied}
                onCopy={() => {
                  navigator.clipboard?.writeText(FULL_PROG).then(
                    () => {
                      setCopied(true)
                      setTimeout(() => setCopied(false), 1800)
                    },
                    () => {},
                  )
                }}
              />
            </>
          )}

          {slide === 7 && (
            <ExamView
              step={step}
              definition="A D-queue (double ended queue) is a linear list in which insertion and deletion can be done at both ends, front and rear, but not in the middle."
              points={[
                'Insert at rear: rear = (rear + 1) % MAX.',
                'Insert at front: front = (front - 1 + MAX) % MAX.',
                'Input restricted: insert at one end, delete at both ends.',
                'Output restricted: delete at one end, insert at both ends.',
                'All four operations take O(1) time.',
                'Uses: undo with a limit, checking a palindrome, sharing tasks between CPUs.',
              ]}
              questions={[
                'What is a D-queue? Explain its two types.',
                'Write algorithms for insertFront and deleteRear.',
                'How can a D-queue work as a stack and as a queue?',
                'Show the D-queue after insertRear 4, insertFront 7, insertRear 9, deleteFront.',
              ]}
            />
          )}
        </div>
      )}

      {!video && (
        <DemoFooter
          hint={hintText}
          canBack={!(slide === 0 && step === 0)}
          canNext={!(slide === SLIDES.length - 1 && step >= curMax)}
          showAuto={slide === 1}
          autoPlay={autoPlay}
          onToggleAuto={() => {
            if (autoPlay) setAutoPlay(false)
            else {
              if (step >= curMax) setSteps((p) => ({ ...p, [1]: 0 }))
              setAutoPlay(true)
            }
          }}
          onBack={() => {
            setAutoPlay(false)
            goBack()
          }}
          onNext={() => {
            setAutoPlay(false)
            goNext()
          }}
        />
      )}

      <AskModal
        open={askOpen}
        value={askInput}
        err={askErr}
        helpText="Allowed: insertRear num, insertFront num, deleteFront, deleteRear (max 12 steps)."
        onChange={(v) => {
          setAskInput(v)
          setAskErr('')
        }}
        onClose={() => setAskOpen(false)}
        onSubmit={() => {
          const v = askInput.trim()
          try {
            simulateDQ(v)
            setNumStr(v)
            setSteps((p) => ({ ...p, [1]: 0 }))
            setAskOpen(false)
          } catch (err) {
            setAskErr(err instanceof Error ? err.message : 'Invalid input.')
          }
        }}
      />
    </div>
  )
}
