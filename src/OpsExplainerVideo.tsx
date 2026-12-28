import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import {
  baseItems,
  deletedItems,
  insertedItems,
  leftSorted,
  mergedResult,
  opsChapters,
  opsDuration,
  opsStory,
  rightSorted,
  sortedItems,
  type OpsBeat,
} from './opsStory'
import { useStoryPlayer } from './useDataPlayer'
import { ChoiceCheck, MemoryRow, phase } from './motion'
import './dataVideo.css'

type Pose = { beat: OpsBeat; t: number }

function TraverseOrSearchScene({ beat, t }: Pose) {
  const isSearch = beat.view === 'search'
  const maxIdx = isSearch ? 2 : 3
  const stepProgress = phase(t, 250, isSearch ? 1800 : 2200)
  const activeIdx = Math.min(maxIdx, Math.floor(stepProgress * (maxIdx + 0.99)))
  const isFound = isSearch && activeIdx === 2

  return (
    <div className="dv-tree">
      <MemoryRow
        before={[...baseItems]}
        after={[...baseItems]}
        p={1}
        active={baseItems[activeIdx].id}
        cursor={{
          index: activeIdx,
          label: isSearch ? (isFound ? 'found 9' : 'check') : 'visit',
        }}
        label={
          isSearch
            ? `Search for 9 at index ${activeIdx}`
            : `Traverse item at index ${activeIdx}`
        }
      />
      <div className="dv-result" role="status">
        {isSearch
          ? isFound
            ? 'Found 9 at index 2 after 3 checks'
            : `Checking index ${activeIdx}: ${baseItems[activeIdx].label} ≠ 9`
          : `Visited ${activeIdx + 1} of ${baseItems.length} items`}
      </div>
    </div>
  )
}

function RowTransitionScene({ beat, t }: Pose) {
  const p = phase(t, 300, 750)
  if (beat.view === 'insert') {
    return (
      <MemoryRow
        before={[...baseItems]}
        after={[...insertedItems]}
        p={p}
        active="v8"
        cursor={{ index: 2, label: 'insert 8' }}
        label="Shift 9 and 5 right, then insert 8 at index 2"
      />
    )
  }
  if (beat.view === 'delete') {
    return (
      <MemoryRow
        before={[...baseItems]}
        after={[...deletedItems]}
        p={p}
        cursor={{ index: 2, label: 'delete 9' }}
        label="Delete 9 at index 2 and shift 5 left"
      />
    )
  }
  return (
    <MemoryRow
      before={[...baseItems]}
      after={[...sortedItems]}
      p={p}
      label="Sort [7, 3, 9, 5] into ascending order [3, 5, 7, 9]"
    />
  )
}

function MergeScene({ t }: { t: number }) {
  const reveal = phase(t, 320, 780)
  const count = Math.max(1, Math.round(reveal * mergedResult.length))

  return (
    <div className="dv-compare">
      <div className="dv-lane">
        <div className="dv-label">Two sorted inputs</div>
        <div className="dv-queue">
          {leftSorted.map((v) => (
            <span key={'l' + v}>{v}</span>
          ))}
          <small style={{ color: '#c2d2e6', fontWeight: 700 }}>+</small>
          {rightSorted.map((v) => (
            <span key={'r' + v}>{v}</span>
          ))}
        </div>
        <small>Compare fronts and pick smaller</small>
      </div>
      <div className="dv-lane">
        <div className="dv-label">Merged sorted list</div>
        <div className="dv-queue">
          {mergedResult.slice(0, count).map((v) => (
            <span key={'m' + v}>{v}</span>
          ))}
        </div>
        <small>Result: [{mergedResult.join(', ')}]</small>
      </div>
    </div>
  )
}

function OpsQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState('')
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="Choose what happens before inserting 8 at index 2"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="In [7, 3, 9, 5], we want to insert 8 at index 2 without losing 9 or 5. What must happen first?"
        choices={[
          {
            id: 'shift',
            label: 'Shift 9 and 5 right',
            correct: true,
            feedback: 'Correct! Shifting 9 and 5 right opens index 2 so 8 can be placed safely.',
          },
          {
            id: 'overwrite',
            label: 'Overwrite 9 directly',
            correct: false,
            feedback: 'Overwriting would lose 9. We need to make room first.',
          },
          {
            id: 'sort',
            label: 'Sort the list first',
            correct: false,
            feedback: 'Inserting at index 2 does not require sorting first—just shifting elements right.',
          },
        ]}
      />
    </div>
  )
}

export function OpsExplainerVideo() {
  const p = useStoryPlayer(opsStory, opsDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false),
    next = () => go(step + 1, false)

  return (
    <div
      className="dv"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Operations — Explanatory Video"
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
            Operations <span> / Worked example</span>
          </span>
        </div>
        <h2>{beat.question}</h2>
        <div className="dv-scene">
          {beat.view === 'quiz' ? (
            <OpsQuiz
              stop={() => {
                if (playing) p.toggle()
              }}
            />
          ) : beat.view === 'traverse' || beat.view === 'search' ? (
            <TraverseOrSearchScene beat={beat} t={t} />
          ) : beat.view === 'merge' ? (
            <MergeScene t={t} />
          ) : (
            <RowTransitionScene beat={beat} t={t} />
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
          disabled={step === opsStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + opsStory.length + ' · ' + beat.question}
          min={0}
          max={opsStory.length - 1}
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
        {opsChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                opsStory.findIndex((b) => b.chapter === c),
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
