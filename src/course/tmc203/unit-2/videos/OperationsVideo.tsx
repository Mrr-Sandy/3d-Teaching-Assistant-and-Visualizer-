import { useState } from 'react'
import { ChoiceCheck } from '../../../../motion'
import { TreeVideoShell } from './TreeVideoShell'
import { durationFor } from './generalTreesVideoStories'
import { idea, recursion } from './operationsStories'

const ink = '#252955',
  indigo = '#4942bf',
  green = '#04785e',
  amber = '#af5708'
const violet = '#7240ba',
  coral = '#c43849'
const clamp = (n: number) => Math.max(0, Math.min(1, n))
const ease = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n))

// Each entry is a snapshot of the live calls, oldest first.
const frames: Record<string, [number, string, string, string][]> = {
  Subtree: [[0, 'B', 'A smaller tree', 'root = B']],
  'Call B': [
    [0, 'A', 'Compare A', 'root->data == value'],
    [0.5, 'AB', 'A waits for B', 'found = search(root->child[i], value);'],
  ],
  'Call D': [
    [0, 'AB', 'First child of B', 'i = 0'],
    [0.29, 'ABD', 'D has no children', 'i < root->childCount'],
  ],
  Return: [
    [0, 'ABD', 'No match at D', 'return NULL;'],
    [0.72, 'AB', 'B receives NULL', 'if (found != NULL)'],
  ],
  Match: [
    [0, 'AB', 'Second child of B', 'i = 1'],
    [0.3, 'ABE', 'Compare E', 'root->data == value'],
    [0.73, 'ABE', 'E matches', 'return root;'],
  ],
  Unwind: [
    [0, 'AB', 'B returns E', 'return found;'],
    [0.42, 'A', 'A returns E', 'return found;'],
    [0.78, '', 'Found E · C skipped', "search(root, 'E') != NULL"],
  ],
  Node: [[0, 'A', 'Inside node A', 'struct node *child[MAX];']],
  Search: [
    [0, 'A', 'Compare A', 'root->data == value'],
    [0.22, 'AB', 'Try B', 'found = search(root->child[i], value);'],
    [0.38, 'ABD', 'No match at D', 'return NULL;'],
    [0.56, 'AB', 'Back to B', 'i = 1'],
    [0.72, 'ABE', 'Found E', 'return root;'],
  ],
  Insert: [
    [0, 'AC', 'Parent C found', 'place = parent->childCount;'],
    [0.52, 'ACF', 'Attach F', 'parent->child[place] = createNode(value);'],
    [0.8, 'AC', 'One child', 'parent->childCount = place + 1;'],
  ],
  Delete: [
    [0, 'AB', 'B has children', 'child->childCount == 0'],
    [0.57, 'ABD', 'Free leaf D', 'free(parent->child[place]);'],
    [0.78, 'AB', 'Shift E left', 'parent->child[place] = parent->child[place + 1];'],
  ],
  Measure: [
    [0, 'A', 'Count each node', 'count = count + countNodes(root->child[i]);'],
    [0.62, 'ACF', 'Longest path', 'return tallest + 1;'],
  ],
}

