import { cellColors } from './diagramData'
import { NK, chainL, type LNode, type ListKind, type LState } from './listModel'

export type FigNode = LNode & {
  x: number
  y?: number
  lk?: ('next' | 'prev')[]
}

export function ListFig({
  nodes,
  kind = 's',
  ptr,
  circ = false,
  keep = false,
  r1 = false,
  minw = 560,
}: {
  nodes: FigNode[]
  kind?: ListKind
  ptr: Record<string, string | null>
  circ?: boolean
  keep?: boolean
  r1?: boolean
  minw?: number
}) {
  const [DW, LW, W, G] = NK[kind]
  const H = 58
  const X = (n: FigNode) => 18 + n.x * (W + G)
  const RD = circ ? 154 : 138
  const T0 = circ && kind === 'd' ? 74 : 52
  const Y = (n: FigNode) => T0 + (n.y || 0) * RD

  const by: Record<string, FigNode> = {}
  nodes.forEach((n) => {
    by[n.id] = n
  })

  let mx = 2
  let my = r1 ? 1 : 0
  nodes.forEach((n) => {
    mx = Math.max(mx, n.x)
    my = Math.max(my, n.y || 0)
  })

  const adrStr = (q: string | null | undefined) =>
    q === null ? 'NULL' : q === undefined ? '?' : String(by[q]?.ad ?? '?')

  const ptrAt: Record<string, string[]> = {}
  const nul: string[] = []
  Object.entries(ptr).forEach(([m, q]) => {
    if (q === null || !by[q]) nul.push(`${m} = NULL`)
    else (ptrAt[q] = ptrAt[q] || []).push(m)
  })

  const bot = T0 + my * RD + H + (circ && !my ? 62 : 30)
  const svgW = Math.max(36 + (mx + 1) * (W + G) - G + 12, minw)
  const svgH = bot + (nul.length || keep ? 36 : 8)

  const arrowHead = (x: number, y: number, a: number, stroke: string) => {
    const p = (d: number) => `${(x - 11 * Math.cos(a + d)).toFixed(1)} ${(y - 11 * Math.sin(a + d)).toFixed(1)}`
    return <path d={`M ${p(0.5)} L ${x.toFixed(1)} ${y.toFixed(1)} L ${p(-0.5)}`} fill="none" stroke={stroke} strokeWidth={2.5} />
  }

  const renderLink = (n: FigNode, q: string | null | undefined, back: boolean, keyStr: string) => {
    if (n.free || q === null || q === undefined || !by[q]) return null
    const t = by[q]
    const x = X(n)
    const y = Y(n)
    const p = X(t)
    const r = Y(t)
    const isHot = n.lk?.includes(back ? 'prev' : 'next')
    const lc = isHot ? '#cf2f2a' : back ? '#14754a' : '#1a5cbf'
    const txN = n.x
    const txT = t.x

    if (back) {
      if (y === r && txT === txN - 1) {
        return (
          <g key={keyStr}>
            <line x1={x - 1} y1={y + H / 2 + 13} x2={p + W + 3} y2={y + H / 2 + 13} stroke={lc} strokeWidth={2.5} />
            {arrowHead(p + W + 3, y + H / 2 + 13, Math.PI, lc)}
          </g>
        )
      }
      if (y === r && txT < txN) {
        const x1 = x + 20, y1 = y + H + 2, x2 = p + W - 24, y2 = y + H + 6
        return (
          <g key={keyStr}>
            <path d={`M ${x1} ${y1} C ${x} ${y + H + 56} ${p + W} ${y + H + 56} ${x2} ${y2}`} fill="none" stroke={lc} strokeWidth={2.5} />
            {arrowHead(x2, y2, Math.atan2(y2 - (y + H + 56), x2 - (p + W)), lc)}
          </g>
        )
      }
      if (y === r) {
        const u = y - 56
        return (
          <g key={keyStr}>
            <path
              d={`M ${x + 24} ${y - 2} C ${x + 24} ${u} ${x + 60} ${u} ${x + 90} ${u} L ${p + W - 90} ${u} C ${p + W - 30} ${u} ${p + W - 14} ${u} ${p + W - 14} ${y - 4}`}
              fill="none"
              stroke={lc}
              strokeWidth={2.5}
            />
            {arrowHead(p + W - 14, y - 4, Math.PI / 2, lc)}
          </g>
        )
      }
      const x1 = x + 20, y1 = r < y ? y - 2 : y + H + 2
      const x2 = p + W - 30, y2 = r < y ? r + H + 6 : r - 6
      return (
        <g key={keyStr}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={lc} strokeWidth={2.5} />
          {arrowHead(x2, y2, Math.atan2(y2 - y1, x2 - x1), lc)}
        </g>
      )
    }

    if (y === r && txT === txN + 1) {
      const oy = kind === 'd' ? -13 : 0
      return (
        <g key={keyStr}>
          <line x1={x + W - 2} y1={y + H / 2 + oy} x2={p - 4} y2={y + H / 2 + oy} stroke={lc} strokeWidth={2.5} />
          {arrowHead(p - 4, y + H / 2 + oy, 0, lc)}
        </g>
      )
    }
    if (y === r && txT > txN) {
      const x1 = x + W - 20, y1 = y - 2, x2 = p + 22, y2 = y - 6
      return (
        <g key={keyStr}>
          <path d={`M ${x1} ${y1} C ${x + W + 10} ${y - 50} ${p - 20} ${y - 50} ${x2} ${y2}`} fill="none" stroke={lc} strokeWidth={2.5} />
          {arrowHead(x2, y2, Math.atan2(y2 - (y - 50), x2 - (p - 20)), lc)}
        </g>
      )
    }
    if (y === r && txT === txN - 1 && !circ) {
      return (
        <g key={keyStr}>
          <line x1={x - 3} y1={y + H / 2} x2={p + W + 3} y2={y + H / 2} stroke={lc} strokeWidth={2.5} />
          {arrowHead(p + W + 3, y + H / 2, Math.PI, lc)}
        </g>
      )
    }
    if (y === r) {
      const u = y + H + 42
      return (
        <g key={keyStr}>
          <path
            d={`M ${x + W - 24} ${y + H + 2} C ${x + W - 24} ${u} ${x + W - 60} ${u} ${x + W - 90} ${u} L ${p + 80} ${u} C ${p + 20} ${u} ${p + 14} ${u} ${p + 14} ${y + H + 6}`}
            fill="none"
            stroke={lc}
            strokeWidth={2.5}
          />
          {arrowHead(p + 14, y + H + 6, -Math.PI / 2, lc)}
        </g>
      )
    }
    const x1 = x + W - 26
    const y1 = r < y ? y - 2 : y + H + 2
    const x2 = p + (r < y ? (txT > txN ? 16 : txT === txN ? W - 50 : W - 30) : txT > txN ? 20 : W / 2)
    const y2 = r < y ? r + H + 6 : r - 6
    return (
      <g key={keyStr}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={lc} strokeWidth={2.5} />
        {arrowHead(x2, y2, Math.atan2(y2 - y1, x2 - x1), lc)}
      </g>
    )
  }

  return (
    <svg className="bt-svg" viewBox={`0 0 ${svgW} ${svgH}`} style={{ maxWidth: '100%' }} aria-hidden="true">
      {nodes.map((nd) => {
        const x = X(nd)
        const y = Y(nd)
        const { fill, stroke, color } = cellColors(nd.cls || '')
        const cells: { o: number; w: number; t: string | number; z: number; mono?: boolean }[] =
          kind === 'd'
            ? [
                { o: 0, w: LW, t: adrStr(nd.prev), z: 16, mono: true },
                { o: LW, w: DW, t: nd.v, z: String(nd.v).length > 3 ? 19 : 26 },
                { o: LW + DW, w: LW, t: adrStr(nd.next), z: 16, mono: true },
              ]
            : kind === 'p'
              ? [
                  { o: 0, w: DW, t: nd.v, z: 26 },
                  { o: DW, w: 56, t: nd.pr ?? '', z: 22 },
                  { o: DW + 56, w: LW + 2, t: adrStr(nd.next), z: 16, mono: true },
                ]
              : [
                  { o: 0, w: DW, t: nd.v, z: 28 },
                  { o: DW, w: LW - 4, t: adrStr(nd.next), z: 16, mono: true },
                ]
        return (
          <g key={nd.id}>
            {cells.map((cell, ci) => (
              <g key={ci}>
                <rect
                  x={x + cell.o}
                  y={y}
                  width={cell.w}
                  height={H}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={2.3}
                  rx={4}
                />
                <text
                  x={x + cell.o + cell.w / 2}
                  y={y + (cell.mono ? 35 : 39)}
                  fontSize={cell.z}
                  fontWeight={cell.mono ? 600 : 700}
                  fontFamily={cell.mono ? 'Consolas, monospace' : undefined}
                  textAnchor="middle"
                  fill={cell.mono ? (cell.t === 'NULL' ? '#cf2f2a' : '#566173') : color}
                >
                  {cell.t}
                </text>
              </g>
            ))}
            <text
              x={x + W / 2}
              y={y + H + 19}
              fontSize={16}
              fontFamily="Consolas, monospace"
              textAnchor="middle"
              fill={nd.free ? '#cf2f2a' : '#566173'}
            >
              {nd.ad}
            </text>
            {nd.free && (
              <line x1={x - 4} y1={y + H + 4} x2={x + W + 4} y2={y - 4} stroke="#cf2f2a" strokeWidth={2.5} />
            )}
          </g>
        )
      })}

      {nodes.map((nd) => (
        <g key={`links-${nd.id}`}>
          {renderLink(nd, nd.next, false, `n-${nd.id}`)}
          {kind === 'd' && renderLink(nd, nd.prev, true, `p-${nd.id}`)}
        </g>
      ))}

      {Object.entries(ptrAt).map(([tid, names]) => {
        const nd = by[tid]
        const x = X(nd) + (kind === 'd' ? W / 2 : DW / 2)
        const y = Y(nd)
        return (
          <g key={`ptr-${tid}`}>
            <line x1={x} y1={y - 22} x2={x} y2={y - 4} stroke="#cf2f2a" strokeWidth={2.5} />
            {arrowHead(x, y - 4, Math.PI / 2, '#cf2f2a')}
            <text x={x} y={y - 27} fontSize={21} fontWeight={700} textAnchor="middle" fill="#cf2f2a">
              {names.join(' = ')}
            </text>
          </g>
        )
      })}

      {nul.length > 0 && (
        <text x={18} y={bot + 20} fontSize={21} fontWeight={700} fill="#cf2f2a">
          {nul.join(',   ')}
        </text>
      )}
    </svg>
  )
}

export function FigLView({
  state,
  head,
  circ = false,
}: {
  state: LState
  head: string | null
  circ?: boolean
}) {
  const c = state.pos ? Object.keys(state.pos) : chainL(state, head)
  const nodes: FigNode[] = Object.values(state.n).map((n) => {
    const i = c.indexOf(n.id)
    return {
      ...n,
      x: i >= 0 ? (state.pos ? state.pos[n.id] : i) : state.lx[n.id] ?? 0,
      y: i >= 0 ? 0 : 1,
      cls: n.free ? '' : state.hl[n.id] || n.cls || '',
      lk: state.lk[n.id],
    }
  })
  const K = NK[state.kind]
  return (
    <ListFig
      nodes={nodes}
      kind={state.kind}
      ptr={{ ...state.ptr, ...state.tmp }}
      circ={circ}
      r1
      keep={!circ}
      minw={36 + (state.kind === 'd' ? 4 : 5) * (K[2] + K[3])}
    />
  )
}
