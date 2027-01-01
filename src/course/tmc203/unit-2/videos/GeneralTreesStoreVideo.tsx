import { useState } from 'react'
import { ChoiceCheck, phase } from '../../../../motion'
import {
  Block3D,
  Edge3D,
  GT_EDGES,
  GT_NAMES,
  GT_PARENTS,
  GT_POS_COMPACT,
  TreeDefs,
  TreeOrb3D,
  type OrbTone,
} from './Tree3DPrimitives'
import { TreeVideoShell } from './TreeVideoShell'
import { gtStoreVideoChapters, gtStoreVideoStory, type GtStoreView } from './generalTreesVideoStories'

function StoreScene({
  view,
  t,
  pause,
}: {
  view: GtStoreView
  t: number
  pause: () => void
}) {
  const [pred, setPred] = useState<'stop' | 'loop' | null>(null)
  const [pickedQuiz, setPickedQuiz] = useState('')
  const p = phase(t, 250, 2200)
  const autoReveal = view === 'predict' && p > 0.72
  const showPred = pred !== null || autoReveal

  if (view === 'quiz') {
    return (
      <div className="dv-quiz">
        <ChoiceCheck
          label="In name[] = ABCDEFG, C sits at place 2. If we add child H below C at place 7, what is parent[7]?"
          prompt="Pick the stored parent index:"
          selected={pickedQuiz}
          onChoose={(id) => {
            pause()
            setPickedQuiz(id)
          }}
          choices={[
            {
              id: '2',
              label: '2 — because parent C lives at place 2 in name[].',
              correct: true,
              feedback: 'Correct! Every child stores the array index of its parent.',
            },
            {
              id: 'C',
              label: 'The letter "C" inside an integer array.',
              correct: false,
              feedback: 'parent[] is an int array holding place numbers, not letters.',
            },
            {
              id: '-1',
              label: '-1 — same as the root.',
              correct: false,
              feedback: 'Only the root has no parent (-1). H has parent C at place 2.',
            },
          ]}
        />
      </div>
    )
  }

  const pos = GT_POS_COMPACT
  const shownParent = (idx: number): string | number => {
    if (view === 'places' || view === 'oneParent') return ''
    if (view === 'childrenA') return idx >= 1 && idx <= 3 ? 0 : ''
    if (view === 'nextLevel') return idx >= 1 ? GT_PARENTS[idx] : ''
    if (view === 'predict' && showPred && idx === 0) return '0!'
    return GT_PARENTS[idx]
  }

  const cellTone = (idx: number): OrbTone => {
    if (view === 'childrenA' && idx >= 1 && idx <= 3) return 'red'
    if (view === 'nextLevel' && idx >= 4) return 'red'
    if (view === 'rootSentinel' && idx === 0) return 'red'
    if (view === 'predict' && showPred && idx === 0) return 'red'
    return idx === 0 && view === 'childrenA' ? 'blu' : idx === 1 || idx === 3 ? (view === 'nextLevel' ? 'blu' : 'slate') : 'slate'
  }

  const orbTone = (n: string): OrbTone => {
    if (view === 'childrenA') return n === 'A' ? 'blu' : ['B', 'C', 'D'].includes(n) ? 'red' : 'slate'
    if (view === 'nextLevel') return n === 'B' || n === 'D' ? 'blu' : ['E', 'F', 'G'].includes(n) ? 'red' : 'slate'
    if ((view === 'rootSentinel' || view === 'predict') && n === 'A') return 'red'
    return 'blu'
  }

  return (
    <div className="dv-split" style={{ alignItems: 'center', width: '100%' }}>
        <svg viewBox="0 0 430 245" className="dv-svg" role="img" aria-label="7-node tree mapped to parent array">
          <TreeDefs />
          {GT_EDGES.map(([u, v]) => {
            const [x1, y1] = pos[u]
            const [x2, y2] = pos[v]
            const hot =
              (view === 'childrenA' && u === 'A') ||
              (view === 'nextLevel' && (u === 'B' || u === 'D'))
            return <Edge3D key={u + v} x1={x1} y1={y1} x2={x2} y2={y2} color={hot ? '#c62823' : '#94a3b8'} width={hot ? 3.8 : 2.6} />
          })}
          {GT_NAMES.map((n, idx) => {
            const [x, y] = pos[n]
            return (
              <TreeOrb3D
                key={n}
                cx={x}
                cy={y}
                r={19}
                label={n}
                tone={orbTone(n)}
                badge={String(idx)}
              />
            )
          })}
        </svg>

        <div>
          <svg viewBox="0 0 420 185" className="dv-svg" role="img" aria-label="name and parent arrays">
            <TreeDefs />
            <text x="12" y="48" fontSize="13" fontWeight="800" fill="#566173">
              name[]
            </text>
            <text x="12" y="116" fontSize="13" fontWeight="800" fill="#566173">
              parent[]
            </text>
            {GT_NAMES.map((ch, idx) => {
              const bx = 76 + idx * 46
              return (
                <g key={ch}>
                  <Block3D x={bx} y={20} w={42} h={42} label={ch} tone="blu" topTag={String(idx)} />
                  <Block3D x={bx} y={88} w={42} h={42} label={shownParent(idx)} tone={cellTone(idx)} sub={String(idx)} />
                </g>
              )
            })}
          </svg>

          {view === 'predict' ? (
            <div style={{ marginTop: '6px' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="u2-vid-btn"
                  aria-pressed={pred === 'stop'}
                  onClick={() => {
                    pause()
                    setPred('stop')
                  }}
                >
                  Stops safely at A
                </button>
                <button
                  type="button"
                  className="u2-vid-btn"
                  aria-pressed={pred === 'loop'}
                  onClick={() => {
                    pause()
                    setPred('loop')
                  }}
                >
                  Loops forever (0 → 0 → 0)
                </button>
              </div>
              {showPred ? (
                <p style={{ margin: '8px 0 0', fontSize: '13px', fontWeight: 650, color: pred === 'stop' ? '#c62823' : '#15803d' }}>
                  {pred === 'stop'
                    ? 'Watch out! parent[0] = 0 means A points to itself, so while (parent[node] != -1) loops forever!'
                    : 'Right! There is no place -1, so parent[0] = -1 is the only safe sentinel for the root.'}
                </p>
              ) : null}
            </div>
          ) : (
            <p style={{ margin: '8px 0 0', fontSize: '13.5px', lineHeight: 1.45, color: '#36435a' }}>
              {view === 'places'
                ? 'First give each node a fixed place number 0..6.'
                : view === 'oneParent'
                  ? 'Each node has at most 1 parent → just 1 slot per node in parent[].'
                  : view === 'childrenA'
                    ? 'A is at place 0, so B (1), C (2), and D (3) all store 0.'
                    : view === 'nextLevel'
                      ? 'E, F sit below B (place 1) → store 1. G sits below D (place 3) → store 3.'
                      : 'parent[0] = -1 marks A as the root with no parent above it.'}
            </p>
          )}
        </div>
      </div>
  )
}

export function GeneralTreesStoreVideo() {
  return (
    <TreeVideoShell
      label="Store it"
      subLabel="Parent Array in C"
      ariaLabel="General Trees Store It Explanatory Video"
      video={4}
      story={gtStoreVideoStory}
      chapters={gtStoreVideoChapters}
      renderScene={({ beat, t, pause }) => <StoreScene view={beat.view} t={t} pause={pause} />}
    />
  )
}
