import { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react'
import {
  pointerStructChapters,
  pointerStructDuration,
  pointerStructStory,
  type PointerStructBeat,
} from './pointerStructStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, Connector, phase } from './motion'
import './dataVideo.css'

/** Custom 3D two-compartment structure box: [ data | next ] */
function StructBlock3D({
  x,
  y,
  dataVal,
  nextVal,
  addr,
  highlightData = false,
  highlightNext = false,
}: {
  x: number
  y: number
  dataVal: string | number
  nextVal: string | number
  addr: string | number
  highlightData?: boolean
  highlightNext?: boolean
}) {
  const w1 = 76
  const w2 = 76
  const w = w1 + w2
  const h = 58
  const d = 12
  const nextNull = nextVal === 'NULL'

  return (
    <g>
      <polygon
        points={`${x},${y} ${x + d},${y - d * 0.7} ${x + w + d},${y - d * 0.7} ${x + w},${y}`}
        fill="#f1f5f9"
        stroke="#1d2740"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon
        points={`${x + w},${y} ${x + w + d},${y - d * 0.7} ${x + w + d},${y + h - d * 0.7} ${x + w},${y + h}`}
        fill="#cbd5e1"
        stroke="#1d2740"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect
        x={x}
        y={y}
        width={w1}
        height={h}
        fill={highlightData ? '#ecfdf5' : '#ffffff'}
        stroke={highlightData ? '#0e7c66' : '#1d2740'}
        strokeWidth={highlightData ? 2.4 : 1.8}
      />
      <rect
        x={x + w1}
        y={y}
        width={w2}
        height={h}
        fill={highlightNext ? '#eff6ff' : '#ffffff'}
        stroke={highlightNext ? '#3b69d9' : '#1d2740'}
        strokeWidth={highlightNext ? 2.4 : 1.8}
      />
      <text x={x + w1 / 2 + 4} y={y - 12} textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748b">
        data
      </text>
      <text x={x + w1 + w2 / 2 + 4} y={y - 12} textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748b">
        next
      </text>
      <text
        x={x + w1 / 2}
        y={y + h / 2 + 7}
        textAnchor="middle"
        fontSize="21"
        fontWeight="800"
        fill={highlightData ? '#065f46' : '#1d2740'}
      >
        {dataVal}
      </text>
      <text
        x={x + w1 + w2 / 2}
        y={y + h / 2 + 6}
        textAnchor="middle"
        fontSize="15"
        fontWeight="800"
        fill={nextNull ? '#64748b' : '#3b69d9'}
      >
        {nextVal}
      </text>
      <text x={x + w / 2} y={y + h + 22} textAnchor="middle" fontSize="13" fontWeight="800" fill="#3b69d9">
        {addr}
      </text>
    </g>
  )
}

/** Compact 3D pointer box */
function PtrTag3D({ x, y, name, val }: { x: number; y: number; name: string; val: string | number }) {
  const w = 82
  const h = 48
  const d = 10
  return (
    <g>
      <text x={x + w / 2} y={y - 14} textAnchor="middle" fontSize="14" fontWeight="800" fill="#3b69d9">
        {name}
      </text>
      <polygon
        points={`${x},${y} ${x + d},${y - d * 0.7} ${x + w + d},${y - d * 0.7} ${x + w},${y}`}
        fill="#dbeafe"
        stroke="#3b69d9"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon
        points={`${x + w},${y} ${x + w + d},${y - d * 0.7} ${x + w + d},${y + h - d * 0.7} ${x + w},${y + h}`}
        fill="#93c5fd"
        stroke="#3b69d9"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x={x} y={y} width={w} height={h} fill="#eff6ff" stroke="#3b69d9" strokeWidth="2" />
      <text x={x + w / 2} y={y + h / 2 + 6} textAnchor="middle" fontSize="17" fontWeight="800" fill="#1e40af">
        {val}
      </text>
    </g>
  )
}

function StructIntroScene({ t }: { t: number }) {
  const boxIn = phase(t, 120, 440)
  const splitIn = phase(t, 660, 460)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 480 176"
        style={{ width: '100%', maxWidth: 520, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="A structure keeps a number and an address together in one divided box"
      >
        <g style={{ opacity: boxIn }}>
          <StructBlock3D
            x={160}
            y={52}
            dataVal={10}
            nextVal={3120}
            addr={2000}
            highlightData={splitIn > 0.35}
            highlightNext={splitIn > 0.65}
          />
        </g>
        <g style={{ opacity: splitIn }}>
          <text x="86" y="84" textAnchor="middle" className="dv-hand" fontSize="19" fontWeight="700" fill="#0e7c66">
            number →
          </text>
          <text x="398" y="84" textAnchor="middle" className="dv-hand" fontSize="19" fontWeight="700" fill="#3b69d9">
            ← address
          </text>
        </g>
      </svg>
    </div>
  )
}

function CompareScene({ t }: { t: number }) {
  const leftIn = phase(t, 120, 440)
  const rightIn = phase(t, 560, 480)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 184"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Pointer stores one address; Structure groups multiple values in one box"
      >
        {/* Left: Pointer */}
        <g style={{ opacity: leftIn }}>
          <text x="115" y="24" textAnchor="middle" className="dv-hand" fontSize="22" fontWeight="700" fill="#3b69d9">
            Pointer
          </text>
          <PtrTag3D x={74} y={62} name="p" val={2000} />
          <text x="115" y="154" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#475569">
            Holds 1 address
          </text>
        </g>

        <line x1="238" y1="24" x2="238" y2="164" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="5 5" />

        {/* Right: Structure */}
        <g style={{ opacity: rightIn }}>
          <text x="390" y="24" textAnchor="middle" className="dv-hand" fontSize="22" fontWeight="700" fill="#0e7c66">
            Structure
          </text>
          <StructBlock3D x={312} y={54} dataVal={10} nextVal={3120} addr={2000} highlightData highlightNext />
          <text x="390" y="164" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#475569">
            Groups values in 1 box
          </text>
        </g>
      </svg>
    </div>
  )
}

function PointerToStructScene({ t }: { t: number }) {
  const ptrIn = phase(t, 120, 420)
  const linkIn = phase(t, 560, 560)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 500 172"
        style={{ width: '100%', maxWidth: 540, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Pointer p holding 2000 points to the structure box at 2000"
      >
        <g style={{ opacity: ptrIn }}>
          <PtrTag3D x={46} y={56} name="p" val={2000} />
        </g>
        <Connector from={{ x: 138, y: 80 }} to={{ x: 244, y: 80 }} p={linkIn} color="#3b69d9" />
        <StructBlock3D x={250} y={50} dataVal={10} nextVal={3120} addr={2000} highlightData={linkIn > 0.7} />
      </svg>
    </div>
  )
}

function TwoPartsScene({ t }: { t: number }) {
  const leftHi = phase(t, 200, 500)
  const rightHi = phase(t, 900, 500)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 500 182"
        style={{ width: '100%', maxWidth: 540, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="First part holds value 10; second part holds address 3120"
      >
        <StructBlock3D
          x={170}
          y={48}
          dataVal={10}
          nextVal={3120}
          addr={2000}
          highlightData={leftHi > 0.2}
          highlightNext={rightHi > 0.2}
        />
        <text
          x="84"
          y="80"
          textAnchor="middle"
          className="dv-hand"
          fontSize="19"
          fontWeight="700"
          fill="#0e7c66"
          style={{ opacity: leftHi }}
        >
          1. Value (10) →
        </text>
        <text
          x="414"
          y="80"
          textAnchor="middle"
          className="dv-hand"
          fontSize="19"
          fontWeight="700"
          fill="#3b69d9"
          style={{ opacity: rightHi }}
        >
          ← 2. Next addr
        </text>
      </svg>
    </div>
  )
}

function ChainScene({ t }: { t: number }) {
  const ptrIn = phase(t, 120, 420)
  const linkIn = phase(t, 560, 620)
  const secondIn = phase(t, 960, 480)

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 580 184"
        style={{ width: '100%', maxWidth: 620, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Pointer p to node 2000 linked to second node at 3120"
      >
        <g style={{ opacity: ptrIn }}>
          <PtrTag3D x={18} y={60} name="p" val={2000} />
          <Connector from={{ x: 110, y: 84 }} to={{ x: 158, y: 84 }} p={ptrIn} color="#3b69d9" />
        </g>

        <StructBlock3D x={164} y={56} dataVal={10} nextVal={3120} addr={2000} highlightNext />

        <g style={{ opacity: secondIn }}>
          <Connector from={{ x: 326, y: 84 }} to={{ x: 392, y: 84 }} p={linkIn} color="#0e7c66" />
          <StructBlock3D x={398} y={56} dataVal={20} nextVal="NULL" addr={3120} highlightData />
        </g>
      </svg>
    </div>
  )
}

function StructQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>Box 1: [10 | 3120] vs Box 2: p = 2000</span>
      </div>
      <ChoiceCheck
        label="Choose structure or pointer"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="Which one groups different values together in one divided box?"
        choices={[
          {
            id: 'struct',
            label: 'Structure (groups data + next together)',
            correct: true,
            feedback: 'Correct! A structure keeps multiple values together in one box; a pointer only stores an address.',
          },
          {
            id: 'pointer',
            label: 'Pointer (only holds an address)',
            correct: false,
            feedback: 'A pointer only holds one address (like 2000) to point to a box — it does not group fields together.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: PointerStructBeat, t: number, playing: boolean, toggle: () => void) {
  switch (beat.view) {
    case 'struct':
      return <StructIntroScene t={t} />
    case 'compare':
      return <CompareScene t={t} />
    case 'pointer':
      return <PointerToStructScene t={t} />
    case 'parts':
      return <TwoPartsScene t={t} />
    case 'chain':
      return <ChainScene t={t} />
    case 'quiz':
      return (
        <StructQuiz
          stop={() => {
            if (playing) toggle()
          }}
        />
      )
  }
}

export function PointerStructExplainerVideo() {
  const p = useStoryPlayer(pointerStructStory, pointerStructDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Pointer to a structure — Explanatory Video"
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
        <h2>{beat.question}</h2>
        <div className="dv-scene">{renderScene(beat, t, playing, p.toggle)}</div>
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
          disabled={step === pointerStructStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + pointerStructStory.length + ' · ' + beat.question}
          min={0}
          max={pointerStructStory.length - 1}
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
        {pointerStructChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                pointerStructStory.findIndex((b) => b.chapter === c),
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
