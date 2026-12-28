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
  exprProgramChapters,
  exprProgramDuration,
  exprProgramStory,
  type ExprProgramBeat,
} from './exprProgramStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

function Cube3D({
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
        <text x={x + w / 2} y={y + h - 6} textAnchor="middle" fontSize="10" fontWeight="700" fill={color} opacity="0.8">
          {sub}
        </text>
      )}
    </g>
  )
}

function SetupScene({ t }: { t: number }) {
  const p = phase(t, 200, 2600)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="char stack st[50], top = -1, and out[50]">
      <Cube3D
        x={90}
        y={82}
        w={150}
        h={110}
        top="#dbeafe"
        side="#93c5fd"
        front="#eff6ff"
        stroke="#1d4ed8"
        label="char st[50]"
        sub="operator stack"
        color="#1e3a8a"
      />
      <g style={{ opacity: p > 0.25 ? 1 : 0.25 }}>
        <Cube3D
          x={280}
          y={114}
          w={110}
          h={52}
          top="#fde68a"
          side="#f59e0b"
          front="#fef3c7"
          stroke="#b45309"
          label="top = -1"
          sub="empty"
          color="#78350f"
        />
      </g>
      <g style={{ opacity: p > 0.5 ? 1 : 0.25 }}>
        <Cube3D
          x={432}
          y={82}
          w={156}
          h={110}
          top="#bbf7d0"
          side="#4ade80"
          front="#dcfce7"
          stroke="#15803d"
          label="char out[50]"
          sub="answer buffer"
          color="#14532d"
        />
      </g>
      <rect x="75" y="222" width="530" height="36" rx="10" fill="#f8fafc" stroke="#64748b" strokeWidth="1.6" />
      <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#334155">
        One shared stack st[50] + out[50] powers both conversions
      </text>
    </svg>
  )
}

function PrecScene({ t }: { t: number }) {
  const p = phase(t, 200, 2800)
  const tiers = [
    { op: '^', rank: 'Rank 3', x: 110, y: 74, h: 120, top: '#fecaca', side: '#f87171', front: '#fee2e2', stroke: '#b91c1c', color: '#7f1d1d' },
    { op: '* / %', rank: 'Rank 2', x: 270, y: 108, h: 86, top: '#fde68a', side: '#f59e0b', front: '#fef3c7', stroke: '#b45309', color: '#78350f' },
    { op: '+ -', rank: 'Rank 1', x: 430, y: 142, h: 52, top: '#bbf7d0', side: '#4ade80', front: '#dcfce7', stroke: '#15803d', color: '#14532d' },
  ]
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="prec() returns 3 for power, 2 for mul/div/mod, 1 for add/sub">
      {tiers.map((b, i) => (
        <g key={b.op} style={{ opacity: p > i * 0.25 ? 1 : 0.3 }}>
          <Cube3D
            x={b.x}
            y={b.y}
            w={125}
            h={b.h}
            d={14}
            top={b.top}
            side={b.side}
            front={b.front}
            stroke={b.stroke}
            label={b.op}
            sub={b.rank}
            color={b.color}
            fontSize={18}
          />
        </g>
      ))}
      <rect x="100" y="222" width="480" height="36" rx="10" fill="#fff7ed" stroke="#c2410c" strokeWidth="1.6" />
      <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#7c2d12">
        prec(c) decides: pop higher/equal top, or push c
      </text>
    </svg>
  )
}

function PostfixScene({ t }: { t: number }) {
  const p = phase(t, 200, 3800)
  const outChars = ['A', 'B', 'C', 'D', '^', 'E', '-', '*', '+']
  const shown = Math.max(1, Math.ceil(p * outChars.length))

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="postfix converts A+B*(C^D-E) to ABCD^E-*+">
      <rect x="65" y="42" width="220" height="34" rx="8" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.6" />
      <text x="175" y="64" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e3a8a">
        Infix: A+B*(C^D-E)
      </text>

      {/* 3D Operator Stack */}
      <rect x="98" y="96" width="150" height="92" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
      <text x="173" y="206" textAnchor="middle" fontSize="12" fontWeight="800" fill="#475569">
        Stack holds ( * - ^
      </text>
      {['+', '*', '('].map((op, i) => (
        <Cube3D
          key={i}
          x={126}
          y={152 - i * 24}
          w={94}
          h={20}
          d={8}
          top="#fed7aa"
          side="#fb923c"
          front="#ffedd5"
          stroke="#c2410c"
          label={op}
          color="#7c2d12"
          fontSize={13}
        />
      ))}

      {/* Output 3D tiles */}
      <text x="455" y="64" textAnchor="middle" fontSize="14" fontWeight="800" fill="#14532d">
        Postfix out[]
      </text>
      {outChars.slice(0, shown).map((ch, i) => {
        const col = i % 5
        const row = Math.floor(i / 5)
        return (
          <Cube3D
            key={i}
            x={318 + col * 62}
            y={88 + row * 56}
            w={46}
            h={38}
            d={9}
            top="#bbf7d0"
            side="#4ade80"
            front="#dcfce7"
            stroke="#15803d"
            label={ch}
            color="#14532d"
          />
        )
      })}

      <rect x="145" y="226" width="390" height="36" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
      <text x="340" y="249" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#14532d">
        Result: ABCD^E-*+
      </text>
    </svg>
  )
}

