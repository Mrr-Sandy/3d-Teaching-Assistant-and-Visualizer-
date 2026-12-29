import { phase } from '../../../motion'
export type Topic = 8 | 9 | 10 | 11 | 12 | 13
type Story = { steps: [string, string, string][]; check: [string, string, string, string] }
const stories: Record<Topic, Story> = {
  8: {
    steps: [
      [
        'Queue',
        'Can 5 come before 10?',
        'In a queue, 5 must join behind 30. But suppose we want 5 to be the first item. Which end must open?',
      ],
      [
        'Two ends',
        'What does double ended mean?',
        'Open the front for insertion too. We can put 5 before 10, or put a new item after 30. We can also remove at either end.',
      ],
      [
        'Input',
        'Which operation is restricted?',
        'Input means insertion. If we allow entry only at the rear, 5 must enter there. We may still remove from either end.',
      ],
      [
        'Output',
        'Can we insert at the front now?',
        'Yes. This time only deletion is restricted. Let items leave from the front and enter from either end.',
      ],
    ],
    check: [
      'Which two calls make the deque behave like a stack?',
      'insertRear and deleteRear',
      'insertRear and deleteFront',
      'Use the same end twice. The last item inserted is the first one removed.',
    ],
  },
  9: {
    steps: [
      [
        'Arrival',
        'A arrived first. Must A leave first?',
        'A, B and C arrived in that order. In a normal queue we would call A. Now look at their priority numbers.',
      ],
      [
        'Rank',
        'Which number comes first here?',
        'Here the smaller number has higher priority. B has rank 1, C has rank 2 and A has rank 3.',
      ],
      [
        'Tie',
        'D also has rank 2. Can D pass C?',
        'C has been waiting longer. Move past C on equality, then put D before A.',
      ],
      [
        'Serve',
        'Where do we delete?',
        'Read the first node. B leaves and C becomes front. We did the work of arranging the nodes during insertion.',
      ],
    ],
    check: [
      'If E with rank 2 joins C, D and A, where will E go?',
      'After D and before A',
      'Before C',
      'C and D arrived earlier with the same rank. E must wait behind both.',
    ],
  },
  10: {
    steps: [
      [
        'Memory',
        'Should we start at the smallest address?',
        'The node at 2000 holds 20, but it need not be the first node. Read head to find the starting address.',
      ],
      [
        'Head',
        'What do we find at 4050?',
        'Head stores 4050. The data there is 10. The other field stores 2000, the address to visit next.',
      ],
      [
        'Next',
        'Does 2000 mean the next data item?',
        'Go to address 2000. Read 20 from data and 3120 from next. Follow 3120 to reach 30.',
      ],
      [
        'Stop',
        'How do we know the list ends here?',
        'The next field of 30 is NULL. We have read 10, 20 and 30 without moving a single node in memory.',
      ],
    ],
    check: [
      'If head changes to 2000, which values can we reach?',
      '20 and 30',
      '10, 20 and 30',
      'Head now starts at 20. There is no link back to 10.',
    ],
  },
  11: {
    steps: [
      [
        'Ends',
        'Who comes before the first node?',
        'In a linear two-way list there is no previous node before 10 and no next node after 20. Both outside links are NULL.',
      ],
      [
        'Header',
        'What if we keep one extra node H?',
        'H stores a count of 2. The first data item is still 10. To print the data, start at the node after H.',
      ],
      [
        'Join',
        'What comes after the last item?',
        'Join 20 back to H. In the other direction H points back to 20. Each data node now has two neighbours.',
      ],
      [
        'Empty',
        'What remains if both items are removed?',
        'H remains, with count zero. Follow either link from H and you come straight back to H.',
      ],
    ],
    check: [
      'How many nodes are allocated for three items and one header?',
      'Four',
      'Three',
      'The count records three data items. H itself occupies one more node.',
    ],
  },
  12: {
    steps: [
      [
        'Last link',
        'What happens after 30?',
        'In a singly linked list the last next field is NULL. A player who finishes a turn would have nowhere to pass it.',
      ],
      [
        'Circle',
        'How do we give the first player another turn?',
        'Store the address of 10 in the next field of 30. Follow this one link to start another round.',
      ],
      [
        'Last',
        'Why keep last instead of head?',
        'Last points to 30. Its next field leads directly to 10, so one pointer gives access to both ends.',
      ],
      [
        'One lap',
        'Where should we stop printing?',
        'Print 10, 20 and 30. On returning to the first address, stop before printing 10 again. Waiting for NULL would never end the lap.',
      ],
    ],
    check: [
      'If two players have the same mark, what identifies the end of a lap?',
      'The starting address',
      'The first matching mark',
      'Different nodes can contain the same value. Compare addresses.',
    ],
  },
  13: {
    steps: [
      [
        'One way',
        'You are at 20. How do you go back to 10?',
        'In a singly linked list the link at 20 only tells us how to reach 30. We would have to start again from head.',
      ],
      [
        'Two ways',
        'What should we add to each node?',
        'Keep next and add prev. Now 20 stores the addresses of both 10 and 30.',
      ],
      [
        'Back',
        'Which field takes us from 30 to 20?',
        'Follow prev once from 30 to 20 and once more to 10. This is how a Back button can retrace your steps.',
      ],
      [
        'Ends',
        'Why do we still need NULL?',
        'There is no item before 10 or after 30. At the two outside ends, prev and next respectively are NULL.',
      ],
    ],
    check: [
      'After inserting 15 between 10 and 20, what is 20.prev?',
      'The address of 15',
      'The address of 10',
      'Walk back from 20. If you skip 15, the backward link was not repaired.',
    ],
  },
}
const ink = '#1d2740',
  green = '#14754a',
  red = '#c62823',
  blue = '#1a5cbf'
