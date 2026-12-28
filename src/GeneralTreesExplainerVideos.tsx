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
  gtDuration,
  gtIdeaChapters,
  gtIdeaStory,
  gtProgChapters,
  gtProgStory,
  gtTimeChapters,
  gtTimeStory,
  type GeneralTreesBeat,
} from './generalTreesStories'
import { useStoryPlayer } from './useDataPlayer'
import { useVideoControls } from './useVideoControls'
import { VideoStage } from './VideoStage'
import { ChoiceCheck, phase } from './motion'
import './dataVideo.css'

/** 3D Shaded Sphere Node for Trees */
function TreeSphere3D({
  cx,
  cy,
  r = 22,
  fill,
  stroke,
  label,
  sub,
  color = '#0f172a',
}: {
  cx: number
  cy: number
  r?: number
  fill: string
  stroke: string
  label: string
  sub?: string
  color?: string
}) {
  return (
    <g>
      <circle cx={cx + 2} cy={cy + 4} r={r} fill="#cbd5e1" opacity="0.65" />
      <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth="2.2" />
      <ellipse cx={cx - r * 0.28} cy={cy - r * 0.3} rx={r * 0.35} ry={r * 0.2} fill="#ffffff" opacity="0.55" />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill={color}>
        {label}
      </text>
      {sub && (
        <text x={cx} y={cy + r + 15} textAnchor="middle" fontSize="11" fontWeight="800" fill={color}>
          {sub}
        </text>
      )}
    </g>
  )
}