function PrefixScene({ t }: { t: number }) {
  const p = phase(t, 200, 3800)
  const flipped = p > 0.55
  const raw = ['D', 'C', 'B', 'A', '+', '*', '-']
  const rev = ['-', '*', '+', 'A', 'B', 'C', 'D']
  const arr = flipped ? rev : raw

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="prefix scans right-to-left and reverses to -*+ABCD">
      <rect x="160" y="42" width="360" height="34" rx="8" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="1.6" />
      <text x="340" y="64" textAnchor="middle" fontSize="14" fontWeight="800" fill="#4c1d95">
        {flipped ? 'Step 2: Reverse out[] → -*+ABCD' : 'Step 1: Scan (A+B)*C-D from right ←'}
      </text>

      {arr.map((ch, i) => (
        <Cube3D
          key={i}
          x={96 + i * 70}
          y={122}
          w={52}
          h={44}
          d={10}
          top={flipped ? '#bbf7d0' : '#ddd6fe'}
          side={flipped ? '#4ade80' : '#a78bfa'}
          front={flipped ? '#dcfce7' : '#f5f3ff'}
          stroke={flipped ? '#15803d' : '#6d28d9'}
          label={ch}
          color={flipped ? '#14532d' : '#4c1d95'}
        />
      ))}

      <rect x="145" y="218" width="390" height="38" rx="10" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="1.6" />
      <text x="340" y="242" textAnchor="middle" fontSize="14" fontWeight="800" fill="#4c1d95">
        {flipped ? 'Final Prefix: -*+ABCD' : 'Collected backwards: DCBA+*-'}
      </text>
    </svg>
  )
}

function OutputScene({ t }: { t: number }) {
  const p = phase(t, 150, 2200)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Console output ABCD^E-*+ -*+ABCD">
      <Cube3D
        x={105}
        y={68}
        w={455}
        h={138}
        d={16}
        top="#334155"
        side="#1e293b"
        front="#0f172a"
        stroke="#475569"
        label={p > 0.4 ? 'ABCD^E-*+  -*+ABCD' : 'ABCD^E-*+  ...'}
        sub="stdout (printf)"
        color="#4ade80"
        fontSize={22}
      />
      <rect x="130" y="226" width="420" height="34" rx="9" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
      <text x="340" y="248" textAnchor="middle" fontSize="14" fontWeight="800" fill="#14532d">
        Both conversions printed cleanly in O(n)
      </text>
    </svg>
  )
}

function ProgramQuiz({ stop }: { stop: () => void }) {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="Why does prefix() reverse the collected output string at the end?"
        prompt="Choose the right reason:"
        selected={picked}
        onChoose={(id) => {
          stop()
          setPicked(id)
        }}
        choices={[
          {
            id: 'a',
            label: 'Because it scans the infix expression from right to left, so signs arrive backwards.',
            correct: true,
            feedback: 'Exactly! Scanning from the right builds the answer in reverse, so one final flip restores prefix order.',
          },
          {
            id: 'b',
            label: 'Because C arrays always store characters in reverse order.',
            correct: false,
            feedback: 'C arrays store characters in the order you write them.',
          },
          {
            id: 'c',
            label: 'To convert the prefix answer into postfix.',
            correct: false,
            feedback: 'Reversing the collected string produces the final prefix expression.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: ExprProgramBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.view === 'setup') return <SetupScene t={t} />
  if (beat.view === 'prec') return <PrecScene t={t} />
  if (beat.view === 'postfix') return <PostfixScene t={t} />
  if (beat.view === 'prefix') return <PrefixScene t={t} />
  if (beat.view === 'output') return <OutputScene t={t} />
  return (
    <ProgramQuiz
      stop={() => {
        if (playing) toggle()
      }}
    />
  )
}

export function ExprProgramExplainerVideo() {
  const p = useStoryPlayer(exprProgramStory, exprProgramDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Program 1 Conversion Explainer Video"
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
          disabled={step === exprProgramStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + exprProgramStory.length + ' · ' + beat.question}
          min={0}
          max={exprProgramStory.length - 1}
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
        {exprProgramChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                exprProgramStory.findIndex((b) => b.chapter === c),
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
