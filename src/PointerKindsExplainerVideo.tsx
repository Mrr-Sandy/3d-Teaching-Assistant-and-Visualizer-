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
  pointerKindsChapters,
  pointerKindsDuration,
  pointerKindsStory,
  type PointerKindsBeat,
} from './pointerKindsStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, Connector, phase } from './motion'
import './dataVideo.css'

function KeyPoint({ text, color, bg, show }: { text: string; color: string; bg: string; show: number }) {
  return (
    <div style={{ textAlign: 'center', opacity: show }}>
      <div className="dv-keypoint" style={{ color, background: bg }}>
        <span className="dv-keypoint-dot" aria-hidden="true" />
        <span>{text}</span>
      </div>
    </div>
  )
}

function NullScene({ t }: { t: number }) {
  const ptrIn = phase(t, 120, 420)
  const groundIn = phase(t, 560, 520)
  const keyIn = phase(t, 680, 420)
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 500 160"
        style={{ width: '100%', maxWidth: 540, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="NULL pointer grounded safely to nothing"
      >
        {/* Pointer badge */}
        <g style={{ opacity: ptrIn }}>
          <circle cx="132" cy="86" r="42" fill="#eff6ff" stroke="#3b69d9" strokeWidth="2.4" />
          <text x="132" y="80" textAnchor="middle" fontSize="14" fontWeight="800" fill="#3b69d9">
            p
          </text>
          <text x="132" y="102" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1e40af">
            NULL
          </text>
        </g>

        {/* Grounded / parked line */}
        <g style={{ opacity: groundIn }}>
          <line x1="180" y1="86" x2="310" y2="86" stroke="#0e7c66" strokeWidth="2.8" />
          {/* Electrical ground / safe stop symbol */}
          <line x1="310" y1="62" x2="310" y2="110" stroke="#0e7c66" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="322" y1="70" x2="322" y2="102" stroke="#0e7c66" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="334" y1="78" x2="334" y2="94" stroke="#0e7c66" strokeWidth="2.4" strokeLinecap="round" />
          <text x="396" y="92" textAnchor="middle" className="dv-hand" fontSize="22" fontWeight="700" fill="#0e7c66">
            Safe · nowhere
          </text>
        </g>
      </svg>
      <KeyPoint text="Points to nothing · Safe to check" color="#0e7c66" bg="#ecfdf5" show={keyIn} />
    </div>
  )
}

function WildScene({ t }: { t: number }) {
  const ptrIn = phase(t, 120, 400)
  const shootIn = phase(t, 500, 620)
  const keyIn = phase(t, 520, 420)
  const targets = [
    { x: 390, y: 36, label: '? ? ?' },
    { x: 420, y: 88, label: 'random' },
    { x: 382, y: 140, label: 'crash!' },
  ]
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 500 164"
        style={{ width: '100%', maxWidth: 540, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Wild uninitialized pointer shooting randomly to unknown memory"
      >
        <g style={{ opacity: ptrIn }}>
          <circle cx="104" cy="88" r="42" fill="#fef2f2" stroke="#cf2f2a" strokeWidth="2.4" />
          <text x="104" y="80" textAnchor="middle" fontSize="14" fontWeight="800" fill="#cf2f2a">
            p
          </text>
          <text x="104" y="104" textAnchor="middle" fontSize="20" fontWeight="800" fill="#cf2f2a">
            ?
          </text>
        </g>

        <g style={{ opacity: shootIn }}>
          {targets.map((tg, i) => {
            const pathD =
              i === 0
                ? 'M 148 72 L 220 50 L 265 64 L 336 38'
                : i === 1
                  ? 'M 150 88 L 225 98 L 270 78 L 348 88'
                  : 'M 148 104 L 220 128 L 268 112 L 332 138'
            return (
              <g key={tg.label}>
                <path
                  d={pathD}
                  fill="none"
                  stroke="#cf2f2a"
                  strokeWidth="2.2"
                  strokeDasharray="6 4"
                />
                <circle cx={tg.x} cy={tg.y} r="24" fill="#ffffff" stroke="#cf2f2a" strokeWidth="1.8" strokeDasharray="4 3" />
                <text x={tg.x} y={tg.y + 5} textAnchor="middle" fontSize="12" fontWeight="800" fill="#cf2f2a">
                  {tg.label}
                </text>
              </g>
            )
          })}
        </g>
      </svg>
      <KeyPoint text="Never given an address" color="#cf2f2a" bg="#fef2f2" show={keyIn} />
    </div>
  )
}

function DanglingScene({ t }: { t: number }) {
  const linkIn = phase(t, 160, 480)
  const fadeOut = 1 - phase(t, 760, 620) * 0.72
  const warnIn = phase(t, 980, 440)

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 500 164"
        style={{ width: '100%', maxWidth: 540, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Dangling pointer pointing to freed memory at 2000"
      >
        <circle cx="110" cy="86" r="42" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" />
        <text x="110" y="78" textAnchor="middle" fontSize="14" fontWeight="800" fill="#b45309">
          p
        </text>
        <text x="110" y="101" textAnchor="middle" fontSize="16" fontWeight="800" fill="#92400e">
          2000
        </text>

        <Connector from={{ x: 156, y: 86 }} to={{ x: 292, y: 86 }} p={linkIn} color="#d97706" />

        {/* Freed / vanishing slot */}
        <g style={{ opacity: fadeOut }}>
          <rect
            x="300"
            y="48"
            width="124"
            height="76"
            rx="10"
            fill="#f8fafc"
            stroke="#94a3b8"
            strokeWidth="2"
            strokeDasharray="6 5"
          />
          <text x="362" y="92" textAnchor="middle" fontSize="16" fontWeight="700" fill="#94a3b8">
            2000
          </text>
        </g>

        <g style={{ opacity: warnIn }}>
          <line x1="316" y1="58" x2="408" y2="114" stroke="#cf2f2a" strokeWidth="3" strokeLinecap="round" />
          <line x1="408" y1="58" x2="316" y2="114" stroke="#cf2f2a" strokeWidth="3" strokeLinecap="round" />
          <text x="362" y="150" textAnchor="middle" className="dv-hand" fontSize="20" fontWeight="700" fill="#cf2f2a">
            Memory freed!
          </text>
        </g>
      </svg>
      <KeyPoint text="Memory already freed" color="#b45309" bg="#fffbeb" show={warnIn} />
    </div>
  )
}

function VoidScene({ t }: { t: number }) {
  const [target, setTarget] = useState<'int' | 'float' | 'char'>('int')
  const linkIn = phase(t, 280, 520)
  const keyIn = phase(t, 600, 420)

  const targets = [
    { id: 'int' as const, y: 36, label: 'int: 10', color: '#0e7c66', shape: 'circle' },
    { id: 'float' as const, y: 88, label: 'float: 3.5', color: '#3b69d9', shape: 'diamond' },
    { id: 'char' as const, y: 140, label: "char: 'A'", color: '#7c3aed', shape: 'pill' },
  ]

  return (
    <div className="dv-trace">
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 4 }}>
        {targets.map((item) => (
          <button
            key={item.id}
            type="button"
            className="bt-btn"
            style={{
              minHeight: 30,
              padding: '0 12px',
              borderColor: target === item.id ? item.color : undefined,
              color: item.color,
            }}
            onClick={() => setTarget(item.id)}
          >
            {item.id}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 500 176"
        style={{ width: '100%', maxWidth: 540, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Universal void pointer connecting to int, float, or char"
      >
        <circle cx="110" cy="88" r="42" fill="#f5f3ff" stroke="#7c3aed" strokeWidth="2.4" />
        <text x="110" y="80" textAnchor="middle" fontSize="13" fontWeight="800" fill="#7c3aed">
          void *p
        </text>
        <text x="110" y="102" textAnchor="middle" fontSize="14" fontWeight="700" fill="#5b21b6">
          any type
        </text>

        {targets.map((item) => {
          const isSel = item.id === target
          return (
            <g key={item.id} style={{ opacity: isSel ? 1 : 0.32 }}>
              <Connector
                from={{ x: 154, y: 88 }}
                to={{ x: 312, y: item.y }}
                p={isSel ? linkIn : 1}
                color={item.color}
              />
              <rect
                x="318"
                y={item.y - 18}
                width="130"
                height="36"
                rx={item.shape === 'pill' ? 18 : 6}
                fill="#ffffff"
                stroke={item.color}
                strokeWidth={isSel ? 2.4 : 1.6}
              />
              <text x="383" y={item.y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={item.color}>
                {item.label}
              </text>
            </g>
          )
        })}
      </svg>
      <KeyPoint text="Any type · Cast before use" color="#7c3aed" bg="#f5f3ff" show={keyIn} />
    </div>
  )
}

function DoubleScene({ t }: { t: number }) {
  const hop1 = phase(t, 240, 520)
  const hop2 = phase(t, 820, 520)
  const keyIn = phase(t, 680, 420)

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 540 176"
        style={{ width: '100%', maxWidth: 580, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Double pointer q pointing to pointer p which points to variable a"
      >
        {/* q */}
        <circle cx="88" cy="84" r="40" fill="#eff6ff" stroke="#3b69d9" strokeWidth="2.4" />
        <text x="88" y="76" textAnchor="middle" fontSize="13" fontWeight="800" fill="#3b69d9">
          **q
        </text>
        <text x="88" y="98" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1e40af">
          3000
        </text>
        <text x="88" y="142" textAnchor="middle" fontSize="13" fontWeight="700" fill="#64748b">
          4000
        </text>

        <Connector from={{ x: 132, y: 84 }} to={{ x: 222, y: 84 }} p={hop1} color="#3b69d9" />

        {/* p */}
        <circle cx="270" cy="84" r="40" fill="#f5f3ff" stroke="#7c3aed" strokeWidth="2.4" />
        <text x="270" y="76" textAnchor="middle" fontSize="13" fontWeight="800" fill="#7c3aed">
          *p
        </text>
        <text x="270" y="98" textAnchor="middle" fontSize="16" fontWeight="800" fill="#5b21b6">
          2000
        </text>
        <text x="270" y="142" textAnchor="middle" fontSize="13" fontWeight="700" fill="#64748b">
          3000
        </text>

        <Connector from={{ x: 314, y: 84 }} to={{ x: 404, y: 84 }} p={hop2} color="#0e7c66" />

        {/* a */}
        <circle cx="452" cy="84" r="40" fill="#ecfdf5" stroke="#0e7c66" strokeWidth="2.4" />
        <text x="452" y="76" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0e7c66">
          a
        </text>
        <text x="452" y="98" textAnchor="middle" fontSize="20" fontWeight="800" fill="#065f46">
          10
        </text>
        <text x="452" y="142" textAnchor="middle" fontSize="13" fontWeight="700" fill="#3b69d9">
          2000
        </text>
      </svg>
      <KeyPoint text="Address of another pointer" color="#3b69d9" bg="#eff6ff" show={keyIn} />
    </div>
  )
}

function KindsQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>NULL · Wild · Dangling · Void · Double</span>
      </div>
      <ChoiceCheck
        label="Choose the safe empty pointer"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="When a pointer has nothing to point to, which kind is safe to check before using?"
        choices={[
          {
            id: 'null',
            label: 'NULL pointer',
            correct: true,
            feedback: 'Correct! A NULL pointer clearly means "points to nothing", so your program can check it safely.',
          },
          {
            id: 'wild',
            label: 'Wild pointer',
            correct: false,
            feedback: 'A wild pointer is uninitialized and points anywhere by accident — unsafe to check or use.',
          },
          {
            id: 'dangling',
            label: 'Dangling pointer',
            correct: false,
            feedback: 'A dangling pointer still points to freed memory that no longer exists.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: PointerKindsBeat, t: number, playing: boolean, toggle: () => void) {
  switch (beat.view) {
    case 'null':
      return <NullScene t={t} />
    case 'wild':
      return <WildScene t={t} />
    case 'dangling':
      return <DanglingScene t={t} />
    case 'void':
      return <VoidScene t={t} />
    case 'double':
      return <DoubleScene t={t} />
    case 'quiz':
      return (
        <KindsQuiz
          stop={() => {
            if (playing) toggle()
          }}
        />
      )
  }
}

export function PointerKindsExplainerVideo() {
  const p = useStoryPlayer(pointerKindsStory, pointerKindsDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Kinds of pointers — Explanatory Video"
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
          disabled={step === pointerKindsStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + pointerKindsStory.length + ' · ' + beat.question}
          min={0}
          max={pointerKindsStory.length - 1}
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
        {pointerKindsChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                pointerKindsStory.findIndex((b) => b.chapter === c),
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