function VideoShell({
  ariaLabel,
  story,
  chapters,
  renderScene,
}: {
  ariaLabel: string
  story: GeneralTreesBeat[]
  chapters: readonly string[]
  renderScene: (beat: GeneralTreesBeat, t: number, playing: boolean, toggle: () => void) => React.ReactNode
}) {
  const p = useStoryPlayer(story, gtDuration)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)

  return (
    <div
      className="dv dv-pointer-stage"
      {...useVideoControls(playing)}
      role="region"
      aria-label={ariaLabel}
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
        <button aria-label="Next cue" title="Next cue" disabled={step === story.length - 1} onClick={next}>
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
        <select aria-label="Video speed" value={p.speed} onChange={(e) => p.setSpeed(Number(e.target.value))}>
          {[0.5, 1, 1.1, 1.5, 2].map((n) => (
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

/* ---------- 1. General Trees Idea Video ---------- */
function IdeaScene({ view, t }: { view: string; t: number }) {
  const p = phase(t, 200, 2800)

  if (view === 'linear') {
    return (
      <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Linear list vs branching tree">
        {/* Linear */}
        <text x="150" y="42" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e3a8a">
          Linear (1 → 1)
        </text>
        <line x1="70" y1="110" x2="230" y2="110" stroke="#64748b" strokeWidth="3" />
        <TreeSphere3D cx={70} cy={110} r={22} fill="#eff6ff" stroke="#1d4ed8" label="A" color="#1e3a8a" />
        <TreeSphere3D cx={150} cy={110} r={22} fill="#eff6ff" stroke="#1d4ed8" label="B" color="#1e3a8a" />
        <TreeSphere3D cx={230} cy={110} r={22} fill="#eff6ff" stroke="#1d4ed8" label="C" color="#1e3a8a" />

        {/* Tree */}
        <text x="480" y="42" textAnchor="middle" fontSize="14" fontWeight="800" fill="#14532d">
          Tree (1 → many)
        </text>
        <line x1="480" y1="74" x2="390" y2="146" stroke="#15803d" strokeWidth="3" />
        <line x1="480" y1="74" x2="480" y2="146" stroke="#15803d" strokeWidth="3" />
        <line x1="480" y1="74" x2="570" y2="146" stroke="#15803d" strokeWidth="3" />
        <TreeSphere3D cx={480} cy={74} r={24} fill="#fee2e2" stroke="#dc2626" label="A" color="#991b1b" />
        <TreeSphere3D cx={390} cy={146} r={20} fill="#dcfce7" stroke="#15803d" label="B" color="#14532d" />
        <TreeSphere3D cx={480} cy={146} r={20} fill="#dcfce7" stroke="#15803d" label="C" color="#14532d" />
        <TreeSphere3D cx={570} cy={146} r={20} fill="#dcfce7" stroke="#15803d" label="D" color="#14532d" />

        <rect x="85" y="218" width="510" height="36" rx="10" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.8" />
        <text x="340" y="241" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1e3a8a">
          One parent node branches to many children below it
        </text>
      </svg>
    )
  }

  if (view === 'root' || view === 'children' || view === 'path') {
    const isPath = view === 'path'
    const isRoot = view === 'root'
    return (
      <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="7-node general tree with 6 edges">
        <line x1="340" y1="48" x2="195" y2="112" stroke={isPath ? '#15803d' : '#64748b'} strokeWidth="3" />
        <line x1="340" y1="48" x2="340" y2="112" stroke="#64748b" strokeWidth="3" />
        <line x1="340" y1="48" x2="485" y2="112" stroke="#64748b" strokeWidth="3" />
        <line x1="195" y1="112" x2="140" y2="176" stroke="#64748b" strokeWidth="3" />
        <line x1="195" y1="112" x2="250" y2="176" stroke={isPath ? '#15803d' : '#64748b'} strokeWidth="3" />
        <line x1="485" y1="112" x2="485" y2="176" stroke="#64748b" strokeWidth="3" />
        {isPath && p > 0.4 && (
          <line x1="340" y1="112" x2="250" y2="176" stroke="#dc2626" strokeWidth="3" strokeDasharray="6 4" />
        )}

        <TreeSphere3D cx={340} cy={48} r={22} fill="#fee2e2" stroke="#dc2626" label="A" sub={isRoot ? 'Root' : ''} color="#991b1b" />
        <TreeSphere3D cx={195} cy={112} r={20} fill="#eff6ff" stroke="#1d4ed8" label="B" color="#1e3a8a" />
        <TreeSphere3D cx={340} cy={112} r={20} fill="#eff6ff" stroke="#1d4ed8" label="C" color="#1e3a8a" />
        <TreeSphere3D cx={485} cy={112} r={20} fill="#eff6ff" stroke="#1d4ed8" label="D" color="#1e3a8a" />
        <TreeSphere3D cx={140} cy={176} r={19} fill="#dcfce7" stroke="#15803d" label="E" color="#14532d" />
        <TreeSphere3D cx={250} cy={176} r={19} fill="#dcfce7" stroke="#15803d" label="F" color="#14532d" />
        <TreeSphere3D cx={485} cy={176} r={19} fill="#dcfce7" stroke="#15803d" label="G" color="#14532d" />

        <rect x="75" y="222" width="530" height="36" rx="10" fill={isPath ? '#fee2e2' : '#dcfce7'} stroke={isPath ? '#dc2626' : '#15803d'} strokeWidth="1.8" />
        <text x="340" y="245" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={isPath ? '#991b1b' : '#14532d'}>
          {isRoot
            ? '7 nodes → 6 edges (always n - 1 edges)'
            : isPath
              ? 'Joining C and F makes a closed cycle → NOT a tree!'
              : 'General tree: A has 3 children, B has 2, D has 1, leaves have 0'}
        </text>
      </svg>
    )
  }

  return null
}

export function GeneralTreesIdeaVideo() {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <VideoShell
      ariaLabel="General Trees Idea Explainer Video"
      story={gtIdeaStory}
      chapters={gtIdeaChapters}
      renderScene={(beat, t, playing, toggle) =>
        beat.view === 'quiz' ? (
          <div className="dv-quiz">
            <ChoiceCheck
              label="A general tree has 7 nodes. How many edges does it have?"
              prompt="Pick the exact count:"
              selected={picked}
              onChoose={(id) => {
                if (playing) toggle()
                setPicked(id)
              }}
              choices={[
                {
                  id: 'a',
                  label: '6 edges (n - 1, because every non-root node has 1 edge above it).',
                  correct: true,
                  feedback: 'Correct! 7 nodes always have 7 - 1 = 6 edges.',
                },
                {
                  id: 'b',
                  label: '7 edges (one for every node including the root).',
                  correct: false,
                  feedback: 'The root has no parent edge above it, so it is n - 1.',
                },
                {
                  id: 'c',
                  label: '14 edges (two per node).',
                  correct: false,
                  feedback: 'Every node except the root has exactly one parent edge.',
                },
              ]}
            />
          </div>
        ) : (
          <IdeaScene view={beat.view} t={t} />
        )
      }
    />
  )
}

/* ---------- 2. General Trees Time: code Video ---------- */
function TimeScene({ view, t }: { view: string; t: number }) {
  const p = phase(t, 200, 2600)
  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="General tree level() time and space complexity">
      {view === 'worst' ? (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              {i < 3 && <line x1={160 + i * 110} y1="112" x2={270 + i * 110} y2="112" stroke="#dc2626" strokeWidth="3" />}
              <TreeSphere3D cx={160 + i * 110} cy={112} r={24} fill="#fee2e2" stroke="#dc2626" label={`N${i}`} color="#991b1b" />
            </g>
          ))}
          <rect x="85" y="220" width="510" height="36" rx="10" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.8" />
          <text x="340" y="243" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#991b1b">
            Straight-line tree: height h = n - 1 → level() takes O(n)
          </text>
        </g>
      ) : (
        <g>
          <TreeSphere3D cx={165} cy={112} r={46} fill="#eff6ff" stroke="#1d4ed8" label={view === 'space' ? 'parent[n]' : 'while (h)'} color="#1e3a8a" />
          <path d="M 225 112 L 285 112" stroke="#1d4ed8" strokeWidth="3" />
          <polygon points="289,112 277,106 277,118" fill="#1d4ed8" />
          <g style={{ opacity: p > 0.3 ? 1 : 0.35 }}>
            <TreeSphere3D
              cx={360}
              cy={112}
              r={48}
              fill="#dcfce7"
              stroke="#15803d"
              label={view === 'space' ? 'O(n) Space' : view === 'oh' ? '3h + 3' : 'h steps'}
              color="#14532d"
            />
          </g>
          <path d="M 422 112 L 478 112" stroke="#15803d" strokeWidth="3" />
          <polygon points="482,112 470,106 470,118" fill="#15803d" />
          <g style={{ opacity: p > 0.6 ? 1 : 0.35 }}>
            <TreeSphere3D
              cx={545}
              cy={112}
              r={44}
              fill="#fef3c7"
              stroke="#b45309"
              label={view === 'space' ? 'Extra O(1)' : 'O(h)'}
              color="#78350f"
            />
          </g>
          <rect x="85" y="220" width="510" height="36" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.8" />
          <text x="340" y="243" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#14532d">
            {view === 'space'
              ? 'parent[] takes O(n) space • variables i, l take O(1)'
              : 'Climbing h parent links takes 3h + 3 steps → O(h)'}
          </text>
        </g>
      )}
    </svg>
  )
}

