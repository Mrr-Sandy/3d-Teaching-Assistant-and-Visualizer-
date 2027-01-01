import { useState } from 'react'
import { ChoiceCheck, phase } from '../../../../motion'
import {
  Edge3D,
  GT_EDGES,
  GT_POS_WIDE,
  TreeDefs,
  TreeOrb3D,
  type OrbTone,
} from './Tree3DPrimitives'
import { TreeVideoShell } from './TreeVideoShell'
import { gtWordsVideoChapters, gtWordsVideoStory, type GtWordsView } from './generalTreesVideoStories'

const CHILDREN_OF: Record<string, string[]> = {
  A: ['B', 'C', 'D'],
  B: ['E', 'F'],
  C: [],
  D: ['G'],
  E: [],
  F: [],
  G: [],
}

function WordsScene({
  view,
  t,
  pause,
}: {
  view: GtWordsView
  t: number
  pause: () => void
}) {
  const [selected, setSelected] = useState<string>('B')
  const [pickedQuiz, setPickedQuiz] = useState('')
  const p = phase(t, 200, 2600)

  if (view === 'quiz') {
    return (
      <div className="dv-quiz">
        <ChoiceCheck
          label="In the tree (A -> B, C, D; B -> E, F; D -> G), are E and G siblings?"
          prompt="Choose the exact reason:"
          selected={pickedQuiz}
          onChoose={(id) => {
            pause()
            setPickedQuiz(id)
          }}
          choices={[
            {
              id: 'no',
              label: 'No — E has parent B while G has parent D, so they do not share a parent.',
              correct: true,
              feedback:
                'Correct! Same level alone does not make nodes siblings. Siblings must share the same immediate parent.',
            },
            {
              id: 'yes-lvl',
              label: 'Yes — both E and G sit on level 2.',
              correct: false,
              feedback: 'Being at the same level makes them cousins/same-row nodes, not siblings.',
            },
            {
              id: 'yes-leaf',
              label: 'Yes — both E and G are leaf nodes.',
              correct: false,
              feedback: 'Being leaves just means 0 children; siblings require the same parent.',
            },
          ]}
        />
      </div>
    )
  }

  const pos = GT_POS_WIDE
  const toneOf = (n: string): OrbTone => {
    if (view === 'root') return n === 'A' ? 'red' : 'slate'
    if (view === 'edges') return n === 'A' ? 'red' : 'blu'
    if (view === 'parentChild') return n === 'A' ? 'blu' : ['B', 'C', 'D'].includes(n) ? 'grn' : 'slate'
    if (view === 'siblings') return ['B', 'C', 'D'].includes(n) ? 'grn' : n === 'E' || n === 'G' ? 'amber' : 'slate'
    if (view === 'degree') return n === selected ? 'red' : CHILDREN_OF[selected].includes(n) ? 'grn' : 'blu'
    return ['C', 'E', 'F', 'G'].includes(n) ? 'grn' : 'slate'
  }

  return (
    <div className="u2-vid-col">
      {view === 'degree' ? (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center', flex: 'none' }}>
          {Object.keys(pos).map((node) => (
            <button
              key={node}
              type="button"
              className="u2-vid-btn"
              aria-pressed={selected === node}
              onClick={() => {
                pause()
                setSelected(node)
              }}
            >
              Inspect {node} (deg {CHILDREN_OF[node].length})
            </button>
          ))}
        </div>
      ) : null}

      <svg viewBox="0 -6 680 300" className="dv-svg" role="img" aria-label={`Tree terminology: ${view}`}>
        <TreeDefs />
        {GT_EDGES.map(([u, v], idx) => {
          const [x1, y1] = pos[u]
          const [x2, y2] = pos[v]
          const highlight =
            (view === 'edges' && p >= idx * 0.14) ||
            (view === 'parentChild' && u === 'A') ||
            (view === 'degree' && u === selected)
          return (
            <Edge3D
              key={u + v}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              color={
                view === 'edges' && highlight
                  ? '#c62823'
                  : view === 'parentChild' && highlight
                    ? '#1a5cbf'
                    : view === 'degree' && highlight
                      ? '#15803d'
                      : '#94a3b8'
              }
              width={highlight ? 3.8 : 2.6}
              label={view === 'edges' && highlight ? idx + 1 : undefined}
            />
          )
        })}

        {Object.entries(pos).map(([n, [x, y]]) => (
          <TreeOrb3D
            key={n}
            cx={x}
            cy={y}
            r={21}
            label={n}
            tone={toneOf(n)}
            tag={
              view === 'root' && n === 'A'
                ? 'Root (no parent)'
                : view === 'parentChild' && n === 'A'
                  ? 'Parent'
                  : view === 'siblings' && n === 'C'
                    ? 'Siblings (parent A)'
                    : view === 'degree' && n === selected
                      ? `deg = ${CHILDREN_OF[n].length}`
                      : view === 'leaf' && ['C', 'E', 'F', 'G'].includes(n)
                        ? 'Leaf'
                        : undefined
            }
            badge={view === 'degree' ? String(CHILDREN_OF[n].length) : undefined}
            sub={
              view === 'siblings' && (n === 'E' || n === 'G')
                ? n === 'E'
                  ? 'parent B'
                  : 'parent D (not sibling)'
                : undefined
            }
          />
        ))}

        <rect x="65" y="252" width="550" height="34" rx="9" fill="#f1f5f4" stroke="#c4cecc" strokeWidth="1.5" />
        <text x="340" y="274" textAnchor="middle" fontSize="13" fontWeight="750" fill="#1d2740">
          {view === 'root'
            ? 'Root A has 0 edges above it'
            : view === 'edges'
              ? '7 nodes − 1 root = 6 edges total'
              : view === 'parentChild'
                ? 'B is a child of A, and also the parent of E and F'
                : view === 'siblings'
                  ? 'B, C, D share parent A → siblings. E (under B) and G (under D) do NOT.'
                  : view === 'degree'
                    ? `Node ${selected} has ${CHILDREN_OF[selected].length} child${CHILDREN_OF[selected].length === 1 ? '' : 'ren'} → degree(${selected}) = ${CHILDREN_OF[selected].length}`
                    : 'C, E, F, and G have degree 0 → leaves'}
        </text>
      </svg>
    </div>
  )
}

export function GeneralTreesWordsVideo() {
  return (
    <TreeVideoShell
      label="Words"
      subLabel="Tree Parts in 3D"
      ariaLabel="General Trees Words Explanatory Video"
      video={2}
      story={gtWordsVideoStory}
      chapters={gtWordsVideoChapters}
      renderScene={({ beat, t, pause }) => <WordsScene view={beat.view} t={t} pause={pause} />}
    />
  )
}
