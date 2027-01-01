import { VideoTransport } from '../../../VideoTransport'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChoiceCheck, phase } from '../../../motion'
import { VideoStage } from '../../../VideoStage'
import { useVideoControls } from '../../../useVideoControls'
import { useStoryPlayer } from '../../../useDataPlayer'
import { simulateLMachine, type LFrame } from '../../../lessonPrimitives'
import type { SourceLesson } from './UnitBoard'
import { Links } from '../../../TraceWorkshop'
import { DQ_CODE } from './queues/deque/dequeTrace'
import { DequeVisual } from './queues/deque/DequeVisual'
import { simulateDQ, worked } from './queues/deque/DequeVideo'
import { ideaScenes, WorkScene, type Topic } from './listScenes'
import '../../../classFilm.css'

type Machine = Omit<Parameters<typeof simulateLMachine>[0], 'input'>
type Beat = {
  chapter: string
  question: string
  text: string
  view: 'lesson' | 'quiz' | 'call'
  draw: (time: number) => ReactNode
}
type Check = [string, string, string, string]
type Plan = { input: string; questions: string[]; time: Check; output: Check }
const plans: Record<Topic, Plan> = {
  8: {
    input: worked + ', deleteFront',
    questions: [
      'Where do both ends start?',
      'Which end moves for 20?',
      'How can 5 come before 10?',
      'Is there a free box after inserting 2?',
      'Can 30 enter a full deque?',
      'Which value leaves from the rear?',
      'Which value is now at the front?',
      'What does the extra deleteFront print?',
    ],
    time: [
      'If MAX doubles, how many boxes does one successful insert write?',
      'One',
      'MAX boxes',
      'The index changes and one assignment stores x. No element shifts.',
    ],
    output: [
      'After printing 20, 2 and 5, what remains?',
      '10',
      'An empty deque',
      'The last call removes 5. Both indices now point to 10.',
    ],
  },
  9: {
    input: 'insert A 3, insert B 1, insert C 2, insert D 2, delete, delete, delete, delete',
    questions: [
      'Who arrives first?',
      'Why does B pass A?',
      'Where does rank 2 fit?',
      'Can D pass another rank 2?',
      'Which rank comes out first?',
      'Who wins the tie?',
      'Which rank 2 remains?',
      'Who leaves last?',
    ],
    time: [
      'Which arrival can make us walk the whole sorted queue?',
      'One that belongs at the rear',
      'One that outranks the front',
      'To reach the rear we follow successive next links. A new front needs no walk.',
    ],
    output: [
      'If D had rank 1, who would come immediately after B?',
      'D',
      'C',
      'B arrived first at rank 1. D would join behind B and before rank 2.',
    ],
  },
  10: {
    input:
      'begin 20, begin 10, end 40, after 20 30, show, find 30, reverse, show, first, value 20, value 99, show',
    questions: [
      'What does head store first?',
      'Where does 10 point?',
      'How do we reach the end?',
      'How do we keep 40 connected?',
      'What is the order from head?',
      'Which position holds 30?',
      'What must we save before changing next?',
      'What does display print after reversal?',
      'Which node becomes head?',
      'How do we bypass 20?',
      'What tells us 99 is missing?',
      'Which two nodes remain?',
    ],
    time: [
      'With only head, which insertion can require a walk?',
      'At the end',
      'At the beginning',
      'The last node is found by following next until NULL.',
    ],
    output: [
      'Why does search(30) print [3]?',
      '30 is the third node',
      '30 is stored at address 3',
      'This search counts positions from 1. The address is a separate number.',
    ],
  },
  11: {
    input: 'begin 20, begin 10, end 30, show, value 20, value 99, show',
    questions: [
      'What is on either side of 20?',
      'Where does 10 enter?',
      'How does head->prev find the end?',
      'Does display print the count?',
      'What joins 10 and 30?',
      'What stops the search for 99?',
      'How many data nodes are left?',
    ],
    time: [
      'Why can we read the count in constant time?',
      'H stores it',
      'We visit every node',
      'Each successful change updates the field in H.',
    ],
    output: [
      'Why is the final count 2?',
      'Only 20 was removed',
      'Both delete calls reduced the count',
      'The search for 99 returns before the decrement.',
    ],
  },
  12: {
    input: 'begin 20, begin 10, end 30, show, first, show, first, first, first',
    questions: [
      'How does 20 close a circle by itself?',
      'Which link leads to 10?',
      'Which node becomes last?',
      'When has display made one lap?',
      'Where does 30 point now?',
      'Which two values print?',
      'What does the only remaining node point to?',
      'When does last become NULL?',
      'Why does the final call print Empty?',
    ],
    time: [
      'With last available, how many links lead to the first item?',
      'One',
      'All n links',
      'Read last->next once for a nonempty ring.',
    ],
    output: [
      'Which call prints Empty?',
      'The deletion after the last item was removed',
      'The deletion that removed 30',
      'Removing 30 succeeds. The following call finds last equal to NULL.',
    ],
  },
  13: {
    input: 'begin 30, begin 10, after 10 20, show, value 20, value 10, value 99, show',
    questions: [
      'Which fields of 30 are NULL?',
      'Why does 30 need a new prev?',
      'How does 20 join both neighbours?',
      'Why is 30 printed twice?',
      'Which two links bypass 20?',
      'What is the new head?',
      'Does a failed search change the list?',
      'How many times will 30 print?',
    ],
    time: [
      'Given the address of a middle node, how many neighbour fields change on removal?',
      'Two',
      'All n fields',
      'Its predecessor changes next and its successor changes prev. Finding the node by value can take longer.',
    ],
    output: [
      'Why does the final display print 30 twice?',
      'It visits 30 in each direction',
      'Two nodes hold 30',
      'The sole node is both the first and the last.',
    ],
  },
}
function Question({ check }: { check: Check }) {
  const [answer, choose] = useState('')
  const [question, right, wrong, why] = check
  const answers = [right, wrong].sort((a, b) => a.localeCompare(b, 'en'))
  return (
    <ChoiceCheck
      prompt={question}
      label="Try it"
      selected={answer}
      onChoose={choose}
      choices={answers.map((label) => ({ id: label, label, correct: label === right, feedback: why }))}
    />
  )
}
function quiz(check: Check): Beat {
  return {
    view: 'quiz',
    chapter: 'Try it',
    question: 'Try it',
    text: check[0],
    draw: () => <Question check={check} />,
  }
}
function program(topic: Topic, source: SourceLesson, machine?: Machine): Beat[] {
  const { input, questions, output } = plans[topic]
  const listing = source.slides.find((s) => s.program)!
  const calls = listing
    .program!.split('int main')[1]
    .split('{')[1]
    .split(';')
    .map((x) => x.trim())
    .filter((x) => x && !x.startsWith('return') && x !== 'create()')
  const beats: Beat[] = []
  const add = (index: number, call: string, say: string, draw: Beat['draw']) => {
    beats.push({
      view: 'call',
      chapter: String(index + 1),
      question: questions[index],
      text: say,
      draw: (t) => (
        <>
          {draw(t)}
          <code className="film-line">{call};</code>
        </>
      ),
    })
  }
  if (machine) {
    const run = simulateLMachine({ ...machine, input })
    let before = run.before
    if (topic === 11)
      beats.push({
        view: 'lesson',
        chapter: 'H',
        question: 'What does create() do?',
        text: 'Create H with count zero. Both links point to H itself.',
        draw: (t) => (
          <>
            <Links from={run.before} to={run.before} p={1} singleRow />
            <code className="film-line" style={{ opacity: phase(t, 100, 600) }}>
              create();
            </code>
          </>
        ),
      })
    run.parsed.forEach((_, i) => {
      const frames = run.frames.filter((f) => f.opIdx === i)
      const last = frames.at(-1)!
      const start = before
      const caption = last.calc && /Output|position/i.test(last.calc) ? last.calc : last.say
      add(i, calls[i], caption, (t) => {
        const progress = phase(t, 180, Math.min(3900, frames.length * 740)) * frames.length
        const k = Math.min(Math.floor(progress), frames.length - 1)
        const frame: LFrame = frames[k]
        return (
          <>
            <Links
              from={frames[k - 1]?.state ?? start}
              to={frame.state}
              singleRow={frames.every(
                (f) => f.fn === 'display' || f.fn === 'search' || f.fn === 'reverse',
              )}
              p={Math.min(1, (progress - k) * 1.6)}
            />
            <div className="film-active">
              {frame.hot.map((n) => machine.code[frame.fn].split('\n')[n]?.trim()).join(' ')}
            </div>
            <div className="film-caption">{k === frames.length - 1 ? caption : frame.say}</div>
          </>
        )
      })
      before = last.state
    })
    if (topic === 11)
      beats.push({
        view: 'lesson',
        chapter: 'Count',
        question: 'Do we need to walk the list again?',
        text: 'Read the count directly from the header.',
        draw: () => (
          <>
            <Links from={before} to={before} p={1} singleRow />
            <code className="film-line">{calls.at(-1)};</code>
          </>
        ),
      })
  } else {
    const run = simulateDQ(input)
    questions.forEach((_, i) => {
      const frames = run.frames.filter((f) => f.opIdx === i)
      const last = frames.at(-1)!
      add(i, calls[i], last.say, (t) => {
        const progress = phase(t, 180, frames.length * 740) * frames.length
        const k = Math.min(Math.floor(progress), frames.length - 1)
        const f = frames[k]
        return (
          <>
            <DequeVisual frame={f} before={f.before} state={f.state} focus={f.focus} p={progress - k} />
            <div className="film-active">
              {f.hot.map((line) => DQ_CODE[f.fn].split('\n')[line].trim()).join(' ')}
            </div>
            <div className="film-caption">{f.say}</div>
          </>
        )
      })
    })
  }
  beats.push(
    {
      view: 'lesson',
      chapter: 'Output',
      question: 'What does main() print?',
      text: 'Read the results in the order the calls printed them. ' + listing.output,
      draw: () => <pre className="film-output">{listing.output}</pre>,
    },
    quiz(output),
  )
  return beats
}

