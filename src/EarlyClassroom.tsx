import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { DemoFooter, DemoHeader, ProgramView } from './lessonPrimitives'
import { sections, UnitBoard, type SourceLesson, type SourceSlide } from './UnitBoard'
import { boardNavigation } from './boardNavigation'
import { lessonSequence, VIDEO } from './lessonSequence'
import { useStoryPlayer } from './useDataPlayer'
import { RecordExercise } from './RecordExercise'
import terms from './unit1Board/1.json'
import { PointersDemo } from './PointersDemo'
import Pointers from './unit1Board/2.json'
import { DynamicMemoryDemo } from './DynamicMemoryDemo'
import DynamicMemory from './unit1Board/2-memory.json'
import { StackArrayDemo } from './StackArrayDemo'
import StackArray from './unit1Board/3.json'
import { StackLinkedDemo } from './StackLinkedDemo'
import StackLinked from './unit1Board/4.json'
import { ExpressionsDemo } from './ExpressionsDemo'
import Expressions from './unit1Board/5.json'
import { QueueArrayDemo } from './QueueArrayDemo'
import QueueArray from './unit1Board/6.json'
import { QueueLinkedDemo } from './QueueLinkedDemo'
import QueueLinked from './unit1Board/6-linked.json'
import { CircularQueueDemo } from './CircularQueueDemo'
import CircularQueue from './unit1Board/7.json'
import './earlyClassroom.css'

const lessons = [
  [{ title: 'Basic terminology', source: terms, Live: undefined }],
  [
    { title: 'Pointers', source: Pointers, Live: PointersDemo },
    { title: 'Dynamic memory', source: DynamicMemory, Live: DynamicMemoryDemo },
  ],
  [{ title: 'Stack using array', source: StackArray, Live: StackArrayDemo }],
  [{ title: 'Stack using linked list', source: StackLinked, Live: StackLinkedDemo }],
  [{ title: 'Infix, prefix and postfix', source: Expressions, Live: ExpressionsDemo }],
  [
    { title: 'Queue using array', source: QueueArray, Live: QueueArrayDemo },
    { title: 'Queue using linked list', source: QueueLinked, Live: QueueLinkedDemo },
  ],
  [{ title: 'Circular queue', source: CircularQueue, Live: CircularQueueDemo }],
]

const questions = [
  [
    'If two students swap seats, which field still identifies each student?',
    'The student ID travels with the record. The seat index stays in place.',
    'Swap the records in Practice. What changed besides the index?',
  ],
  [
    'If p points to a and you write *p = 7, does p change?',
    'The value of a becomes 7. The address stored in p stays the same.',
    'Try 12 instead. What would you print with p and with *p?',
  ],
  [
    'After two pushes on an empty stack, what is top?',
    'The first push uses index 0. The second uses 1, so top is 1 and the count is 2.',
    'Pop once in Play. How do you get the count from top?',
  ],
  [
    'Which link do you need before freeing the top node?',
    'Save the next pointer while the node is still valid. It will become the new top.',
    'Pop the only node in Play. What must top contain now?',
  ],
  [
    'In postfix 82-, which operand comes off first?',
    '2 comes off first. It is the right operand, so the result is 8 minus 2.',
    'Try 28- in Solve postfix. Why does the sign change?',
  ],
  [
    'After enqueueing 4 and 9, which value leaves first?',
    '4 leaves from the front. The rear still holds 9.',
    'Remove 9 as well in Play. How do you recognise the empty queue?',
  ],
  [
    'With four slots and rear at 3, which slot is checked next?',
    'The next index is (3 + 1) % 4 = 0. Check front before writing there.',
    'Move front to 0. Why would another insertion now fail?',
  ],
]
const memory = [
  'Does malloc initialise each integer to zero?',
  'No. Write a value before reading it. calloc fills the allocated bytes with zeros.',
  'Double the requested count. How many bytes do you need now?',
]
const linked = [
  'What happens to rear when the only node leaves?',
  'Both front and rear become NULL. No pointer should refer to the freed node.',
  'Enqueue 8 in the empty queue. Where do both pointers point?',
]

