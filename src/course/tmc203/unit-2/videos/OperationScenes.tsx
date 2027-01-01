import type { ReactNode } from 'react'

export type DetailKind =
  'search' | 'insert' | 'delete' | 'count' | 'height' | 'timeCode' | 'timeMath' | 'program'

const pos = {
  A: [300, 55],
  B: [172, 164],
  C: [428, 164],
  D: [105, 277],
  E: [238, 277],
  F: [505, 277],
} as const
const smooth = (n: number) => {
  const x = Math.max(0, Math.min(1, n))
  return x * x * (3 - 2 * x)
}
const travel = (a: keyof typeof pos, b: keyof typeof pos, t: number) => {
  const [x, y] = pos[a],
    [u, v] = pos[b]
  return [x + (u - x) * smooth(t), y + (v - y) * smooth(t)]
}
const accent = {
  search: '#087e92',
  insert: '#078768',
  delete: '#bf465b',
  count: '#8b57a3',
  height: '#bd6c23',
  timeCode: '#5555b6',
  timeMath: '#a05482',
  program: '#157886',
}

function Tile({
  id,
  x,
  y,
  lit = false,
  faded = false,
  color = '#5555b6',
  scale = 1,
}: {
  id: string
  x: number
  y: number
  lit?: boolean
  faded?: boolean
  color?: string
  scale?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={faded ? 0.22 : 1}>
      {lit && <ellipse ry="34" rx="43" fill={color} opacity=".17" />}
      <path d="M-27 -17l10 -9h53l-9 9z" fill="#fff" stroke={color} strokeWidth="2" />
      <path d="M27 -17l9 -9v50l-9 8z" fill={color} opacity=".38" />
      <rect
        x="-27"
        y="-17"
        width="54"
        height="49"
        rx="10"
        fill={lit ? '#fff9dc' : '#f7f8ff'}
        stroke={color}
        strokeWidth="2.7"
      />
      <text y="15" textAnchor="middle" fontSize="26" fontWeight="800" fill={color}>
        {id}
      </text>
    </g>
  )
}
function PathTree({
  nodes = 'ABCDE',
  focus = '',
  color = '#5555b6',
  ghost = '',
}: {
  nodes?: string
  focus?: string
  color?: string
  ghost?: string
}) {
  return (
    <g>
      {(['AB', 'AC', 'BD', 'BE', 'CF'] as const)
        .filter((pair) => nodes.includes(pair[0]) && nodes.includes(pair[1]))
        .map((pair) => {
          const a = pair[0] as keyof typeof pos,
            b = pair[1] as keyof typeof pos
          const [x, y] = pos[a],
            [u, v] = pos[b]
          return (
            <path
              key={pair}
              d={`M${x} ${y + 29} C${x} ${y + 72} ${u} ${v - 55} ${u} ${v - 31}`}
              fill="none"
              stroke={focus.includes(pair[1]) ? color : '#abb6d2'}
              strokeWidth={focus.includes(pair[1]) ? 5 : 2.5}
              opacity={ghost.includes(pair[1]) ? 0.22 : 1}
            />
          )
        })}
      {nodes.split('').map((n) => {
        const [x, y] = pos[n as keyof typeof pos]
        return (
          <Tile
            key={n}
            id={n}
            x={x}
            y={y}
            lit={focus.includes(n)}
            faded={ghost.includes(n)}
            color={color}
          />
        )
      })}
    </g>
  )
}
function Tag({
  x,
  y,
  children,
  color = '#5555b6',
}: {
  x: number
  y: number
  children: ReactNode
  color?: string
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="-77"
        y="-18"
        width="154"
        height="36"
        rx="18"
        fill="white"
        stroke={color}
        strokeWidth="2"
      />
      <text textAnchor="middle" y="6" fill={color} fontSize="17" fontWeight="750">
        {children}
      </text>
    </g>
  )
}

