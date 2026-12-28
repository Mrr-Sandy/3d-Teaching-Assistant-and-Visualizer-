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
  exprTimeCodeChapters,
  exprTimeCodeDuration,
  exprTimeCodeStory,
  type ExprTimeCodeBeat,
} from './exprTimeCodeStory'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

/** 3D Isometric Cube / Block */
function IsoBlock3D({
  x,
  y,
  w,
  h,
  d = 12,
  topFill,
  sideFill,
  frontFill,
  stroke,
  label,
  sublabel,
  textColor = '#0f172a',
  opacity = 1,
  fontSize = 15,
}: {
  x: number
  y: number
  w: number
  h: number
  d?: number
  topFill: string
  sideFill: string
  frontFill: string
  stroke: string
  label?: string
  sublabel?: string
  textColor?: string
  opacity?: number
  fontSize?: number
}) {
  return (
    <g style={{ opacity }}>
      <polygon
        points={`${x},${y} ${x + d},${y - d * 0.65} ${x + w + d},${y - d * 0.65} ${x + w},${y}`}
        fill={topFill}
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon
        points={`${x + w},${y} ${x + w + d},${y - d * 0.65} ${x + w + d},${y + h - d * 0.65} ${x + w},${y + h}`}
        fill={sideFill}
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x={x} y={y} width={w} height={h} rx="2" fill={frontFill} stroke={stroke} strokeWidth="1.8" />
      {label && (
        <text
          x={x + w / 2}
          y={y + h / 2 + (sublabel ? 1 : 5)}
          textAnchor="middle"
          fontSize={fontSize}
          fontWeight="800"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fill={textColor}
        >
          {label}
        </text>
      )}
      {sublabel && (
        <text
          x={x + w / 2}
          y={y + h - 6}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill={textColor}
          opacity="0.82"
        >
          {sublabel}
        </text>
      )}
    </g>
  )
}

/** Scene 1: Reading n signs once with a 3D scanner beam */
function ReadingScene({ t }: { t: number }) {
  const sweep = phase(t, 200, 3600)
  const tokens = ['A', '+', 'B', '*', 'C', '-', 'D']
  const activeIdx = Math.min(tokens.length - 1, Math.floor(sweep * tokens.length))
  const beamX = 112 + activeIdx * 72

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="One loop reads n signs once in O(n)">
      {/* 3D Track base */}
      <polygon points="75,186 98,170 612,170 588,186" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.6" />
      <rect x="75" y="186" width="513" height="14" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.6" />

      {/* 3D Scanner beam */}
      <g style={{ transform: `translateX(${beamX - 112}px)` }}>
        <polygon points="104,54 148,54 156,120 96,120" fill="#dbeafe" opacity="0.55" />
        <rect x="108" y="34" width="36" height="22" rx="6" fill="#1d4ed8" />
        <text x="126" y="49" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
          i = {activeIdx}
        </text>
      </g>

      {/* 3D Token Cubes */}
      {tokens.map((tok, i) => {
        const done = i <= activeIdx
        const isCurrent = i === activeIdx
        return (
          <g key={i}>
            <IsoBlock3D
              x={100 + i * 72}
              y={isCurrent ? 124 : 130}
              w={52}
              h={46}
              d={11}
              topFill={isCurrent ? '#93c5fd' : done ? '#bbf7d0' : '#f1f5f9'}
              sideFill={isCurrent ? '#60a5fa' : done ? '#86efac' : '#cbd5e1'}
              frontFill={isCurrent ? '#eff6ff' : done ? '#dcfce7' : '#ffffff'}
              stroke={isCurrent ? '#1d4ed8' : done ? '#15803d' : '#64748b'}
              label={tok}
              sublabel={done ? '1×' : ''}
              textColor={isCurrent ? '#1e3a8a' : done ? '#14532d' : '#334155'}
            />
          </g>
        )
      })}

      {/* Summary badge */}
      <rect x="130" y="218" width="420" height="38" rx="10" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.8" />
      <text x="340" y="242" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e3a8a">
        for (i = 0; i &lt; n; i++) → n reads → O(n)
      </text>
    </svg>
  )
}

