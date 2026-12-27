import { useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Circle,
  FileStack,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Search,
  Star,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react'
import {
  arrivals,
  chapters,
  firstOut,
  lastOut,
  register,
  slot,
  story,
  target,
  updated,
  type Beat,
} from './dataStory'
import { useDataPlayer } from './useDataPlayer'
import { phase, InkRing, Pulse, Connector, Token, ChoiceCheck } from './motion'
import './dataVideo.css'

type Pose = { beat: Beat; t: number }

function Notebook({ beat, t }: Pose) {
  const raw = beat.view === 'marks',
    key = beat.view === 'key'
  const ink = phase(t, 1200, 750)
  return (
    <div className="dv-split">
      <div className="dv-book">
        <div className="dv-bookhead">
          <span>
            <BookOpen /> Class register
          </span>
          <span>Marks</span>
        </div>
        {register.map(({ id, name, mark }, i) => {
          const reveal = phase(t, 250 + i * 480, 520)
          const showName = key ? 1 : raw ? 0 : reveal
          return (
            <div className="dv-entry" key={id}>
              {key && (
                <span className="dv-id" style={{ opacity: reveal }}>
                  {id}
                </span>
              )}
              {!raw && (
                <strong
                  style={{ opacity: showName, transform: 'translateX(' + (1 - showName) * 12 + 'px)' }}
                >
                  {name}
                </strong>
              )}
              <i style={{ transform: 'scaleX(' + showName + ')' }} />
              <span className="dv-mark" style={{ opacity: raw ? reveal : 1 }}>
                {mark}
                {i === slot && !key && <InkRing p={ink} color={raw ? '#cd6423' : '#078765'} />}
              </span>
            </div>
          )
        })}
        {raw && t < 1900 && (
          <Pencil
            className="dv-pen"
            style={{ top: 23 + 50 * phase(t, 420, 1150) + '%', opacity: 1 - phase(t, 1550, 350) }}
          />
        )}
      </div>
      <div className="dv-note">
        <div className="dv-label">{raw ? 'Raw data' : key ? 'Record key' : 'Information'}</div>
        <div className="dv-answer">
          {raw ? (
            '91 → ?'
          ) : key ? (
            'S2 → Asha'
          ) : (
            <span style={{ opacity: phase(t, 770, 630) }}>Asha scored 91</span>
          )}
        </div>
        <div>
          {raw
            ? 'The marks are here. Whose marks are they?'
            : key
              ? 'An ID identifies one student. Each row holds their details.'
              : 'The values stayed the same. Now each mark belongs to a student.'}
        </div>
      </div>
    </div>
  )
}

function Papers({ t }: { t: number }) {
  return (
    <div className="dv-split">
      <div className="dv-papers" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => {
          const spread = phase(t, i * 85, 850)
          return (
            <div
              key={i}
              style={{
                transform:
                  'translate(' +
                  ((i % 4) - 1.5) * 85 * spread +
                  '%,' +
                  (Math.floor(i / 4) - 1) * 77 * spread +
                  '%) rotate(' +
                  (((i * 31) % 45) - 22) * spread +
                  'deg)',
              }}
            >
              <FileStack />
            </div>
          )
        })}
        <Search
          style={{
            left: 8 + 60 * phase(t, 1600, 1800) + '%',
            top: 6 + 36 * phase(t, 1700, 1800) + '%',
          }}
        />
      </div>
      <div className="dv-note">
        <div className="dv-label">Worst case</div>
        <div className="dv-answer">5,000 checks</div>What if the record is last, or missing altogether?
      </div>
    </div>
  )
}

