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
  pointerIdeaChapters,
  pointerIdeaDuration,
  pointerIdeaStory,
  type PointerIdeaBeat,
} from './pointerIdeaStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, Connector, phase } from './motion'
import './dataVideo.css'

const MEMORY_ADDRESSES = [2000, 2004, 2008, 2012]

function IsoBlock({
  x,
  y,
  w = 88,
  h = 62,
  d = 14,
  value,
  topFill = '#f8fafc',
  sideFill = '#cbd5e1',
  frontFill = '#ffffff',
  stroke = '#1d2740',
  textColor = '#1d2740',
  selected = false,
}: {
  x: number
  y: number
  w?: number
  h?: number
  d?: number
  value?: string | number
  topFill?: string
  sideFill?: string
  frontFill?: string
  stroke?: string
  textColor?: string
  selected?: boolean
}) {
  const sw = selected ? 2.4 : 1.8
  return (
    <g>
      {/* Top 3D face */}
      <polygon
        points={`${x},${y} ${x + d},${y - d * 0.7} ${x + w + d},${y - d * 0.7} ${x + w},${y}`}
        fill={topFill}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Right 3D face */}
      <polygon
        points={`${x + w},${y} ${x + w + d},${y - d * 0.7} ${x + w + d},${y + h - d * 0.7} ${x + w},${y + h}`}
        fill={sideFill}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Front face */}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={3}
        fill={frontFill}
        stroke={stroke}
        strokeWidth={sw}
      />
      {value !== undefined && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 7}
          textAnchor="middle"
          fontSize={String(value).length >= 4 ? 19 : 24}
          fontWeight="800"
          fill={textColor}
        >
          {value}
        </text>
      )}
    </g>
  )
}