export function GeneralTreesTimeVideo() {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <VideoShell
      ariaLabel="General Trees Time Complexity Explainer Video"
      story={gtTimeStory}
      chapters={gtTimeChapters}
      renderScene={(beat, t, playing, toggle) =>
        beat.view === 'quiz' ? (
          <div className="dv-quiz">
            <ChoiceCheck
              label="In the worst case (a straight-line tree), what is the time complexity of level()?"
              prompt="Pick the worst-case time:"
              selected={picked}
              onChoose={(id) => {
                if (playing) toggle()
                setPicked(id)
              }}
              choices={[
                {
                  id: 'a',
                  label: 'O(n) — because height h = n - 1.',
                  correct: true,
                  feedback: 'Correct! You may climb up through all n - 1 edges.',
                },
                {
                  id: 'b',
                  label: 'O(1) — it always takes one step.',
                  correct: false,
                  feedback: 'Only the root is 0 steps; deeper nodes climb h parent links.',
                },
                {
                  id: 'c',
                  label: 'O(n²) — it uses nested loops.',
                  correct: false,
                  feedback: 'level() has a single while loop, so it is at most O(n).',
                },
              ]}
            />
          </div>
        ) : (
          <TimeScene view={beat.view} t={t} />
        )
      }
    />
  )
}

