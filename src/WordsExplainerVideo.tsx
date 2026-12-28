import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { useState } from 'react'
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileStack,
  KeyRound,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react'
import {
  duplicateRegister,
  registerRecords,
  wordsChapters,
  wordsDuration,
  wordsStory,
  type WordsBeat,
} from './wordsStory'
import { useStoryPlayer } from './useDataPlayer'
import { ChoiceCheck, Connector, InkRing, Pulse, phase } from './motion'
import './dataVideo.css'

type Pose = { beat: WordsBeat; t: number }

function WordsTableScene({ beat, t }: Pose) {
  const rows = beat.view === 'duplicate' ? duplicateRegister : registerRecords
  const focus = phase(t, 240, 580)
  const ink = phase(t, 720, 650)
  const colHighlight = beat.view === 'field' ? phase(t, 360, 550) : 0

  const noteTitle =
    beat.view === 'item'
      ? 'Data item'
      : beat.view === 'field'
        ? 'Field (attribute)'
        : beat.view === 'record'
          ? 'Record & entity'
          : beat.view === 'file'
            ? 'File'
            : 'Primary key'

  const noteAnswer =
    beat.view === 'item'
      ? '91 → 1 value'
      : beat.view === 'field'
        ? 'Marks → 1 column'
        : beat.view === 'record'
          ? 'Row 2 → Asha'
          : beat.view === 'file'
            ? '3 records → 1 file'
            : 'Roll 2 → 1 match'

  const noteDetail =
    beat.view === 'item'
      ? 'Each individual value in the register is a single data item.'
      : beat.view === 'field'
        ? 'One vertical column stores the same property for every student.'
        : beat.view === 'record'
          ? 'One horizontal row groups all fields of one student (the entity).'
          : beat.view === 'file'
            ? 'All related student records together form a file.'
            : 'Name = "Asha" matches 2 rows (Roll 2 and Roll 4). Only Roll is unique.'

  return (
    <div className="dv-split">
      <div className={`dv-book dv-wbook${beat.view === 'file' ? ' is-file' : ''}`}>
        <div className="dv-bookhead">
          <span>
            {beat.view === 'file' ? <FileStack /> : <BookOpen />}
            {beat.view === 'file' ? 'Student file' : 'Class register'}
          </span>
          <span className={beat.view === 'field' ? 'dv-wcol-badge' : ''}>
            {beat.view === 'field' ? <Pulse p={colHighlight}>Marks ↓</Pulse> : 'Roll · Name · Marks'}
          </span>
        </div>

        <div className="dv-wrows" role="table" aria-label="Student register">
          {rows.map((r, i) => {
            const reveal = phase(t, 160 + i * 240, 480)
            const isRow2 = r.roll === 2
            const isRecord = beat.view === 'record' && isRow2
            const isDupName = beat.view === 'duplicate' && r.name === 'Asha'
            const isKey = beat.view === 'duplicate' && isRow2

            return (
              <div
                key={r.roll}
                role="row"
                className={
                  'dv-entry dv-wentry' +
                  (isRecord ? ' is-row' : '') +
                  (beat.view === 'file' ? ' is-file-row' : '')
                }
                style={{
                  opacity: reveal,
                  transform: `translateY(${(1 - reveal) * 8}px)`,
                }}
              >
                <span
                  role="cell"
                  className={'dv-id dv-wroll' + (isKey ? ' is-key' : '')}
                >
                  {r.roll}
                  {isKey && <InkRing p={ink} color="#078765" />}
                </span>

                <strong role="cell" className={'dv-wname' + (isDupName ? ' is-dup' : '')}>
                  {r.name}
                  {isDupName && <InkRing p={ink} color="#cd6423" />}
                </strong>

                <i />

                <span
                  role="cell"
                  className={'dv-mark dv-wmark' + (beat.view === 'field' ? ' is-col' : '')}
                >
                  {r.marks}
                  {beat.view === 'item' && isRow2 && <InkRing p={ink} color="#cd6423" />}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="dv-note" style={{ opacity: Math.max(0.25, focus) }}>
        <div className="dv-label">{noteTitle}</div>
        <div className="dv-answer">{noteAnswer}</div>
        <div>{noteDetail}</div>
      </div>
    </div>
  )
}

function SplitItemsScene({ t }: { t: number }) {
  const split = phase(t, 420, 680)
  const ring = phase(t, 240, 600)

  return (
    <div className="dv-tree">
      <div className="dv-tree-compact">
        <div>
          <strong>Elementary item · 91</strong>
          Cannot be divided into smaller fields
        </div>
        <div style={{ opacity: Math.max(0.35, split) }}>
          <strong>Group item · Asha Verma</strong>
          Splits into First: <b>Asha</b> · Last: <b>Verma</b>
        </div>
      </div>

      <svg
        viewBox="0 0 640 205"
        className="dv-wsvg"
        role="img"
        aria-label="91 is an elementary item that cannot split. Asha Verma is a group item that splits into Asha and Verma."
      >
        {/* Left: Elementary item */}
        <text x="145" y="26" textAnchor="middle" className="dv-wsvg-cap">
          ELEMENTARY ITEM
        </text>
        <g transform="translate(80, 56)">
          <rect width="130" height="58" rx="11" fill="#fffbed" stroke="#bccbda" strokeWidth="2" />
          <text x="65" y="38" textAnchor="middle" className="dv-wsvg-val">
            91
          </text>
        </g>
        <g transform="translate(85, 52)">
          <InkRing p={ring} color="#79e5ca" />
        </g>
        <text x="145" y="146" textAnchor="middle" className="dv-wsvg-sub">
          Indivisible — stays one value
        </text>

        {/* Divider */}
        <line x1="300" y1="22" x2="300" y2="184" stroke="#466079" strokeDasharray="5 5" />

        {/* Right: Group item */}
        <text x="470" y="26" textAnchor="middle" className="dv-wsvg-cap">
          GROUP ITEM
        </text>
        <rect x="385" y="42" width="170" height="44" rx="10" fill="#fffbed" stroke="#8ee2ff" strokeWidth="2" />
        <text x="470" y="71" textAnchor="middle" className="dv-wsvg-val">
          Asha Verma
        </text>

        <Connector from={{ x: 440, y: 86 }} to={{ x: 395, y: 126 }} p={split} color="#79e5ca" />
        <Connector from={{ x: 500, y: 86 }} to={{ x: 545, y: 126 }} p={split} color="#79e5ca" />

        <g style={{ opacity: split }}>
          <rect x="330" y="128" width="130" height="44" rx="9" fill="#e4f0ff" />
          <text x="395" y="156" textAnchor="middle" className="dv-wsvg-part">
            First: Asha
          </text>
          <rect x="480" y="128" width="130" height="44" rx="9" fill="#e4f0ff" />
          <text x="545" y="156" textAnchor="middle" className="dv-wsvg-part">
            Last: Verma
          </text>
        </g>
      </svg>
    </div>
  )
}

function WordsQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState('')
  return (
    <div className="dv-quiz">
      <div className="dv-drawing dv-wquiz-preview">
        <KeyRound />
        <span>Roll 2 · Asha · 91</span>
        <span aria-hidden="true">|</span>
        <span>Roll 4 · Asha · 91</span>
      </div>
      <ChoiceCheck
        label="Choose the primary key field"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="Two students are both named Asha and both scored 91. Which field still finds one exact record?"
        choices={[
          {
            id: 'Roll',
            label: 'Roll',
            correct: true,
            feedback: 'Correct! Roll numbers never repeat, so Roll always identifies one exact record.',
          },
          {
            id: 'Name',
            label: 'Name',
            correct: false,
            feedback: 'Both Roll 2 and Roll 4 are named Asha. Try a field that never repeats.',
          },
          {
            id: 'Marks',
            label: 'Marks',
            correct: false,
            feedback: 'Both students scored 91. Which field is unique to each student?',
          },
        ]}
      />
    </div>
  )
}

export function WordsExplainerVideo() {
  const p = useStoryPlayer(wordsStory, wordsDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false),
    next = () => go(step + 1, false)

  return (
    <div
      className="dv"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Words — Explanatory Video"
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
      <VideoStage toggle={p.toggle}>
        <div className="dv-top">
          <span className="dv-label">
            Words <span> / Worked example</span>
          </span>
        </div>
        <h2>{beat.question}</h2>
        <div className="dv-scene">
          {beat.view === 'quiz' ? (
            <WordsQuiz
              stop={() => {
                if (playing) p.toggle()
              }}
            />
          ) : beat.view === 'split' ? (
            <SplitItemsScene t={t} />
          ) : (
            <WordsTableScene beat={beat} t={t} />
          )}
        </div>
      </VideoStage>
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
          disabled={step === wordsStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + wordsStory.length + ' · ' + beat.question}
          min={0}
          max={wordsStory.length - 1}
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
          {[0.5, 1, 1.1, 1.5, 2].map((n) => (
            <option key={n} value={n}>
              {n}×
            </option>
          ))}
        </select>
      </div>
      <div className="dv-chapters" role="group" aria-label="Video chapters">
        {wordsChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                wordsStory.findIndex((b) => b.chapter === c),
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
