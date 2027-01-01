import { useState } from 'react'
import { ChoiceCheck, phase } from '../../../../motion'
import { Block3D, Edge3D, GT_EDGES, GT_NAMES, GT_PARENTS, GT_POS_COMPACT, TreeDefs, TreeOrb3D } from './Tree3DPrimitives'
import { TreeVideoShell } from './TreeVideoShell'
import { gtProgramVideoChapters, gtProgramVideoStory, type GtProgramView } from './generalTreesVideoStories'

const OUT_TOKENS = ['A:3,0', 'B:2,1', 'C:0,1', 'D:1,1', 'E:0,2', 'F:0,2', 'G:0,2'] as const
const DEGREES = [3, 2, 0, 1, 0, 0, 0] as const
const LEVELS = [0, 1, 1, 1, 2, 2, 2] as const

function ProgramScene({
  view,
  t,
  pause,
}: {
  view: GtProgramView
  t: number
  pause: () => void
}) {
  const [inspectIdx, setInspectIdx] = useState(3) // D:1,1 default inspect
  const [pickedQuiz, setPickedQuiz] = useState('')
  const p = phase(t, 200, 3200)

  if (view === 'quiz') {
    return (
      <div className="dv-quiz">
        <ChoiceCheck
          label='When node = 3 (D), main() prints name[3], findDegree(3), and findLevel(3). D has parent A (level 0) and 1 child G. What is printed?'
          prompt="Pick the exact console output token:"
          selected={pickedQuiz}
          onChoose={(id) => {
            pause()
            setPickedQuiz(id)
          }}
          choices={[
            {
              id: 'D11',
              label: 'D:1,1 (degree 1 because child is G, level 1 because parent is A).',
              correct: true,
              feedback: 'Correct! printf prints name, degree, then level → D:1,1.',
            },
            {
              id: 'D01',
              label: 'D:0,1 (degree 0, level 1).',
              correct: false,
              feedback: 'Look below D: parent[6] = 3, so G is a child of D, giving degree 1.',
            },
            {
              id: 'D12',
              label: 'D:1,2 (degree 1, level 2).',
              correct: false,
              feedback: 'D is only 1 edge below root A, so findLevel(3) = 1 (G is at level 2).',
            },
          ]}
        />
      </div>
    )
  }

  const autoNode =
    view === 'mainLoop'
      ? Math.min(6, Math.floor(p * 7))
      : view === 'degree'
        ? 1
        : view === 'level'
          ? 4
          : view === 'inspect'
            ? inspectIdx
            : 0

  const printedCount =
    view === 'mainLoop' ? Math.min(7, Math.floor(p * 7) + 1) : view === 'inspect' ? 7 : 0

  const pos = GT_POS_COMPACT
  const activeChar = GT_NAMES[autoNode]

  const mainCode = [
    'for (node = 0; node < total; node++) {',
    '  printf("%c:", name[node]);',
    '  printf("%d,", findDegree(node));',
    '  printf("%d ", findLevel(node));',
    '}',
  ]

  return (
    <div className="u2-vid-col">
      {view === 'inspect' ? (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center', flex: 'none' }}>
          {GT_NAMES.map((ch, i) => (
            <button
              key={ch}
              type="button"
              className="u2-vid-btn"
              aria-pressed={inspectIdx === i}
              onClick={() => {
                pause()
                setInspectIdx(i)
              }}
            >
              node {i}: {ch} ({OUT_TOKENS[i]})
            </button>
          ))}
        </div>
      ) : null}

      <div className="dv-split" style={{ width: '100%' }}>
        <svg viewBox="0 0 430 245" className="dv-svg" role="img" aria-label="Full program tree and arrays">
          <TreeDefs />
          {GT_EDGES.map(([u, v]) => {
            const [x1, y1] = pos[u]
            const [x2, y2] = pos[v]
            const hot =
              (view === 'degree' && u === 'B') ||
              (view === 'level' && (u + v === 'AB' || u + v === 'BE')) ||
              (view === 'inspect' && u === activeChar)
            return <Edge3D key={u + v} x1={x1} y1={y1} x2={x2} y2={y2} color={hot ? '#15803d' : '#94a3b8'} width={hot ? 3.8 : 2.5} />
          })}
          {GT_NAMES.map((n, idx) => {
            const [x, y] = pos[n]
            const isCur = idx === autoNode && view !== 'setup'
            return (
              <TreeOrb3D
                key={n}
                cx={x}
                cy={y}
                r={18}
                label={n}
                tone={
                  isCur
                    ? 'red'
                    : view === 'degree' && GT_PARENTS[idx] === 1
                      ? 'grn'
                      : view === 'level' && (n === 'A' || n === 'B')
                        ? 'blu'
                        : 'slate'
                }
                badge={String(idx)}
              />
            )
          })}
        </svg>

        <div className="dv-book">
          <div className="dv-bookhead">
            <span>{view === 'setup' ? 'Arrays in memory' : view === 'degree' ? 'findDegree(1)' : view === 'level' ? 'findLevel(4)' : 'main() output'}</span>
            <span>total = 7</span>
          </div>

          <svg viewBox="0 0 385 110" className="dv-svg" role="img" aria-label="name and parent arrays">
            <TreeDefs />
            {GT_NAMES.map((ch, idx) => (
              <g key={ch}>
                <Block3D
                  x={12 + idx * 52}
                  y={14}
                  w={46}
                  h={34}
                  label={ch}
                  tone={idx === autoNode && view !== 'setup' ? 'red' : 'blu'}
                  topTag={String(idx)}
                />
                <Block3D
                  x={12 + idx * 52}
                  y={58}
                  w={46}
                  h={34}
                  label={GT_PARENTS[idx]}
                  tone={view === 'degree' && GT_PARENTS[idx] === 1 ? 'grn' : idx === autoNode && view === 'level' ? 'amber' : 'slate'}
                />
              </g>
            ))}
          </svg>

          {view === 'mainLoop' || view === 'inspect' ? (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '6px' }}>
                {OUT_TOKENS.map((tok, i) => (
                  <span
                    key={tok}
                    style={{
                      fontFamily: 'Consolas, monospace',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: '6px',
                      border: '1.5px solid #15803d',
                      background: i === autoNode ? '#fff3c4' : i < printedCount ? '#dcfce7' : '#f8fafc',
                      color: i < printedCount ? '#14532d' : '#94a3b8',
                    }}
                  >
                    {tok}
                  </span>
                ))}
              </div>
              {view === 'mainLoop' ? (
                <div style={{ marginTop: '6px', fontFamily: 'Consolas, monospace', fontSize: '11.5px', color: '#36435a' }}>
                  {mainCode[1]} &nbsp;→&nbsp; <b>{activeChar}:</b>{DEGREES[autoNode]},{LEVELS[autoNode]}
                </div>
              ) : null}
            </>
          ) : (
            <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#36435a', lineHeight: 1.4 }}>
              {view === 'setup'
                ? 'name[] holds characters A..G; parent[] holds -1 for A and each node’s parent slot.'
                : view === 'degree'
                  ? 'Place 4 (E) and place 5 (F) have parent == 1, so findDegree(1) returns 2.'
                  : 'Climb E (4) → B (1) → A (0) → -1: 2 upward jumps give findLevel(4) = 2.'}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export function GeneralTreesProgramVideo() {
  return (
    <TreeVideoShell
      label="Program"
      subLabel="Full C Execution"
      ariaLabel="General Trees Full Program Explanatory Video"
      video={6}
      story={gtProgramVideoStory}
      chapters={gtProgramVideoChapters}
      renderScene={({ beat, t, pause }) => <ProgramScene view={beat.view} t={t} pause={pause} />}
    />
  )
}