function BoxesScene({ t }: { t: number }) {
  const addrCallout = phase(t, 2400, 650)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 610 212"
        style={{ width: '100%', maxWidth: 640, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="3D RAM module containing memory blocks 2000, 2004, 2008, 2012 with an Address arrow"
      >
        {/* 3D RAM PCB extrusion (visible from start) */}
        <path
          d="M 32 122 L 42 132 H 584 L 584 28 L 574 18 Z"
          fill="#1e293b"
          stroke="#1e293b"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M 24 18 H 574 V 52 H 564 V 74 H 574 V 122 H 24 V 74 H 34 V 52 H 24 Z"
          fill="#334155"
          stroke="#0f172a"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <text x="42" y="40" fontSize="12" fontWeight="800" fill="#cbd5e1" letterSpacing="0.08em">
          RAM
        </text>

        {/* Gold RAM connector pins */}
        {Array.from({ length: 24 }, (_, idx) => (
          <rect
            key={idx}
            x={46 + idx * 22}
            y={122}
            width={11}
            height={13}
            rx={1.5}
            fill="#e2b95b"
            stroke="#9a7424"
            strokeWidth="1"
          />
        ))}

        {/* Empty 3D memory blocks appear inside RAM */}
        {MEMORY_ADDRESSES.map((ad, i) => {
          const bx = 76 + i * 118
          const reveal = phase(t, 450 + i * 320, 420)
          const active = i === 1 && addrCallout > 0.1
          return (
            <g key={ad} style={{ opacity: reveal }}>
              <IsoBlock
                x={bx}
                y={46}
                w={84}
                h={56}
                d={12}
                topFill={active ? '#dbeafe' : '#f8fafc'}
                sideFill={active ? '#93c5fd' : '#cbd5e1'}
                frontFill={active ? '#eff6ff' : '#ffffff'}
                stroke={active ? '#3b69d9' : '#1e293b'}
                selected={active}
              />
              <text
                x={bx + 42}
                y={160}
                textAnchor="middle"
                fontSize="15"
                fontWeight="800"
                fill={active ? '#3b69d9' : '#475569'}
              >
                {ad}
              </text>
            </g>
          )
        })}

        {/* Animated Address arrow appears when address is mentioned */}
        <g style={{ opacity: addrCallout }}>
          <path
            d="M 332 192 Q 288 192 256 170"
            fill="none"
            stroke="#3b69d9"
            strokeWidth="2.6"
            strokeDasharray="120"
            strokeDashoffset={(1 - addrCallout) * 120}
          />
          <polygon points="252,165 264,167 256,177" fill="#3b69d9" />
          <text x="340" y="198" className="dv-hand" fontSize="22" fontWeight="700" fill="#3b69d9">
            Address
          </text>
        </g>
      </svg>
    </div>
  )
}

function VariableScene({ t }: { t: number }) {
  const codeIn = phase(t, 100, 360)
  const boxIn = phase(t, 400, 400)
  const valIn = phase(t, 820, 480)

  return (
    <div className="dv-trace">
      <div className="dv-line" style={{ opacity: codeIn }}>
        <span>Normal variable</span>
        <code>int a = 10;</code>
      </div>
      <svg
        viewBox="0 0 460 164"
        style={{ width: '100%', maxWidth: 520, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="3D memory block for variable a at address 2000 storing 10"
      >
        <g style={{ opacity: boxIn }}>
          <text x="230" y="24" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1d2740">
            a
          </text>
          <g transform={`translate(0, ${-(1 - valIn) * 12})`}>
            <IsoBlock
              x={178}
              y={42}
              w={104}
              h={68}
              d={15}
              value={valIn > 0.2 ? 10 : undefined}
              topFill={valIn > 0.2 ? '#d1fae5' : '#f8fafc'}
              sideFill={valIn > 0.2 ? '#6ee7b7' : '#cbd5e1'}
              frontFill={valIn > 0.2 ? '#ecfdf5' : '#ffffff'}
              stroke="#1d2740"
              textColor="#065f46"
            />
          </g>
          <text x="230" y="144" textAnchor="middle" fontSize="15" fontWeight="800" fill="#3b69d9">
            2000
          </text>
        </g>
      </svg>
    </div>
  )
}

function PointerScene({ t }: { t: number }) {
  const varIn = phase(t, 100, 360)
  const ptrIn = phase(t, 440, 400)
  const addrIn = phase(t, 860, 480)
  const arrowIn = phase(t, 1320, 560)

  return (
    <div className="dv-trace">
      <div className="dv-line" style={{ opacity: varIn }}>
        <span>Pointer</span>
        <code>int *p = &amp;a;</code>
      </div>
      <svg
        viewBox="0 0 500 164"
        style={{ width: '100%', maxWidth: 560, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="3D pointer block p at 3000 holding 2000 and pointing to 3D block a"
      >
        <g style={{ opacity: varIn }}>
          <text x="122" y="24" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1d2740">
            a
          </text>
          <IsoBlock
            x={72}
            y={42}
            w={100}
            h={68}
            d={14}
            value={10}
            topFill="#d1fae5"
            sideFill="#6ee7b7"
            frontFill="#ecfdf5"
            stroke="#1d2740"
            textColor="#065f46"
          />
          <text x="122" y="144" textAnchor="middle" fontSize="15" fontWeight="800" fill="#3b69d9">
            2000
          </text>
        </g>

        <g style={{ opacity: ptrIn }}>
          <text x="378" y="24" textAnchor="middle" fontSize="16" fontWeight="800" fill="#3b69d9">
            p
          </text>
          <IsoBlock
            x={328}
            y={42}
            w={100}
            h={68}
            d={14}
            value={addrIn > 0.2 ? 2000 : undefined}
            topFill={addrIn > 0.2 ? '#dbeafe' : '#f8fafc'}
            sideFill={addrIn > 0.2 ? '#93c5fd' : '#cbd5e1'}
            frontFill={addrIn > 0.2 ? '#eff6ff' : '#ffffff'}
            stroke={addrIn > 0.2 ? '#3b69d9' : '#1d2740'}
            textColor="#1e40af"
            selected={addrIn > 0.2}
          />
          <text x="378" y="144" textAnchor="middle" fontSize="14" fontWeight="700" fill="#64748b">
            3000
          </text>
        </g>

        <Connector from={{ x: 324, y: 76 }} to={{ x: 188, y: 76 }} p={arrowIn} color="#3b69d9" />
      </svg>
    </div>
  )
}

function AnalogyScene({ t }: { t: number }) {
  const slipIn = phase(t, 140, 440)
  const arrowIn = phase(t, 640, 560)
  const roomIn = phase(t, 1080, 480)

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 176"
        style={{ width: '100%', maxWidth: 600, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Paper slip with Room 2000 written on it pointing to actual Room 2000"
      >
        {/* Realistic folded paper slip (p) */}
        <g style={{ opacity: slipIn }} transform="translate(38, 26) rotate(-2.5)">
          <path
            d="M 4 6 H 136 L 158 28 V 114 H 4 Z"
            fill="#cbd5e1"
            opacity="0.45"
          />
          <path
            d="M 0 0 H 132 L 154 22 V 108 H 0 Z"
            fill="#ffffff"
            stroke="#1d2740"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M 132 0 V 22 H 154"
            fill="#e2e8f0"
            stroke="#1d2740"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Ruled paper lines */}
          <line x1="16" y1="44" x2="138" y2="44" stroke="#e2e8f0" strokeWidth="1.5" />
          <line x1="16" y1="68" x2="138" y2="68" stroke="#e2e8f0" strokeWidth="1.5" />
          <line x1="16" y1="90" x2="138" y2="90" stroke="#e2e8f0" strokeWidth="1.5" />
          <text x="77" y="34" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#64748b">
            p (paper slip)
          </text>
          <text x="77" y="64" textAnchor="middle" fontSize="20" fontWeight="800" fill="#3b69d9">
            Room 2000
          </text>
        </g>

        {/* Animated path from paper slip to room */}
        <g style={{ opacity: arrowIn }}>
          <path
            d="M 208 82 Q 258 58 308 82"
            fill="none"
            stroke="#3b69d9"
            strokeWidth="2.6"
            strokeDasharray="6 5"
          />
          <polygon points="306,74 320,84 304,89" fill="#3b69d9" />
        </g>

        {/* 3D Room with open door & nameplate 2000 (a) */}
        <g style={{ opacity: roomIn }} transform="translate(332, 16)">
          {/* 3D room side wall */}
          <polygon
            points="142,10 162,24 162,144 142,132"
            fill="#cbd5e1"
            stroke="#1d2740"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Room front wall */}
          <rect x="0" y="10" width="142" height="122" rx="4" fill="#f8fafc" stroke="#1d2740" strokeWidth="2" />
          {/* Doorway frame */}
          <rect x="34" y="42" width="74" height="90" fill="#ecfdf5" stroke="#1d2740" strokeWidth="2" />
          {/* Partially open 3D door */}
          <polygon
            points="34,42 54,50 54,124 34,132"
            fill="#d1fae5"
            stroke="#1d2740"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Nameplate above door */}
          <rect x="32" y="16" width="78" height="20" rx="4" fill="#1d2740" />
          <text x="71" y="30" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
            Room 2000
          </text>
          {/* Value inside room */}
          <text x="84" y="96" textAnchor="middle" fontSize="24" fontWeight="800" fill="#065f46">
            10
          </text>
          <text x="71" y="154" textAnchor="middle" className="dv-hand" fontSize="20" fontWeight="700" fill="#1d2740">
            a (room)
          </text>
        </g>
      </svg>
    </div>
  )
}

function OperatorsScene({ t }: { t: number }) {
  const [pickedOp, setPickedOp] = useState<'amp' | 'star' | null>(null)
  const stepAmp = pickedOp ? (pickedOp === 'amp' ? 1 : 0.22) : phase(t, 220, 560)
  const stepStar = pickedOp ? (pickedOp === 'star' ? 1 : 0.22) : phase(t, 920, 560)

  return (
    <div className="dv-trace">
      <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 6 }}>
        <button
          type="button"
          className="bt-btn"
          style={{
            minHeight: 32,
            padding: '0 14px',
            borderColor: pickedOp === 'amp' ? '#3b69d9' : undefined,
            color: '#3b69d9',
          }}
          onClick={() => setPickedOp((v) => (v === 'amp' ? null : 'amp'))}
        >
          &amp;a
        </button>
        <button
          type="button"
          className="bt-btn"
          style={{
            minHeight: 32,
            padding: '0 14px',
            borderColor: pickedOp === 'star' ? '#0e7c66' : undefined,
            color: '#0e7c66',
          }}
          onClick={() => setPickedOp((v) => (v === 'star' ? null : 'star'))}
        >
          *p
        </button>
      </div>
      <svg
        viewBox="0 0 500 172"
        style={{ width: '100%', maxWidth: 560, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Ampersand gives 2000; star follows 3D pointer block p to 3D block a"
      >
        <text x="122" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1d2740">
          a
        </text>
        <IsoBlock
          x={74}
          y={38}
          w={96}
          h={64}
          d={13}
          value={10}
          topFill="#d1fae5"
          sideFill="#6ee7b7"
          frontFill="#ecfdf5"
          stroke="#1d2740"
          textColor="#065f46"
        />
        <text x="122" y="130" textAnchor="middle" fontSize="14" fontWeight="700" fill="#3b69d9">
          2000
        </text>

        <text x="378" y="20" textAnchor="middle" fontSize="15" fontWeight="800" fill="#3b69d9">
          p
        </text>
        <IsoBlock
          x={330}
          y={38}
          w={96}
          h={64}
          d={13}
          value={2000}
          topFill="#dbeafe"
          sideFill="#93c5fd"
          frontFill="#eff6ff"
          stroke="#3b69d9"
          textColor="#1e40af"
          selected
        />
        <text x="378" y="130" textAnchor="middle" fontSize="14" fontWeight="700" fill="#64748b">
          3000
        </text>

        <text
          x="122"
          y="160"
          textAnchor="middle"
          fontSize="15"
          fontWeight="800"
          fill="#3b69d9"
          style={{ opacity: stepAmp }}
        >
          &amp;a = 2000
        </text>

        <g style={{ opacity: stepStar }}>
          <Connector from={{ x: 326, y: 70 }} to={{ x: 186, y: 70 }} p={stepStar} color="#0e7c66" />
          <text x="378" y="160" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0e7c66">
            *p = 10
          </text>
        </g>
      </svg>
    </div>
  )
}

function PointerQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>a = 10 (at 2000)</span>
        <span aria-hidden="true">|</span>
        <span>p = 2000 (at 3000)</span>
      </div>
      <ChoiceCheck
        label="Choose what *p gives"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="If a holds 10 at address 2000 and p = &a, what does *p give?"
        choices={[
          {
            id: '10',
            label: '10 (value at address 2000)',
            correct: true,
            feedback: 'Correct! *p follows the address 2000 stored in p and reads 10.',
          },
          {
            id: '2000',
            label: '2000 (address stored in p)',
            correct: false,
            feedback: 'p itself gives 2000. *p goes to 2000 and reads 10.',
          },
          {
            id: '3000',
            label: '3000 (address of p)',
            correct: false,
            feedback: '3000 is &p. *p follows the address stored inside p.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: PointerIdeaBeat, t: number, playing: boolean, toggle: () => void) {
  switch (beat.view) {
    case 'boxes':
      return <BoxesScene t={t} />
    case 'variable':
      return <VariableScene t={t} />
    case 'pointer':
      return <PointerScene t={t} />
    case 'analogy':
      return <AnalogyScene t={t} />
    case 'operators':
      return <OperatorsScene t={t} />
    case 'quiz':
      return (
        <PointerQuiz
          stop={() => {
            if (playing) toggle()
          }}
        />
      )
  }
}

export function PointerIdeaExplainerVideo() {
  const p = useStoryPlayer(pointerIdeaStory, pointerIdeaDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="What is a pointer — Explanatory Video"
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
          disabled={step === pointerIdeaStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + pointerIdeaStory.length + ' · ' + beat.question}
          min={0}
          max={pointerIdeaStory.length - 1}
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
        {pointerIdeaChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                pointerIdeaStory.findIndex((b) => b.chapter === c),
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