function cellText(v: unknown): string {
  return Array.isArray(v) ? v.slice(2).map(cellText).join('') : String(v)
}
function timeStory(topic: Topic, source: SourceLesson, slide: number): Beat[] {
  const section = source.slides[slide]
  const beats: Beat[] = []
  function rows(v: unknown) {
    if (!Array.isArray(v)) return
    if (v[0] === 'tr' && v[1]['data-s'] !== undefined) {
      const step = Number(v[1]['data-s'])
      const [name, why, rawCost] = v.slice(2).map(cellText)
      const cost = topic === 8 && step === 4 ? 'O(MAX)' : rawCost
      const explanation =
        topic === 8 && step === 4 ? 'The array reserves MAX slots, even if only one is occupied.' : why
      beats.push({
        chapter: String(step),
        view: 'lesson',
        question: name + ' — what changes when the size doubles?',
        text: explanation,
        draw: (t) => <WorkScene topic={topic} index={step - 1} cost={cost} t={t} />,
      })
    } else v.slice(2).forEach(rows)
  }
  rows(section.states![0])
  return [...beats, quiz(plans[topic].time)]
}
export function ClassFilm({
  source,
  slide,
  topic,
  machine,
}: {
  source: SourceLesson
  slide: number
  topic: Topic
  machine?: Machine
}) {
  const name = source.slides[slide].name
  const [story] = useState<Beat[]>(() => {
    if (name === 'Program') return program(topic, source, machine)
    if (name === 'Time: code') return timeStory(topic, source, slide)
    const { scenes, check } = ideaScenes(topic)
    return [...scenes, quiz(check)]
  })
  return <StoryVideo story={story} name={name} />
}

