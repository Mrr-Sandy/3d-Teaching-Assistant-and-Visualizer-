import { useState } from 'react'
import { ChoiceCheck, mix, phase } from '../../../motion'
import { Block3D, Edge3D, TreeDefs, TreeOrb3D } from './videos/Tree3DPrimitives'
import { TreeVideoShell } from './videos/TreeVideoShell'
import { gtIdeaVideoChapters, gtIdeaVideoStory } from './generalTreesIdeaVideoStory'

function LinearScene({ t }: { t: number }) {
  const pulse = phase(t, 200, 2600)
  const collide = phase(t, 2900, 1400)
  const travelX = mix(86, 514, pulse)

  return (
    <svg viewBox="0 0 680 295" className="dv-svg" role="img" aria-label="Linear array or linked list has only 1 next pointer">
      <TreeDefs />
      <polygon points="34,170 64,132 644,132 614,170" fill="url(#u2-shelf-grad)" stroke="#c4cecc" strokeWidth="1.5" />

      {['A', 'B', 'C', 'D', 'E'].map((item, idx) => {
        const bx = 54 + idx * 124
        return (
          <g key={item}>
            {idx < 4 ? (
              <>
                <line x1={bx + 76} y1={116} x2={bx + 114} y2={116} stroke="#1a5cbf" strokeWidth="3.2" />
                <polygon points={`${bx + 120},116 ${bx + 109},110 ${bx + 109},122`} fill="#1a5cbf" />
              </>
            ) : null}
            <Block3D
              x={bx}
              y={92}
              w={64}
              h={48}
              label={item}
              tone={idx === 0 ? 'red' : 'blu'}
              sub={idx < 4 ? '1 next →' : 'NULL'}
            />
          </g>
        )
      })}

      <circle cx={travelX} cy={116} r="7" fill="#14754a" stroke="#ffffff" strokeWidth="2" />

      <g style={{ opacity: collide }}>
        <path d="M 86 82 C 120 34, 240 34, 290 76" fill="none" stroke="#c62823" strokeWidth="2.8" strokeDasharray="5 4" />
        <text x="195" y="42" textAnchor="middle" fontSize="13" fontWeight="800" fill="#c62823">
          C? D? No second branch slot in a straight line!
        </text>
      </g>

      <rect x="65" y="232" width="550" height="40" rx="10" fill="#eff6ff" stroke="#1a5cbf" strokeWidth="1.8" />
      <text x="340" y="257" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1e3a8a">
        Linear data: every item links to only 1 next item (A → B → C → D → E)
      </text>
    </svg>
  )
}

function BranchScene({ t }: { t: number }) {
  const morph = phase(t, 300, 2200)
  const fan = phase(t, 1200, 1800)

  const ax = mix(110, 340, morph)
  const ay = mix(130, 74, morph)
  const bx = mix(220, 185, morph)
  const by = mix(130, 174, morph)
  const cx = mix(330, 340, morph)
  const cy = mix(130, 174, morph)
  const dx = mix(440, 495, morph)
  const dy = mix(130, 174, morph)

  return (
    <svg viewBox="0 0 680 305" className="dv-svg" role="img" aria-label="Node A rises to become the root and branches to B, C, and D">
      <TreeDefs />
      <g style={{ opacity: fan }}>
        <polygon points="90,206 115,182 565,182 590,206" fill="url(#u2-shelf-grad)" stroke="#c4cecc" strokeWidth="1.4" />
        <text x="58" y="199" fontSize="12" fontWeight="700" fill="#566173">
          Level 1
        </text>
      </g>

      <Edge3D x1={ax} y1={ay} x2={bx} y2={by} color="#15803d" opacity={0.35 + fan * 0.65} />
      <Edge3D x1={ax} y1={ay} x2={cx} y2={cy} color="#15803d" opacity={0.35 + fan * 0.65} />
      <Edge3D x1={ax} y1={ay} x2={dx} y2={dy} color="#15803d" opacity={0.35 + fan * 0.65} />

      <TreeOrb3D cx={ax} cy={ay} r={24} label="A" tone="red" tag="Root" />
      <TreeOrb3D cx={bx} cy={by} r={21} label="B" tone="grn" />
      <TreeOrb3D cx={cx} cy={cy} r={21} label="C" tone="grn" />
      <TreeOrb3D cx={dx} cy={dy} r={21} label="D" tone="grn" />

      <rect x="70" y="242" width="540" height="40" rx="10" fill="#dcfce7" stroke="#15803d" strokeWidth="1.8" />
      <text x="340" y="267" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#14532d">
        One node A branches downward to hold B, C, and D together
      </text>
    </svg>
  )
}