type Props = { topic: number; isFullscreen: boolean; onToggleFullscreen: () => void }
export function EarlyClassroom(props: Props) {
  const [part, setPart] = useState(0)
  return <Lesson key={part} {...props} part={part} choose={setPart} />
}

function Lesson({
  topic,
  part,
  choose,
  isFullscreen,
  onToggleFullscreen,
}: Props & { part: number; choose: (n: number) => void }) {
  const options = lessons[topic - 1]
  const { title, Live } = options[part]
  const source: SourceLesson = options[part].source
  const slides = lessonSequence(sections(source), false)
  if (topic === 1) slides.splice(slides.length - 1, 0, { n: 'Practice', max: 0, id: -2 })
  const [page, setPage] = useState(0)
  const [progress, setProgress] = useState<Record<number, number>>({})
  const { id, max } = slides[page]
  const step = progress[id] ?? 0
  const section = source.slides[id]
  const live = !!section?.frames || section?.name === 'Play'
  const video = id === VIDEO
  const [predict, explain, exit] = part ? (topic === 2 ? memory : linked) : questions[topic - 1]
  function move(d: number) {
    if (step + d >= 0 && step + d <= max) setProgress({ ...progress, [id]: step + d })
    else if (slides[page + d]) setPage(page + d)
  }
  useEffect(() => {
    if (live || video) return
    function key(e: KeyboardEvent) {
      if (ignore(e)) return
      if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault()
        move(e.key === 'ArrowLeft' ? -1 : 1)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <div className="bt-demo dq early">
      <DemoHeader
        title={options.length > 1 ? (topic === 2 ? 'Memory' : 'Queue') : title}
        slides={slides}
        slide={page}
        onSelectSlide={setPage}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
      >
        {options.length > 1 && (
          <select aria-label="Lesson part" value={part} onChange={(e) => choose(+e.target.value)}>
            {options.map((o, i) => (
              <option key={o.title} value={i}>
                {o.title}
              </option>
            ))}
          </select>
        )}
      </DemoHeader>
      {Live && (
        <Live
          active={live}
          index={live ? id : 0}
          select={(next) => {
            const dest = typeof next === 'function' ? next(id) : next
            setPage(dest === 0 ? 1 : dest + 1)
          }}
        />
      )}
      {video && <Film source={source} />}
      {!live && !video && (
        <div className="bt-stage" key={id} ref={boardNavigation}>
          {id === -2 ? (
            <RecordExercise is3D={false} />
          ) : section.program ? (
            <Program section={section} />
          ) : (
            <UnitBoard source={source} slide={id} step={step} />
          )}
          {id === 0 && step === max && (
            <details className="early-question">
              <summary>Predict · {predict}</summary>
              {explain}
            </details>
          )}
          {section?.name === 'Exam' && step === max && <p className="early-question">{exit}</p>}
        </div>
      )}
      {!live && (
        <DemoFooter
          hint={
            step < max ? section.hints[step] || 'Next step' : slides[page + 1]?.n || 'End of lesson'
          }
          canBack={page > 0 || step > 0}
          canNext={step < max || page < slides.length - 1}
          onBack={() => move(-1)}
          onNext={() => move(1)}
        />
      )}
    </div>
  )
}

function ignore(e: KeyboardEvent) {
  return (
    e.defaultPrevented ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    (e.target instanceof Element &&
      !!e.target.closest('button,input,select,textarea,summary,[contenteditable]')) ||
    !!document.querySelector('main.is-blank-board,dialog[open],[aria-modal=true]')
  )
}

function Program({ section }: { section: SourceSlide }) {
  const [copied, setCopied] = useState(false)
  return (
    <ProgramView
      program={section.program!}
      output={section.output ?? ''}
      copied={copied}
      onCopy={async () => {
        try {
          await navigator.clipboard.writeText(section.program!)
          setCopied(true)
        } catch {
          setCopied(false)
        }
      }}
    />
  )
}

function Film({ source }: { source: SourceLesson }) {
  const worked = source.slides.filter((s) => s.frames?.length)
  const chapters = worked.length ? worked : source.slides.filter((s) => s.narration?.length)
  const [chapter, choose] = useState(
    Math.max(
      0,
      chapters.findIndex((s) => s.name === 'Numerical'),
    ),
  )
  return (
    <div className="bt-stage early-film">
      <Playback key={chapter} source={source} slide={source.slides.indexOf(chapters[chapter])}>
        {chapters.length > 1 && (
          <select aria-label="Video chapter" value={chapter} onChange={(e) => choose(+e.target.value)}>
            {chapters.map((s, i) => (
              <option key={s.name} value={i}>
                {s.name}
              </option>
            ))}
          </select>
        )}
      </Playback>
    </div>
  )
}

export function TerminologyVideo({slide}:{slide:number}) {
  return <div className="dq early terminology-video">
    <div className="bt-stage early-film">
      <Playback key={slide} source={terms} slide={slide}>{null}</Playback>
    </div>
  </div>
}

const FilmBoard = memo(UnitBoard)

function Playback({
  source,
  slide,
  children,
}: {
  source: SourceLesson
  slide: number
  children: React.ReactNode
}) {
  const section = source.slides[slide]
  const beats = useMemo(
    () =>
      (section.frames ?? section.narration!).map((frame, i, all) => ({
        view: i === all.length - 1 ? 'quiz' : 'board',
        text: typeof frame === 'string' ? frame : [frame.say, frame.calc].filter(Boolean).join(' '),
      })),
    [section],
  )
  const p = useStoryPlayer(beats, (b) => Math.max(3000, b.text.split(/\s+/).length * 390))
  const frame = section.frames?.[p.step]
  const stage = useRef<HTMLDivElement>(null)
  const positions = useRef(new Map<string, DOMRect>())
  useLayoutEffect(() => {
    const previous = positions.current
    const next = new Map<string, DOMRect>()
    stage.current?.querySelectorAll<SVGElement>('[data-id]').forEach((el) => {
      const id = el.dataset.id!
      const box = el.getBoundingClientRect()
      next.set(id, box)
      if (!p.playing || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const old = previous.get(id)
      el.animate(
        [
          old ? { translate: old.x - box.x + 'px ' + (old.y - box.y) + 'px' } : { opacity: 0 },
          { translate: '0px 0px', opacity: 1 },
        ],
        { duration: 450 / p.speed, easing: 'ease-out' },
      )
    })
    positions.current = next
  }, [p.step, p.playing, p.speed])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (ignore(e)) return
      if (e.key === ' ') p.toggle()
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
        p.go(p.step + (e.key === 'ArrowLeft' ? -1 : 1), false)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <>
      <div className="early-scene" ref={stage}>
        <FilmBoard source={source} slide={slide} step={p.step} diagram={frame?.figure} />
        {frame && (
          <div key={p.step} className="early-caption" aria-live="polite">
            {frame.lines?.length > 0 && <pre>{frame.lines.join('\n')}</pre>}
            <div>{frame.say}</div>
            <strong>{frame.calc}</strong>
          </div>
        )}
      </div>
      <div className="early-controls" role="group" aria-label="Video playback">
        {children}
        <button className="bt-btn" onClick={p.toggle}>
          {p.playing ? 'Pause' : p.finished ? 'Replay' : 'Play'}
        </button>
        <button className="bt-btn" disabled={!p.step} onClick={() => p.go(p.step - 1, false)}>
          Previous step
        </button>
        <input
          type="range"
          aria-label="Video step"
          min={1}
          max={beats.length}
          value={p.step + 1}
          onChange={(e) => p.go(+e.target.value - 1, false)}
        />
        <span>
          {p.step + 1} / {beats.length}
        </span>
        <button
          className="bt-btn"
          disabled={p.step === beats.length - 1}
          onClick={() => p.go(p.step + 1, false)}
        >
          Next step
        </button>
        <select aria-label="Speed" value={p.speed} onChange={(e) => p.setSpeed(+e.target.value)}>
          {[0.75, 1, 1.1, 1.25, 1.5, 2].map((s) => (
            <option key={s} value={s}>
              {s}×
            </option>
          ))}
        </select>
        <button className="bt-btn" aria-pressed={p.voice} onClick={() => p.setVoice(!p.voice)}>
          {p.voice ? (p.unavailable ? 'Captions only' : 'Mute') : 'Narrate'}
        </button>
      </div>
    </>
  )
}