function SearchScene({ stage, p }: { stage: number; p: number }) {
  const path = stage === 4 ? ['A', 'B', 'D', 'E', 'C'] : ['A', 'B', 'D', 'E']
  const index = Math.min(path.length - 1, stage === 1 ? 1 + Math.floor(p * 0.9) : stage)
  const from = path[Math.max(0, index - 1)] as keyof typeof pos
  const to = path[index] as keyof typeof pos
  const [x, y] = travel(from, to, p)
  return (
    <>
      <PathTree focus={to} color={accent.search} ghost={stage === 3 ? 'C' : ''} />
      <path d="M653 73h140v278H653z" fill="#f0fbfc" stroke="#9acbd3" strokeWidth="2" />
      <text x="723" y="110" textAnchor="middle" fontSize="17" fontWeight="800" fill={accent.search}>
        SEARCH TRACE
      </text>
      {path.map((n, i) => (
        <g key={i} opacity={i <= index ? 1 : 0.25}>
          <circle
            cx="692"
            cy={149 + i * 43}
            r="17"
            fill={i === index ? accent.search : '#e1f5f5'}
            stroke={accent.search}
            strokeWidth="2"
          />
          <text
            x="692"
            y={155 + i * 43}
            textAnchor="middle"
            fill={i === index ? 'white' : accent.search}
            fontSize="18"
            fontWeight="800"
          >
            {n}
          </text>
          {i < path.length - 1 && (
            <path d={`M692 ${168 + i * 43}v12`} stroke={accent.search} strokeWidth="2" />
          )}
          {i === 2 && (
            <text x="724" y={155 + i * 43} fontSize="14" fill="#546678">
              ↩ NULL
            </text>
          )}
        </g>
      ))}
      <circle cx={x} cy={y - 37} r="11" fill="#ffb52b" stroke="#8e5c06" strokeWidth="2" />
      {stage === 3 && p > 0.55 && (
        <Tag x={455} y={312} color={accent.search}>
          address of E ↗
        </Tag>
      )}
    </>
  )
}

