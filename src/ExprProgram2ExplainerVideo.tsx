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
  exprProgram2Chapters,
  exprProgram2Duration,
  exprProgram2Story,
  type ExprProgram2Beat,
} from './exprProgram2Story'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

function Box3D({
  x,
  y,
  w,
  h,
  d = 11,
  top,
  side,
  front,
  stroke,
  label,
  sub,
  color = '#0f172a',
  fontSize = 15,
}: {
  x: number
  y: number
  w: number
  h: number
  d?: number
  top: string
  side: string
  front: string
  stroke: string
  label: string
  sub?: string
  color?: string
  fontSize?: number
}) {
  return (
    <g>
      <polygon
        points={`${x},${y} ${x + d},${y - d * 0.65} ${x + w + d},${y - d * 0.65} ${x + w},${y}`}
        fill={top}
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon
        points={`${x + w},${y} ${x + w + d},${y - d * 0.65} ${x + w + d},${y + h - d * 0.65} ${x + w},${y + h}`}
        fill={side}
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x={x} y={y} width={w} height={h} rx="2" fill={front} stroke={stroke} strokeWidth="1.8" />
      <text
        x={x + w / 2}
        y={y + h / 2 + (sub ? 0 : 5)}
        textAnchor="middle"
        fontSize={fontSize}
        fontWeight="800"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fill={color}
      >
        {label}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h - 6} textAnchor="middle" fontSize="10" fontWeight="700" fill={color} opacity="0.82">
          {sub}
        </text>
      )}
    </g>
  )
}

function StackAluScene({ t }: { t: number }) {
  const p = phase(t, 200, 2600)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="int st[50] number stack and apply(a, b, op)">
      <Box3D
        x={105}
        y={78}
        w={175}
        h={112}
        top="#dbeafe"
        side="#93c5fd"
        front="#eff6ff"
        stroke="#1d4ed8"
        label="int st[50]"
        sub="stores numbers"
        color="#1e3a8a"
      />
      <path d="M 300 134 L 366 134" stroke="#b45309" strokeWidth="3" />
      <polygon points="370,134 358,128 358,140" fill="#b45309" />
      <g style={{ opacity: p > 0.3 ? 1 : 0.3 }}>
        <Box3D
          x={380}
          y={78}
          w={190}
          h={112}
          top="#fde68a"
          side="#f59e0b"
          front="#fef3c7"
          stroke="#b45309"
          label="apply(a, b, op)"
          sub="computes a op b"
          color="#78350f"
        />
      </g>
      <rect x="85" y="222" width="510" height="36" rx="10" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.6" />
      <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1e3a8a">
        Digits push onto int st[50]; operators call apply()
      </text>
    </svg>
  )
}

function EvalPostScene({ t }: { t: number }) {
  const p = phase(t, 200, 3800)
  const stage = p < 0.33 ? 0 : p < 0.66 ? 1 : 2
  const stages = [
    { expr: '5 3 2 * + 4 -', stack: ['5', '6'], note: '3 * 2 = 6 pushed' },
    { expr: '5 3 2 * + 4 -', stack: ['11'], note: '5 + 6 = 11 pushed' },
    { expr: '5 3 2 * + 4 -', stack: ['7'], note: '11 - 4 = 7 (Answer!)' },
  ][stage]

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="evalPost evaluates 532*+4- to 7">
      <rect x="160" y="40" width="360" height="34" rx="8" fill="#fef3c7" stroke="#b45309" strokeWidth="1.6" />
      <text x="340" y="62" textAnchor="middle" fontSize="14" fontWeight="800" fill="#78350f">
        evalPost("{stages.expr}") →
      </text>

      <rect x="260" y="92" width="160" height="106" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
      {stages.stack.map((val, i) => (
        <Box3D
          key={val + i}
          x={288}
          y={156 - i * 38}
          w={104}
          h={30}
          d={10}
          top="#bbf7d0"
          side="#4ade80"
          front="#dcfce7"
          stroke="#15803d"
          label={val}
          color="#14532d"
        />
      ))}

      <rect x="165" y="222" width="350" height="36" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
      <text x="340" y="245" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#14532d">
        {stages.note}
      </text>
    </svg>
  )
}

