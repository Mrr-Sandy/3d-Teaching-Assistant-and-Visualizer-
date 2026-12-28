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
  pointerProgramChapters,
  pointerProgramDuration,
  pointerProgramStory,
  type PointerProgramBeat,
} from './pointerProgramStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, Connector, phase } from './motion'
import './dataVideo.css'

function ConsoleStrip({ output }: { output: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#1e293b',
        color: '#e2e8f0',
        borderRadius: 8,
        padding: '8px 14px',
        fontFamily: "ui-monospace, 'Cascadia Mono', Consolas, monospace",
        fontSize: 14,
        marginTop: 10,
      }}
    >
      <span style={{ color: '#94a3b8', fontSize: 12, fontWeight: 700 }}>CONSOLE OUTPUT</span>
      <strong style={{ color: '#6ee7b7', letterSpacing: '0.04em' }}>{output}</strong>
    </div>
  )
}

function SetupScene({ t }: { t: number }) {
  const varsIn = phase(t, 120, 420)
  const arrIn = phase(t, 520, 440)
  const ptrIn = phase(t, 920, 420)

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 560 162"
        style={{ width: '100%', maxWidth: 600, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Program setup: a=10, m=10, n=20, array b, and pointer p"
      >
        <g style={{ opacity: varsIn }}>
          {[
            { name: 'a', val: 10, x: 24 },
            { name: 'm', val: 10, x: 104 },
            { name: 'n', val: 20, x: 184 },
          ].map((v) => (
            <g key={v.name}>
              <text x={v.x + 32} y="26" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d2740">
                {v.name}
              </text>
              <rect x={v.x} y="36" width="64" height="54" rx="8" fill="#ffffff" stroke="#1d2740" strokeWidth="2" />
              <text x={v.x + 32} y="70" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1d2740">
                {v.val}
              </text>
            </g>
          ))}
        </g>

        <g style={{ opacity: arrIn }}>
          <text x="382" y="26" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0e7c66">
            b[4]
          </text>
          {[5, 10, 15, 20].map((val, i) => {
            const x = 278 + i * 52
            return (
              <g key={val}>
                <rect x={x} y="36" width="52" height="54" fill="#ecfdf5" stroke="#0e7c66" strokeWidth="1.8" />
                <text x={x + 26} y="70" textAnchor="middle" fontSize="18" fontWeight="800" fill="#065f46">
                  {val}
                </text>
              </g>
            )
          })}
        </g>

        <g style={{ opacity: ptrIn }}>
          <circle cx="280" cy="130" r="22" fill="#eff6ff" stroke="#3b69d9" strokeWidth="2.2" />
          <text x="280" y="135" textAnchor="middle" fontSize="14" fontWeight="800" fill="#3b69d9">
            *p
          </text>
        </g>
      </svg>
      <ConsoleStrip output="—" />
    </div>
  )
}

function UpdateScene({ t }: { t: number }) {
  const linkIn = phase(t, 160, 440)
  const change = phase(t, 820, 480)
  const aVal = change > 0.4 ? 20 : 10

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 500 156"
        style={{ width: '100%', maxWidth: 540, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Pointer p updates a from 10 to 20"
      >
        <text x="120" y="24" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1d2740">
          a
        </text>
        <rect
          x="66"
          y="34"
          width="108"
          height="68"
          rx="10"
          fill={change > 0.4 ? '#ecfdf5' : '#ffffff'}
          stroke={change > 0.4 ? '#0e7c66' : '#1d2740'}
          strokeWidth="2.4"
        />
        <text x="120" y="78" textAnchor="middle" fontSize="28" fontWeight="800" fill="#065f46">
          {aVal}
        </text>
        <text x="120" y="126" textAnchor="middle" className="dv-hand" fontSize="18" fontWeight="700" fill="#0e7c66">
          {change > 0.4 ? 'updated via *p' : 'reads 10'}
        </text>

        <text x="380" y="24" textAnchor="middle" fontSize="15" fontWeight="800" fill="#3b69d9">
          p = &amp;a
        </text>
        <rect x="326" y="34" width="108" height="68" rx="10" fill="#eff6ff" stroke="#3b69d9" strokeWidth="2.2" />
        <text x="380" y="76" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1e40af">
          &amp;a
        </text>

        <Connector from={{ x: 322, y: 68 }} to={{ x: 180, y: 68 }} p={linkIn} color="#3b69d9" />
      </svg>
      <ConsoleStrip output={change > 0.4 ? '10 20' : '10'} />
    </div>
  )
}

function ArrayScene({ t }: { t: number }) {
  const step1 = phase(t, 240, 520)
  const step2 = phase(t, 920, 540)
  const ptrX = 94 + step1 * 104

  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 500 162"
        style={{ width: '100%', maxWidth: 540, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Pointer p stepping onto b[1] = 10 and peeking at *(p+2) = 20"
      >
        {[5, 10, 15, 20].map((val, i) => {
          const x = 44 + i * 104
          const isP = i === 1 && step1 > 0.6
          const isP2 = i === 3 && step2 > 0.4
          return (
            <g key={val}>
              <rect
                x={x}
                y="34"
                width="96"
                height="66"
                rx="8"
                fill={isP ? '#eff6ff' : isP2 ? '#ecfdf5' : '#ffffff'}
                stroke={isP ? '#3b69d9' : isP2 ? '#0e7c66' : '#1d2740'}
                strokeWidth={isP || isP2 ? 2.6 : 1.8}
              />
              <text x={x + 48} y="76" textAnchor="middle" fontSize="22" fontWeight="800" fill="#1d2740">
                {val}
              </text>
              <text x={x + 48} y="120" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">
                b[{i}]
              </text>
            </g>
          )
        })}

        {/* Sliding pointer p */}
        <g transform={`translate(${ptrX}, 136)`}>
          <polygon points="0,-12 -7,-2 7,-2" fill="#3b69d9" />
          <text x="0" y="14" textAnchor="middle" fontSize="14" fontWeight="800" fill="#3b69d9">
            p
          </text>
        </g>

        {/* +2 jump arc */}
        {step2 > 0.1 && (
          <g style={{ opacity: step2 }}>
            <path d="M 196 32 Q 300 2 404 32" fill="none" stroke="#0e7c66" strokeWidth="2.4" strokeDasharray="5 4" />
            <text x="300" y="14" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0e7c66">
              *(p + 2) → 20
            </text>
          </g>
        )}
      </svg>
      <ConsoleStrip output={step2 > 0.4 ? '10 20 10 20' : '10 20 10'} />
    </div>
  )
}

function SwapEndScene({ t }: { t: number }) {
  const swapped = phase(t, 520, 560) > 0.45
  return (
    <div className="dv-trace">
      <svg
        viewBox="0 0 500 156"
        style={{ width: '100%', maxWidth: 540, height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="m and n swapped from 10 and 20 to 20 and 10"
      >
        <text x="130" y="24" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1d2740">
          m
        </text>
        <rect
          x="76"
          y="34"
          width="108"
          height="68"
          rx="10"
          fill={swapped ? '#ecfdf5' : '#ffffff'}
          stroke={swapped ? '#0e7c66' : '#1d2740'}
          strokeWidth="2.4"
        />
        <text x="130" y="78" textAnchor="middle" fontSize="28" fontWeight="800" fill="#065f46">
          {swapped ? 20 : 10}
        </text>

        <path d="M 196 54 Q 250 30 304 54" fill="none" stroke="#3b69d9" strokeWidth="2.4" strokeDasharray="5 4" />
        <path d="M 304 84 Q 250 108 196 84" fill="none" stroke="#3b69d9" strokeWidth="2.4" strokeDasharray="5 4" />

        <text x="370" y="24" textAnchor="middle" fontSize="15" fontWeight="800" fill="#1d2740">
          n
        </text>
        <rect
          x="316"
          y="34"
          width="108"
          height="68"
          rx="10"
          fill={swapped ? '#ecfdf5' : '#ffffff'}
          stroke={swapped ? '#0e7c66' : '#1d2740'}
          strokeWidth="2.4"
        />
        <text x="370" y="78" textAnchor="middle" fontSize="28" fontWeight="800" fill="#065f46">
          {swapped ? 10 : 20}
        </text>
      </svg>
      <ConsoleStrip output={swapped ? '10 20 10 20 20 10' : '10 20 10 20'} />
    </div>
  )
}

function ProgramQuiz({ stop }: { stop: () => void }) {
  const [answer, choose] = useState<string | null>(null)

  return (
    <div className="dv-quiz dv-wquiz">
      <div className="dv-drawing dv-wquiz-preview">
        <span>Before swap(&amp;m, &amp;n): m = 10, n = 20</span>
      </div>
      <ChoiceCheck
        label="Choose the final printed pair"
        selected={answer}
        onChoose={(id) => {
          stop()
          choose(id)
        }}
        prompt="What are the last two numbers printed by printf(&quot;%d %d&quot;, m, n)?"
        choices={[
          {
            id: '20-10',
            label: '20 10',
            correct: true,
            feedback: 'Correct! swap(&m, &n) exchanges m and n, so the final output ends with 20 10.',
          },
          {
            id: '10-20',
            label: '10 20',
            correct: false,
            feedback: 'Because addresses (&m, &n) were passed, m and n really swapped to 20 and 10.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: PointerProgramBeat, t: number, playing: boolean, toggle: () => void) {
  switch (beat.view) {
    case 'setup':
      return <SetupScene t={t} />
    case 'update':
      return <UpdateScene t={t} />
    case 'array':
      return <ArrayScene t={t} />
    case 'swap':
      return <SwapEndScene t={t} />
    case 'quiz':
      return (
        <ProgramQuiz
          stop={() => {
            if (playing) toggle()
          }}
        />
      )
  }
}

export function PointerProgramExplainerVideo() {
  const p = useStoryPlayer(pointerProgramStory, pointerProgramDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Full pointer program — Explanatory Video"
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
          disabled={step === pointerProgramStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + pointerProgramStory.length + ' · ' + beat.question}
          min={0}
          max={pointerProgramStory.length - 1}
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
        {pointerProgramChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                pointerProgramStory.findIndex((b) => b.chapter === c),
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