function Block({
  x,
  y = 118,
  label,
  sub,
  active = false,
}: {
  x: number
  y?: number
  label: string
  sub?: string
  active?: boolean
}) {
  const c = active ? green : ink
  return (
    <g transform={`translate(${x} ${y})`} stroke={c} strokeWidth="2">
      <path d="M-53 -30l10 -10h106l-10 10Z" fill={active ? '#a8e3c4' : '#e7edf7'} />
      <path d="M53 -30l10 -10v60L53 30Z" fill={active ? '#74bc98' : '#c1d1e7'} />
      <rect x="-53" y="-30" width="106" height="60" rx="3" fill={active ? '#dbf6e5' : 'white'} />
      <g stroke="none" fill={c}>
        <text y="9" fontSize="29">
          {label}
        </text>
        <text y="55" fontSize="18">
          {sub}
        </text>
      </g>
    </g>
  )
}
function Arrow({ d, p, color = green }: { d: string; p: number; color?: string }) {
  return (
    <path
      d={d}
      pathLength="1"
      strokeDasharray="1"
      strokeDashoffset={1 - p}
      stroke={color}
      fill="none"
      strokeWidth="3"
      markerEnd={p > 0.95 ? 'url(#arrow' + color.slice(1) + ')' : undefined}
    />
  )
}
function Picture({ topic, k, t }: { topic: Topic; k: number; t: number }) {
  const p = phase(t, 250, 1400)
  const show = (i: number) => phase(t, 300 + i * 800, 700)
  const xs = [154, 340, 526]
  function diagram() {
    if (topic === 8) {
      const left = k === 1 || k === 3
      return (
        <>
          {xs.map((x, i) => (
            <Block key={x} x={x} label={String((i + 1) * 10)} sub={['front', '', 'rear'][i]} />
          ))}
          <text x="154" y="48" fill={left ? green : red}>
            {left ? 'insertFront' : 'No entry'}
          </text>
          <text x="526" y="48" fill={green}>
            insertRear
          </text>
          <g transform={`translate(${left ? 24 + p * 36 : 656 - p * 36} 118)`}>
            <circle r="22" fill="#dbe8fb" stroke={blue} />
            <text y="8" fill={blue}>
              5
            </text>
          </g>
          <text x="154" y="226" fill={red}>
            deleteFront
          </text>
          {k !== 0 && k !== 3 && (
            <text x="526" y="226" fill={red}>
              deleteRear
            </text>
          )}
        </>
      )
    }
    if (topic === 9) {
      const before = ['ABC', 'ABC', 'BCAD', 'BCDA'][k],
        after = ['ABC', 'BCA', 'BCDA', 'CDA'][k]
      const at = (s: string, id: string) => 340 + (s.indexOf(id) - (s.length - 1) / 2) * 154
      return (
        <>
          {[...before].map((id) => {
            const x = at(before, id),
              dest = after.includes(id) ? at(after, id) : -90
            return (
              <Block
                key={id}
                label={id}
                sub={'priority ' + [3, 1, 2, 2]['ABCD'.indexOf(id)]}
                active={id === (k === 2 ? 'D' : 'B')}
                x={x + (dest - x) * p}
                y={120 + (id === 'A' ? -1 : 1) * (x === dest ? 0 : 63 * Math.sin(p * Math.PI))}
              />
            )
          })}
          <text x="340" y="238" fill={blue}>
            {k === 0
              ? 'Arrival order'
              : k === 2
                ? 'C came before D'
                : k === 3
                  ? 'B leaves first'
                  : 'Service order'}
          </text>
        </>
      )
    }
    if (topic === 10) {
      const rows = [
        ['2000', '20', '3120'],
        ['3120', '30', 'NULL'],
        ['4050', '10', '2000'],
      ]
      const current = k === 0 ? -1 : k === 1 ? 2 : k === 2 && show(2) < 0.8 ? 0 : 1
      return (
        <>
          {['Address', 'Data', 'Next'].map((v, i) => (
            <text key={v} x={245 + i * 145} y="31">
              {v}
            </text>
          ))}
          {rows.map((row, i) => (
            <g key={i} transform={`translate(0 ${70 + i * 55})`}>
              <rect
                x="176"
                y="-27"
                width="430"
                height="48"
                rx="5"
                fill={current === i ? '#d3ecdd' : 'white'}
                stroke={ink}
              />
              {row.map((v, j) => (
                <text key={j} x={245 + j * 145} y="5" fill={j === 1 ? ink : blue}>
                  {v}
                </text>
              ))}
            </g>
          ))}
          {k > 0 && (
            <>
              <text x="83" y="160" fill={red}>
                head
              </text>
              <Arrow d="M45 181H169" p={k === 1 ? p : 1} color={red} />
            </>
          )}
          {k >= 2 && <Arrow d="M606 180C678 180 678 70 608 70" p={k === 2 ? show(0) : 1} />}
          {k >= 2 && <Arrow d="M176 70C120 70 120 125 174 125" p={k === 2 ? show(2) : 1} />}
          <text x="340" y="243" fill={green}>
            {['', '10', '10 → 20', '10 → 20 → 30 → NULL'][k]}
          </text>
        </>
      )
    }
    const header = topic === 11,
      ring = topic === 12
    const empty = header && k === 3
    const both = header || (!ring && k > 0)
    const loop = ring ? k > 0 : header && k >= 2
    const nodes = header
      ? empty
        ? ['H']
        : k === 0
          ? ['10', '20']
          : ['H', '10', '20']
      : ['10', '20', '30']
    const pos = (i: number) => 340 + (i - (nodes.length - 1) / 2) * 186
    const left = pos(0),
      right = pos(nodes.length - 1)
    return (
      <>
        {nodes.map((v, i) => (
          <g key={v}>
            <Block
              label={v}
              x={pos(i)}
              active={
                v === 'H' ||
                (ring
                  ? k >= 2 && i === 2
                  : !header && i === (k === 2 ? 2 - Math.round(show(0) + show(1)) : 1))
              }
              sub={
                v === 'H'
                  ? 'count = ' + (nodes.length - 1)
                  : ring && k >= 2 && i === 2
                    ? 'last'
                    : undefined
              }
            />
            {i > 0 && (
              <>
                <Arrow d={`M${pos(i - 1) + 65} 105h63`} p={1} />
                {both && (
                  <Arrow
                    d={`M${pos(i) - 55} 134h-64`}
                    color={red}
                    p={topic === 13 && k === 1 ? show(i - 1) : 1}
                  />
                )}
              </>
            )}
          </g>
        ))}
        {loop ? (
          <>
            <Arrow d={empty ? 'M363 78C412 5 487 103 406 104' : `M${right} 76V42H${left}V75`} p={p} />
            {both && (
              <Arrow
                d={empty ? 'M319 78C265 5 204 103 282 104' : `M${left + 52} 150l13 13V209H${right}V151`}
                p={p}
                color={red}
              />
            )}
          </>
        ) : (
          <>
            <text x={right + 104} y="115" fill={green}>
              NULL
            </text>
            {both && (
              <text x={left - 101} y="141" fill={red}>
                NULL
              </text>
            )}
          </>
        )}
        {ring && k === 3 && (
          <circle
            r="8"
            fill={blue}
            cx={154 + (372 * (show(0) + show(1))) / 2 - 372 * show(2)}
            cy={68 - 26 * Math.sin(show(2) * Math.PI)}
          />
        )}
        {topic === 13 && k === 2 && (
          <text x={526 - 186 * (show(0) + show(1))} y="62" fill={red}>
            current
          </text>
        )}
        <text x="340" y="250" fill={green}>
          {ring
            ? ['next = NULL', '30.next → 10', 'first = last→next', '10 → 20 → 30'][k]
            : both
              ? '← prev           next →'
              : 'next →'}
        </text>
      </>
    )
  }
  return (
    <svg
      className="dv-svg"
      viewBox="0 0 680 270"
      role="img"
      aria-label={stories[topic].steps[k][2]}
      textAnchor="middle"
      fontSize="21"
      fontWeight="700"
      fill={ink}
    >
      <defs>
        {[green, red].map((c) => (
          <marker
            key={c}
            id={'arrow' + c.slice(1)}
            markerWidth="6"
            markerHeight="6"
            refX="5"
            refY="3"
            orient="auto"
          >
            <path d="M0 0L6 3L0 6Z" fill={c} />
          </marker>
        ))}
      </defs>
      {diagram()}
    </svg>
  )
}
export function ideaScenes(topic: Topic) {
  const { steps, check } = stories[topic]
  return {
    check,
    scenes: steps.map(([chapter, question, text], k) => ({
      chapter: k + 1 + '. ' + chapter,
      question,
      text,
      view: 'lesson' as const,
      draw: (time: number) => <Picture topic={topic} k={k} t={time} />,
    })),
  }
}