function LevelsScene({ t }: { t: number }) {
  const l1 = phase(t, 350, 900)
  const l2 = phase(t, 1500, 900)

  return (
    <svg viewBox="0 0 680 295" className="dv-svg" role="img" aria-label="7 nodes on levels 0, 1, and 2">
      <TreeDefs />
      <polygon points="245,76 260,56 420,56 435,76" fill="url(#u2-shelf-grad)" stroke="#f87171" strokeWidth="1.3" />
      <text x="58" y="64" fontSize="12.5" fontWeight="800" fill="#c62823">
        Level 0 (Root)
      </text>

      <g style={{ opacity: l1 }}>
        <polygon points="150,148 172,126 510,126 530,148" fill="url(#u2-shelf-grad)" stroke="#93c5fd" strokeWidth="1.3" />
        <text x="58" y="136" fontSize="12.5" fontWeight="800" fill="#1d4ed8">
          Level 1
        </text>
      </g>

      <g style={{ opacity: l2 }}>
        <polygon points="95,218 118,196 565,196 585,218" fill="url(#u2-shelf-grad)" stroke="#86efac" strokeWidth="1.3" />
        <text x="58" y="206" fontSize="12.5" fontWeight="800" fill="#15803d">
          Level 2
        </text>
      </g>

      <Edge3D x1={340} y1={52} x2={220} y2={124} opacity={l1} />
      <Edge3D x1={340} y1={52} x2={340} y2={124} opacity={l1} />
      <Edge3D x1={340} y1={52} x2={460} y2={124} opacity={l1} />

      <Edge3D x1={220} y1={124} x2={165} y2={194} opacity={l2} />
      <Edge3D x1={220} y1={124} x2={275} y2={194} opacity={l2} />
      <Edge3D x1={460} y1={124} x2={460} y2={194} opacity={l2} />

      <TreeOrb3D cx={340} cy={52} r={22} label="A" tone="red" />
      <TreeOrb3D cx={220} cy={124} r={20} label="B" tone="blu" opacity={l1} />
      <TreeOrb3D cx={340} cy={124} r={20} label="C" tone="blu" opacity={l1} />
      <TreeOrb3D cx={460} cy={124} r={20} label="D" tone="blu" opacity={l1} />
      <TreeOrb3D cx={165} cy={194} r={19} label="E" tone="grn" opacity={l2} />
      <TreeOrb3D cx={275} cy={194} r={19} label="F" tone="grn" opacity={l2} />
      <TreeOrb3D cx={460} cy={194} r={19} label="G" tone="grn" opacity={l2} />

      <rect x="70" y="236" width="540" height="40" rx="10" fill="#eff6ff" stroke="#1a5cbf" strokeWidth="1.8" />
      <text x="340" y="261" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1e3a8a">
        Every node sits below its single parent → 7 nodes, 6 edges
      </text>
    </svg>
  )
}

function UniqueWayScene({ t }: { t: number }) {
  const step1 = phase(t, 300, 1200)
  const step2 = phase(t, 1600, 1200)
  const activeLine = step2 > 0.3 ? 1 : step1 > 0.3 ? 0 : -1

  const cLines = [
    'parent[5] = 1;  // F only points up to B',
    'parent[1] = 0;  // B only points up to A',
    'parent[0] = -1; // A is root (stop)',
  ]

  return (
    <div className="dv-split">
      <svg viewBox="0 0 420 265" className="dv-svg" role="img" aria-label="Unique path A to B to F">
        <TreeDefs />
        <Edge3D x1={230} y1={48} x2={135} y2={118} color={step1 > 0.1 ? '#15803d' : '#94a3b8'} width={4} />
        <Edge3D x1={230} y1={48} x2={230} y2={118} color="#cbd5e1" />
        <Edge3D x1={230} y1={48} x2={325} y2={118} color="#cbd5e1" />
        <Edge3D x1={135} y1={118} x2={85} y2={188} color="#cbd5e1" />
        <Edge3D x1={135} y1={118} x2={185} y2={188} color={step2 > 0.1 ? '#15803d' : '#94a3b8'} width={4} />
        <Edge3D x1={325} y1={118} x2={325} y2={188} color="#cbd5e1" />

        <TreeOrb3D cx={230} cy={48} r={20} label="A" tone="grn" />
        <TreeOrb3D cx={135} cy={118} r={19} label="B" tone={step1 > 0.8 ? 'grn' : 'blu'} />
        <TreeOrb3D cx={230} cy={118} r={18} label="C" tone="slate" />
        <TreeOrb3D cx={325} cy={118} r={18} label="D" tone="slate" />
        <TreeOrb3D cx={85} cy={188} r={17} label="E" tone="slate" />
        <TreeOrb3D cx={185} cy={188} r={19} label="F" tone={step2 > 0.8 ? 'grn' : 'amber'} tag="Target" />
        <TreeOrb3D cx={325} cy={188} r={17} label="G" tone="slate" />

        <circle
          cx={step2 > 0 ? mix(135, 185, step2) : mix(230, 135, step1)}
          cy={step2 > 0 ? mix(118, 188, step2) : mix(48, 118, step1)}
          r="7"
          fill="#15803d"
          stroke="#ffffff"
          strokeWidth="2"
        />
        <text x="210" y="246" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#14532d">
          Only 1 way: A → B → F (no alternate route)
        </text>
      </svg>

      <div className="dv-book">
        <div className="dv-bookhead">
          <span>C parent array</span>
          <span>1 parent per node</span>
        </div>
        {cLines.map((line, i) => (
          <div
            key={line}
            className={`dv-line ${activeLine === i ? 'is-active' : ''}`}
            style={{ fontFamily: 'Consolas, monospace', fontSize: '12.5px' }}
          >
            <span>{line}</span>
          </div>
        ))}
        <p style={{ margin: '10px 0 0', fontSize: '13.5px', lineHeight: 1.45, color: '#36435a' }}>
          Because every node stores <b>only one parent</b>, climbing up from <b>F</b> always reaches <b>A</b> along one exact route.
        </p>
      </div>
    </div>
  )
}

