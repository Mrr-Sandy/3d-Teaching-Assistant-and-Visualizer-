import { useEffect, useState } from 'react'
import { examples, guides, trace, variants, type Snapshot } from './unitOne'
import { DigitMarker } from './DigitMarker'
import './unitOneWorked.css'

const views = ['One step', 'Dry run', 'Play', 'Time complexity', 'By code', 'Master theorem'] as const
type View = (typeof views)[number]
const questions = [
  'Which field belongs to this student?',
  'What address does p hold, and can we read through it?',
  'Which slot will top identify?',
  'Where should the new node point before top moves?',
  'Which operator joins these two operands?',
  'Where does the next item enter, and which item leaves first?',
  'Which physical slot follows the last slot?',
  'Which end moves for this operation?',
  'Where does this item belong when priorities tie?',
  'What will the next pointer contain?',
  'When does the traversal reach its boundary?',
  'How do we recognize a complete lap?',
  'Which link takes us back towards the head?',
]
function cost(topic: number, frames: Snapshot[], variant: string) {
  const count = (s: string) => frames.filter((f) => f.instruction.startsWith(s)).length
  const visits = count('visit node'),
    writes = count('write slot'),
    reads = count('read slot, clear'),
    links = count('link new node')
  if (topic === 0) {
    const n = count('read records')
    return [
      `Read one marks field per record: ${n} records × 1 read = ${n} reads.`,
      'For n records, n reads give Θ(n). Reading a known slot needs one indexed access.',
      'records[i].marks',
    ]
  }
  if (topic === 1)
    return [
      `${frames.length - 1} memory commands were attempted. Inspect the guard before reading a cell that may have been freed.`,
      'Each simulated command checks or changes one pointer and at most one heap cell. k commands take Θ(k) in this model.',
      'if (p) read *p',
    ]
  if (topic === 4) {
    const leaves = count('read operand'),
      joins = count('join operator')
    return [
      `${leaves} operands + ${joins} operators = ${leaves + joins} expression-tree nodes.`,
      'The parser consumes each token once. Each traversal visits every node once. Node storage and the worst-case stack grow linearly.',
      'join operator(left, right)',
    ]
  }
  if (topic === 8) {
    const cmp = count('while current.priority') + count('if current.priority')
    return [
      `${links} insertions used ${cmp} comparisons between priorities. Equal priorities advance past earlier arrivals.`,
      'In a list of n nodes an insertion can compare all n priorities. Removing the front needs a fixed number of pointer updates.',
      'while current.priority ≤ incoming.priority: advance',
    ]
  }
  if (topic >= 9)
    return [
      `${links} appends and ${visits} node visits in this example. Each visit reads one value and follows one link.`,
      topic === 11
        ? 'Count one lap: stop when the next node is the starting node. With n nodes there are n visits and one traversal pointer.'
        : topic === 10
          ? 'The header contributes one extra node. Stop at NULL or the sentinel. Visiting n data nodes takes Θ(n).'
          : 'Appending through tail changes a fixed number of links. Visiting n nodes takes n link steps and a single traversal pointer.',
      topic === 12 ? 'visit node; follow prev' : 'visit node; follow next',
    ]
  if (topic === 3 || (topic === 5 && variant === 'Linked'))
    return [
      `${links} new nodes linked; ${count('advance endpoint')} endpoint removals. No search is needed for either operation.`,
      'Each operation touches only the endpoint and its neighbor. n live nodes require Θ(n) storage.',
      'link new node and update endpoints',
    ]
  return [
    `${writes} successful slot writes and ${reads} removals. Count the work for one operation before adding the operations together.`,
    topic === 2
      ? 'top + 1 gives the write index in one addition. A push writes one slot and increases count. No loop depends on stack size.'
      : topic === 5
        ? 'front + count gives the next linear slot. Check the capacity boundary first. Each successful enqueue writes one value.'
        : 'One addition and a remainder give the wrapped index. One slot changes. Doubling capacity adds no loop to an end operation.',
    topic === 2 ? 'i = top + 1' : topic === 5 ? 'i = front + count' : 'i = (front + count) % capacity',
  ]
}
function StateCells({ cells, before }: { cells: string[]; before: string[] }) {
  return (
    <div className="worked-cells">
      {cells.map((value, i) => (
        <code key={i} className={value !== before[i] ? 'worked-change' : ''}>
          {value}
        </code>
      ))}
    </div>
  )
}
function Recurrence({ topic }: { topic: number }) {
  const [power, setPower] = useState(3)
  const n = 2 ** power
  const local =
    topic === 4
      ? 'Expression subtrees can have different sizes. Count the nodes in both subtrees: each node contributes one visit.'
      : topic === 0 || topic >= 8
        ? 'A scan consumes one item at a time. T(n) = T(n − 1) + 1 expands to T(0) + n, giving Θ(n) for a full scan.'
        : 'An endpoint or single-cell operation does a bounded amount of work. There is no recursive subproblem to solve.'
  return (
    <>
      <h3>Does this operation split into equal subproblems?</h3>
      <p>{local}</p>
      <details>
        <summary>Work through the divide-and-conquer rule</summary>
        <p>
          For T(n) = aT(n/b) + f(n), compare f(n) with n raised to log base b of a. Here a counts
          subproblems and b is their shrink factor.
        </p>
        <p>
          If f is polynomially smaller, the leaves dominate. If f = Θ(n<sup>logᵦ a</sup>), multiply that
          term by log n. If f is polynomially larger and a·f(n/b) ≤ c·f(n) eventually for some c &lt; 1,
          the root dominates.
        </p>
        <label>
          Example problem size{' '}
          <select value={power} onChange={(e) => setPower(+e.target.value)}>
            {[1, 2, 3, 4, 5].map((k) => (
              <option key={k} value={k}>
                {2 ** k}
              </option>
            ))}
          </select>
        </label>
        <p>
          For T(n) = 2T(n/2) + n, a = 2 and b = 2. The comparison term is n¹ = n. Each internal level
          does the same total work.
        </p>
        <ol>
          {Array.from({ length: power }, (_, i) => (
            <li key={i}>
              {2 ** i} subproblem(s) × {n / 2 ** i} units = {n}
            </li>
          ))}
        </ol>
        <p>
          {power} internal levels × {n} + {n} unit-cost leaves = {n * (power + 1)} units. In general, n
          log₂ n + n gives Θ(n log n).
        </p>
      </details>
    </>
  )
}
export function UnitOneWorked({
  topic,
  source,
  mode,
  onExample,
}: {
  topic: number
  source?: string
  mode?: string
  onExample?: (text: string, mode: string) => void
}) {
  const choices = variants(topic)
  const [variant, setVariant] = useState(mode ?? choices[0] ?? '')
  const [draft, setDraft] = useState(source ?? (topic === 4 ? '2 + 3 * 4' : examples[topic]))
  const [frames, setFrames] = useState(() => trace(topic, draft, variant, true))
  const [view, setView] = useState<View>('One step'),
    [pos, setPos] = useState(0),
    [playing, setPlaying] = useState(false)
  const [error, setError] = useState(''),
    [reveal, setReveal] = useState(false),
    [answer, setAnswer] = useState(''),
    [feedback, setFeedback] = useState('')
  const [target, setTarget] = useState('prediction'),
    [token, setToken] = useState(0)
  const tokens = [...draft.matchAll(/(?<![\w])-?\d+\b/g)]
  const frame = frames[pos],
    prior = frames[pos - 1]
  const [numberWork, reason, code] = cost(topic, frames, variant)
  function select(i: number) {
    setPos(i)
    setReveal(false)
    setAnswer('')
    setFeedback('')
  }
  useEffect(() => {
    if (!playing) return
    if (pos === frames.length - 1) {
      setPlaying(false)
      return
    }
    const id = setTimeout(() => select(pos + 1), 1300)
    return () => clearTimeout(id)
  }, [playing, pos, frames.length])
  function run(text: string, v: string) {
    try {
      const next = trace(topic, text, v, true)
      onExample?.(text, v)
      setFrames(next)
      setVariant(v)
      setDraft(text)
      setError('')
      setPlaying(false)
      select(0)
      return true
    } catch (e) {
      setError((e as Error).message)
      return false
    }
  }
  function switchVariant(v: string) {
    const input =
      topic === 4
        ? ({ Infix: '2 + 3 * 4', Prefix: '+ 2 * 3 4', Postfix: '2 3 4 * +' }[v] ?? draft)
        : draft
    run(input, v)
  }
  const cell = frame.cells.find((v, i) => v !== prior?.cells[i]) ?? frame.cells[0] ?? frame.message
  const expected = cell.trim().split(/\s+/).at(-1) ?? cell
  function confirm() {
    if (target === 'prediction') {
      setFeedback(
        answer.trim() === expected
          ? 'Correct. ' + cell
          : 'Try again. Compare the previous state with the highlighted instruction.',
      )
      return
    }
    const match = tokens[token]
    if (!match || !/^[-]?\d+$/.test(answer.trim())) {
      setFeedback('Choose a starting number and enter an integer.')
      return
    }
    const start = match.index!,
      text = draft.slice(0, start) + answer.trim() + draft.slice(start + match[0].length)
    if (run(text, variant)) setFeedback('Confirmed. The dry run has been recalculated.')
  }
  return (
    <section className="unit-worked" aria-label="Worked solution">
      <h2>Worked solution</h2>
      <details>
        <summary>Change the example</summary>
        <label>
          Input{' '}
          <textarea
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value)
              setToken(0)
            }}
          />
        </label>
        <button onClick={() => run(draft, variant)}>Run example</button>
      </details>
      {choices.length > 0 && (
        <label>
          Representation{' '}
          <select value={variant} onChange={(e) => switchVariant(e.target.value)}>
            {choices.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      <nav aria-label="Worked solution views">
        {views.map((v) => (
          <button
            key={v}
            aria-pressed={view === v}
            onClick={() => {
              setView(v)
              setPlaying(false)
            }}
          >
            {v}
          </button>
        ))}
      </nav>
      {(['One step', 'Play', 'Dry run'] as View[]).includes(view) && (
        <>
          <small>
            Step {pos + 1} of {frames.length}
          </small>
          <h3>{view === 'One step' ? questions[topic] : frame.message}</h3>
          {view === 'One step' && prior && (
            <>
              <small>Before</small>
              <StateCells cells={prior.cells} before={prior.cells} />
            </>
          )}
          <p>
            <code>{frame.instruction}</code>
          </p>
          {view === 'One step' && !reveal ? (
            <button onClick={() => setReveal(true)}>Reveal this step</button>
          ) : (
            <div key={pos} className="worked-reveal">
              {view === 'One step' && <p>{frame.message}</p>}
              <StateCells cells={frame.cells} before={prior?.cells ?? []} />
            </div>
          )}
          <div className="worked-controls">
            <button
              disabled={!pos}
              onClick={() => {
                setPlaying(false)
                select(pos - 1)
              }}
            >
              Previous
            </button>
            {view === 'Play' && (
              <button
                onClick={() => {
                  if (pos === frames.length - 1) select(0)
                  setPlaying(!playing)
                }}
              >
                {playing ? 'Pause' : 'Play steps'}
              </button>
            )}
            <button
              disabled={pos === frames.length - 1}
              onClick={() => {
                setPlaying(false)
                select(pos + 1)
              }}
            >
              Next step
            </button>
          </div>
          {view === 'Dry run' && (
            <ol className="worked-history">
              {frames.map((f, i) => (
                <li key={i}>
                  <button aria-pressed={i === pos} onClick={() => select(i)}>
                    {f.message}
                  </button>
                  <code>{f.instruction}</code>
                  <StateCells cells={f.cells} before={frames[i - 1]?.cells ?? []} />
                </li>
              ))}
            </ol>
          )}
          <details>
            <summary>Teacher’s marker</summary>
            <select
              aria-label="Marker target"
              value={target}
              onChange={(e) => {
                setTarget(e.target.value)
                setFeedback('')
              }}
            >
              <option value="prediction">Check a step</option>
              {tokens.length > 0 && <option value="input">Change a starting number</option>}
            </select>
            {target === 'prediction' ? (
              <p>
                Complete the state entry: <code>{cell.slice(0, cell.length - expected.length)}___</code>
              </p>
            ) : (
              <label>
                Starting number{' '}
                <select value={token} onChange={(e) => setToken(+e.target.value)}>
                  {tokens.map((m, i) => (
                    <option key={i} value={i}>
                      {i + 1}. {m[0]}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <DigitMarker
              suggest={(s) => {
                setAnswer(s)
                setFeedback(
                  s
                    ? 'Check the suggested digit before confirming.'
                    : 'Unclear digit. Redraw it or type your answer.',
                )
              }}
            />
            <label>
              Your answer <input value={answer} onChange={(e) => setAnswer(e.target.value)} />
            </label>
            <button onClick={confirm}>Confirm answer</button>
            <p role="status">{feedback}</p>
          </details>
        </>
      )}
      {view === 'Time complexity' && (
        <>
          <h3>Count the work in this example</h3>
          <p>{numberWork}</p>
          <p>{reason}</p>
          <h3>Time and space</h3>
          <p>{guides[topic][1]}</p>
        </>
      )}
      {view === 'By code' && (
        <>
          <h3>Which lines do the work?</h3>
          <p>{reason}</p>
          <p>{numberWork}</p>
          <ol>
            {[...new Set(frames.map((f) => f.instruction))].map((line) => {
              const hits = frames.filter((f) => f.instruction === line)
              return (
                <li key={line}>
                  <code>{line}</code>
                  <p>
                    {hits.length} {hits.length === 1 ? 'execution' : 'executions'} in this trace.{' '}
                    {hits[0].message}
                  </p>
                </li>
              )
            })}
          </ol>
          <p>
            Look for <code>{code}</code> when tracing this operation. Counts above refer to teaching
            instructions, which can group several assignments.
          </p>
        </>
      )}
      {view === 'Master theorem' && <Recurrence topic={topic} />}
    </section>
  )
}
