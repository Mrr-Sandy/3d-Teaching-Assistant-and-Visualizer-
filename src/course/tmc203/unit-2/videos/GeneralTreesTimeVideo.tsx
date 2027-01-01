import { useState } from 'react'
import { ChoiceCheck, mix, phase } from '../../../../motion'
import { Edge3D, GT_EDGES, GT_POS_COMPACT, TreeDefs, TreeOrb3D } from './Tree3DPrimitives'
import { TreeVideoShell } from './TreeVideoShell'
import { gtTimeVideoChapters, gtTimeVideoStory, type GtTimeView } from './generalTreesVideoStories'

const FIND_LEVEL_CODE = [
  'int findLevel(int node) {',
  '  int level = 0;',
  '  while (parent[node] != -1) {',
  '    node = parent[node]; // main work',
  '    level = level + 1;',
  '  }',
  '  return level;',
  '}',
]

function TimeScene({
  view,
  t,
  pause,
}: {
  view: GtTimeView
  t: number
  pause: () => void
}) {
  const [skewed, setSkewed] = useState(true)
  const [pickedQuiz, setPickedQuiz] = useState('')
  const p = phase(t, 250, 2600)
  const stepA = phase(t, 300, 1200)
  const stepB = phase(t, 1600, 1200)

  if (view === 'quiz') {
    return (
      <div className="dv-quiz">
        <ChoiceCheck
          label="Why is findLevel O(h) in general, yet O(n) in the worst case?"
          prompt="Choose the exact reason:"
          selected={pickedQuiz}
          onChoose={(id) => {
            pause()
            setPickedQuiz(id)
          }}
          choices={[
            {
              id: 'skew',
              label: 'A tree stretched into a single vertical line has height h = n − 1, so climbing visits up to n nodes.',
              correct: true,
              feedback:
                'Correct! When every parent has only 1 child down a line, height reaches n − 1 and T(n) = T(n − 1) + 1 = O(n).',
            },
            {
              id: 'all',
              label: 'Because findLevel always scans every node in parent[] with a for loop.',
              correct: false,
              feedback: 'That is findDegree. findLevel only jumps up one parent chain, taking at most h steps.',
            },
            {
              id: 'root',
              label: 'Because parent[0] = -1 takes n steps to check.',
              correct: false,
              feedback: 'Checking parent[node] != -1 is 1 constant step per jump.',
            },
          ]}
        />
      </div>
    )
  }

  if (view === 'mainWork' || view === 'heightBound') {
    const pos = GT_POS_COMPACT
    const activeLine = view === 'mainWork' ? (stepB > 0.2 || stepA > 0.2 ? 3 : 2) : -1
    const moveX = stepB > 0 ? mix(pos.B[0], pos.A[0], stepB) : mix(pos.E[0], pos.B[0], stepA)
    const moveY = stepB > 0 ? mix(pos.B[1], pos.A[1], stepB) : mix(pos.E[1], pos.B[1], stepA)

    return (
      <div className="dv-split">
        <svg viewBox="0 0 420 264" className="dv-svg" role="img" aria-label="findLevel climbs E to B to A in 2 steps">
          <TreeDefs />
          {GT_EDGES.map(([u, v]) => {
            const [x1, y1] = pos[u]
            const [x2, y2] = pos[v]
            const hot = u + v === 'AB' || u + v === 'BE'
            return <Edge3D key={u + v} x1={x1} y1={y1} x2={x2} y2={y2} color={hot ? '#c62823' : '#94a3b8'} width={hot ? 4 : 2.5} />
          })}
          {Object.entries(pos).map(([n, [x, y]]) => (
            <TreeOrb3D
              key={n}
              cx={x}
              cy={y}
              r={18}
              label={n}
              tone={n === 'A' || n === 'B' || n === 'E' ? 'red' : 'slate'}
              sub={n === 'E' ? '1 step' : n === 'B' ? '1 step' : n === 'A' ? 'stop' : undefined}
            />
          ))}
          <circle cx={moveX} cy={moveY} r="7" fill="#15803d" stroke="#ffffff" strokeWidth="2" />
          <text x="210" y="250" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#14532d">
            {view === 'mainWork'
              ? 'E → B (1 step) + B → A (1 step) = 2 steps total'
              : 'Height = h edges → at most h upward steps → O(h)'}
          </text>
        </svg>

        <div className="dv-book">
          <div className="dv-bookhead">
            <span>C step counting</span>
            <span>Time = O(h)</span>
          </div>
          {FIND_LEVEL_CODE.map((line, i) => (
            <div
              key={line}
              className={`dv-line ${activeLine === i ? 'is-active' : ''}`}
              style={{ fontFamily: 'Consolas, monospace', fontSize: '12px' }}
            >
              <span>{line}</span>
            </div>
          ))}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '10px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '3px 9px',
                borderRadius: '6px',
                background: '#d3ecdd',
                border: '1.5px solid #15803d',
                color: '#14532d',
                fontWeight: 800,
                fontSize: '12.5px',
              }}
            >
              +1 step
            </span>
            <span style={{ fontSize: '13px', color: '#36435a' }}>
              Each <code>node = parent[node]</code> move = 1 step (max <b>h</b> steps).
            </span>
          </div>
        </div>
      </div>
    )
  }

  if (view === 'worstLine' || view === 'recurrence') {
    const morph = view === 'worstLine' ? p : 1
    const ax = mix(210, 120, morph), ay = 42
    const bx = mix(115, 225, morph), by = mix(116, 86, morph)
    const cx = mix(210, 330, morph), cy = mix(116, 130, morph)
    const dx = mix(305, 435, morph), dy = mix(116, 174, morph)

    return (
      <div className="dv-split">
        <svg viewBox="0 0 490 235" className="dv-svg" role="img" aria-label="Worst case vertical chain D to C to B to A">
          <TreeDefs />
          <Edge3D x1={ax} y1={ay} x2={bx} y2={by} color="#c62823" width={3.6} />
          {view === 'worstLine' ? (
            <>
              <Edge3D x1={ax} y1={ay} x2={cx} y2={cy} color="#94a3b8" opacity={1 - morph} />
              <Edge3D x1={ax} y1={ay} x2={dx} y2={dy} color="#94a3b8" opacity={1 - morph} />
            </>
          ) : null}
          {morph > 0.2 ? (
            <>
              <Edge3D x1={bx} y1={by} x2={cx} y2={cy} color="#c62823" width={3.6} opacity={morph} />
              <Edge3D x1={cx} y1={cy} x2={dx} y2={dy} color="#c62823" width={3.6} opacity={morph} />
            </>
          ) : null}
          <TreeOrb3D cx={ax} cy={ay} r={19} label="A" tone="red" tag="T(1)=1" />
          <TreeOrb3D cx={bx} cy={by} r={19} label="B" tone="blu" tag="T(2)" />
          <TreeOrb3D cx={cx} cy={cy} r={19} label="C" tone="blu" tag="T(3)" />
          <TreeOrb3D cx={dx} cy={dy} r={19} label="D" tone="grn" tag="Start T(4)" />
          <text x="245" y="220" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#7f1d1d">
            4 nodes in one line → D climbs all 4 nodes
          </text>
        </svg>

        <div className="dv-book">
          <div className="dv-bookhead">
            <span>Derive recurrence</span>
            <span>T(n) = T(n − 1) + 1</span>
          </div>
          {[
            ['T(4) = T(3) + 1', 'D done (1 step), 3 above'],
            ['T(3) = T(2) + 1', 'C done (+1), 2 above'],
            ['T(2) = T(1) + 1', 'B done (+1), 1 above'],
            ['T(1) = 1 → T(4) = 4', '4 nodes → 4 steps'],
          ].map(([eq, note], i) => (
            <div key={eq} className={`dv-line ${p >= i * 0.22 ? 'is-active' : ''}`} style={{ fontSize: '12.5px' }}>
              <b>{eq}</b>
              <span>{note}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="u2-vid-col">
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', flex: 'none' }}>
        <button
          type="button"
          className="u2-vid-btn"
          aria-pressed={!skewed}
          onClick={() => {
            pause()
            setSkewed(false)
          }}
        >
          Branching tree → O(h)
        </button>
        <button
          type="button"
          className="u2-vid-btn"
          aria-pressed={skewed}
          onClick={() => {
            pause()
            setSkewed(true)
          }}
        >
          Worst straight-line tree → O(n)
        </button>
      </div>

      <div className="dv-split" style={{ width: '100%' }}>
        <div className="dv-book">
          <div className="dv-bookhead">
            <span>Master theorem (n − b)</span>
            <span>a = 1, b = 1, p = 0</span>
          </div>
          <div className="dv-line">
            <span>T(n) = a T(n − b) + n^p</span>
            <span>Our line: T(n) = T(n − 1) + 1</span>
          </div>
          <div className="dv-line is-active">
            <b>Row: a = 1</b>
            <span>O(n^(p + 1)) = O(n^(0 + 1)) = O(n)</span>
          </div>
          <p style={{ margin: '10px 0 0', fontSize: '13.5px', color: '#36435a', lineHeight: 1.45 }}>
            {skewed
              ? 'Worst case: h = n − 1, so climbing takes O(n) time. Parent array takes O(n) space.'
              : 'Balanced / wide tree: height h is small, so climbing takes only O(h) time; parent[] still uses O(n) space.'}
          </p>
        </div>

        <svg viewBox="0 0 360 190" className="dv-svg" role="img" aria-label={skewed ? 'Worst line O(n)' : 'Wide tree O(h)'}>
          <TreeDefs />
          {skewed ? (
            <>
              <Edge3D x1={90} y1={36} x2={150} y2={76} color="#c62823" />
              <Edge3D x1={150} y1={76} x2={210} y2={116} color="#c62823" />
              <Edge3D x1={210} y1={116} x2={270} y2={156} color="#c62823" />
              <TreeOrb3D cx={90} cy={36} r={17} label="A" tone="red" />
              <TreeOrb3D cx={150} cy={76} r={17} label="B" tone="red" />
              <TreeOrb3D cx={210} cy={116} r={17} label="C" tone="red" />
              <TreeOrb3D cx={270} cy={156} r={17} label="D" tone="red" tag="O(n)" />
            </>
          ) : (
            <>
              <Edge3D x1={180} y1={42} x2={80} y2={116} color="#15803d" />
              <Edge3D x1={180} y1={42} x2={180} y2={116} color="#15803d" />
              <Edge3D x1={180} y1={42} x2={280} y2={116} color="#15803d" />
              <TreeOrb3D cx={180} cy={42} r={19} label="A" tone="grn" />
              <TreeOrb3D cx={80} cy={116} r={17} label="B" tone="blu" />
              <TreeOrb3D cx={180} cy={116} r={17} label="C" tone="blu" />
              <TreeOrb3D cx={280} cy={116} r={17} label="D" tone="blu" tag="O(h)" />
            </>
          )}
        </svg>
      </div>
    </div>
  )
}

export function GeneralTreesTimeVideo() {
  return (
    <TreeVideoShell
      label="Time & Math"
      subLabel="Why O(h) becomes O(n)"
      ariaLabel="General Trees Complexity Explanatory Video"
      video={5}
      story={gtTimeVideoStory}
      chapters={gtTimeVideoChapters}
      renderScene={({ beat, t, pause }) => <TimeScene view={beat.view} t={t} pause={pause} />}
    />
  )
}