/** Scene 2: Each operator pushed once & popped at most once */
function PopsScene({ t }: { t: number }) {
  const p = phase(t, 250, 3800)
  const ops = ['+', '*', '-']

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Each operator pushed once and popped once, at most n pops total">
      {/* Left: 3D Stack container */}
      <text x="175" y="42" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e293b">
        3D Operator Stack
      </text>
      <polygon points="118,200 138,186 232,186 212,200" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.8" />
      <rect x="118" y="64" width="94" height="136" fill="#f8fafc" stroke="#64748b" strokeWidth="2" strokeDasharray="5 4" />

      {ops.map((op, i) => {
        const popped = p > 0.45 + i * 0.16
        const targetX = popped ? 430 + i * 64 : 135
        const targetY = popped ? 142 : 154 - i * 40
        return (
          <g key={op} style={{ transition: 'transform 0.3s ease' }}>
            <IsoBlock3D
              x={targetX}
              y={targetY}
              w={56}
              h={34}
              d={10}
              topFill={popped ? '#bbf7d0' : '#fed7aa'}
              sideFill={popped ? '#4ade80' : '#fb923c'}
              frontFill={popped ? '#dcfce7' : '#ffedd5'}
              stroke={popped ? '#15803d' : '#c2410c'}
              label={op}
              textColor={popped ? '#14532d' : '#7c2d12'}
            />
          </g>
        )
      })}

      {/* Center: Push once -> Pop once arrow */}
      <path d="M 245 125 C 295 82, 355 82, 405 125" fill="none" stroke="#15803d" strokeWidth="3" strokeDasharray="6 4" />
      <polygon points="408,128 395,125 402,115" fill="#15803d" />
      <rect x="256" y="54" width="142" height="32" rx="8" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
      <text x="327" y="75" textAnchor="middle" fontSize="13" fontWeight="800" fill="#14532d">
        1 Push + 1 Pop max
      </text>

      {/* Right: Output bin */}
      <text x="520" y="42" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e293b">
        Popped Output (≤ n)
      </text>
      <polygon points="414,192 434,178 632,178 612,192" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.6" />
      <rect x="414" y="192" width="198" height="12" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.6" />

      {/* Bottom Rule */}
      <rect x="70" y="224" width="540" height="38" rx="10" fill="#fff7ed" stroke="#c2410c" strokeWidth="1.8" />
      <text x="340" y="248" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#7c2d12">
        Total pops across ALL iterations ≤ n → O(n), NOT O(n²)
      </text>
    </svg>
  )
}