export function StoryVideo({ story, name, recording }: {
  story: Beat[]
  name: string
  recording?: { lesson: number; video: number }
}) {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    panel.current?.focus({ preventScroll: true })
  }, [])
  const p = useStoryPlayer(
    story,
    (b) => Math.max(5600, b.text.split(' ').length * 385),
    Boolean(recording),
    recording,
  )
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)
  return (
    <div
      className="dv dv-pointer-stage class-film"
      {...useVideoControls(playing)}
      role="region"
      ref={panel}
      tabIndex={-1}
      aria-label={name + ' explainer'}
      data-no-board-tap=""
      lang="en"
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).closest('input,select')) return
        if (e.key === ' ' && !(e.target as HTMLElement).closest('button')) {
          e.preventDefault()
          p.toggle()
          return
        }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          if (e.key === 'ArrowLeft') previous()
          else next()
        }
      }}
    >
      <VideoStage toggle={p.toggle}>
        <h2>{beat.question}</h2>
        <div className="dv-scene">{beat.draw(t)}</div>
        {beat.view === 'lesson' && <div className="film-caption">{beat.text}</div>}
      </VideoStage>

      <VideoTransport player={p} count={story.length} label={beat.question} />
      <div className="dv-chapters" role="group" aria-label="Video chapters">
        {Array.from(new Set(story.map((b) => b.chapter))).map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                story.findIndex((b) => b.chapter === c),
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