/* ---------- 3. General Trees Program Video ---------- */
function ProgScene({ view, t }: { view: string; t: number }) {
  const p = phase(t, 200, 2600)
  const nodes = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
  const parents = ['-1', '0', '0', '0', '1', '1', '3']

  if (view === 'output') {
    return (
      <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Console output for general tree program">
        <rect x="65" y="42" width="550" height="156" rx="14" fill="#0f172a" stroke="#334155" strokeWidth="2" />
        <rect x="65" y="42" width="550" height="32" rx="14" fill="#1e293b" />
        <circle cx="88" cy="58" r="5" fill="#ef4444" />
        <circle cx="106" cy="58" r="5" fill="#f59e0b" />
        <circle cx="124" cy="58" r="5" fill="#22c55e" />
        <text x="340" y="62" textAnchor="middle" fontSize="12" fontWeight="700" fill="#94a3b8">
          stdout — general_tree.c
        </text>
        <text x="90" y="138" fontSize="16" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#4ade80">
          {p > 0.35 ? 'A:3,0 B:2,1 C:0,1 D:1,1 E:0,2 F:0,2 G:0,2 height=2' : 'A:3,0 B:2,1 C:0,1 ...'}
        </text>
        <rect x="115" y="218" width="450" height="36" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
        <text x="340" y="241" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#14532d">
          Format: node:degree,level followed by tree height=2
        </text>
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 680 280" className="dv-svg" role="img" aria-label="Parent array representation of general tree">
      {nodes.map((ch, i) => (
        <g key={ch}>
          <TreeSphere3D
            cx={100 + i * 80}
            cy={92}
            r={24}
            fill={i === 0 ? '#fee2e2' : '#eff6ff'}
            stroke={i === 0 ? '#dc2626' : '#1d4ed8'}
            label={ch}
            sub={`p: ${parents[i]}`}
            color={i === 0 ? '#991b1b' : '#1e3a8a'}
          />
        </g>
      ))}
      <rect x="80" y="216" width="520" height="38" rx="10" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="1.8" />
      <text x="340" y="240" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1e3a8a">
        {view === 'degree'
          ? 'degree(i) counts how many nodes have parent[j] == i'
          : view === 'level'
            ? 'level(i) walks up parent[i] until -1; max level = height (2)'
            : 'parent[0] = -1 marks root A; each child stores its parent index'}
      </text>
    </svg>
  )
}

export function GeneralTreesProgramVideo() {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <VideoShell
      ariaLabel="General Trees Program Explainer Video"
      story={gtProgStory}
      chapters={gtProgChapters}
      renderScene={(beat, t, playing, toggle) =>
        beat.view === 'quiz' ? (
          <div className="dv-quiz">
            <ChoiceCheck
              label="In the parent array representation, what value is stored in parent[0] for the root?"
              prompt="Pick the root marker:"
              selected={picked}
              onChoose={(id) => {
                if (playing) toggle()
                setPicked(id)
              }}
              choices={[
                {
                  id: 'a',
                  label: '-1 (because the root has no parent).',
                  correct: true,
                  feedback: 'Correct! level(i) stops its while loop when i reaches -1.',
                },
                {
                  id: 'b',
                  label: '0 (pointing to itself).',
                  correct: false,
                  feedback: 'Pointing to 0 would cause an infinite loop in level(0)!',
                },
                {
                  id: 'c',
                  label: 'n (the total number of nodes).',
                  correct: false,
                  feedback: '-1 is used as the sentinel for no parent.',
                },
              ]}
            />
          </div>
        ) : (
          <ProgScene view={beat.view} t={t} />
        )
      }
    />
  )
}