/** Scene 3: Total = n + n = 2n -> O(n) vs O(n^2) */
function TotalScene({ t }: { t: number }) {
  const grow = phase(t, 200, 2600)
  const hRead = Math.round(74 * grow)
  const hPop = Math.round(74 * grow)

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Total work is n + n = 2n, which is O(n), not n times n">
      {/* Reads 3D Pillar */}
      <IsoBlock3D
        x={90}
        y={192 - hRead}
        w={78}
        h={Math.max(18, hRead)}
        d={14}
        topFill="#93c5fd"
        sideFill="#3b82f6"
        frontFill="#dbeafe"
        stroke="#1d4ed8"
        label="n"
        textColor="#1e3a8a"
      />
      <text x="129" y="216" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1e3a8a">
        Reads
      </text>

      <text x="206" y="162" textAnchor="middle" fontSize="24" fontWeight="800" fill="#334155">
        +
      </text>

      {/* Pops 3D Pillar */}
      <IsoBlock3D
        x={236}
        y={192 - hPop}
        w={78}
        h={Math.max(18, hPop)}
        d={14}
        topFill="#fdba74"
        sideFill="#f97316"
        frontFill="#ffedd5"
        stroke="#c2410c"
        label="≤ n"
        textColor="#7c2d12"
      />
      <text x="275" y="216" textAnchor="middle" fontSize="13" fontWeight="800" fill="#7c2d12">
        All pops
      </text>

      <text x="352" y="162" textAnchor="middle" fontSize="24" fontWeight="800" fill="#334155">
        =
      </text>

      {/* Combined 2n = O(n) 3D Pillar */}
      <IsoBlock3D
        x={384}
        y={192 - (hRead + hPop) * 0.72}
        w={88}
        h={Math.max(22, Math.round((hRead + hPop) * 0.72))}
        d={14}
        topFill="#86efac"
        sideFill="#22c55e"
        frontFill="#dcfce7"
        stroke="#15803d"
        label="2n → O(n)"
        textColor="#14532d"
        fontSize={14}
      />
      <text x="428" y="216" textAnchor="middle" fontSize="13" fontWeight="800" fill="#15803d">
        Total time
      </text>

      {/* Crossed-out O(n^2) ghost tower */}
      <g opacity="0.72">
        <rect x="524" y="34" width="76" height="158" rx="4" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" strokeDasharray="6 4" />
        <text x="562" y="108" textAnchor="middle" fontSize="16" fontWeight="800" fill="#b91c1c">
          n × n
        </text>
        <line x1="516" y1="184" x2="608" y2="42" stroke="#dc2626" strokeWidth="3.5" />
        <text x="562" y="216" textAnchor="middle" fontSize="13" fontWeight="800" fill="#b91c1c">
          NOT O(n²)
        </text>
      </g>

      <rect x="140" y="232" width="400" height="34" rx="9" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
      <text x="340" y="254" textAnchor="middle" fontSize="14" fontWeight="800" fill="#14532d">
        n + n = 2n → drop constant → O(n)
      </text>
    </svg>
  )
}

/** Scene 4: Solving postfix in one O(n) pass */
function SolvingScene({ t }: { t: number }) {
  const p = phase(t, 200, 3200)
  const items = ['5', '3', '+', '2', '*']
  const active = Math.min(items.length - 1, Math.floor(p * items.length))

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Solving postfix takes one loop with constant work per sign, O(n)">
      {/* Postfix stream */}
      {items.map((sym, i) => {
        const isNow = i === active
        const done = i < active
        return (
          <IsoBlock3D
            key={i}
            x={72 + i * 68}
            y={isNow ? 104 : 112}
            w={48}
            h={42}
            d={10}
            topFill={isNow ? '#fde68a' : done ? '#bbf7d0' : '#f1f5f9'}
            sideFill={isNow ? '#f59e0b' : done ? '#4ade80' : '#cbd5e1'}
            frontFill={isNow ? '#fef3c7' : done ? '#dcfce7' : '#ffffff'}
            stroke={isNow ? '#b45309' : done ? '#15803d' : '#64748b'}
            label={sym}
            sublabel="O(1)"
            textColor={isNow ? '#78350f' : done ? '#14532d' : '#334155'}
          />
        )
      })}

      {/* Arrow into 3D Value Stack */}
      <path d="M 412 132 L 460 132" stroke="#1d4ed8" strokeWidth="3" />
      <polygon points="464,132 453,126 453,138" fill="#1d4ed8" />

      {/* 3D Evaluation Engine Box */}
      <IsoBlock3D
        x={472}
        y={86}
        w={136}
        h={86}
        d={16}
        topFill="#bfdbfe"
        sideFill="#60a5fa"
        frontFill="#eff6ff"
        stroke="#1d4ed8"
        label={active >= 2 ? (active >= 4 ? 'Ans = 16' : '5 + 3 = 8') : 'Push num'}
        sublabel="1 step per sign"
        textColor="#1e3a8a"
        fontSize={15}
      />

      <rect x="100" y="218" width="480" height="38" rx="10" fill="#fef3c7" stroke="#b45309" strokeWidth="1.8" />
      <text x="340" y="242" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#78350f">
        1 loop × O(1) work per sign = O(n) solving time
      </text>
    </svg>
  )
}

