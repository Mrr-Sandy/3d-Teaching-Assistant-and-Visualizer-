import { UnitBoard, lessonFrames, sections, nextHint } from './UnitBoard'
import source from './unit1Board/8.json'
import { lessonSequence, VIDEO } from './lessonSequence'
import { boardNavigation } from './boardNavigation'
import { useEffect, useMemo, useState } from 'react'
import {
  AskModal,
  DemoFooter,
  DemoHeader,
  ProgramView,
  CodeBox,
  RingFig,
  parseOps,
} from './lessonPrimitives'
import { ChoiceCheck } from './motion'
import { DQ_CODE, DQ_SPEC, FULL_PROG, empty, trace, type Operation, type DQFrame } from './dequeTrace'
import { DequeVideo, pair, worked, simulateDQ } from './DequeVideo'
import { Caption, Instruction, ManualVisual } from './DequeVisual'
import './deque.css'

const SLIDES = sections(source)

const sequence = lessonSequence(SLIDES, false)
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
}: {
  isFullscreen: boolean
  onToggleFullscreen: () => void
}) {
  const [page, setPage] = useState(0)
  const slide = sequence[page].id
  const video = slide === VIDEO
  const [steps, setSteps] = useState<Record<number, number>>({})
  const [autoPlay, setAutoPlay] = useState(false)
  const [copied, setCopied] = useState(false)

  const [numStr, setNumStr] = useState(worked)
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

  const numSim = useMemo(() => {
    const sim = simulateDQ(numStr)
    return {
      ...sim,
      frames: lessonFrames(
        source.slides[1],
        numStr,
        sim.frames,
        (frame) => frame.stage === 'write' || frame.stage === 'return',
      ),
    }
  }, [numStr])
  const curMax = slide === 1 ? numSim.frames.length : sequence[page].max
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
        else if (page < sequence.length - 1) setPage((s) => s + 1)
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        setAutoPlay(false)
        if (step > 0) setSteps((p) => ({ ...p, [slide]: Math.max(0, (p[slide] ?? 0) - 1) }))
        else if (page > 0) setPage((s) => s - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [askOpen, video, page, slide, step, curMax])

  const goNext = () => {
    if (step < curMax) setSteps((p) => ({ ...p, [slide]: (p[slide] ?? 0) + 1 }))
    else if (page < sequence.length - 1) setPage((s) => s + 1)
  }
  const goBack = () => {
    if (step > 0) setSteps((p) => ({ ...p, [slide]: Math.max(0, (p[slide] ?? 0) - 1) }))
    else if (page > 0) setPage((s) => s - 1)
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
  const originalCode =
    slide === 1 &&
    numStr === source.slides[1].input &&
    numSim.frames.length === source.slides[1].hints.length
      ? source.slides[1].notes?.[step].code
      : undefined
  const numerical = runNumFrame?.state ?? empty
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
      ? nextHint(
          source,
          slide,
          step,
          numSim.frames[step]?.opIdx !== runNumFrame?.opIdx ? numSim.frames[step]?.command : undefined,
        )
      : page < sequence.length - 1
        ? `Next: ${sequence[page + 1].n}`
        : 'End of D-queue'

  return (
    <div className="bt-demo dq">
      <DemoHeader
        title="D-queue"
        slides={sequence}
        slide={page}
        onSelectSlide={(idx) => {
          setAutoPlay(false)
          setPage(idx)
        }}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
      />

      {video ? (
        <DequeVideo
          next={goNext}
          close={() => {
            setPage(0)
            requestAnimationFrame(() =>
              document.querySelector<HTMLButtonElement>('.dq .bt-tab[aria-selected="true"]')?.focus(),
            )
          }}
        />
      ) : (
        <div key={slide} ref={boardNavigation} className="bt-stage">
          <UnitBoard source={source} slide={slide} step={step} />
          {slide === 3 && step === 1 && (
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
                    feedback: 'Yes. Slot 3 comes before 0. Step through the formula to see why.',
                  },
                ]}
              />
            </div>
          )}
          {slide === 0 && (step === 3 || step === 4) && (
            <button
              className="bt-btn main"
              onClick={() => {
                setMode(step - 2)
                setPage(sequence.findIndex((s) => s.id === 2))
              }}
            >
              Try {modes[step - 2].toLowerCase()} mode
            </button>
          )}
          {slide === 4 && (
            <details data-no-board-tap="">
              <summary>Compare two calls</summary>
              <LineCost step={step} />
            </details>
          )}
          {slide === 5 && (
            <details data-no-board-tap="">
              <summary>Count array accesses</summary>
              <Cost step={step} />
            </details>
          )}
          {slide === 1 && (
            <>
              <div className="dq-bar">
                <b>MAX = 4:</b>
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
              <div className="bt-run-grid">
                <div className="bt-run-left">
                  <div className="dq-caption">
                    <strong className="bt-say">{runNumFrame?.say ?? 'front = -1 means empty.'}</strong>
                    <span className="bt-calc">{runNumFrame?.calc}</span>
                  </div>
                  <div className="deque-log">
                    <RingFig
                      v={numerical.slots.map((slot) => slot?.value ?? '')}
                      f={numerical.front}
                      r={numerical.rear}
                      cls={runNumFrame && runNumFrame.focus >= 0 ? { [runNumFrame.focus]: 'g' } : {}}
                    />
                    <div className="bt-log">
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
                    </div>
                  </div>
                </div>
                <div className="bt-run-right">
                  <span className="bt-tag">C code, written as it runs</span>
                  {originalCode ? (
                    <CodeBox
                      code={originalCode.text}
                      hot={originalCode.hot}
                      seen={new Set(originalCode.seen)}
                      note={originalCode.note}
                    />
                  ) : (
                    <Instruction
                      frame={runNumFrame ?? undefined}
                      seen={step === curMax ? undefined : runSeen}
                    />
                  )}
                </div>
              </div>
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

          {slide === 6 && (
            <>
              <p>
                Delete prints an error on underflow. A returned −1 alone is ambiguous because −1 is also
                valid data.
              </p>
              <ProgramView
                program={source.slides[6].program ?? FULL_PROG}
                output={'Overflow\n20 2 5'}
                copied={copied}
                onCopy={() => {
                  navigator.clipboard?.writeText(source.slides[6].program ?? FULL_PROG).then(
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