const work: Record<Topic, string[][]> = {
  8: [
    ['check space', 'move index', 'write x'],
    ['check empty', 'read item', 'update ends'],
    ['read q[i]', 'n items'],
    ['array slots', 'MAX slots'],
    ['indices', 'local x', 'fixed space'],
  ],
  9: [
    ['compare rank', 'find rear'],
    ['check front', 'link p', 'front = p'],
    ['save front', 'move front', 'free old'],
    ['nodes', 'n nodes'],
    ['new node', 'local t', 'fixed space'],
  ],
  10: [
    ['save head', 'p.next', 'head = p'],
    ['follow next', 'find tail'],
    ['compare key', 'find key'],
    ['save head', 'move head', 'free old'],
    ['visit node', 'one pass'],
    ['nodes', 'n nodes'],
  ],
  11: [
    ['read H', 'link p', 'count + 1'],
    ['H.prev', 'link p', 'count + 1'],
    ['fix next', 'fix prev', 'free node'],
    ['read H', 'read count', 'return'],
    ['visit node', 'one lap'],
    ['data nodes', 'n + H'],
  ],
  12: [
    ['last.next', 'link p', 'join ring'],
    ['link p', 'close ring', 'last = p'],
    ['save first', 'fix link', 'free first'],
    ['find predecessor', 'walk links'],
    ['visit node', 'one lap'],
    ['nodes', 'n nodes'],
  ],
  13: [
    ['read head', 'link p', 'head = p'],
    ['compare key', 'find key'],
    ['fix next', 'fix prev', 'free node'],
    ['compare key', 'find key'],
    ['visit node', 'one pass'],
    ['nodes', 'n nodes'],
  ],
}
export function WorkScene({
  topic,
  index,
  t,
  cost,
}: {
  topic: Topic
  index: number
  t: number
  cost: string
}) {
  const labels = work[topic][index]
  const linear = labels.length === 2
  return (
    <svg
      className="dv-svg"
      viewBox="0 0 680 250"
      textAnchor="middle"
      role="img"
      aria-label={labels.join(', ') + ', ' + cost}
      fontWeight="700"
      fill={ink}
    >
      {[3, 6].map((n, r) => {
        const y = 54 + 100 * r
        return (
          <g key={n}>
            <text x="55" y={y + 6} fontSize="19">
              {topic === 8 && index === 3 ? 'MAX' : 'n'} = {n}
            </text>
            {Array.from({ length: linear ? n : 3 }, (_, i) => {
              const w = linear ? 58 : 119,
                x = 122 + i * (w + 12)
              const p = phase(t, 200 + i * 480, 420)
              return (
                <g key={i} transform={`translate(${x} ${y})`}>
                  <rect x="4" y="-18" width={w} height="47" rx="6" fill="#acc5dc" />
                  <rect
                    y="-23"
                    width={w}
                    height="47"
                    rx="6"
                    stroke={ink}
                    strokeWidth="1.7"
                    fill="white"
                  />
                  <rect y="-22" x="1" rx="5" width={(w - 2) * p} height="45" fill="#c9eedc" />
                  <text x={w / 2} y="6" fontSize="16">
                    {linear ? i + 1 : labels[i]}
                  </text>
                </g>
              )
            })}
            <text x="608" y={y + 5} fontSize="18" fill={blue}>
              {linear ? labels[1] : 'same work'}
            </text>
          </g>
        )
      })}
      <text x="340" y="236" fontSize="22" fill={green} opacity={phase(t, linear ? 3050 : 1600, 400)}>
        {linear
          ? labels[0] + ' · grows with ' + (cost === 'O(MAX)' ? 'MAX' : 'n')
          : 'Fixed number of steps'}{' '}
        → {cost}
      </text>
    </svg>
  )
}