/** Scene 5: Extra space O(n) */
function SpaceScene({ t }: { t: number }) {
  const fill = phase(t, 200, 3000)
  const count = Math.max(1, Math.min(5, Math.ceil(fill * 5)))
  const labels = ['(', '+', '(', '*', '-']

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Extra space is O(n) because the stack can hold up to n signs">
      {/* 3D Stack well */}
      <polygon points="245,212 268,196 428,196 405,212" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.8" />
      <rect x="245" y="42" width="160" height="170" fill="#f8fafc" stroke="#64748b" strokeWidth="2" strokeDasharray="5 4" />

      {labels.slice(0, count).map((lbl, i) => (
        <IsoBlock3D
          key={i}
          x={268}
          y={174 - i * 31}
          w={114}
          h={24}
          d={10}
          topFill="#ddd6fe"
          sideFill="#a78bfa"
          frontFill="#f5f3ff"
          stroke="#6d28d9"
          label={lbl}
          textColor="#4c1d95"
          fontSize={14}
        />
      ))}

      {/* Height bracket */}
      <line x1="448" y1="48" x2="448" y2="206" stroke="#6d28d9" strokeWidth="2.5" />
      <line x1="440" y1="48" x2="456" y2="48" stroke="#6d28d9" strokeWidth="2.5" />
      <line x1="440" y1="206" x2="456" y2="206" stroke="#6d28d9" strokeWidth="2.5" />
      <text x="468" y="132" fontSize="15" fontWeight="800" fill="#5b21b6">
        Up to n signs
      </text>

      <rect x="110" y="226" width="460" height="36" rx="10" fill="#f5f3ff" stroke="#6d28d9" strokeWidth="1.8" />
      <text x="340" y="249" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#4c1d95">
        Worst-case stack height = n → O(n) Extra Space
      </text>
    </svg>
  )
}

function TimeCodeQuiz({ stop }: { stop: () => void }) {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="Why is infix-to-postfix conversion O(n) even with a while loop inside the for loop?"
        prompt="Pick the best reason:"
        selected={picked}
        onChoose={(id) => {
          stop()
          setPicked(id)
        }}
        choices={[
          {
            id: 'a',
            label: 'Each operator is pushed once and popped at most once (≤ n pops total).',
            correct: true,
            feedback: 'Spot on! Total work is n reads + at most n pops = 2n, which is O(n).',
          },
          {
            id: 'b',
            label: 'The while loop runs n times on every single iteration of the for loop.',
            correct: false,
            feedback: 'If that happened it would be O(n²), which is not true here.',
          },
          {
            id: 'c',
            label: 'The stack automatically clears itself in O(1) without popping.',
            correct: false,
            feedback: 'Operators are actually popped one by one, just at most once each.',
          },
        ]}
      />
    </div>
  )
}

function renderScene(beat: ExprTimeCodeBeat, t: number, playing: boolean, toggle: () => void) {
  if (beat.view === 'reading') return <ReadingScene t={t} />
  if (beat.view === 'pops') return <PopsScene t={t} />
  if (beat.view === 'total') return <TotalScene t={t} />
  if (beat.view === 'solving') return <SolvingScene t={t} />
  if (beat.view === 'space') return <SpaceScene t={t} />
  return (
    <TimeCodeQuiz
      stop={() => {
        if (playing) toggle()
      }}
    />
  )
}

export function ExprTimeCodeExplainerVideo() {
  const p = useStoryPlayer(exprTimeCodeStory, exprTimeCodeDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label="Expressions Time Complexity Explainer Video"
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
          disabled={step === exprTimeCodeStory.length - 1}
          onClick={next}
        >
          <ChevronRight />
        </button>
        <input
          type="range"
          aria-label="Video timeline"
          aria-valuetext={step + 1 + ' of ' + exprTimeCodeStory.length + ' · ' + beat.question}
          min={0}
          max={exprTimeCodeStory.length - 1}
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
        {exprTimeCodeChapters.map((c) => (
          <button
            key={c}
            aria-pressed={c === beat.chapter}
            onClick={() =>
              go(
                exprTimeCodeStory.findIndex((b) => b.chapter === c),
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
