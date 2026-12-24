import { useRef, type PointerEvent } from 'react'

type Point = [number, number]
const templates = [
  '24 12 21 41 52 55 46 26 15 12 24',
  '13 31 36',
  '12 21 41 52 43 16 56',
  '11 51 33 54 45 26 15',
  '41 13 14 54|41 46',
  '51 21 13 33 54 45 26 15',
  '51 31 12 15 26 46 55 44 24 15',
  '11 51 36',
  '32 21 12 23 44 55 46 26 15 24 43 52 41 32',
  '44 24 13 22 41 52 55 46 26',
]
function normalize(strokes: Point[][]): Point[] {
  const samples: Point[] = []
  for (const stroke of strokes)
    for (let i = 1; i < stroke.length; i++) {
      const [x, y] = stroke[i - 1],
        [u, v] = stroke[i],
        n = Math.max(1, Math.ceil(Math.hypot(u - x, v - y) / 2))
      for (let j = 0; j <= n; j++) samples.push([x + ((u - x) * j) / n, y + ((v - y) * j) / n])
    }
  if (!samples.length) return []
  let left = Infinity,
    right = -Infinity,
    top = Infinity,
    bottom = -Infinity
  for (const [x, y] of samples) {
    left = Math.min(left, x)
    right = Math.max(right, x)
    top = Math.min(top, y)
    bottom = Math.max(bottom, y)
  }
  const scale = Math.max(1, right - left, bottom - top),
    cells = new Map<string, Point>()
  for (const [x, y] of samples) {
    const p: Point = [
      Math.round((16 * (x - (right + left) / 2)) / scale),
      Math.round((16 * (y - (bottom + top) / 2)) / scale),
    ]
    cells.set(p.join(','), p)
  }
  return [...cells.values()]
}
const digits = templates.map((t) =>
  normalize(
    t.split('|').map((line) => line.split(' ').map((p) => [Number(p[0]) * 12, Number(p[1]) * 12])),
  ),
)
function distance(a: Point[], b: Point[]) {
  return (
    a.reduce((sum, [x, y]) => sum + Math.min(...b.map(([u, v]) => (u - x) ** 2 + (v - y) ** 2)), 0) /
    a.length
  )
}
export function DigitMarker({ suggest }: { suggest: (s: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null),
    ink = useRef<Point[][]>([]),
    active = useRef<number | null>(null)
  function point(e: PointerEvent<HTMLCanvasElement>): Point {
    const r = e.currentTarget.getBoundingClientRect()
    return [((e.clientX - r.left) * 260) / r.width, ((e.clientY - r.top) * 100) / r.height]
  }
  function read() {
    const p = normalize(ink.current)
    if (p.length < 5) {
      suggest('')
      return
    }
    const ranked = digits
      .map((d, i) => ({ digit: i, score: distance(d, p) + distance(p, d) }))
      .sort((a, b) => a.score - b.score)
    suggest(
      ranked[0].score <= 8 && ranked[1].score - ranked[0].score >= 0.45 ? String(ranked[0].digit) : '',
    )
  }
  return (
    <>
      <p>Write one digit, or type the full answer below.</p>
      <canvas
        ref={ref}
        aria-label="Write one digit"
        width={260}
        height={100}
        onPointerDown={(e) => {
          if (active.current !== null) return
          active.current = e.pointerId
          e.currentTarget.setPointerCapture(e.pointerId)
          ink.current.push([point(e)])
        }}
        onPointerUp={() => {
          active.current = null
        }}
        onPointerCancel={() => {
          active.current = null
        }}
        onPointerMove={(e) => {
          if (active.current !== e.pointerId) return
          const ctx = e.currentTarget.getContext('2d'),
            s = ink.current.at(-1)
          if (!ctx || !s) return
          const q = point(e)
          ctx.beginPath()
          ctx.lineWidth = 3
          ctx.lineCap = 'round'
          ctx.moveTo(...s[s.length - 1])
          ctx.lineTo(...q)
          ctx.stroke()
          s.push(q)
        }}
      />
      <div className="worked-controls">
        <button onClick={read}>Read digit</button>
        <button
          onClick={() => {
            ink.current = []
            ref.current?.getContext('2d')?.clearRect(0, 0, 260, 100)
          }}
        >
          Clear ink
        </button>
      </div>
    </>
  )
}
