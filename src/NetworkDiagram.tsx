import type { Snapshot } from './course/tmc203/unit-1'
export type Network = {
  nodes: string[]
  edges: { a: string; b: string; w: number }[]
  directed: boolean
}
export function NetworkDiagram({ network, frame }: { network: Network; frame: Snapshot }) {
  const { nodes, edges, directed } = network
  const pts = new Map(
    nodes.map((key, i) => {
      const r = (2 * Math.PI * i) / nodes.length - Math.PI / 2
      return [key, [260 + 200 * Math.cos(r), 148 + 105 * Math.sin(r)]]
    }),
  )
  const visited =
    frame.cells
      .find((x) => x.startsWith('Visited: '))
      ?.slice(9)
      .split(' → ') ?? []
  const active = frame.message.match(/^(?:Visit|Settle|Start at) (\S+)$/)?.[1]
  return (
    <g>
      <defs>
        <marker
          id="course-arrow"
          markerWidth="7"
          markerHeight="7"
          refX="6"
          refY="3"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M0 0L6 3 0 6Z" fill="#53554f" />
        </marker>
      </defs>
      {edges.map(({ a, b, w }, i) => {
        const [ax, ay] = pts.get(a)!,
          [bx, by] = pts.get(b)!,
          dist = Math.hypot(bx - ax, by - ay) || 1
        const selected = frame.cells.includes(a + ' — ' + b + ' · ' + w),
          color = selected ? '#d9531c' : '#74766e'
        const reversed = directed && edges.some((e) => e.a === b && e.b === a),
          offset = reversed ? 11 : 0
        const dx = (bx - ax) / dist,
          dy = (by - ay) / dist,
          ox = -dy * offset,
          oy = dx * offset
        const mx = (ax + bx) / 2 + ox,
          my = (ay + by) / 2 + oy
        return (
          <g key={i}>
            {a === b ? (
              <ellipse cx={ax + 16} cy={ay - 15} rx="19" ry="15" stroke={color} fill="none" />
            ) : (
              <line
                x1={ax + dx * 23 + ox}
                y1={ay + dy * 23 + oy}
                x2={bx - dx * 25 + ox}
                y2={by - dy * 25 + oy}
                stroke={color}
                strokeWidth={selected ? 3 : 2}
                markerEnd={directed ? 'url(#course-arrow)' : undefined}
              />
            )}
            <text
              x={a === b ? ax + 36 : mx}
              y={a === b ? ay - 25 : my - 4}
              fontSize="13"
              stroke="#fbfbf9"
              strokeWidth="5"
              paintOrder="stroke"
              fill="#464840"
            >
              {w}
            </text>
          </g>
        )
      })}
      {nodes.map((k) => {
        const [x, y] = pts.get(k)!
        return (
          <g key={k} transform={'translate(' + x + ' ' + y + ')'}>
            <circle
              r="22"
              fill={k === active ? '#ffa370' : visited.includes(k) ? '#c7c5fc' : '#fff'}
              stroke="#30312f"
              strokeWidth="2"
            />
            <text y="5" fontSize={Math.min(17, 55 / k.length)}>
              {k}
            </text>
          </g>
        )
      })}
    </g>
  )
}
