import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Circle,
  Copy,
  Eraser,
  Hand,
  Highlighter,
  Minus,
  MousePointer2,
  Move,
  PenTool,
  Pencil,
  Plus,
  Redo2,
  Square,
  Type,
  Undo2,
  Trash2,
  Rotate3D,
  PenLine,
} from 'lucide-react'
import { memo, useState, type PointerEvent } from 'react'
import type { Layer, Mark, Point } from './session'
import { Block } from './Model'
import type { Model } from './catalog'

export function drag(
  e: PointerEvent,
  move: (t: globalThis.PointerEvent) => void,
  end?: (t: globalThis.PointerEvent) => void,
) {
  const id = e.pointerId
  const go = (t: globalThis.PointerEvent) => {
    if (t.pointerId === id) move(t)
  }
  const up = (t: globalThis.PointerEvent) => {
    if (t.pointerId !== id) return
    window.removeEventListener('pointermove', go)
    window.removeEventListener('pointerup', up)
    window.removeEventListener('pointercancel', up)
    if (t.type === 'pointerup') end?.(t)
  }
  window.addEventListener('pointermove', go)
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', up)
}
export type ToolState = { tool: string; color: string; size: number }
export type HistoryButtons = { undo?: () => void; redo?: () => void }
export function History({ undo, redo }: HistoryButtons) {
  return (
    <>
      <button title="Undo" disabled={!undo} onClick={undo}>
        <Undo2 />
      </button>
      <button title="Redo" disabled={!redo} onClick={redo}>
        <Redo2 />
      </button>
    </>
  )
}
const tools = {
  Select: MousePointer2,
  Move,
  Hand,
  Pen: PenTool,
  Pencil,
  Highlighter,
  Eraser,
  Text: Type,
  Rectangle: Square,
  Ellipse: Circle,
  Arrow: ArrowUpRight,
}
export function Rail({
  tool,
  color,
  size,
  change,
  history,
}: ToolState & { change: (s: Partial<ToolState>) => void; history: HistoryButtons }) {
  const [popup, set] = useState('')
  const [collapsed, setCollapsed] = useState(true)
  const [swiped, setSwiped] = useState(false)
  const ActiveIcon = tools[tool as keyof typeof tools] ?? PenTool
  return (
    <div
      className={'rail tray' + (collapsed ? ' collapsed' : '')}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set('')
      }}
    >
      <button
        type="button"
        className="rail-toggle"
        style={{ touchAction: 'pan-y' }}
        title={collapsed ? 'Open toolbar (click or swipe right)' : 'Hide toolbar (click or swipe left)'}
        aria-expanded={!collapsed}
        onPointerDown={(e) => {
          const startX = e.clientX
          let handled = false
          drag(
            e,
            (ev) => {
              if (handled) return
              const dx = ev.clientX - startX
              if (collapsed && dx > 18) {
                handled = true
                setSwiped(true)
                setCollapsed(false)
              } else if (!collapsed && dx < -18) {
                handled = true
                setSwiped(true)
                set('')
                setCollapsed(true)
              }
            },
            () => {
              if (handled) setTimeout(() => setSwiped(false), 0)
            },
          )
        }}
        onClick={() => {
          if (swiped) return
          set('')
          setCollapsed((c) => !c)
        }}
      >
        {collapsed ? (
          <>
            <ActiveIcon fill={tool === 'Select' ? 'currentColor' : 'none'} />
            <ChevronRight className="rail-chevron" />
          </>
        ) : (
          <ChevronLeft />
        )}
      </button>
      <div className="rail-scroll" aria-hidden={collapsed}>
        {Object.entries(tools).map(([k, Icon]) => (
          <button
            key={k}
            title={k}
            aria-pressed={tool === k}
            tabIndex={collapsed ? -1 : 0}
            onClick={() => {
              change({ tool: k })
              set('')
            }}
          >
            <Icon fill={k === 'Select' ? 'currentColor' : 'none'} />
          </button>
        ))}
        <hr />
        <button
          title="Ink colour"
          tabIndex={collapsed ? -1 : 0}
          onClick={() => set(popup === 'color' ? '' : 'color')}
        >
          <i className="dot" style={{ background: color }} />
        </button>
        <button
          title="Stroke thickness"
          tabIndex={collapsed ? -1 : 0}
          onClick={() => set(popup === 'size' ? '' : 'size')}
        >
          <i style={{ width: 21, height: size, background: '#353531', borderRadius: 9 }} />
        </button>
        <hr />
        <History {...history} />
      </div>
      {!collapsed && popup && (
        <div className="swatches tray">
          {popup === 'color' ? (
            <>
              {['#262624', '#304fc0', '#d7461a', '#148558', '#943abb', '#f7c20f'].map((c) => (
                <button
                  key={c}
                  title={c}
                  onClick={() => {
                    change({
                      color: c,
                      tool: ['Select', 'Move', 'Hand', 'Eraser'].includes(tool) ? 'Pen' : tool,
                    })
                    set('')
                  }}
                >
                  <i className="dot" style={{ background: c }} />
                </button>
              ))}
              <input
                aria-label="Custom colour"
                type="color"
                value={color}
                onChange={(e) => change({ color: e.target.value })}
              />
            </>
          ) : (
            [1, 2, 3, 5, 8].map((s) => (
              <button
                key={s}
                title={s + ' px'}
                aria-pressed={size === s}
                onClick={() => {
                  change({ size: s })
                  set('')
                }}
              >
                <i className="dot" style={{ width: s, height: s, background: '#333' }} />
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
export function Zoom({
  value,
  zoom,
  reset,
}: {
  value: number
  zoom: (n: number) => void
  reset: () => void
}) {
  return (
    <div className="zoom tray">
      <button title="Zoom out" onClick={() => zoom(value / 1.2)}>
        <Minus />
      </button>
      <button title="Reset view" onClick={reset}>
        {Math.round(value * 100)}%
      </button>
      <button title="Zoom in" onClick={() => zoom(value * 1.2)}>
        <Plus />
      </button>
    </div>
  )
}
export function ObjectMenu({
  edit,
  copy,
  remove,
  rotate,
}: {
  edit?: () => void
  copy: () => void
  remove: () => void
  rotate?: () => void
}) {
  return (
    <div className="object tray">
      {edit && (
        <button title="Edit object" onClick={edit}>
          <PenLine />
        </button>
      )}
      {rotate && (
        <button title="Rotate object" onClick={rotate}>
          <Rotate3D />
        </button>
      )}
      <button title="Duplicate" onClick={copy}>
        <Copy />
      </button>
      <button title="Delete object" onClick={remove}>
        <Trash2 />
      </button>
    </div>
  )
}
const art: Record<string, React.ReactNode> = {
  Graph: (
    <>
      <path d="M5 19 11 6 27 12 20 27Z M5 19 27 12" fill="none" />
      {[
        [5, 19],
        [11, 6],
        [27, 12],
        [20, 27],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="4" fill="#bfbffa" />
      ))}
    </>
  ),
  List: (
    <>
      <path d="M4 16H28M13 13l3 3-3 3" fill="none" />
      <rect x="1" y="10" width="10" height="12" fill="#bfbffa" />
      <rect x="20" y="10" width="10" height="12" fill="#bfbffa" />
    </>
  ),
  Pointer: <path d="M16 29 5 16h7V4h8v12h7Z" fill="#a4debd" />,
  Address: (
    <>
      <path d="M2 10 11 4h19v21H11L2 17Z" fill="#ffdd88" />
      <circle cx="10" cy="14" r="2" fill="white" />
      <path d="M16 11h9m-9 6h6" />
    </>
  ),
  Variable: (
    <>
      <rect x="4" y="4" width="24" height="24" rx="5" fill="#b1d6ff" />
      <path d="M10 11q3-3 6 5t6 5M10 21q2 2 6-5t6-5" strokeWidth="2.2" fill="none" />
    </>
  ),
  Arrow: <path d="M3 25Q4 8 19 8V3l10 9-10 9v-6Q8 15 3 25Z" fill="#f7adbf" />,
  Label: (
    <>
      <path d="M3 5h26v18H15l-6 5v-5H3z" fill="#dfc6ff" />
      <path d="M11 11h10m-5 0v8" />
    </>
  ),
  Highlight: (
    <>
      <rect x="2" y="9" width="28" height="14" rx="3" fill="#ffeb84" transform="rotate(-9 16 16)" />
      <path d="M8 18l16-3" />
    </>
  ),
  Stack: [18, 11, 4].map((y) => <rect key={y} x="6" y={y} width="20" height="7" fill="#c9c7ff" />),
  Tree: (
    <>
      <path d="M5 23 16 7 27 23" fill="none" />
      {[
        [5, 23],
        [16, 7],
        [27, 23],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="4.5" fill="#bfbffa" />
      ))}
    </>
  ),
}
export function Art({ type }: { type: string }) {
  const cube = (x: number, y: number, s: number, c: string) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 6 7 1h16v16l-7 5H0Z" fill={c} />
      <path d="M0 6h16l7-5H7Z" fill="white" fillOpacity=".48" />
      <path d="M16 6v16l7-5V1Z" fill="black" fillOpacity=".13" />
    </g>
  )
  return (
    <svg
      width="31"
      height="31"
      viewBox="0 0 32 32"
      stroke="#292925"
      strokeLinejoin="round"
      strokeLinecap="round"
      strokeWidth="1.6"
    >
      {art[type] ??
        (type === 'Block' || type === 'Node'
          ? cube(3, 2, 1.1, '#ff9968')
          : [1, 10.5, 20].map((x) => cube(x, 9, 0.47, '#b6b6fb')))}
    </svg>
  )
}
export const structures = ['Array', 'Stack', 'Queue', 'List', 'Tree', 'Graph']
export function Library({
  model,
  drop,
}: {
  model: Model
  drop: (type: string, x?: number, y?: number) => void
}) {
  const type = {
    Arrays: 'Array',
    Stacks: 'Stack',
    Queues: 'Queue',
    'Linked lists': 'List',
    Trees: 'Tree',
    Graphs: 'Graph',
    Notes: '',
  }[model]
  const [ghost, setGhost] = useState<{ x: number; y: number; type: string }>()
  return (
    <nav aria-label="Elements">
      <strong>Elements</strong>
      {[
        ...(type ? [['List', 'Tree', 'Graph'].includes(type) ? 'Node' : 'Block', type] : []),
        'Pointer',
        ...(['Array', 'List'].includes(type) ? ['Address'] : []),
        'Variable',
        'Arrow',
        'Label',
        'Highlight',
      ].map((t) => (
        <button
          key={t}
          title={'Add ' + t}
          onClick={(e) => {
            if (!e.detail) drop(t)
          }}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return
            let moved = false
            drag(
              e,
              (p) => {
                if (Math.hypot(e.clientX - p.clientX, e.clientY - p.clientY) > 5) moved = true
                if (moved) setGhost({ x: p.clientX, y: p.clientY, type: t })
              },
              (p) => {
                setGhost(undefined)
                if (moved) drop(t, p.clientX, p.clientY)
                else drop(t)
              },
            )
          }}
        >
          <Art type={t} />
          {t}
        </button>
      ))}
      {ghost && (
        <div className="ghost" style={{ left: ghost.x, top: ghost.y }}>
          <Art type={ghost.type} />
        </div>
      )}
    </nav>
  )
}
export function makeMark(
  type: string,
  layer: Layer,
  [x, y]: Point,
  { color, size }: ToolState,
  text?: string,
): Mark {
  const [w, h] =
    type === 'Highlight'
      ? [148, 28]
      : type === 'Pointer'
        ? [46, 65]
        : type === 'Arrow'
          ? [90, 52]
          : structures.includes(type)
            ? [216, type === 'Stack' ? 142 : 69]
            : type === 'Block' || type === 'Node'
              ? [74, 74]
              : [Math.max(65, (text?.length ?? 0) * 15), 38]
  return { type, layer, x: x - w / 2, y: y - h / 2, w, h, size, color, text }
}
export const Drawing = memo(function Drawing({ m, depth }: { m: Mark; depth: boolean }) {
  const { type, w, h, color, size, pts, text } = m
  if (pts) {
    const arrow = type === 'Arrow'
    const end = pts.at(-1)!,
      first = pts[0],
      angle = (Math.atan2(end[1] - first[1], end[0] - first[0]) * 180) / Math.PI
    return (
      <g
        stroke={color}
        opacity={type === 'Highlighter' ? 0.34 : type === 'Pencil' ? 0.68 : 1}
        strokeWidth={type === 'Highlighter' ? size * 6 : type === 'Pencil' ? size * 0.55 : size}
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {type === 'Rectangle' ? (
          <rect width={w} height={h} />
        ) : type === 'Ellipse' ? (
          <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} />
        ) : (
          <polyline points={pts.map((p) => p.join(',')).join(' ')} />
        )}
        {arrow && (
          <path transform={`translate(${end.join(' ')}) rotate(${angle})`} d="M-13 -7 0 0 -13 7" />
        )}
      </g>
    )
  }
  if (type === 'Sketch')
    return (
      <g
        fill={color}
        fontFamily="Caveat, cursive"
        fontSize="39"
        fontWeight="600"
        transform={`scale(${w / 335} ${h / 66}) rotate(-3 165 33)`}
      >
        <text x="89" y="45">
          Worst case
        </text>
        <path
          d="M178 35 Q203 31 226 34 m-11 -8 12 8 -12 7 M295 5 C247 0 208 68 278 63 C336 58 357 -2 290 4 l-14 4"
          stroke={color}
          fill="none"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <text x="282" y="45">
          O(n)
        </text>
      </g>
    )
  if (type === 'Highlight') return <rect width={w} height={h} rx={3} fill="#ffde34" opacity=".48" />
  if (type === 'Arrow' || type === 'Pointer')
    return (
      <path
        transform={`scale(${w / 84} ${h / 54})`}
        d={type === 'Pointer' ? 'M41 4v45M23 37l18 12 18-12' : 'M5 48Q14 9 77 10m-13-7 14 7-11 12'}
        fill="none"
        stroke={color}
        strokeWidth={size}
        strokeLinecap="round"
      />
    )
  if (type === 'Block' || type === 'Node' || structures.includes(type)) {
    const data = (text ?? '0').split(',').map(Number),
      s = type === 'Stack',
      tree = ['Tree', 'Graph'].includes(type)
    const unit = Math.min(w / (s ? 1 : data.length), h / (s ? data.length : tree ? 2.3 : 1))
    return (
      <>
        {data.map((v, i) => (
          <g
            key={i}
            transform={`translate(${s ? w / 2 : (w / data.length) * (i + 0.5)} ${s ? h - (h / data.length) * (i + 0.5) : tree ? h * (i % 2 ? 0.25 : 0.75) : h / 2})`}
          >
            {i > 0 && (tree || type === 'List') && (
              <path
                d={`M0 0l${-w / data.length} ${tree ? h * (i % 2 ? 0.5 : -0.5) : 0}`}
                stroke="#343431"
                strokeWidth="2"
              />
            )}
            <Block
              w={s ? w * 0.85 : unit * 0.8}
              h={unit * 0.78}
              angle={m.angle ?? 0.38}
              tilt={0.32}
              flat={!depth}
              value={v}
            />
          </g>
        ))}
      </>
    )
  }
  return (
    <text
      x={w / 2}
      y={h * 0.72}
      fontSize={Math.min(h * 0.76, w / ((text?.length || 1) * 0.61))}
      fill={color}
    >
      {text}
    </text>
  )
})
