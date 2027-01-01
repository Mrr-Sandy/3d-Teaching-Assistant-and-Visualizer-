export type OrbTone = 'red' | 'blu' | 'grn' | 'amber' | 'slate'

export const TONE_MAP: Record<
  OrbTone,
  { hi: string; mid: string; rim: string; stroke: string; text: string }
> = {
  red: { hi: '#fff1f0', mid: '#fca5a5', rim: '#dc2626', stroke: '#b91c1c', text: '#7f1d1d' },
  blu: { hi: '#f0f7ff', mid: '#93c5fd', rim: '#2563eb', stroke: '#1d4ed8', text: '#1e3a8a' },
  grn: { hi: '#f0fdf4', mid: '#86efac', rim: '#16a34a', stroke: '#15803d', text: '#14532d' },
  amber: { hi: '#fffbeb', mid: '#fcd34d', rim: '#d97706', stroke: '#b45309', text: '#78350f' },
  slate: { hi: '#f8fafc', mid: '#cbd5e1', rim: '#64748b', stroke: '#475569', text: '#1e293b' },
}

export const GT_POS_WIDE: Record<string, [number, number]> = {
  A: [340, 52],
  B: [185, 126],
  C: [340, 126],
  D: [495, 126],
  E: [120, 200],
  F: [250, 200],
  G: [495, 200],
}

export const GT_POS_COMPACT: Record<string, [number, number]> = {
  A: [220, 46],
  B: [120, 114],
  C: [220, 114],
  D: [320, 114],
  E: [76, 184],
  F: [164, 184],
  G: [320, 184],
}

export const GT_EDGES: readonly [string, string][] = [
  ['A', 'B'],
  ['A', 'C'],
  ['A', 'D'],
  ['B', 'E'],
  ['B', 'F'],
  ['D', 'G'],
]

export const GT_NAMES = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const
export const GT_PARENTS = [-1, 0, 0, 0, 1, 1, 3] as const

export function TreeDefs() {
  return (
    <defs>
      {(Object.keys(TONE_MAP) as OrbTone[]).map((tone) => {
        const c = TONE_MAP[tone]
        return (
          <radialGradient key={tone} id={`u2-orb-${tone}`} cx="34%" cy="28%" r="68%">
            <stop offset="0%" stopColor={c.hi} />
            <stop offset="55%" stopColor={c.mid} />
            <stop offset="100%" stopColor={c.rim} />
          </radialGradient>
        )
      })}
      <linearGradient id="u2-shelf-grad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#e2ece9" stopOpacity="0.82" />
      </linearGradient>
      <filter id="u2-drop-shadow" x="-25%" y="-25%" width="150%" height="165%">
        <feDropShadow dx="0" dy="6" stdDeviation="3.5" floodColor="#1d2740" floodOpacity="0.18" />
      </filter>
    </defs>
  )
}

/** Extruded 3D array/list block for linear chains and parent-array cells */
export function Block3D({
  x,
  y,
  w = 64,
  h = 48,
  label,
  tone = 'blu',
  sub,
  topTag,
  opacity = 1,
}: {
  x: number
  y: number
  w?: number
  h?: number
  label: string | number
  tone?: OrbTone
  sub?: string
  topTag?: string
  opacity?: number
}) {
  const c = TONE_MAP[tone]
  const d = 9
  return (
    <g style={{ opacity }}>
      <polygon
        points={`${x},${y} ${x + d},${y - d} ${x + w + d},${y - d} ${x + w},${y}`}
        fill={c.hi}
        stroke={c.stroke}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <polygon
        points={`${x + w},${y} ${x + w + d},${y - d} ${x + w + d},${y + h - d} ${x + w},${y + h}`}
        fill={c.mid}
        stroke={c.stroke}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="4"
        fill={`url(#u2-orb-${tone})`}
        stroke={c.stroke}
        strokeWidth="1.8"
      />
      <text x={x + w / 2} y={y + h / 2 + 6} textAnchor="middle" fontSize={w < 54 ? 16 : 18} fontWeight="800" fill={c.text}>
        {label}
      </text>
      {topTag ? (
        <text x={x + w / 2 + 3} y={y - d - 5} textAnchor="middle" fontSize="11.5" fontWeight="800" fill={c.stroke}>
          {topTag}
        </text>
      ) : null}
      {sub ? (
        <text x={x + w / 2} y={y + h + 16} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#566173">
          {sub}
        </text>
      ) : null}
    </g>
  )
}