function InsertScene({ stage, p }: { stage: number; p: number }) {
  const ready = stage >= 2
  const [fx, fy] = travel('C', 'F', ready ? p : 0)
  const full = stage === 4
  return (
    <>
      <PathTree
        nodes={ready ? 'ABCDEF' : 'ABCDE'}
        focus={stage === 0 ? 'C' : ready ? 'CF' : ''}
        color={accent.insert}
        ghost={ready && p < 0.4 ? 'F' : ''}
      />
      {stage === 1 && (
        <g transform={`translate(${600 - 90 * smooth(p)} ${300 - 78 * smooth(p)})`}>
          <Tile id="F" x={0} y={0} lit color={accent.insert} />
        </g>
      )}
      {stage === 2 && <Tile id="F" x={fx + 57 * (1 - smooth(p))} y={fy} lit color={accent.insert} />}
      <rect
        x="640"
        y="76"
        width="172"
        height="222"
        rx="18"
        fill="#eaf9f3"
        stroke="#7dc6a8"
        strokeWidth="2"
      />
      <text x="726" y="108" textAnchor="middle" fill={accent.insert} fontSize="18" fontWeight="800">
        CHILD ARRAY
      </text>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(670 ${132 + i * 51})`}>
          <rect
            width="110"
            height="41"
            rx="9"
            fill={i === 0 && ready ? '#d3f2df' : 'white'}
            stroke={i === 0 && ready ? accent.insert : '#adcbbb'}
            strokeWidth="2"
          />
          <text x="15" y="27" fill="#46625a" fontSize="15">
            [{i}]
          </text>
          <text x="75" y="28" fill={accent.insert} fontSize="22" fontWeight="800">
            {i === 0 && ready ? '→ F' : '—'}
          </text>
        </g>
      ))}
      <Tag x={724} y={329} color={full ? '#b4424f' : accent.insert}>
        {full ? '3 / 3 · full' : `childCount ${ready && stage >= 3 ? 1 : 0} / 3`}
      </Tag>
    </>
  )
}

function DeleteScene({ stage, p }: { stage: number; p: number }) {
  const removed = stage >= 2
  return (
    <>
      <PathTree
        nodes={removed ? 'ABCE' : 'ABCDE'}
        focus={stage === 0 ? 'B' : stage === 1 ? 'D' : stage >= 3 ? 'E' : ''}
        color={accent.delete}
        ghost={stage === 0 ? 'DE' : ''}
      />
      {stage === 2 && (
        <Tile
          id="D"
          x={105 - 65 * smooth(p)}
          y={277 + 54 * smooth(p)}
          faded
          color={accent.delete}
          scale={1 - 0.65 * smooth(p)}
        />
      )}
      {stage === 0 && (
        <path
          d="M145 190 Q150 235 100 270 M175 190 Q205 235 238 270"
          stroke={accent.delete}
          strokeWidth="3"
          strokeDasharray="7 7"
          fill="none"
        />
      )}
      <g transform="translate(630 101)">
        <rect width="180" height="208" rx="18" fill="#fff0f1" stroke="#e8abb3" strokeWidth="2" />
        <text x="90" y="30" textAnchor="middle" fontSize="18" fontWeight="800" fill={accent.delete}>
          B → child[]
        </text>
        {['D', 'E', '—'].map((n, i) => (
          <g key={i} transform={`translate(27 ${46 + i * 50})`}>
            <rect width="126" height="40" rx="8" fill="white" stroke="#dc9fa8" strokeWidth="2" />
            <text x="12" y="27" fill="#83545d" fontSize="16">
              [{i}]
            </text>
            <text x="75" y="27" fill={accent.delete} fontSize="22">
              {stage >= 3 && i === 0 ? 'E' : removed && i === 1 ? '—' : removed && i === 0 ? '—' : n}
            </text>
          </g>
        ))}
      </g>
      {stage >= 3 && (
        <path d={`M768 ${217 - 50 * smooth(p)}v0`} stroke={accent.delete} strokeWidth="4" />
      )}
      <Tag x={721} y={340} color={accent.delete}>
        {removed ? 'free(D) · shift E' : 'leaf check first'}
      </Tag>
    </>
  )
}

function CountScene({ stage, p }: { stage: number; p: number }) {
  const result = [1, 1, 3, 1, 5][stage]
  const focus = ['D', 'E', 'B', 'C', 'A'][stage]
  return (
    <>
      <PathTree focus={focus} color={accent.count} />
      {['D', 'E', 'B', 'C', 'A'].slice(0, stage + 1).map((n, i) => {
        const [x, y] = pos[n as keyof typeof pos]
        const value = [1, 1, 3, 1, 5][i]
        return (
          <g key={n} transform={`translate(${x + 38} ${y - 23 - 18 * (1 - smooth(p))})`}>
            <circle r="22" fill={accent.count} />
            <text y="8" textAnchor="middle" fontWeight="800" fontSize="21" fill="white">
              {value}
            </text>
          </g>
        )
      })}
      <path d="M630 70h188v260H630z" rx="20" fill="#faf0ff" stroke="#d3b0e4" strokeWidth="2" />
      <text x="724" y="105" textAnchor="middle" fill={accent.count} fontSize="18" fontWeight="800">
        RETURN VALUES
      </text>
      <text x="724" y="176" textAnchor="middle" fill={accent.count} fontSize="47" fontWeight="800">
        {result}
      </text>
      <text x="724" y="226" textAnchor="middle" fill="#644a73" fontSize="17">
        {stage === 2 ? '1 + 1 + 1 = 3' : stage === 4 ? '1 + 3 + 1 = 5' : 'each node adds 1'}
      </text>
      <text x="724" y="285" textAnchor="middle" fill="#644a73" fontSize="16">
        countNodes returns ↑
      </text>
    </>
  )
}

function HeightScene({ stage, p }: { stage: number; p: number }) {
  const focus = ['D', 'E', 'B', 'C', 'A'][stage]
  const h = [0, 0, 1, 0, 2][stage]
  return (
    <>
      <PathTree focus={focus} color={accent.height} />
      {stage >= 2 && (
        <path
          d="M300 80 Q190 120 172 165 Q125 220 105 277"
          stroke={accent.height}
          strokeWidth="9"
          fill="none"
          opacity=".28"
          strokeDasharray={stage === 4 ? '0' : '10 10'}
        />
      )}
      <g transform="translate(659 65)">
        <rect width="117" height="270" rx="18" fill="#fff7e9" stroke="#e6c99e" strokeWidth="2" />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <path d={`M21 ${222 - i * 82}h38`} stroke="#a07b55" strokeWidth="2" />
            <text x="68" y={229 - i * 82} fill="#7e5a3f" fontSize="20">
              {i}
            </text>
          </g>
        ))}
        <rect
          x="20"
          y={222 - 82 * h - 18 * smooth(p)}
          width="37"
          height={82 * h + 18 * smooth(p)}
          rx="12"
          fill={accent.height}
          opacity=".78"
        />
        <text x="59" y="33" textAnchor="middle" fill={accent.height} fontSize="17" fontWeight="800">
          HEIGHT
        </text>
      </g>
      <Tag x={352} y={343} color={accent.height}>
        {stage === 4 ? 'A = 1 + max(1, 0) = 2' : `${focus} returns ${h}`}
      </Tag>
    </>
  )
}

function TimeCodeScene({ stage, p }: { stage: number; p: number }) {
  const labels = ['Search', 'Insert', 'Delete leaf', 'Count', 'Height']
  const visited = Math.min(5, Math.max(1, Math.floor(p * 5) + 1))
  return (
    <>
      <path d="M55 108h544v186H55z" fill="#f1f2ff" stroke="#c3c5e9" strokeWidth="2" />
      <text x="325" y="145" textAnchor="middle" fill="#5555b6" fontSize="18" fontWeight="800">
        ONE VISIT PER NODE
      </text>
      {['A', 'B', 'D', 'E', 'C'].map((n, i) => (
        <g key={n} opacity={i < visited ? 1 : 0.24}>
          <Tile id={n} x={113 + i * 108} y={220} lit={i === visited - 1} color="#5555b6" />
          {i < 4 && (
            <path
              d={`M${145 + i * 108} 220h42`}
              stroke="#5555b6"
              strokeWidth="3"
              markerEnd="url(#opsArrow)"
            />
          )}
        </g>
      ))}
      <rect
        x="637"
        y="92"
        width="185"
        height="216"
        rx="21"
        fill="#e9eafa"
        stroke="#b9b9e6"
        strokeWidth="2"
      />
      <text x="730" y="128" textAnchor="middle" fill="#5555b6" fontSize="18" fontWeight="800">
        {labels[stage]}
      </text>
      <text x="730" y="220" textAnchor="middle" fill="#424395" fontSize="69" fontWeight="800">
        {visited}
      </text>
      <text x="730" y="269" textAnchor="middle" fill="#5555b6" fontSize="17">
        visits · O(n)
      </text>
    </>
  )
}

function TimeMathScene({ stage, p }: { stage: number; p: number }) {
  const formulas = [
    'T(1) = Θ(1)',
    'T(n) = Σ T(child) + Θ(1)',
    'each node contributes once',
    'time = O(n)',
    'stack = O(h)',
  ]
  const depth = stage === 4 ? Math.min(4, 1 + Math.floor(p * 4)) : Math.min(3, stage + 1)
  return (
    <>
      <g transform="translate(53 44)">
        <rect width="523" height="285" rx="22" fill="#fff0f8" stroke="#dfb9cf" strokeWidth="2" />
        <text x="260" y="43" textAnchor="middle" fontSize="18" fontWeight="800" fill={accent.timeMath}>
          SUBTREE WORK
        </text>
        {Array.from({ length: depth }, (_, i) => (
          <g key={i} transform={`translate(${52 + i * 27} ${73 + i * 55})`}>
            <rect
              width={420 - i * 50}
              height="43"
              rx="10"
              fill={i === depth - 1 ? '#f2d8eb' : 'white'}
              stroke={accent.timeMath}
              strokeWidth="2"
            />
            <text x="20" y="28" fill="#813d69" fontSize="18">
              {i === 0 ? 'T(A)' : i === 1 ? 'T(B) + T(C)' : i === 2 ? 'T(D) + T(E) + T(C)' : 'T(child)'}
            </text>
          </g>
        ))}
      </g>
      <g transform="translate(620 53)">
        <rect width="210" height="270" rx="22" fill="#f8eaf4" stroke="#d7a7c6" strokeWidth="2" />
        <text x="105" y="41" textAnchor="middle" fontSize="17" fontWeight="800" fill={accent.timeMath}>
          CALL STACK
        </text>
        {Array.from({ length: depth }, (_, i) => (
          <g key={i} transform={`translate(31 ${207 - i * 53})`}>
            <rect
              width="148"
              height="43"
              rx="9"
              fill={i === depth - 1 ? '#d9add1' : 'white'}
              stroke={accent.timeMath}
              strokeWidth="2"
            />
            <text x="74" y="28" textAnchor="middle" fill="#793c64" fontSize="17">
              depth {i + 1}
            </text>
          </g>
        ))}
      </g>
      <Tag x={326} y={349} color={accent.timeMath}>
        {formulas[stage]}
      </Tag>
    </>
  )
}

function ProgramScene({ stage, p }: { stage: number; p: number }) {
  const tree = stage === 0 ? 'A' : stage === 1 ? 'ABC' : stage >= 2 && stage < 4 ? 'ABCDE' : 'ABCE'
  const out = ['', '', '', '1   5', '1   5   1   4', '1   5   1   4   2'][stage]
  return (
    <>
      <rect
        x="38"
        y="55"
        width="549"
        height="275"
        rx="22"
        fill="#eaf9f8"
        stroke="#a0d4d0"
        strokeWidth="2"
      />
      <PathTree
        nodes={tree}
        focus={stage === 3 ? 'E' : stage === 4 ? 'D' : stage === 5 ? 'A' : tree.slice(-1)}
        color={accent.program}
      />
      {stage === 4 && (
        <Tile
          id="D"
          x={105 - 65 * smooth(p)}
          y={277 + 35 * smooth(p)}
          faded
          color={accent.delete}
          scale={1 - 0.6 * smooth(p)}
        />
      )}
      <rect
        x="634"
        y="63"
        width="192"
        height="267"
        rx="18"
        fill="#f1fafa"
        stroke="#a0d4d0"
        strokeWidth="2"
      />
      <text x="730" y="100" textAnchor="middle" fill={accent.program} fontSize="18" fontWeight="800">
        C OUTPUT
      </text>
      <text x="730" y="162" textAnchor="middle" fill={accent.program} fontSize="25" fontWeight="800">
        {out || 'waiting…'}
      </text>
      <path d="M652 198h156" stroke="#a0d4d0" strokeWidth="2" />
      <text x="730" y="235" textAnchor="middle" fill="#47656a" fontSize="17">
        root → A
      </text>
      <text x="730" y="273" textAnchor="middle" fill="#47656a" fontSize="17">
        nodes {tree.length}
      </text>
    </>
  )
}

export function OperationScene({
  kind,
  stage,
  progress,
}: {
  kind: DetailKind
  stage: number
  progress: number
}) {
  const p = smooth(progress)
  return (
    <svg
      className="ops-film"
      viewBox="0 0 860 400"
      role="img"
      aria-label={`${kind}, step ${stage + 1}`}
    >
      <defs>
        <marker id="opsArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0 0l8 4-8 4z" fill="#5555b6" />
        </marker>
      </defs>
      {kind === 'search' && <SearchScene stage={stage} p={p} />}
      {kind === 'insert' && <InsertScene stage={stage} p={p} />}
      {kind === 'delete' && <DeleteScene stage={stage} p={p} />}
      {kind === 'count' && <CountScene stage={stage} p={p} />}
      {kind === 'height' && <HeightScene stage={stage} p={p} />}
      {kind === 'timeCode' && <TimeCodeScene stage={stage} p={p} />}
      {kind === 'timeMath' && <TimeMathScene stage={stage} p={p} />}
      {kind === 'program' && <ProgramScene stage={stage} p={p} />}
    </svg>
  )
}
