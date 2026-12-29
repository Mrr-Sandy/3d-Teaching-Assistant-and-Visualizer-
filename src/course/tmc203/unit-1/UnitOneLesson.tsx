import { useEffect, useMemo, useState } from 'react'
import { Playback } from '../../../Lesson'
import type { Board } from '../../../session'
import { examples, guides, trace, variants } from '.'
import { execute, type LessonDefinition } from '../../../courseCore'
import type { Snapshot } from '.'
import { PanelRightClose } from 'lucide-react'
import { UnitOneWorked } from './UnitOneWorked'
import './unitOne.css'
export interface LessonParts {
  values?: { items: number[]; set: (items: number[]) => void; marks: boolean }
  frame?: Snapshot
  previous?: Snapshot
  playback: React.ReactNode
  inspector: React.ReactNode
  pause: () => void
  step: (n: number) => void
  toggle: () => void
}

type Props = {
  topic: number
  nextTopic?: () => void
  queueVariant?: 'Array' | 'Linked'
  definition?: LessonDefinition
  board: Board
  save: (exercise: Board['exercise']) => void
  hide: () => void
  render: (parts: LessonParts) => React.ReactNode
}
export function UnitOneLesson({
  topic,
  nextTopic,
  queueVariant,
  board,
  save,
  hide,
  render,
  definition,
}: Props) {
  const choices: readonly string[] =
    definition?.modes ?? (queueVariant ? [queueVariant] : variants(topic))
  const guide = definition ? [definition.explanation, definition.cost, definition.hint] : guides[topic]
  const saved = board.exercise
  const variant = choices.includes(saved?.variant ?? '') ? saved!.variant : (choices[0] ?? '')
  const source = saved?.source ?? definition?.example ?? examples[topic]
  const [draft, edit] = useState(source)
  const [operand, setOperand] = useState(1)
  const [priority, setPriority] = useState(1)
  const actions =
    [
      ['mark'],
      ['alloc', 'read', 'write', 'free', 'fail'],
      ['push', 'pop', 'peek'],
      ['push', 'pop', 'peek'],
      ['A', 'B', 'C', '+', '-', '*', '/', '(', ')'],
      ['enqueue', 'dequeue', 'peek'],
      ['enqueue', 'dequeue', 'peek'],
      ['front', 'back', 'popfront', 'popback'],
      ['add', 'take', 'peek'],
      ['append', 'walk'],
      ['append', 'walk', 'reverse'],
      ['append', 'walk'],
      ['append', 'walk', 'reverse'],
      [],
    ][topic] ?? []
  function appendAction(action: string) {
    const takesValue = ['alloc', 'write', 'push', 'enqueue', 'front', 'back', 'append', 'add'].includes(
      action,
    )
    const token =
      topic === 0
        ? String(operand)
        : action + (takesValue ? ' ' + operand : '') + (action === 'add' ? ' ' + priority : '')
    const separator = topic === 0 ? ', ' : topic === 4 ? ' ' : '; '
    const next = draft.trim() ? draft.trim() + separator + token : token
    if (next.length > 400) {
      report('Use at most 400 characters per example.')
      return
    }
    run(false)
    edit(next)
    report('')
  }

  const [error, report] = useState('')
  const [running, run] = useState(false)
  const [workedOpen, setWorkedOpen] = useState(false)
  const [speed, setSpeed] = useState(1)

  const calculated = useMemo(() => {
    try {
      return {
        frames: definition ? execute(definition, source, variant) : trace(topic, source, variant),
        error: '',
      }
    } catch (e) {
      return { frames: [], error: (e as Error).message }
    }
  }, [topic, source, variant, definition])
  const frames = calculated.frames
  const pos = Math.min(saved?.step ?? 0, Math.max(0, frames.length - 1))
  const f = frames[pos]
  function move(step: number) {
    run(false)
    save({ source, variant, step })
  }
  useEffect(() => {
    if (!running) return
    if (pos >= frames.length - 1) {
      run(false)
      return
    }
    const timer = setTimeout(() => save({ source, variant, step: pos + 1 }), 1000 / speed)
    return () => clearTimeout(timer)
  }, [running, pos, frames.length, speed, source, variant, save])
  function apply(text: string, mode: string) {
    run(false)
    try {
      if (definition) execute(definition, text, mode)
      else trace(topic, text, mode)
      save({ source: text, variant: mode, step: 0 })
      edit(text)
      report('')
    } catch (e) {
      report((e as Error).message)
    }
  }

  function toggle() {
    if (!running && pos === frames.length - 1) move(0)
    run(!running)
  }
  const playback = f && (
    <Playback
      pos={pos}
      count={frames.length}
      move={move}
      play={toggle}
      playing={running}
      speed={speed}
      setSpeed={setSpeed}
    />
  )
  const inspector = (
    <aside className="course-inspector">
      <div className="panelhead">
        <strong>Visualization</strong>
        <button title="Collapse panel" onClick={hide}>
          <PanelRightClose />
        </button>
      </div>
      <div className="scroll">
        <section>
          {' '}
          {choices.length > 1 && (
            <label className="course-field">
              <span className="caption">Representation</span>
              <select
                value={variant}
                onChange={(e) => {
                  const mode = e.target.value
                  const example =
                    !definition && topic === 4
                      ? ({ Infix: examples[4], Prefix: '+ A * B C', Postfix: 'A B C * +' }[mode] ??
                        source)
                      : draft
                  apply(example, mode)
                }}
              >
                {choices.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          )}
          <label className="course-field">
            <span className="caption">Example</span>
            <textarea
              rows={2}
              aria-label="Example"
              value={draft}
              maxLength={400}
              onChange={(e) => {
                run(false)
                edit(e.target.value)
              }}
            />
          </label>
          <small>
            {guide[2]}{' '}
            {!definition && topic !== 0 && topic !== 4 ? 'Separate commands with a semicolon.' : ''}
          </small>
          <details className="unit-builder">
            <summary>Build by touch</summary>
            {definition && (
              <div className="unit-choices">
                <button
                  onClick={() => {
                    run(false)
                    edit(definition.example)
                  }}
                >
                  Original example
                </button>
                <button
                  onClick={() => {
                    run(false)
                    edit(definition.alternate)
                  }}
                >
                  Alternate example
                </button>
                {Array.from(
                  new Set(
                    ('0123456789 ABCDEF>:=!?~-, ' + definition.example + definition.alternate).split(
                      '',
                    ),
                  ),
                ).map((ch) => (
                  <button
                    key={ch}
                    aria-label={'Append ' + (ch === ' ' ? 'space' : ch)}
                    onClick={() => {
                      run(false)
                      edit((draft + ch).slice(0, 400))
                    }}
                  >
                    {ch === ' ' ? 'Space' : ch}
                  </button>
                ))}
                <button
                  onClick={() => {
                    run(false)
                    edit(draft.slice(0, -1))
                  }}
                >
                  Backspace
                </button>
              </div>
            )}
            {!definition && topic !== 4 && (
              <div className="unit-choices">
                <span>Value {operand}</span>
                <button
                  aria-label="Decrease value"
                  onClick={() => setOperand(Math.max(topic === 0 ? 0 : -999, operand - 1))}
                >
                  −
                </button>
                <button
                  aria-label="Increase value"
                  onClick={() => setOperand(Math.min(topic === 0 ? 100 : 999, operand + 1))}
                >
                  +
                </button>
              </div>
            )}
            {!definition && topic === 8 && (
              <div className="unit-choices">
                <span>Priority {priority}</span>
                <button
                  aria-label="Decrease priority"
                  onClick={() => setPriority(Math.max(-999, priority - 1))}
                >
                  −
                </button>
                <button
                  aria-label="Increase priority"
                  onClick={() => setPriority(Math.min(999, priority + 1))}
                >
                  +
                </button>
              </div>
            )}
            <div className="unit-choices">
              {!definition &&
                actions.map((action) => (
                  <button key={action} onClick={() => appendAction(action)}>
                    {action}
                  </button>
                ))}
              <button
                onClick={() => {
                  edit('')
                  run(false)
                  report('')
                }}
              >
                Clear input
              </button>
            </div>
          </details>
          <button className="run-example" onClick={() => apply(draft, variant)}>
            Run example
          </button>
          {(error || calculated.error) && <p role="alert">{error || calculated.error}</p>}
        </section>
        {!definition && f && (
          <details
            onToggle={(e) => {
              setWorkedOpen(e.currentTarget.open)
              if (e.currentTarget.open) run(false)
            }}
          >
            <summary>Worked solution</summary>
            {workedOpen && (
              <UnitOneWorked
                key={JSON.stringify([topic, source, variant])}
                topic={topic}
                source={source}
                mode={variant}
                onExample={apply}
              />
            )}
          </details>
        )}
      </div>
    </aside>
  )
  return render({
    values:
      (!definition && topic === 0 && pos === 0) ||
      (definition && ['bubble', 'insertion', 'selection', 'Quick', 'Merge'].includes(variant))
        ? {
            items: source.trim()
              ? source
                  .trim()
                  .split(/[\s,]+/)
                  .map(Number)
              : [],
            marks: !definition,
            set: (items) => apply(items.join(', '), variant),
          }
        : undefined,
    frame: f,
    previous: frames[pos - 1],
    playback,
    inspector,
    pause: () => run(false),
    toggle,
    step: (n) =>
      n > 0 && pos === frames.length - 1 && nextTopic
        ? nextTopic()
        : move(Math.max(0, Math.min(frames.length - 1, pos + n))),
  })
}
