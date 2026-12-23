import { BoxGeometry, Mesh, OrthographicCamera, Vector3 } from 'three'
import { type PointerEvent, useLayoutEffect, useRef } from 'react'
import { treeLinks, type Frame } from './algorithms'
import { clamp, type Edge } from './catalog'
import type { Board, Point } from './session'

// Retain vector edges, selectable groups and labels in the same coordinate space as ink.
// Each box has six independent quads. Cull back faces after the camera projection.
const geometry = new BoxGeometry(1, 1, 1)
const mesh = new Mesh(geometry)
const ink = '#30312f'
const colors = {
  plain: ['#f1f1ec', '#ffffff', '#d4d5d0'],
  active: ['#ffa370', '#ffd1ae', '#f17842'],
  visited: ['#cacafa', '#e4e4ff', '#a0a0dc'],
  found: ['#a1e3bf', '#d5fae5', '#74c69b'],
  blank: ['#ffffff', '#ffffff', '#f8f8f8'],
}
type Paint = keyof typeof colors
export function Block({
  w,
  h,
  angle,
  tilt,
  value,
  paint = 'visited',
  selected = false,
  flat = false,
}: {
  w: number
  h: number
  angle: number
  tilt: number
  value: number | null
  paint?: Paint
  selected?: boolean
  flat?: boolean
}) {
  const lw = selected ? 2.8 : clamp(w / 51, 1.25, 2.1)
  const c = colors[paint],
    stroke = selected ? '#3b69d9' : ink
  let center = [0, 0],
    scale = 1
  const faces = []
  if (!flat) {
    mesh.scale.set(w, h, Math.min(w, h) * 0.58)
    mesh.updateMatrixWorld()
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 2000)
    camera.position.setFromSphericalCoords(500, Math.PI / 2 - tilt, angle)
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld()
    const vertices = geometry.getAttribute('position')
    for (let face = 0; face < 6; face++) {
      const points = [0, 1, 3, 2].map((j) =>
        new Vector3()
          .fromBufferAttribute(vertices, face * 4 + j)
          .applyMatrix4(mesh.matrixWorld)
          .project(camera),
      )
      // Reduce the slope across the writing plane while keeping the depth cue.
      for (const point of points) point.y += point.x * Math.tan(angle) * Math.sin(tilt) * 0.78
      const [p, q, r] = points
      if ((q.x - p.x) * (r.y - p.y) - (r.x - p.x) * (q.y - p.y) >= 0) continue
      if (face === 4) {
        center = [(p.x + r.x) / 2, -(p.y + r.y) / 2]
        scale = Math.cos(angle)
      }
      faces.push(
        <polygon
          key={face}
          points={points.map((v) => v.x + ',' + -v.y).join(' ')}
          fill={c[face < 2 ? 2 : face < 4 ? 1 : 0]}
        />,
      )
    }
  }
  const fs = Math.min(w * 0.365, h * 0.65, (w * 1.32) / String(value).length) * Math.max(0.66, scale)
  return (
    <g
      stroke={stroke}
      strokeWidth={lw}
      strokeLinejoin="round"
      strokeDasharray={value === null ? '4 4' : undefined}
    >
      {flat ? <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="3" fill={c[0]} /> : faces}
      <text
        x={center[0]}
        y={center[1] + fs * 0.35}
        fill={ink}
        stroke="none"
        fontWeight="620"
        letterSpacing="-.045em"
        fontSize={fs}
      >
        {value}
      </text>
    </g>
  )
}
function layout(b: Board, f: Frame, W: number, H: number) {
  const n = f.a.length || 1,
    links: Edge[] = [],
    points: Point[] = []
  let w = 0,
    h = 0
  if (b.model === 'Trees') {
    const children = treeLinks(b.a, b.variant)
    let col = 0,
      levels = 1
    function walk(i: number, d: number) {
      if (i < 0 || !children[i]) return
      const [l, r] = children[i]
      levels = Math.max(levels, d + 1)
      if (l !== -1) links.push([i, l])
      if (r !== -1) links.push([i, r])
      walk(l, d + 1)
      points[i] = [col++, d]
      walk(r, d + 1)
    }
    walk(0, 0)
    w = h = Math.min(60, (W / (n + 1)) * 1.35, H / (levels * 1.65))
    for (const p of points) {
      p[0] = (p[0] - (n - 1) / 2) * Math.min(W / (n + 1), w * 1.4)
      p[1] = ((p[1] - (levels - 1) / 2) * H) / levels
    }
  } else if (b.model === 'Graphs') {
    links.push(...b.edges)
    w = h = Math.min(58, H * 0.25, W / 6)
    f.a.forEach((_, i) =>
      points.push(
        n === 1
          ? [0, 0]
          : [
              Math.sin((i * 2 * Math.PI) / n) * Math.min(W * 0.36, H * 0.78),
              -Math.cos((i * 2 * Math.PI) / n) * H * 0.34,
            ],
      ),
    )
  } else if (b.model === 'Stacks') {
    h = Math.min(52, (H / n) * 0.78)
    w = Math.min(145, W * 0.45)
    f.a.forEach((_, i) => points.push([0, ((n - 1) / 2 - i) * h * 1.27]))
  } else {
    const list = b.model === 'Linked lists'
    const space = Math.min(W / n, list ? 175 : 192, H / (b.addresses ? 2.26 : 1.94))
    w = space * (list ? 0.53 : 0.745)
    h = w * 0.96
    f.a.forEach((_, i) => {
      points.push([(i - (n - 1) / 2) * space, b.addresses ? -7 : 4])
      if (list && i) links.push([i - 1, i])
    })
  }
  return { w, h, points, links }
}
// Store model ink in coordinates measured against the block size, so a split resize
// or the inspector opening keeps the writing anchored to the row.
export function inkScale(b: Board, f: Frame, width: number, height: number) {
  if (!['Arrays', 'Queues', 'Linked lists'].includes(b.model)) return 1
  return layout(b, f, Math.max(140, width - 136), Math.max(85, height - 162)).w / 100
}
function Moving({ x, y, children }: { x: number; y: number; children: React.ReactNode }) {
  return (
    <g style={{ transform: `translate(${x}px,${y}px)`, transition: 'transform .3s ease' }}>
      {children}
    </g>
  )
}
export function Model({
  b,
  f,
  width,
  height,
  picked,
  start,
  edit,
}: {
  b: Board
  f: Frame
  width: number
  height: number
  picked: number
  start: (e: PointerEvent, i: number) => void
  edit: (i: number) => void
}) {
  const { w, h, points, links } = layout(b, f, Math.max(140, width - 136), Math.max(85, height - 162))
  const stack = b.model === 'Stacks',
    list = b.model === 'Linked lists',
    queue = b.model === 'Queues',
    network = ['Trees', 'Graphs'].includes(b.model)
  const old = useRef<(number | null)[]>([])
  const refs = useRef<(SVGGElement | null)[]>([])
  useLayoutEffect(() => {
    const prev = old.current
    old.current = f.a
    const used = new Set<number>()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    f.a.forEach((v, i) => {
      if (prev[i] === v || v === null) return
      const j = prev.findIndex((x, k) => x === v && f.a[k] !== v && !used.has(k))
      if (j < 0 || !points[j]) return
      used.add(j)
      const dx = points[j][0] - points[i][0],
        dy = points[j][1] - points[i][1]
      refs.current[i]?.animate(
        [
          { transform: `translate(${dx}px,${dy}px)` },
          { transform: `translate(${dx / 2}px,${dy / 2 + Math.sign(dx) * 18}px)` },
          { transform: 'translate(0,0)' },
        ],
        { duration: 300, easing: 'ease-in-out' },
      )
    })
  }, [f])
  if (!f.a.length)
    return (
      <text fill="#71716d" fontSize="17">
        Drop a block or edit data to begin
      </text>
    )
  const i = f.i,
    pr = points[i],
    raise = network || stack ? 0 : Math.min(9, h * 0.09)
  const ptrSize = clamp(h * 0.2, 13, 19)
  const labels: [number, string][] = queue
    ? f.a.length === 1
      ? [[0, 'front · rear']]
      : [
          [0, 'front'],
          [f.a.length - 1, 'rear'],
        ]
    : pr && !network && !stack
      ? [[i, (f.tag || 'i') + ' = ' + i]]
      : []
  return (
    <g>
      {links.map(([u, v], j) => {
        const [x, y] = points[u],
          [a, c] = points[v]
        const gap = w * 0.64
        return list ? (
          <path
            key={j}
            stroke={ink}
            fill="none"
            strokeWidth={1.8}
            d={`M${x + gap} ${y} H${a - gap} m-6 -5 6 5 -6 5 ${b.variant ? 'M' + (x + gap + 6) + ' ' + (y - 5) + 'l-6 5 6 5' : ''}`}
          />
        ) : (
          <line key={j} x1={x} y1={y} x2={a} y2={c} stroke="#858580" strokeWidth={2} />
        )
      })}
      {f.a.map((v, j) => {
        const [x, y] = points[j],
          active = i === j || f.pair === j
        const paint =
          v === null
            ? 'blank'
            : active
              ? f.hit
                ? 'found'
                : 'active'
              : f.seen.includes(j)
                ? 'visited'
                : 'plain'
        const size = clamp((stack ? h : w) * 0.19, 11, 17)
        return (
          <g
            key={j}
            transform={`translate(${x} ${y})`}
            data-index={j}
            role="button"
            tabIndex={0}
            aria-label={`Index ${j}, ${v ?? 'empty'}`}
            onPointerDown={(e) => start(e, j)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') edit(j)
            }}
          >
            <g
              ref={(el) => {
                refs.current[j] = el
              }}
            >
              <Moving x={0} y={active ? -raise : 0}>
                <g
                  style={{
                    filter: b.depth && !network ? 'drop-shadow(0px 4px 1px #32322a19)' : 'none',
                  }}
                >
                  <Block
                    w={w}
                    h={h}
                    value={v}
                    paint={paint}
                    flat={!b.depth}
                    angle={b.angle}
                    tilt={b.tilt}
                    selected={picked === j}
                  />
                </g>
              </Moving>
            </g>
            {b.indices && (
              <text
                x={stack ? -w * 0.57 - 24 : 0}
                y={stack ? size * 0.35 : h * 0.69 + size + 3}
                fontFamily="Consolas,monospace"
                fontWeight={active ? 700 : 400}
                fontSize={size}
                fill={active ? '#cd4917' : '#656661'}
              >
                [{j}]
              </text>
            )}
            {b.addresses && (
              <text
                y={h * 0.68 + size + (b.indices ? 24 : 4)}
                fontSize={clamp(w * 0.16, 9, 14)}
                fill="#696960"
                fontFamily="Consolas,monospace"
              >
                0x{(4096 + j * 4).toString(16).toUpperCase()}
              </text>
            )}
          </g>
        )
      })}
      {stack && (
        <g transform={`translate(${w * 0.56 + 10} ${points.at(-1)![1]})`}>
          <path d="M0 0h24M6 -5 0 0 6 5" fill="none" stroke="#d05222" strokeWidth={2} />
          <text x="44" y="5" fontSize="15" fill="#bc461b">
            top
          </text>
        </g>
      )}
      {labels.map(([j, tag], k) => (
        <Moving key={k} x={points[j][0]} y={points[j][1] - h * 0.65 - raise - 6}>
          <path
            d="M0 -25V0M-6 -7 0 0 6 -7"
            stroke="#e2551e"
            strokeWidth="2.5"
            fill="none"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <text
            y="-34"
            fontSize={ptrSize}
            fontWeight="650"
            fill="#c84514"
            fontFamily="Consolas,monospace"
          >
            {tag}
          </text>
        </Moving>
      ))}
    </g>
  )
}
