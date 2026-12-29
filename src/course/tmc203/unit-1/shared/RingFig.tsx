import { cellColors, type CellCls } from './diagramData'

export function RingFig({
  v,
  f,
  r,
  cls = {},
  names = ['front', 'rear'],
}: {
  v: (number | string)[]
  f: number
  r: number
  cls?: Record<number, CellCls>
  names?: [string, string]
}) {
  const n = v.length
  const R = 114
  const C = 195
  const CX = 280
  const z = 64
  const P = (i: number, q: number): [number, number, number] => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n
    return [CX + q * Math.cos(a), C + q * Math.sin(a), a]
  }
  const lab: Record<number, string[]> = {}
  if (f >= 0) (lab[f] = lab[f] || []).push(names[0])
  if (r >= 0) (lab[r] = lab[r] || []).push(names[1])
  return (
    <svg className="bt-svg" viewBox="0 0 560 390" style={{ maxWidth: 420 }} aria-hidden="true">
      <circle cx={CX} cy={C} r={R} fill="none" stroke="#aab5bd" strokeWidth={2} strokeDasharray="5 8" />
      {v.map((t, i) => {
        const [x, y] = P(i, R)
        const [px, py] = P(i, 58)
        const { fill, stroke, color } = cellColors(cls[i] || '')
        return (
          <g key={i}>
            <rect
              x={x - z / 2}
              y={y - z / 2}
              width={z}
              height={z}
              fill={fill}
              stroke={stroke}
              strokeWidth={2.4}
              rx={6}
            />
            {t !== '' && (
              <text x={x} y={y + 11} fontSize={28} fontWeight={700} textAnchor="middle" fill={color}>
                {t}
              </text>
            )}
            <text
              x={px}
              y={py + 6}
              fontSize={17}
              fontFamily="Consolas, monospace"
              textAnchor="middle"
              fill="#566173"
            >
              {i}
            </text>
          </g>
        )
      })}
      {Object.entries(lab).map(([iStr, ptrNames]) => {
        const i = Number(iStr)
        const [x, y, a] = P(i, R + 44)
        const [x2, y2] = P(i, R + 72)
        const cos = Math.cos(a)
        const sin = Math.sin(a)
        const an = cos > 0.25 ? 'start' : cos < -0.25 ? 'end' : 'middle'
        const ang = Math.atan2(y - y2, x - x2)
        return (
          <g key={i}>
            <line x1={x2} y1={y2} x2={x} y2={y} stroke="#cf2f2a" strokeWidth={2.6} />
            <path
              d={`M ${(x - 11 * Math.cos(ang + 0.48)).toFixed(1)} ${(y - 11 * Math.sin(ang + 0.48)).toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)} L ${(x - 11 * Math.cos(ang - 0.48)).toFixed(1)} ${(y - 11 * Math.sin(ang - 0.48)).toFixed(1)}`}
              fill="none"
              stroke="#cf2f2a"
              strokeWidth={2.6}
            />
            <text
              x={x2 + cos * 8}
              y={y2 + (sin < -0.5 ? -6 : sin > 0.5 ? 22 : 7)}
              fontSize={22}
              fontWeight={700}
              fill="#cf2f2a"
              textAnchor={an}
            >
              {ptrNames.join(' = ')}
            </text>
          </g>
        )
      })}
      {f < 0 && (
        <text x={CX} y={C + 8} fontSize={22} fill="#566173" textAnchor="middle">
          empty
        </text>
      )}
    </svg>
  )
}