function OrderScene({ t }: { t: number }) {
  const p = phase(t, 200, 3200)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Postfix pops b then a; Prefix pops a then b">
      <Box3D
        x={76}
        y={72}
        w={240}
        h={124}
        top="#fde68a"
        side="#f59e0b"
        front="#fef3c7"
        stroke="#b45309"
        label="b = pop(), a = pop()"
        sub="evalPost (Left → Right)"
        color="#78350f"
        fontSize={14}
      />
      <g style={{ opacity: p > 0.35 ? 1 : 0.3 }}>
        <Box3D
          x={354}
          y={72}
          w={240}
          h={124}
          top="#ddd6fe"
          side="#a78bfa"
          front="#f5f3ff"
          stroke="#6d28d9"
          label="a = pop(), b = pop()"
          sub="evalPre (Right → Left)"
          color="#4c1d95"
          fontSize={14}
        />
      </g>
      <rect x="85" y="222" width="510" height="36" rx="10" fill="#fff7ed" stroke="#c2410c" strokeWidth="1.6" />
      <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#7c2d12">
        Order matters for subtraction (-) and division (/)!
      </text>
    </svg>
  )
}

function EvalPreScene({ t }: { t: number }) {
  const p = phase(t, 200, 3400)
  const stepIdx = p < 0.35 ? 0 : p < 0.7 ? 1 : 2
  const steps = [
    { label: 'Push 4, 2, 3 ←', val: '3 * 2 = 6' },
    { label: 'Add 5 + 6', val: '5 + 6 = 11' },
    { label: 'Subtract 11 - 4', val: 'Result = 7' },
  ][stepIdx]

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="evalPre evaluates -+5*324 from right to left to 7">
      <rect x="155" y="42" width="370" height="34" rx="8" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="1.6" />
      <text x="340" y="64" textAnchor="middle" fontSize="14" fontWeight="800" fill="#4c1d95">
        evalPre("-+5*324") ← Right to Left
      </text>

      <Box3D
        x={220}
        y={104}
        w={230}
        h={86}
        d={14}
        top="#ddd6fe"
        side="#a78bfa"
        front="#f5f3ff"
        stroke="#6d28d9"
        label={steps.val}
        sub={steps.label}
        color="#4c1d95"
        fontSize={18}
      />

      <rect x="170" y="222" width="340" height="36" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
      <text x="340" y="245" textAnchor="middle" fontSize="14" fontWeight="800" fill="#14532d">
        Right-to-left scan returns 7
      </text>
    </svg>
  )
}

function Output2Scene({ t }: { t: number }) {
  const p = phase(t, 150, 2000)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Console output 7 7">
      <Box3D
        x={145}
        y={68}
        w={380}
        h={138}
        d={16}
        top="#334155"
        side="#1e293b"
        front="#0f172a"
        stroke="#475569"
        label={p > 0.4 ? '7   7' : '7   ...'}
        sub="stdout (evalPost + evalPre)"
        color="#4ade80"
        fontSize={28}
      />
      <rect x="185" y="226" width="310" height="34" rx="9" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
      <text x="340" y="248" textAnchor="middle" fontSize="14" fontWeight="800" fill="#14532d">
        Both evaluations match: 7 7
      </text>
    </svg>
  )
}

function Program2Quiz({ stop }: { stop: () => void }) {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="In evalPost, if you pop 4 first (b) and 11 second (a) for '-', what is computed?"
        prompt="Pick the exact calculation:"
        selected={picked}
        onChoose={(id) => {
          stop()
          setPicked(id)
        }}
        choices={[
          {
            id: 'a',
            label: '11 - 4 = 7 (second popped minus first popped).',
            correct: true,
            feedback: 'Correct! In postfix, the second popped item is a and the first is b, so a - b = 11 - 4 = 7.',
          },
          {
            id: 'b',
            label: '4 - 11 = -7 (first popped minus second popped).',
            correct: false,
            feedback: 'That would reverse the operands! The deeper item (11) was pushed earlier, so it is a.',
          },
          {
            id: 'c',
            label: '11 + 4 = 15.',
            correct: false,
            feedback: 'The operator is subtraction (-), not addition.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: ExprProgram2Beat, t: number, playing: boolean, toggle: () => void) {
  if (beat.view === 'stack') return <StackAluScene t={t} />
  if (beat.view === 'post') return <EvalPostScene t={t} />
  if (beat.view === 'order') return <OrderScene t={t} />
  if (beat.view === 'pre') return <EvalPreScene t={t} />
  if (beat.view === 'output') return <Output2Scene t={t} />
  return (
    <Program2Quiz
      stop={() => {
        if (playing) toggle()
      }}
    />
  )
}

export function ExprProgram2ExplainerVideo() {
  const p = useStoryPlayer(exprProgram2Story, exprProgram2Duration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Program 2 Evaluation Explainer Video"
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
          disabled={step === exprProgram2Story.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + exprProgram2Story.length + ' · ' + beat.question}
          min={0}
          max={exprProgram2Story.length - 1}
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
        {exprProgram2Chapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                exprProgram2Story.findIndex((b) => b.chapter === c),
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