function Records({ beat, t, pick }: Pose & { pick: (index: number) => void }) {
  const [hint, setHint] = useState('')
  const practice = beat.view === 'locate'
  const { check } = beat
  const edit = beat.view === 'edit',
    changed = edit && t >= 1200
  const cursor = check?.index ?? slot
  const travel = phase(t, 0, 650)
  return (
    <div className="dv-trace">
      <div className="dv-line">
        <span>{check ? 'Find ID ' + target.id : 'Known index [' + slot + ']'}</span>
        <code>{beat.code}</code>
      </div>
      <div className="dv-array">
        {register.map((r, i) => {
          const focus = !practice && cursor === i
          const good = focus && (!check || check.match)
          return (
            <div className={'dv-card ' + (good ? 'dv-ok' : focus ? 'dv-test' : '')} key={r.id}>
              {practice && (
                <button
                  className="dv-pick"
                  aria-label={'Choose ' + r.name + ' at index ' + i}
                  onClick={() => {
                    if (i !== slot)
                      setHint(r.id + ' belongs to ' + r.name + '. Try S2 at index ' + slot + '.')
                    pick(i)
                  }}
                />
              )}
              <small>Index [{i}]</small>
              <span>
                <span className="dv-id">{r.id}</span> {r.name}
              </span>
              <strong>
                {changed && focus ? (
                  <>
                    <s>{r.mark}</s> <Pulse p={phase(t, 1200, 580)}>{updated[i].mark}</Pulse>
                  </>
                ) : (
                  r.mark
                )}
              </strong>
              <small>
                {check
                  ? focus
                    ? good
                      ? '✓ Match'
                      : '× Different ID'
                    : i < cursor
                      ? 'Checked'
                      : 'Unchecked'
                  : practice
                    ? 'Select'
                    : focus
                      ? changed
                        ? '✓ Corrected'
                        : 'Marks field'
                      : 'Unchanged'}
              </small>
            </div>
          )
        })}
        {!practice && (
          <div
            aria-hidden="true"
            className="dv-cursor"
            style={{
              left: ((cursor + 0.5 - (check && cursor ? 1 - travel : 0)) * 100) / register.length + '%',
            }}
          >
            <ArrowDown />
          </div>
        )}
      </div>
      <div className="dv-result" role="status">
        {practice
          ? hint || 'Select Asha’s record to correct her mark.'
          : check
            ? check.checks +
              (check.checks === 1 ? ' check' : ' checks') +
              '  ·  ' +
              (check.match ? 'Found S2 at index ' + slot : 'S1 ≠ S2. Continue →')
            : changed
              ? '91 → 95   ·   Same ID, same index'
              : 'S2 is still at index 1'}
      </div>
    </div>
  )
}

function Structures({ beat, t }: Pose) {
  if (beat.view === 'tree')
    return (
      <div className="dv-tree">
        <div className="dv-tree-compact">
          <b>College</b>
          <div style={{ opacity: phase(t, 500, 600) }}>
            <strong>↳ Computing</strong>Programming · Networks
          </div>
          <div style={{ opacity: phase(t, 1300, 600) }}>
            <strong>↳ Science</strong>Biology · Physics
          </div>
        </div>
        <svg
          viewBox="0 0 600 212"
          role="img"
          aria-label="College has two departments. Computing offers Programming and Networks. Science offers Biology and Physics."
        >
          {[
            ['College'],
            ['Computing', 'Science'],
            ['Programming', 'Networks', 'Biology', 'Physics'],
          ].map((row, i) => (
            <g key={i}>
              {row.map((name, k) => {
                const x = (600 * (k + 0.5)) / row.length,
                  y = 26 + 80 * i,
                  a = phase(t, 900 * i + 130 * k, 640)
                const parent = (600 * (Math.floor(k / 2) + 0.5)) / (row.length / 2)
                return (
                  <g key={name}>
                    {i > 0 && (
                      <Connector
                        from={{ x: parent, y: y - 60 }}
                        to={{ x, y: y - 20 }}
                        color="#81dbcf"
                        p={a}
                      />
                    )}
                    <Token
                      at={{ x, y }}
                      label={name}
                      width={138}
                      height={40}
                      size={15}
                      fill={['#ffcf83', '#9eead6', '#e8f3ff'][i]}
                      opacity={i === 0 ? 1 : a}
                    />
                  </g>
                )
              })}
            </g>
          ))}
        </svg>
      </div>
    )
  const exit = beat.view === 'remove' ? phase(t, 700, 1150) : 0
  return (
    <div className="dv-compare">
      {[false, true].map((stack) => {
        const out = stack ? lastOut : firstOut
        return (
          <div key={String(stack)} className="dv-lane">
            <div className="dv-label">{stack ? 'Stack' : 'Queue'}</div>
            <div className={stack ? 'dv-stack' : 'dv-queue'}>
              {arrivals.map((v, i) => {
                const show = beat.view === 'predict' ? phase(t, i * 530, 500) : 1
                const move = v === out ? exit : 0
                return (
                  <span
                    className={move ? 'dv-moving' : ''}
                    key={v}
                    style={{
                      opacity: show,
                      transform:
                        'translate(' +
                        (stack ? move * 135 : (1 - show) * 75 - move * 30) +
                        '%,' +
                        (stack ? -(1 - show) * 60 : -move * 95) +
                        '%)',
                    }}
                  >
                    {v}
                  </span>
                )
              })}
            </div>
            <strong>
              {exit === 1
                ? out + ' leaves first'
                : stack
                  ? 'Last in, first out'
                  : 'First in, first out'}
            </strong>
          </div>
        )
      })}
    </div>
  )
}

function Quiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState('')
  return (
    <div className="dv-quiz">
      <div className="dv-drawing">
        <Circle />
        <ArrowRight />
        {answer === 'Stack' ? <Undo2 /> : <Star />}
      </div>
      <ChoiceCheck
        label="Choose the Undo structure"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="Which rule would leave the circle on the board?"
        choices={[
          {
            id: 'Queue',
            label: 'Queue',
            correct: false,
            feedback: 'A queue would remove the circle first. Which rule takes the newest item?',
          },
          {
            id: 'Stack',
            label: 'Stack',
            correct: true,
            feedback: 'Correct! The star was added last. Undo removes it first, leaving the circle.',
          },
          {
            id: 'Tree',
            label: 'Tree',
            correct: false,
            feedback: 'A tree shows relationships. Try a rule based on the order of actions.',
          },
        ]}
      />
    </div>
  )
}

export function SlideExplainerVideo() {
  const p = useDataPlayer()
  const { beat, step, time: t, playing, go } = p
  const chapter = chapters.indexOf(beat.chapter)
  const previous = () => go(step - 1, false),
    next = () => go(step + 1, false)
  return (
    <div
      className="dv"
      role="region"
      aria-label="Data — Explanatory Video"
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
      <div className="dv-stage">
        <div className="dv-top">
          <span className="dv-label">
            Data <span> / Worked example</span>
          </span>
          <span>
            {chapter + 1} of {chapters.length} · {beat.chapter}
          </span>
        </div>
        <h2>{beat.question}</h2>
        <div className="dv-scene">
          {beat.view === 'quiz' ? (
            <Quiz
              stop={() => {
                if (playing) p.toggle()
              }}
            />
          ) : beat.view === 'scale' ? (
            <Papers t={t} />
          ) : beat.code ? (
            <Records
              key={beat.view}
              beat={beat}
              t={t}
              pick={(index) => {
                if (index === slot) go(step + 1, playing)
                else if (playing) p.toggle()
              }}
            />
          ) : beat.chapter === 'Structures' ? (
            <Structures beat={beat} t={t} />
          ) : (
            <Notebook beat={beat} t={t} />
          )}
        </div>
        <div className="dv-caption" aria-live="polite">
          {beat.text}
        </div>
      </div>
      <div className="dv-controls">
        <button
          className="dv-play"
          aria-label={playing ? 'Pause video' : p.finished ? 'Replay video' : 'Play video'}
          onClick={p.toggle}
        >
          {playing ? <Pause /> : p.finished ? <RotateCcw /> : <Play />}
          {playing ? 'Pause' : p.finished ? 'Replay' : 'Play'}
        </button>
        <button aria-label="Previous cue" title="Previous cue" disabled={!step} onClick={previous}>
          <ChevronLeft />
        </button>
        <button
          aria-label="Next cue"
          title="Next cue"
          disabled={step === story.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + story.length + ' · ' + beat.question}
          min={0}
          max={story.length - 1}
          value={step}
          onChange={(e) => go(Number(e.target.value), false)}
        />
        <button title="Replay from start" aria-label="Replay from start" onClick={() => go(0, true)}>
          <RotateCcw />
        </button>
        <button
          title={p.voice ? 'Mute narration' : 'Enable English narration'}
          aria-label="English voice"
          aria-pressed={p.voice}
          onClick={() => p.setVoice(!p.voice)}
        >
          {p.voice && !p.unavailable ? <Volume2 /> : <VolumeX />}
          <span>{!p.voice ? 'Muted' : p.unavailable ? 'No voice' : 'Voice'}</span>
        </button>
        <select
          aria-label="Video speed"
          value={p.speed}
          onChange={(e) => p.setSpeed(Number(e.target.value))}
        >
          {[0.5, 1, 1.5, 2].map((n) => (
            <option key={n} value={n}>
              {n}×
            </option>
          ))}
        </select>
      </div>
      <div className="dv-chapters" role="group" aria-label="Video chapters">
        {chapters.map((c) => (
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
