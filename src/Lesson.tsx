import { useNextTopic } from './nextTopic'
import {
  ChevronDown,
  Minus,
  PanelRightClose,
  Pause,
  PenLine,
  Play,
  Plus,
  RotateCcw,
  Search,
  StepBack,
  StepForward,
  Shuffle,
} from 'lucide-react'
import {
  names,
  code,
  complexity,
  modes,
  mutates,
  indexing,
  indexMax,
  inserts,
  clamp,
  type Op,
} from './catalog'
import { type Board } from './session'
import { type Frame } from './algorithms'
import type { Change } from './Paper'

export function subtitle({ op, index, value, target }: Board) {
  switch (op) {
    case 'search':
      return (
        <>
          Find the first occurrence of <b>{target}</b>
        </>
      )
    case 'binary':
      return (
        <>
          Find <b>{target}</b> in a sorted copy
        </>
      )
    case 'traverse':
      return 'Visit each element in order'
    case 'create':
      return 'Allocate slots and initialize the array'
    case 'bubble':
      return 'Compare and swap adjacent values'
    case 'selection':
      return 'Select the smallest remaining value'
    case 'insertion':
      return 'Insert each value into the sorted prefix'
    case 'delete':
    case 'unlink':
      return 'Remove the value at index ' + index
    case 'insert':
    case 'node':
      return `Insert ${value} at index ${index}`
    case 'update':
      return `Set index ${index} to ${value}`
    case 'peek':
      return 'Read the next value without removing it'
    case 'push':
    case 'enqueue':
      return `Add ${value} to the structure`
    case 'pop':
    case 'dequeue':
      return 'Remove the next value'
    case 'walk':
      return 'Follow each link from the head'
    case 'dfs':
    case 'bfs':
      return 'Visit reachable nodes from index ' + index
    default:
      return code[op].join(' → ').replace(/enqueue root.+/, 'Visit one level at a time')
  }
}
export function Playback({
  pos,
  count,
  move,
  play,
  playing,
  speed,
  setSpeed,
}: {
  pos: number
  count: number
  move: (i: number) => void
  play: () => void
  playing: boolean
  speed: number
  setSpeed: (s: number) => void
}) {
  const nextTopic = useNextTopic()
  return (
    <div className="playback tray">
      <button title="Restart" onClick={() => move(0)}>
        <RotateCcw />
      </button>
      <button data-board-step="back" title="Previous step" disabled={!pos} onClick={() => move(pos - 1)}>
        <StepBack fill="currentColor" />
      </button>
      <button className="play" title={playing ? 'Pause' : 'Play'} onClick={play} disabled={count < 2}>
        {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
      </button>
      <button data-board-step="next" title={pos === count - 1 && nextTopic ? "Next topic" : "Next step"} disabled={pos === count - 1 && !nextTopic} onClick={() => pos === count - 1 ? nextTopic?.() : move(pos + 1)}>
        <StepForward fill="currentColor" />
      </button>
      <div className="timeline">
        <div style={{ width: (count === 1 ? 100 : (pos * 100) / (count - 1)) + '%' }} />
        {Array.from(
          { length: Math.min(count, 11) },
          (_, i) => i / Math.max(1, Math.min(count - 1, 10)),
        ).map((n) => (
          <i
            key={n}
            style={{ left: n * 100 + '%' }}
            className={n <= pos / Math.max(1, count - 1) ? 'done' : ''}
          />
        ))}
        <input
          aria-label="Playback timeline"
          type="range"
          value={pos}
          min={0}
          max={count - 1}
          onChange={(e) => move(+e.target.value)}
        />
      </div>
      <span>
        {pos + 1} / {count}
      </span>
      <label className="speed">
        {speed}× <ChevronDown />
        <select
          aria-label="Playback speed"
          value={speed}
          onChange={(e) => {
            setSpeed(+e.target.value)
            e.currentTarget.blur()
          }}
        >
          {[0.25, 0.5, 1, 1.5, 2, 3].map((x) => (
            <option key={x} value={x}>
              {x}×
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
function NumberField({
  label,
  value,
  update,
  min = -999,
  max = 999,
}: {
  label: string
  value: number
  update: (v: number) => void
  min?: number
  max?: number
}) {
  return (
    <div className="row">
      {label}
      <div className="number">
        <button title={'Decrease ' + label} disabled={value <= min} onClick={() => update(value - 1)}>
          <Minus />
        </button>
        <input
          type="number"
          aria-label={label}
          key={value}
          defaultValue={value}
          min={min}
          max={max}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
          }}
          onBlur={(e) => {
            const input = e.currentTarget
            if (
              input.validity.valid &&
              Number.isInteger(input.valueAsNumber) &&
              input.valueAsNumber !== value
            )
              update(input.valueAsNumber)
            else input.value = String(value)
          }}
        />
        <button title={'Increase ' + label} disabled={value >= max} onClick={() => update(value + 1)}>
          <Plus />
        </button>
      </div>
    </div>
  )
}
type Props = {
  b: Board
  steps: Frame[]
  pos: number
  change: Change
  editData: () => void
  hide: () => void
  stop: () => void
}
export function Inspector({ b, steps, change, editData, hide, stop }: Props) {
  const { op, model, enabled } = b,
    last = steps.at(-1)!,
    search = ['search', 'binary'].includes(op)
  const [time, space] = complexity(op)
  const update = (p: Partial<Board>) => {
    stop()
    change({ pos: 0, ...p })
  }
  const label = model === 'Arrays' ? 'Array' : model === 'Linked lists' ? 'List' : model.slice(0, -1)
  function randomPreset(count = 5) {
    const s = new Set<number>()
    while (s.size < count) s.add(1 + Math.floor(Math.random() * 98))
    update({ a: [...s] })
  }
  return (
    <aside>
      <div className="panelhead">
        <strong>Visualization</strong>
        <button
          title="Toggle visualization"
          role="switch"
          aria-checked={enabled}
          className="switch"
          disabled={model === 'Notes'}
          onClick={() => {
            stop()
            change({ enabled: !enabled }, false)
          }}
        >
          <i />
        </button>
        <button title="Collapse panel" onClick={hide}>
          <PanelRightClose />
        </button>
      </div>
      {!enabled ? (
        <section>
          {model === 'Notes'
            ? 'This topic has a writing board.'
            : 'Turn on visualization to resume the model.'}
        </section>
      ) : (
        <div className="scroll">
          <section>
            <label className="caption">Operation</label>
            <div className="dropdown">
              {search && <Search />}
              {names[op]}
              <ChevronDown />
              <select
                value={op}
                aria-label="Operation"
                onChange={(e) => {
                  e.currentTarget.blur()
                  update({
                    op: e.target.value as Op,
                    index: clamp(b.index, 0, indexMax({ ...b, op: e.target.value as Op })),
                  })
                }}
              >
                {modes[model].map((o) => (
                  <option key={o} value={o}>
                    {names[o]}
                  </option>
                ))}
              </select>
            </div>
            {['Trees', 'Linked lists'].includes(model) && (
              <label className="row">
                <input
                  type="checkbox"
                  checked={b.variant}
                  onChange={() => update({ variant: !b.variant })}
                />
                {model === 'Trees' ? 'Binary search tree' : 'Doubly linked list'}
              </label>
            )}
            {search && (
              <NumberField
                label="Target value"
                value={b.target}
                update={(target) => update({ target })}
              />
            )}
            {indexing.includes(op) && (
              <NumberField
                label={model === 'Graphs' ? 'Start index' : 'Index'}
                min={0}
                max={indexMax(b)}
                value={Math.min(b.index, indexMax(b))}
                update={(index) => update({ index })}
              />
            )}
            {(inserts.includes(op) || op === 'update') && (
              <NumberField label="Value" value={b.value} update={(value) => update({ value })} />
            )}
            {mutates.includes(op) && (
              <button
                className="apply"
                disabled={last.failed}
                onClick={() =>
                  update({
                    a: last.a as number[],
                    index: Math.min(b.index, Math.max(0, last.a.length - 1)),
                    op: model === 'Arrays' ? 'traverse' : model === 'Linked lists' ? 'walk' : 'peek',
                  })
                }
              >
                Apply result
              </button>
            )}
          </section>
          <section>
            <div className="row">
              <span className="caption">{label} data</span>
              <button className="edit" title="Edit data" onClick={editData}>
                <PenLine /> Edit
              </button>
            </div>
            <div className="values">
              <button title="Edit starting values" onClick={editData}>
                {b.a.length ? b.a.join(',  ') : 'Empty'}
              </button>
              <button
                title="Shuffle values"
                disabled={b.a.length < 2}
                onClick={() => {
                  const a = b.a.slice()
                  for (let i = a.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1))
                    ;[a[i], a[j]] = [a[j], a[i]]
                  }
                  update({ a })
                }}
              >
                <Shuffle />
              </button>
            </div>
          </section>
          {model === 'Arrays' && (
            <section>
              <span className="caption">Quick test cases</span>
              <div className="preset-chips">
                <button
                  title="Best case (already sorted)"
                  onClick={() => update({ a: [2, 4, 6, 8, 10] })}
                >
                  Sorted
                </button>
                <button
                  title="Worst case (reverse sorted)"
                  onClick={() => update({ a: [9, 7, 5, 3, 1] })}
                >
                  Reversed
                </button>
                <button
                  title="Generate 5 random values"
                  onClick={() => randomPreset(5)}
                >
                  Random 5
                </button>
                <button
                  title="Nearly sorted array"
                  onClick={() => update({ a: [1, 3, 2, 5, 4] })}
                >
                  Nearly sorted
                </button>
              </div>
            </section>
          )}
          <section>
            <div className="caption">Display</div>
            <div className="checks">
              <label>
                <input
                  type="checkbox"
                  checked={b.indices}
                  onChange={() => change({ indices: !b.indices }, false)}
                />
                Indices
              </label>
              {model === 'Arrays' && (
                <label>
                  <input
                    type="checkbox"
                    checked={b.addresses}
                    onChange={() => change({ addresses: !b.addresses }, false)}
                  />
                  Memory addresses
                </label>
              )}
            </div>
            <div className="cost-inline">
              <span>
                Time <code>{time}</code>
              </span>
              <span>
                Space <code>{space}</code>
              </span>
            </div>
          </section>
        </div>
      )}
    </aside>
  )
}
