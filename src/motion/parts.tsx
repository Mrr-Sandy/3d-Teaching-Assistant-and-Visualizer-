import { useId, type ReactNode } from 'react'
import { mix, travel, unit, type Point } from './geometry'

export function Camera({
  from,
  to,
  p,
  children,
}: {
  from?: Point & { zoom: number }
  to: Point & { zoom: number }
  p: number
  children: ReactNode
}) {
  const a = from ?? { x: 0, y: 0, zoom: 1 }
  const { x, y } = travel(a, to, p)
  const zoom = mix(a.zoom, to.zoom, p)
  if (!(zoom > 0)) throw Error('Camera zoom must be positive.')
  return <g transform={`translate(${x} ${y}) scale(${zoom})`}>{children}</g>
}

export function Stroke({
  d,
  p = 1,
  color = 'currentColor',
  width = 3,
}: {
  d: string
  p?: number
  color?: string
  width?: number
}) {
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - unit(p)}
      opacity={p <= 0 ? 0 : 1}
    />
  )
}

export function InkRing({ p, color }: { p: number; color?: string }) {
  return (
    <svg viewBox="0 0 92 60" aria-hidden="true">
      <Stroke p={p} color={color} width={3.2} d="M78 13 C53 -5 4 7 5 34 S91 63 86 24 Q81 3 36 6" />
    </svg>
  )
}

export function Connector({
  from,
  to,
  p = 1,
  arrow = false,
  dashed = false,
  bend = 0,
  color = 'currentColor',
  width = 3,
}: {
  from: Point
  to: Point
  p?: number
  arrow?: boolean
  dashed?: boolean
  bend?: number
  color?: string
  width?: number
}) {
  const u = unit(p)
  if (!u || (from.x === to.x && from.y === to.y)) return null
  const mid = travel(from, to, 0.5, 2 * bend)
  const d = `M${from.x} ${from.y} Q${mid.x} ${mid.y} ${to.x} ${to.y}`
  // Quadratic subcurve ending at the moving arrowhead.
  const tip = travel(from, to, u, bend)
  const control = travel(from, mid, u)
  const angle = (Math.atan2(tip.y - control.y, tip.x - control.x) * 180) / Math.PI
  return (
    <g>
      <path
        d={u === 1 ? d : `M${from.x} ${from.y} Q${control.x} ${control.y} ${tip.x} ${tip.y}`}
        strokeDasharray={dashed ? '7 7' : undefined}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
      />
      {arrow && (
        <path
          d="M-9 -5 L0 0 L-9 5"
          transform={`translate(${tip.x} ${tip.y}) rotate(${angle})`}
          stroke={color}
          strokeWidth={width}
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
      )}
    </g>
  )
}

export function Pointer({
  at,
  label,
  color = '#ad4029',
}: {
  at: Point
  label: string
  color?: string
}) {
  return (
    <g transform={`translate(${at.x} ${at.y})`} fill={color}>
      <Connector from={{ x: 0, y: 24 }} to={{ x: 0, y: 0 }} arrow color={color} />
      <text textAnchor="middle" y={44} fontWeight={700} fontSize={17}>
        {label}
      </text>
    </g>
  )
}

export function Token({
  at,
  label,
  fill = '#e4efff',
  width = 88,
  height = 44,
  opacity = 1,
  ink = '#15233a',
  size = 17,
}: {
  at: Point
  label: string | number
  fill?: string
  width?: number
  height?: number
  opacity?: number
  ink?: string
  size?: number
}) {
  return (
    <g transform={`translate(${at.x} ${at.y})`} opacity={unit(opacity)}>
      <rect
        x={-width / 2}
        y={-height / 2}
        width={width}
        height={height}
        rx={Math.min(12, height / 2)}
        fill={fill}
      />
      <text y={size * 0.34} fill={ink} fontSize={size} textAnchor="middle" fontWeight={700}>
        {label}
      </text>
    </g>
  )
}

export function Pulse({ p, children }: { p: number; children: ReactNode }) {
  return (
    <span
      style={{
        display: 'inline-block',
        transform: 'scale(' + (1 + 0.22 * Math.sin(Math.PI * unit(p))) + ')',
      }}
    >
      {children}
    </span>
  )
}

export function ChoiceCheck({
  hold = false,
  label,
  choices,
  selected,
  onChoose,
  prompt,
}: {
  label: string
  hold?: boolean
  choices: readonly { id: string; label: string; feedback: string; correct: boolean }[]
  selected: string | null
  onChoose: (id: string) => void
  prompt: string
}) {
  const status = useId()
  const chosen = choices.find((c) => c.id === selected)
  const letters = ['A', 'B', 'C', 'D', 'E']
  return (
    <div className="dv-quiz-box">
      <div className="dv-quiz-q">
        <span className="dv-quiz-badge" aria-hidden="true">?</span>
        <div>
          <div className="dv-quiz-eyebrow">Quick check</div>
          <p>{prompt}</p>
        </div>
      </div>
      <div className="dv-quiz-opts" role="group" aria-label={label} aria-describedby={status}>
        {choices.map((c, idx) => (
          <button
            type="button"
            key={c.id}
            aria-pressed={selected === c.id}
            data-state={!hold && c.id === selected ? (c.correct ? 'correct' : 'wrong') : undefined}
            onClick={() => onChoose(c.id)}
          >
            <span className="dv-quiz-opt-key" aria-hidden="true">
              {!hold && c.id === selected ? (c.correct ? '✓' : '✕') : (letters[idx] ?? idx + 1)}
            </span>
            <span className="dv-quiz-opt-label">{c.label}</span>
          </button>
        ))}
      </div>
      <div
        id={status}
        role="status"
        className="dv-quiz-feedback"
        data-state={chosen && !hold ? (chosen.correct ? 'correct' : 'wrong') : undefined}
      >
        {hold && chosen ? 'Vote recorded. Discuss your choice before the reveal.' : chosen?.feedback ?? 'Choose an option above to check your understanding.'}
      </div>
    </div>
  )
}