function OperationScene({
  view,
  progress: p,
  recursive,
}: {
  view: string
  progress: number
  recursive: boolean
}) {
  const cues = frames[view]
  const traced = cues.filter(([at]) => at <= p).length - 1
  const [start, stack, title, code] = cues[traced]
  const move = ease((p - start) * 7)
  const focus = stack.slice(-1)
  const deleting = view === 'Delete'
  const measure = view === 'Measure'
  const shifted = measure ? 1 : deleting ? ease((p - 0.77) * 6) : 0
  const added = deleting || measure ? 1 : view === 'Insert' ? ease((p - 0.44) * 4) : 0
  const removed = measure ? 1 : deleting ? ease((p - 0.58) * 6) : 0
  const match =
    view === 'Unwind' || (view === 'Match' && p >= 0.73) || (view === 'Search' && focus === 'E')
  const path = measure && p >= 0.62
  const count = Math.min(5, 1 + Math.floor(p * 9))
  const xy: Record<string, [number, number]> = {
    A: [241, 43],
    B: [147, 142],
    C: [353, 142],
    D: [69, 242],
    E: [220 - 73 * shifted, 242],
    F: [353 + 50 * (1 - added), 242],
  }
  const nodes = Object.keys(xy)
  const slots = deleting
    ? [removed > 0.5 ? '' : 'D', 'E', '']
    : view === 'Insert'
      ? [added > 0.5 ? 'F' : '', '', '']
      : ['B', 'C', '']
  const owner = deleting ? 'B' : view === 'Insert' ? 'C' : 'A'
  const trace = ['A', 'B', 'D', 'B', 'E']
  return (
    <svg className="dv-svg" viewBox="0 0 850 350" role="img" aria-label={title + '. ' + code}>
      <defs>
        <pattern id="ops-grid" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#6564b4" opacity=".17" />
        </pattern>
      </defs>
      <rect width="448" height="294" rx="26" fill="url(#ops-grid)" />
      <g fontFamily="Inter, sans-serif" textAnchor="middle" fontWeight="700">
        {view === 'Subtree' && (
          <rect
            x="17"
            y="94"
            width="265"
            height="195"
            rx="26"
            fill="#f2ebff"
            stroke={violet}
            strokeDasharray="6 6"
            opacity={ease(p * 3)}
          />
        )}
        {['AB', 'AC', 'BD', 'BE', 'CF'].map((pair) => {
          const [x, y] = xy[pair[0]],
            [u, v] = xy[pair[1]]
          const active = stack.includes(pair) || (path && ['AB', 'BE'].includes(pair))
          const mid = (y + v) / 2
          const d =
            'M' +
            x +
            ' ' +
            (y + 28) +
            ' C' +
            x +
            ' ' +
            mid +
            ' ' +
            u +
            ' ' +
            mid +
            ' ' +
            u +
            ' ' +
            (v - 29)
          return (
            <g
              key={pair}
              opacity={
                pair === 'BD'
                  ? 1 - removed
                  : pair === 'CF'
                    ? added
                    : view === 'Subtree' && pair.startsWith('A')
                      ? 0.18
                      : 1
              }
            >
              <path d={d} fill="none" stroke="#b8b9db" strokeWidth="3" />
              {active && (
                <path
                  d={d}
                  fill="none"
                  stroke={path ? green : violet}
                  strokeWidth="5"
                  strokeLinecap="round"
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset={pair[1] === focus ? 1 - move : 0}
                />
              )}
              <path d={'M' + (u - 6) + ' ' + (v - 34) + 'l6 8 6-8'} fill={active ? indigo : '#9297ba'} />
            </g>
          )
        })}
        {nodes.map((n) => {
          const [x, y] = xy[n]
          const gone = n === 'D' ? removed : n === 'F' ? 1 - added : 0
          const danger = deleting && ((n === 'D' && p >= 0.57) || (n === 'B' && p < 0.57))
          const ok =
            (match && n === 'E') || (measure && 'ABECF'.indexOf(n) >= 0 && 'ABECF'.indexOf(n) < count)
          const color = danger ? coral : ok ? green : focus === n ? amber : indigo
          const muted = view === 'Subtree' && 'AC'.includes(n)
          return (
            <g
              key={n}
              transform={'translate(' + x + ' ' + (y - 18 * gone) + ')'}
              opacity={muted ? 1 - 0.8 * ease(p * 3) : 1 - gone}
            >
              {focus === n && (
                <rect
                  x="-40"
                  y="-34"
                  width="80"
                  height="74"
                  rx="21"
                  fill={color}
                  opacity={0.12 + 0.1 * (1 - move)}
                />
              )}
              <rect x="-31" y="-19" width="62" height="52" rx="13" fill={color} />
              <rect
                x="-31"
                y="-26"
                width="62"
                height="52"
                rx="13"
                fill={danger ? '#fff0f0' : ok ? '#dcfce9' : focus === n ? '#fff1ca' : '#f0f0ff'}
                stroke={color}
                strokeWidth="2.5"
              />
              <text y="9" fill={color} fontSize="27">
                {n}
              </text>
              {(ok || danger) && (
                <g transform="translate(27 -21)">
                  <circle r="12" fill={color} />
                  <text y="6" fontSize="17" fill="white">
                    {ok ? '✓' : '×'}
                  </text>
                </g>
              )}
            </g>
          )
        })}
        <path d="M460 25V276" stroke="#bbbdd9" strokeDasharray="3 6" />
        <text x="652" y="30" fill={violet} fontSize="14" letterSpacing="2">
          {recursive
            ? 'CALL STACK'
            : measure
              ? 'TREE METRICS'
              : view === 'Search'
                ? 'SEARCH  /  E'
                : 'NODE MEMORY'}
        </text>
        <text x="652" y="65" fontSize="24" fill={ink}>
          {title}
        </text>
        {recursive ? (
          <>
            {stack.split('').map((n, i) => {
              const active = n === focus
              const up = view === 'Return' || view === 'Unwind'
              const offset = active && !up ? 16 * (1 - move) : 0
              return (
                <g key={n} transform={'translate(495 ' + (226 - i * 62 - offset) + ')'}>
                  <rect
                    width="315"
                    height="50"
                    rx="12"
                    fill={active ? '#fff2ca' : '#ece6ff'}
                    stroke={active ? amber : violet}
                    strokeWidth="2"
                  />
                  <text x="92" y="32" fill={ink} fontSize="19" fontFamily="monospace">
                    search({n}, E)
                  </text>
                  <text x="250" y="31" fontSize="15" fill={active ? amber : violet}>
                    {active ? '● active' : 'Ⅱ waiting'}
                  </text>
                </g>
              )
            })}
            {(view === 'Unwind' || (view === 'Return' && focus === 'B')) && (
              <g transform={'translate(540 ' + (213 - stack.length * 62 + move * 23) + ')'}>
                <rect width="220" height="38" rx="19" fill={match ? green : violet} />
                <text x="110" y="26" fontSize="18" fill="white">
                  {match ? '↓ address of E' : '↓ NULL'}
                </text>
              </g>
            )}
          </>
        ) : measure ? (
          <>
            <text x="652" y="165" fontSize="74" fill={green}>
              {path ? 2 : count}
            </text>
            <text x="652" y="204" fontSize="19" fill={ink}>
              {path ? 'edges · A → C → F' : 'nodes visited'}
            </text>
            <text x="652" y="255" fontSize="18" fill={indigo}>
              {path ? 'A → B → E is equally long.' : 'ABECF'.slice(0, count).split('').join('   +   ')}
            </text>
          </>
        ) : view === 'Search' ? (
          <>
            {trace.map((n, i) => (
              <g
                key={i}
                transform={'translate(' + (520 + 66 * i) + ' 155)'}
                opacity={i <= traced ? 1 : 0.12}
              >
                <circle r="25" fill={i === 4 ? green : i === traced ? amber : indigo} />
                <text y="8" fontSize="22" fill="white">
                  {n}
                </text>
              </g>
            ))}
            <text x="652" y="227" fill={ink} fontSize="19">
              {match
                ? 'Return the address of E'
                : focus === 'D'
                  ? 'No children · return NULL'
                  : 'Checking ' + focus}
            </text>
          </>
        ) : (
          <>
            <text x="652" y="112" fontSize="19" fill={ink}>
              data = {owner}　 childCount ={' '}
              {deleting
                ? shifted < 1
                  ? 2
                  : 1
                : view === 'Insert' && p < 0.8
                  ? 0
                  : slots.filter(Boolean).length}
            </text>
            {slots.map((_, i) => (
              <g key={i} transform={'translate(' + (546 + i * 106) + ' 186)'}>
                <rect
                  x="-46"
                  y="-36"
                  width="92"
                  height="72"
                  rx="13"
                  fill="#f6f7fb"
                  stroke="#a6abc7"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                <text y="8" fontSize="24" fill="#737899">
                  —
                </text>
                <text y="63" fontSize="16" fill={ink} fontFamily="monospace">
                  child[{i}]
                </text>
              </g>
            ))}
            {slots.map(
              (n, i) =>
                n && (
                  <g
                    key={n}
                    transform={
                      'translate(' + (546 + 106 * i - (n === 'E' ? 106 * shifted : 0)) + ' 186)'
                    }
                    opacity={
                      n === 'F'
                        ? added
                        : n === 'D'
                          ? 1 - removed
                          : view === 'Node'
                            ? ease((p - 0.48 - i * 0.19) * 5)
                            : 1
                    }
                  >
                    <rect
                      x="-46"
                      y="-36"
                      width="92"
                      height="72"
                      rx="13"
                      fill="#dcf7f6"
                      stroke="#098597"
                      strokeWidth="2"
                    />
                    <text y="8" fontSize="24" fill="#086579">
                      → {n}
                    </text>
                  </g>
                ),
            )}
          </>
        )}
        <rect x="12" y="300" width="826" height="45" rx="13" fill="#ececfc" />
        <text x="425" y="329" fontSize="19" fill={ink} fontFamily="monospace">
          {code}
        </text>
      </g>
    </svg>
  )
}