function PredictScene({ t, onInteract }: { t: number; onInteract: () => void }) {
  const [guess, setGuess] = useState<'tree' | 'break' | null>(null)
  const autoReveal = phase(t, 2800, 1200)
  const broken = guess !== null || autoReveal > 0.25
  const race = broken ? (guess !== null ? 1 : phase(t, 3000, 2000)) : 0

  return (
    <div className="dv-split">
      <svg viewBox="0 0 420 265" className="dv-svg" role="img" aria-label="Joining C to F creates two parents and two ways to F">
        <TreeDefs />
        <Edge3D x1={230} y1={48} x2={135} y2={118} color={broken ? '#dc2626' : '#64748b'} width={broken ? 3.5 : 3} />
        <Edge3D x1={230} y1={48} x2={230} y2={118} color={broken ? '#dc2626' : '#64748b'} width={broken ? 3.5 : 3} />
        <Edge3D x1={230} y1={48} x2={325} y2={118} color="#94a3b8" />
        <Edge3D x1={135} y1={118} x2={85} y2={188} color="#94a3b8" />
        <Edge3D x1={135} y1={118} x2={185} y2={188} color={broken ? '#dc2626' : '#64748b'} width={broken ? 3.5 : 3} />
        <Edge3D x1={325} y1={118} x2={325} y2={188} color="#94a3b8" />
        <Edge3D
          x1={230}
          y1={118}
          x2={185}
          y2={188}
          color={broken ? '#dc2626' : '#d97706'}
          width={3.5}
          dashed={!broken}
        />

        {race > 0 ? (
          <>
            <circle cx={mix(135, 185, race)} cy={mix(118, 188, race)} r="6" fill="#dc2626" />
            <circle cx={mix(230, 185, race)} cy={mix(118, 188, race)} r="6" fill="#dc2626" />
          </>
        ) : null}

        <TreeOrb3D cx={230} cy={48} r={20} label="A" tone="red" />
        <TreeOrb3D cx={135} cy={118} r={19} label="B" tone="blu" />
        <TreeOrb3D cx={230} cy={118} r={19} label="C" tone="amber" />
        <TreeOrb3D cx={325} cy={118} r={18} label="D" tone="slate" />
        <TreeOrb3D cx={85} cy={188} r={17} label="E" tone="slate" />
        <TreeOrb3D cx={185} cy={188} r={20} label="F" tone={broken ? 'red' : 'amber'} tag={broken ? '2 parents!' : '?'} />
        <TreeOrb3D cx={325} cy={188} r={17} label="G" tone="slate" />
      </svg>

      <div className="dv-book">
        <div className="dv-bookhead">
          <span>Class prediction</span>
          <span>Delayed reveal</span>
        </div>
        <p style={{ margin: '6px 0 10px', fontSize: '14px', fontWeight: 700, color: '#1d2740' }}>
          If we connect C directly to F, is this still a valid tree?
        </p>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="u2-vid-btn"
            aria-pressed={guess === 'tree'}
            onClick={() => {
              onInteract()
              setGuess('tree')
            }}
          >
            Yes, still a tree
          </button>
          <button
            type="button"
            className="u2-vid-btn"
            aria-pressed={guess === 'break'}
            onClick={() => {
              onInteract()
              setGuess('break')
            }}
          >
            No, breaks the tree
          </button>
        </div>
        {broken ? (
          <p
            style={{
              margin: '10px 0 0',
              fontSize: '13.5px',
              lineHeight: 1.45,
              color: guess === 'tree' ? '#b91c1c' : '#15803d',
              fontWeight: 650,
            }}
          >
            {guess === 'tree'
              ? 'Not a tree! F now has two parents (B and C), giving two routes from A → F and forming a loop.'
              : 'Correct! F has two parents (B and C). Two routes from A → F create a loop, turning it into a graph.'}
          </p>
        ) : (
          <p style={{ margin: '10px 0 0', fontSize: '13px', color: '#566173' }}>
            Pick an answer or let playback reveal what happens to node F.
          </p>
        )}
      </div>
    </div>
  )
}

