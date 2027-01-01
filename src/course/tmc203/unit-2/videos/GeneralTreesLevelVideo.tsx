import { useState } from 'react'
import { ChoiceCheck, mix, phase } from '../../../../motion'
import { Edge3D, GT_EDGES, GT_POS_WIDE, TreeDefs, TreeOrb3D, type OrbTone } from './Tree3DPrimitives'
import { TreeVideoShell } from './TreeVideoShell'
import { gtLevelVideoChapters, gtLevelVideoStory, type GtLevelView } from './generalTreesVideoStories'

function LevelScene({
  view,
  t,
  pause,
}: {
  view: GtLevelView
  t: number
  pause: () => void
}) {
  const [startAtOne, setStartAtOne] = useState(false)
  const [pickedQuiz, setPickedQuiz] = useState('')
  const pos = GT_POS_WIDE
  const up1 = phase(t, 300, 1200)
  const up2 = phase(t, 1600, 1200)
  const p = phase(t, 250, 2200)

  if (view === 'quiz') {
    return (
      <div className="dv-quiz">
        <ChoiceCheck
          label="Root A is at level 0. D sits below A and has leaf G below D. What are D’s depth and height?"
          prompt="Pick the exact pair for D:"
          selected={pickedQuiz}
          onChoose={(id) => {
            pause()
            setPickedQuiz(id)
          }}
          choices={[
            {
              id: '1-1',
              label: 'Depth = 1 (1 edge above D to A), Height = 1 (1 edge below D to G).',
              correct: true,
              feedback: 'Correct! D has 1 edge above it (depth 1) and 1 edge below it (height 1).',
            },
            {
              id: '1-0',
              label: 'Depth = 1, Height = 0.',
              correct: false,
              feedback: 'D is not a leaf — leaf G hangs 1 edge below D, so height of D is 1.',
            },
            {
              id: '2-1',
              label: 'Depth = 2, Height = 1.',
              correct: false,
              feedback: 'Only 1 edge lies between root A and D, so depth of D is 1 (level 1).',
            },
          ]}
        />
      </div>
    )
  }

  const baseLvl = view === 'examRule' && startAtOne ? 1 : 0
  const dimOutsideSubtree = (n: string) => view === 'subtree' && !['B', 'E', 'F'].includes(n)

  const toneOf = (n: string): OrbTone => {
    if (view === 'level' || view === 'examRule') {
      return n === 'A' ? 'red' : ['B', 'C', 'D'].includes(n) ? 'blu' : 'grn'
    }
    if (view === 'depth') return ['A', 'B', 'F'].includes(n) ? 'blu' : 'slate'
    if (view === 'nodeHeight') return n === 'B' || n === 'E' ? 'grn' : 'slate'
    if (view === 'treeHeight') return ['A', 'B', 'E'].includes(n) ? 'red' : 'slate'
    return ['B', 'E', 'F'].includes(n) ? 'blu' : 'slate'
  }

  return (
    <div className="u2-vid-col">
      {view === 'examRule' ? (
        <div style={{ display: 'flex', gap: '8px', flex: 'none' }}>
          <button
            type="button"
            className="u2-vid-btn"
            aria-pressed={!startAtOne}
            onClick={() => {
              pause()
              setStartAtOne(false)
            }}
          >
            Standard exam note: Root = level 0
          </button>
          <button
            type="button"
            className="u2-vid-btn"
            aria-pressed={startAtOne}
            onClick={() => {
              pause()
              setStartAtOne(true)
            }}
          >
            Changed book rule: Root = level 1
          </button>
        </div>
      ) : null}

      <svg viewBox="0 -6 680 286" className="dv-svg" role="img" aria-label={`Level depth and height: ${view}`}>
        <TreeDefs />
        {(view === 'level' || view === 'examRule') &&
          [52, 126, 200].map((y, lv) => (
            <g key={lv}>
              <polygon
                points={`125,${y + 22} 145,${y - 2} 540,${y - 2} 560,${y + 22}`}
                fill="url(#u2-shelf-grad)"
                stroke="#c4cecc"
                strokeWidth="1.2"
              />
              <text x="54" y={y + 6} fontSize="13" fontWeight="800" fill={lv === 0 ? '#c62823' : lv === 1 ? '#1d4ed8' : '#15803d'}>
                Level {lv + baseLvl}
              </text>
            </g>
          ))}

        {GT_EDGES.map(([u, v]) => {
          const [x1, y1] = pos[u]
          const [x2, y2] = pos[v]
          const uv = u + v
          const isDepth = view === 'depth' && (uv === 'AB' || uv === 'BF')
          const isNodeH = view === 'nodeHeight' && uv === 'BE'
          const isTreeH = view === 'treeHeight' && (uv === 'AB' || uv === 'BE')
          const isSub = view === 'subtree' && (uv === 'BE' || uv === 'BF')
          const dim = view === 'subtree' && !isSub
          return (
            <Edge3D
              key={uv}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              dashed={dim}
              opacity={dim ? 0.32 : 1}
              color={isDepth ? '#1a5cbf' : isNodeH ? '#15803d' : isTreeH ? '#c62823' : isSub ? '#1a5cbf' : '#94a3b8'}
              width={isDepth || isNodeH || isTreeH || isSub ? 4 : 2.6}
              label={
                isDepth
                  ? uv === 'BF'
                    ? 1
                    : 2
                  : isNodeH
                    ? 1
                    : isTreeH
                      ? uv === 'AB'
                        ? 1
                        : 2
                      : undefined
              }
            />
          )
        })}

        {/* Animated depth climber F->B->A */}
        {view === 'depth' ? (
          <circle
            cx={up2 > 0 ? mix(185, 340, up2) : mix(250, 185, up1)}
            cy={up2 > 0 ? mix(126, 52, up2) : mix(200, 126, up1)}
            r="7"
            fill="#1a5cbf"
            stroke="#ffffff"
            strokeWidth="2"
          />
        ) : null}

        {/* Animated height tracer down */}
        {(view === 'nodeHeight' || view === 'treeHeight') ? (
          <circle
            cx={view === 'nodeHeight' ? mix(185, 120, p) : up2 > 0 ? mix(185, 120, up2) : mix(340, 185, up1)}
            cy={view === 'nodeHeight' ? mix(126, 200, p) : up2 > 0 ? mix(126, 200, up2) : mix(52, 126, up1)}
            r="7"
            fill={view === 'nodeHeight' ? '#15803d' : '#c62823'}
            stroke="#ffffff"
            strokeWidth="2"
          />
        ) : null}

        {Object.entries(pos).map(([n, [x, y]]) => (
          <TreeOrb3D
            key={n}
            cx={x}
            cy={y}
            r={21}
            label={n}
            tone={toneOf(n)}
            opacity={dimOutsideSubtree(n) ? 0.35 : 1}
            tag={
              view === 'depth' && n === 'F'
                ? 'depth = 2 ↑'
                : view === 'nodeHeight' && n === 'B'
                  ? 'height = 1 ↓'
                  : view === 'treeHeight' && n === 'A'
                    ? 'tree height = 2 ↓'
                    : view === 'subtree' && n === 'B'
                      ? 'Subtree root'
                      : undefined
            }
          />
        ))}

        <rect x="65" y="238" width="550" height="34" rx="9" fill="#f1f5f4" stroke="#c4cecc" strokeWidth="1.5" />
        <text x="340" y="260" textAnchor="middle" fontSize="13" fontWeight="750" fill="#1d2740">
          {view === 'depth'
            ? 'Depth looks UP: F → B → A crosses 2 edges (depth = 2)'
            : view === 'nodeHeight'
              ? 'Height looks DOWN: below B the longest path to a leaf has 1 edge (height = 1)'
              : view === 'treeHeight'
                ? 'Longest path from root A (A → B → E) has 2 edges → tree height = 2'
                : view === 'examRule'
                  ? `Write "Root is at level ${baseLvl}" first → deepest row is level ${baseLvl + 2}`
                  : view === 'subtree'
                    ? 'Subtree at B holds B with everything below B (E and F)'
                    : 'Level 0: A · Level 1: B, C, D · Level 2: E, F, G'}
        </text>
      </svg>
    </div>
  )
}

export function GeneralTreesLevelVideo() {
  return (
    <TreeVideoShell
      label="Level"
      subLabel="Level, Depth & Height"
      ariaLabel="General Trees Level Explanatory Video"
      video={3}
      story={gtLevelVideoStory}
      chapters={gtLevelVideoChapters}
      renderScene={({ beat, t, pause }) => <LevelScene view={beat.view} t={t} pause={pause} />}
    />
  )
}