function searchOrder(target: string) {
  const children: Record<string, string[]> = { A: ['B', 'C'], B: ['D', 'E'] }
  const visited: string[] = []
  function visit(node: string): boolean {
    visited.push(node)
    return node === target || (children[node] ?? []).some(visit)
  }
  visit('A')
  return visited
}

function ExitCheck({ recursive, pause }: { recursive: boolean; pause: () => void }) {
  const [answer, setAnswer] = useState<string | null>(null)
  const order = searchOrder('C')
  const options = recursive
    ? [
        ['B', 'B resumes its loop, but its letter was already checked.'],
        ['C', 'E returns NULL. B has no more children, so A continues with C.'],
        ['D', 'D was checked before E. Its call has finished.'],
      ]
    : [
        ['C and E', 'Removing F leaves C empty. E was already a leaf.'],
        ['B and C', 'B still points to E. Count its children again.'],
        ['Only E', 'After removing F, check C again. It has no children left.'],
      ]
  return (
    <div className="dv-quiz">
      <ChoiceCheck
        label="Tree prediction"
        prompt={
          recursive
            ? 'Visit order: ' + order.slice(0, -1).join(' → ') + ' → ?'
            : 'A has children B and C. B has E. F is gone.'
        }
        selected={answer}
        onChoose={(id) => {
          pause()
          setAnswer(id)
        }}
        choices={options.map(([label, feedback], i) => ({
          id: label,
          label,
          feedback,
          correct: recursive ? label === order.at(-1) : i === 0,
        }))}
      />
    </div>
  )
}

export function OperationsVideo({ recursive }: { recursive: boolean }) {
  const story = recursive ? recursion : idea
  return (
    <TreeVideoShell
      label="Operations"
      subLabel={recursive ? 'Recursion' : 'Idea'}
      ariaLabel={recursive ? 'Recursive tree search' : 'Tree operations'}
      lesson={2}
      video={recursive ? 2 : 1}
      story={story}
      chapters={story.map((b) => b.chapter)}
      renderScene={({ beat, t, pause }) =>
        beat.view === 'quiz' ? (
          <ExitCheck recursive={recursive} pause={pause} />
        ) : (
          <OperationScene
            recursive={recursive}
            view={beat.view}
            progress={clamp(t / durationFor(beat))}
          />
        )
      }
    />
  )
}