function GeneralScene({ t, onInteract }: { t: number; onInteract: () => void }) {
  const [extraChild, setExtraChild] = useState(false)
  const autoShow = phase(t, 2600, 1400)
  const hasH = extraChild || (!extraChild && autoShow > 0.7)

  return (
    <div className="u2-vid-col">
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', flex: 'none' }}>
        <button
          type="button"
          className="u2-vid-btn"
          aria-pressed={!hasH}
          onClick={() => {
            onInteract()
            setExtraChild(false)
          }}
        >
          Default tree (A has 3)
        </button>
        <button
          type="button"
          className="u2-vid-btn"
          aria-pressed={hasH}
          onClick={() => {
            onInteract()
            setExtraChild(true)
          }}
        >
          Changed input: add H under A (A has 4)
        </button>
      </div>

      <svg viewBox="0 0 680 245" className="dv-svg" role="img" aria-label="General tree node child counts">
        <TreeDefs />
        <Edge3D x1={340} y1={46} x2={175} y2={122} />
        <Edge3D x1={340} y1={46} x2={295} y2={122} />
        <Edge3D x1={340} y1={46} x2={425} y2={122} />
        {hasH ? <Edge3D x1={340} y1={46} x2={555} y2={122} color="#15803d" width={3.6} /> : null}

        <Edge3D x1={175} y1={122} x2={115} y2={196} />
        <Edge3D x1={175} y1={122} x2={235} y2={196} />
        <Edge3D x1={425} y1={122} x2={425} y2={196} />

        <TreeOrb3D cx={340} cy={46} r={22} label="A" tone="red" badge={hasH ? '4' : '3'} />
        <TreeOrb3D cx={175} cy={122} r={20} label="B" tone="blu" badge="2" />
        <TreeOrb3D cx={295} cy={122} r={20} label="C" tone="grn" badge="0" />
        <TreeOrb3D cx={425} cy={122} r={20} label="D" tone="blu" badge="1" />
        {hasH ? <TreeOrb3D cx={555} cy={122} r={20} label="H" tone="grn" badge="0" tag="New!" /> : null}

        <TreeOrb3D cx={115} cy={196} r={18} label="E" tone="grn" badge="0" />
        <TreeOrb3D cx={235} cy={196} r={18} label="F" tone="grn" badge="0" />
        <TreeOrb3D cx={425} cy={196} r={18} label="G" tone="grn" badge="0" />
      </svg>
    </div>
  )
}

function IdeaQuiz({ stop }: { stop: () => void }) {
  const [picked, setPicked] = useState('')
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="A general tree starts with root A (children B, C, D) and leaves E, F below B and G below D. Which change makes it NOT a tree?"
        prompt="Pick the change that breaks the tree rule:"
        selected={picked}
        onChoose={(id) => {
          stop()
          setPicked(id)
        }}
        choices={[
          {
            id: 'cf',
            label: 'Joining C to F so F has both B and C as parents.',
            correct: true,
            feedback: 'Correct! Now F has two parents and two ways from A → F, which breaks the one-parent rule of a tree.',
          },
          {
            id: 'ah',
            label: 'Adding a fourth child H directly below A.',
            correct: false,
            feedback: 'A general tree allows any number of children per node, so A having 4 children is still valid.',
          },
          {
            id: 'd1',
            label: 'Leaving D with only 1 child G.',
            correct: false,
            feedback: 'A general tree node can have 0, 1, 2, or more children.',
          },
        ]}
      />
    </div>
  )
}

export function GeneralTreesIdeaVideo() {
  return (
    <TreeVideoShell
      label="Idea"
      subLabel="3D Concept Walkthrough"
      ariaLabel="General Trees Idea — 3D Explanatory Video"
      video={1}
      story={gtIdeaVideoStory}
      chapters={gtIdeaVideoChapters}
      renderScene={({ beat, t, pause }) =>
        beat.view === 'linear' ? (
          <LinearScene t={t} />
        ) : beat.view === 'branch' ? (
          <BranchScene t={t} />
        ) : beat.view === 'levels' ? (
          <LevelsScene t={t} />
        ) : beat.view === 'unique' ? (
          <UniqueWayScene t={t} />
        ) : beat.view === 'predict' ? (
          <PredictScene t={t} onInteract={pause} />
        ) : beat.view === 'general' ? (
          <GeneralScene t={t} onInteract={pause} />
        ) : (
          <IdeaQuiz stop={pause} />
        )
      }
    />
  )
}