/** Shaded 3D sphere node with ground shadow, specular highlight and optional badge */
export function TreeOrb3D({
  cx,
  cy,
  r = 21,
  label,
  tone = 'blu',
  tag,
  badge,
  sub,
  opacity = 1,
}: {
  cx: number
  cy: number
  r?: number
  label: string
  tone?: OrbTone
  tag?: string
  badge?: string
  sub?: string
  opacity?: number
}) {
  const c = TONE_MAP[tone]
  return (
    <g style={{ opacity }}>
      <ellipse cx={cx} cy={cy + r + 7} rx={r * 0.85} ry={r * 0.24} fill="rgba(29, 39, 64, 0.14)" />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={`url(#u2-orb-${tone})`}
        stroke={c.stroke}
        strokeWidth="2.2"
        filter="url(#u2-drop-shadow)"
      />
      <ellipse
        cx={cx - r * 0.28}
        cy={cy - r * 0.32}
        rx={r * 0.34}
        ry={r * 0.19}
        fill="#ffffff"
        opacity="0.68"
        transform={`rotate(-22 ${cx - r * 0.28} ${cy - r * 0.32})`}
      />
      <text x={cx} y={cy + 6} textAnchor="middle" fontSize={r > 22 ? 18 : 15.5} fontWeight="800" fill={c.text}>
        {label}
      </text>
      {tag ? (
        <text x={cx} y={cy - r - 8} textAnchor="middle" fontSize="12" fontWeight="800" fill={c.stroke}>
          {tag}
        </text>
      ) : null}
      {badge ? (
        <g transform={`translate(${cx + r + 4}, ${cy - 10})`}>
          <rect x="0" y="0" width="22" height="20" rx="6" fill="#ffffff" stroke={c.stroke} strokeWidth="1.6" />
          <text x="11" y="14.5" textAnchor="middle" fontSize="12" fontWeight="800" fill={c.text}>
            {badge}
          </text>
        </g>
      ) : null}
      {sub ? (
        <text x={cx} y={cy + r + 20} textAnchor="middle" fontSize="11.5" fontWeight="800" fill={c.stroke}>
          {sub}
        </text>
      ) : null}
    </g>
  )
}

export function Edge3D({
  x1,
  y1,
  x2,
  y2,
  color = '#475569',
  width = 3.2,
  dashed = false,
  opacity = 1,
  label,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  color?: string
  width?: number
  dashed?: boolean
  opacity?: number
  label?: string | number
}) {
  const mx = (x1 + x2) / 2 + (x2 < x1 ? -14 : x2 > x1 ? 14 : 15)
  const my = (y1 + y2) / 2 + 4
  return (
    <g style={{ opacity }}>
      <line
        x1={x1}
        y1={y1 + 4}
        x2={x2}
        y2={y2 + 4}
        stroke="rgba(29, 39, 64, 0.12)"
        strokeWidth={width + 2}
        strokeLinecap="round"
        strokeDasharray={dashed ? '6 5' : undefined}
      />
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={dashed ? '6 5' : undefined}
      />
      {label !== undefined ? (
        <g transform={`translate(${mx}, ${my})`}>
          <circle cx="0" cy="0" r="10" fill="#ffffff" stroke={color} strokeWidth="1.6" />
          <text x="0" y="4" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={color}>
            {label}
          </text>
        </g>
      ) : null}
    </g>
  )
}
