import { DemoHeader, useClassSlides } from '../../ClassSlides'
import { UnitBoard, nextHint, sections, type SourceLesson } from '../../UnitBoard'
import source from '../../board-data/8.json'
import { boardNavigation } from '../../../../../boardNavigation'
import { useEffect, useMemo, useState } from 'react'
import { AskModal, CodeBox, DemoFooter, ProgramView, RingFig, parseOps } from '../../../../../lessonPrimitives'
import { DQ_CODE, DQ_SPEC, empty, trace, type DQState } from './dequeTrace'
import { Instruction } from './DequeVisual'
import './deque.css'

const lessonSource = source as unknown as SourceLesson
const SLIDES = sections(lessonSource)
const sequence = SLIDES.map((s, id) => ({ ...s, id }))

function seedDeleteState(): DQState {
  const ops = parseOps(DQ_SPEC, 'insertRear 2, insertRear 5, insertRear 10, insertRear 20')
  return trace(ops, empty).frames.at(-1)?.state ?? empty
}

export function DequeDemo({
  isFullscreen,
  onToggleFullscreen,
}: {
  isFullscreen: boolean
  onToggleFullscreen: () => void
  onSwitchToClassic: () => void
}) {
  const [page, setPage] = useState(0)
  const slide = sequence[page].id
  const section = lessonSource.slides[slide]
  const [steps, setSteps] = useState<Record<number, number>>({})
  const [autoPlay, setAutoPlay] = useState(false)
  const [copied, setCopied] = useState(false)

  const [customInputs, setCustomInputs] = useState<Record<number, string>>({})
  const [askOpen, setAskOpen] = useState(false)
  const [askInput, setAskInput] = useState('')
  const [askErr, setAskErr] = useState('')

  const customInput = customInputs[slide]
  const numSim = useMemo(() => {
    if (!customInput) return null
    const initState = section?.name === 'Delete' ? seedDeleteState() : empty
    const parsed = parseOps(DQ_SPEC, customInput)
    return { parsed, ...trace(parsed, initState), before: initState }
  }, [customInput, section?.name])

  const curMax = numSim ? numSim.frames.length : (SLIDES[slide]?.max ?? 0)
  const step = Math.min(steps[slide] ?? 0, curMax)

  useEffect(() => {
    if (!autoPlay || !numSim) return
    if (step >= curMax) {
      setAutoPlay(false)
      return
    }
    const id = setTimeout(() => {
      setSteps((p) => ({ ...p, [slide]: Math.min(curMax, (p[slide] ?? 0) + 1) }))
    }, 1800)
    return () => clearTimeout(id)
  }, [autoPlay, numSim, slide, step, curMax])

  const controls = useClassSlides(
    sequence,
    page,
    setPage,
    step,
    curMax,
    setSteps,
    () => setAutoPlay(false),
    askOpen,
  )
  const { goNext, goBack } = controls

  const runNumFrame = numSim && step > 0 ? numSim.frames[step - 1] : null
  const numerical = runNumFrame?.state ?? numSim?.before ?? empty
  const runSeen = useMemo(() => {
    const set = new Set<number>()
    if (!numSim) return set
    const fn = runNumFrame?.fn ?? 'insertRear'
    numSim.frames.slice(0, step).forEach((fr) => {
      if (fr.fn === fn) fr.hot.forEach((l) => set.add(l))
    })
    return set
  }, [numSim, step, runNumFrame])

  const hintText =
    step < curMax
      ? nextHint(
          lessonSource,
          slide,
          step,
          numSim && numSim.frames[step]?.opIdx !== runNumFrame?.opIdx
            ? numSim.frames[step]?.command
            : undefined,
        )
      : page < sequence.length - 1
        ? `Next: ${sequence[page + 1].n}`
        : 'End of D-queue'

  return (
    <div className="bt-demo dq" style={{ '--board-zoom': controls.boardZoom } as React.CSSProperties}>
      <DemoHeader
        title="D-queue"
        slides={sequence}
        slide={page}
        onSelectSlide={controls.select}
        controls={controls.shutter}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
      />

      <div key={slide} ref={boardNavigation} className="bt-body bt-stage">
        {!numSim && (
          <UnitBoard
            source={lessonSource}
            slide={slide}
            step={step}
            lessonNo={8}
            onAsk={
              section?.ask
                ? () => {
                    setAutoPlay(false)
                    setAskInput(customInput ?? section.ask?.value ?? section.defaultVal ?? '')
                    setAskErr('')
                    setAskOpen(true)
                  }
                : undefined
            }
          />
        )}

        {numSim && (
          <>
            <div className="dq-bar">
              <b>MAX = 4:</b>
              <button
                type="button"
                className="bt-btn"
                onClick={() => {
                  setAutoPlay(false)
                  setAskInput(customInput ?? section?.ask?.value ?? '')
                  setAskErr('')
                  setAskOpen(true)
                }}
              >
                Change question
              </button>
              <button
                type="button"
                className="bt-btn"
                onClick={() => {
                  setAutoPlay(false)
                  setCustomInputs((p) => {
                    const next = { ...p }
                    delete next[slide]
                    return next
                  })
                  setSteps((p) => ({ ...p, [slide]: 0 }))
                }}
              >
                Reset to lesson example
              </button>
              <div className="bt-ops-bar">
                {numSim.parsed.map((op, i) => (
                  <button
                    type="button"
                    key={i}
                    aria-pressed={i === runNumFrame?.opIdx}
                    onClick={() => {
                      setAutoPlay(false)
                      setSteps((p) => ({
                        ...p,
                        [slide]: numSim.frames.findIndex((f) => f.opIdx === i) + 1,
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
                {runNumFrame ? (
                  <Instruction frame={runNumFrame} seen={step === curMax ? undefined : runSeen} />
                ) : (
                  <CodeBox code={DQ_CODE.insertRear} seen={new Set()} hot={[]} note={{}} />
                )}
              </div>
            </div>
          </>
        )}

        {section?.program !== undefined && (
          <ProgramView
            program={section.program}
            output={section.output ?? ''}
            copied={copied}
            onCopy={() => {
              navigator.clipboard?.writeText(section.program ?? '').then(
                () => {
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1800)
                },
                () => {},
              )
            }}
          />
        )}
      </div>

      <DemoFooter
        hint={controls.hint ?? hintText}
        canBack={!(page === 0 && step === 0)}
        canNext={!(page === sequence.length - 1 && step >= curMax)}
        showAuto={!!numSim}
        autoPlay={autoPlay}
        onToggleAuto={() => {
          if (autoPlay) setAutoPlay(false)
          else {
            if (step >= curMax) setSteps((p) => ({ ...p, [slide]: 0 }))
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

      <AskModal
        open={askOpen}
        value={askInput}
        err={askErr}
        helpText={section?.ask?.help ?? 'Allowed: insertRear num, insertFront num, deleteFront, deleteRear.'}
        onChange={(v) => {
          setAskInput(v)
          setAskErr('')
        }}
        onClose={() => setAskOpen(false)}
        onSubmit={() => {
          const v = askInput.trim()
          if (!v || v === section?.ask?.value) {
            setCustomInputs((p) => {
              const next = { ...p }
              delete next[slide]
              return next
            })
            setSteps((p) => ({ ...p, [slide]: 0 }))
            setAskOpen(false)
            return
          }
          try {
            const initState = section?.name === 'Delete' ? seedDeleteState() : empty
            trace(parseOps(DQ_SPEC, v), initState)
            setCustomInputs((p) => ({ ...p, [slide]: v }))
            setSteps((p) => ({ ...p, [slide]: 0 }))
            setAskOpen(false)
          } catch (err) {
            setAskErr(err instanceof Error ? err.message : 'Invalid input.')
          }
        }}
      />
    </div>
  )
}
