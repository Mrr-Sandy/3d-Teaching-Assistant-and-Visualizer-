import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { type Frame } from './algorithms'
import { type Board, type Layer, type Mark, type Point, angles, camera } from './session'
import { clamp } from './catalog'
import { type ToolState, Drawing, drag, Zoom } from './tools'
import { Model, inkScale } from './Model'
import { useDryRun } from './DryRun'
import { CodeXml, PencilLine, Rotate3D, Trash2, Scan, Minus, Plus } from 'lucide-react'

export type Selection = number | 'none' | { block: number }
export type Change = (patch: Partial<Board>, remember?: boolean) => void
export function coordinates(svg: SVGSVGElement, x: number, y: number): Point {
  const matrix = svg.querySelector<SVGGElement>('.world')!.getScreenCTM()!.inverse()
  const p = new DOMPoint(x, y).matrixTransform(matrix)
  return [p.x, p.y]
}
export function nearest(svg: SVGSVGElement, x: number, y: number) {
  const cells = [...svg.querySelectorAll('[data-index]')]
  return (
    cells
      .map((el, i) => {
        const box = el.getBoundingClientRect()
        return { i, d: Math.hypot(x - box.left - box.width / 2, y - box.top - box.height / 2) }
      })
      .sort((a, b) => a.d - b.d)[0]?.i ?? 0
  )
}
type Props = {
  layer: Layer
  b: Board
  f: Frame
  change: Change
  tools: ToolState
  selection: Selection
  select: (v: Selection) => void
  stop: () => void
  edit: (v: Selection) => void
  drop: (type: string, x: number, y: number) => void
  reorder: (i: number, j: number) => void
  diagram?: (width: number, height: number) => React.ReactNode
  children?: React.ReactNode
}
export function Paper({
  layer,
  b,
  f,
  change,
  tools,
  selection,
  select,
  stop,
  edit,
  drop,
  reorder,
  children,
  diagram,
}: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const [[width, height], resize] = useState([800, 400])
  const [draft, preview] = useState<Mark>()
  const [orbit, setOrbit] = useState(false)
  const scene = layer === 'scene',
    view = b[layer],
    { tool, color, size } = tools
  const dry = useDryRun(b, f, width, height, !scene, stop)
  function displayedMark(m: Mark) {
    if (m.type !== 'Sketch' || m.w !== 335 || m.x !== 148 || m.y !== 58) return m
    if (dry.visible && !dry.stacked) {
      const factor = clamp((dry.left - 102) / 400, 0.2, 1)
      return { ...m, x: 88 + 60 * factor, w: m.w * factor, h: m.h * factor }
    }
    if (!scene && width < 560) {
      const factor = clamp((width - 78) / 370, 0.5, 1)
      return { ...m, x: 56 + 10 * factor, y: 54, w: m.w * factor, h: m.h * factor }
    }
    return m
  }
  const scaleFactor = scene ? inkScale(b, f, width, height) : 1
  useLayoutEffect(() => setOrbit(false), [tool, b.depth])
  const moving = ['Select', 'Move'].includes(tool)
  useLayoutEffect(() => {
    const ob = new ResizeObserver(([entry]) =>
      resize([entry.contentRect.width, entry.contentRect.height]),
    )
    ob.observe(svg.current!)
    return () => ob.disconnect()
  }, [])
  const ox = scene ? width / 2 + 23 : 0,
    oy = scene ? height / 2 - 1 : 0
  function zoom(v: number, x = width / 2, y = height / 2) {
    const z = clamp(v, 0.25, 4),
      r = z / view.zoom
    change(
      { [layer]: { zoom: z, x: (x - ox) * (1 - r) + view.x * r, y: (y - oy) * (1 - r) + view.y * r } },
      false,
    )
  }
  function rotate(e: PointerEvent) {
    drag(e, (t) =>
      change(
        {
          angle: clamp(b.angle + (t.clientX - e.clientX) / 155, -0.94, 0.94),
          tilt: clamp(b.tilt + (e.clientY - t.clientY) / 170, -0.78, 0.78),
        },
        false,
      ),
    )
  }
  function start(e: PointerEvent, i: number) {
    if (!e.isPrimary || !moving || orbit || e.button !== 0) return
    e.stopPropagation()
    stop()
    select({ block: i })
    let moved = false
    drag(
      e,
      (t) => {
        const dx = t.clientX - e.clientX,
          dy = t.clientY - e.clientY
        if (Math.hypot(dx, dy) > 7) moved = true
        if (moved && b.depth && b.model !== 'Stacks' && Math.abs(dy) > Math.abs(dx))
          change({ tilt: clamp(b.tilt - dy / 150, -0.78, 0.78) }, false)
      },
      (t) => {
        if (moved) {
          const j = nearest(svg.current!, t.clientX, t.clientY)
          if (i !== j) reorder(i, j)
        }
      },
    )
  }
  function write(e: PointerEvent) {
    if (!e.isPrimary || e.button > 1) return
    select('none')
    const canvas = svg.current!
    const [x, y] = coordinates(canvas, e.clientX, e.clientY)
    if (tool === 'Hand' || tool === 'Move' || e.button === 1) {
      drag(e, (t) =>
        change(
          {
            [layer]: { ...view, x: view.x + t.clientX - e.clientX, y: view.y + t.clientY - e.clientY },
          },
          false,
        ),
      )
      return
    }
    if (scene || (dry.visible && e.clientX - canvas.getBoundingClientRect().left >= dry.left)) stop()
    if (moving) {
      if (scene && b.depth) rotate(e)
      return
    }
    if (tool === 'Text') return drop(tool, e.clientX, e.clientY)
    if (tool === 'Eraser') {
      const indices = new Set<number>()
      function erase(cx: number, cy: number) {
        const g = document.elementFromPoint(cx, cy)?.closest('[data-mark]')
        if (g && canvas.contains(g)) indices.add(Number(g.getAttribute('data-mark')))
        if (indices.size)
          preview({
            type: 'Eraser',
            x: cx,
            y: cy,
            w: 1,
            h: 1,
            layer,
            color,
            size,
            pts: [...indices].map((i) => [i, 0]),
          })
      }
      erase(e.clientX, e.clientY)
      drag(
        e,
        (t) => erase(t.clientX, t.clientY),
        () => {
          if (indices.size) change({ marks: b.marks.filter((_, i) => !indices.has(i)) })
          preview(undefined)
        },
      )
      return
    }
    const free = ['Pen', 'Pencil', 'Highlighter'].includes(tool)
    const pts: Point[] = [
      [x, y],
      [x + 0.01, y + 0.01],
    ]
    const matrix = canvas.querySelector<SVGGElement>('.world')!.getScreenCTM()!.inverse()
    let left = x,
      top = y,
      right = x,
      bottom = y
    const make = (): Mark => {
      return {
        type: tool,
        layer,
        color,
        size,
        x: left,
        y: top,
        w: Math.max(1, right - left),
        h: Math.max(1, bottom - top),
        pts: pts.map(([u, v]) => [u - left, v - top]),
      }
    }
    preview(make())
    drag(
      e,
      (t) => {
        for (const sample of t.getCoalescedEvents?.().length ? t.getCoalescedEvents() : [t]) {
          const p = new DOMPoint(sample.clientX, sample.clientY).matrixTransform(matrix)
          const pt: Point = [p.x, p.y]
          if (free) {
            const last = pts.at(-1)!
            if (Math.hypot(p.x - last[0], p.y - last[1]) * view.zoom * scaleFactor < 0.7) continue
            pts.push(pt)
          } else {
            pts[1] = pt
            left = right = x
            top = bottom = y
          }
          left = Math.min(left, p.x)
          right = Math.max(right, p.x)
          top = Math.min(top, p.y)
          bottom = Math.max(bottom, p.y)
        }
        preview(make())
      },
      () => {
        change({ marks: [...b.marks, make()] })
        preview(undefined)
      },
    )
  }
  function transform(e: PointerEvent, index: number, scale = false) {
    if (!e.isPrimary || !moving || orbit || e.button !== 0) return
    e.stopPropagation()
    if (scene) stop()
    select(index)
    const m = displayedMark(b.marks[index])
    let next = m
    drag(
      e,
      (t) => {
        const dx = (t.clientX - e.clientX) / view.zoom / scaleFactor,
          dy = (t.clientY - e.clientY) / view.zoom / scaleFactor
        const ratio = clamp(1 + (dx * m.w + dy * m.h) / (m.w * m.w + m.h * m.h), 0.15, 10)
        next = scale
          ? {
              ...m,
              w: m.w * ratio,
              h: m.h * ratio,
              pts: m.pts?.map(([x, y]) => [x * ratio, y * ratio]),
              size: m.size * ratio,
            }
          : { ...m, x: m.x + dx, y: m.y + dy }
        preview(next)
      },
      () => {
        if (next !== m) change({ marks: b.marks.map((o, j) => (j === index ? next : o)) })
        preview(undefined)
      },
    )
  }
  return (
    <div
      className={'paper ' + layer}
      data-full-code={!scene && dry.visible && dry.stacked ? '' : undefined}
    >
      <svg
        id={layer}
        ref={svg}
        aria-label={scene ? 'Algorithm model' : 'Class notes'}
        width="100%"
        height="100%"
        textAnchor="middle"
        fontFamily="Inter Variable, Arial, sans-serif"
        style={{
          cursor:
            tool === 'Hand'
              ? 'grab'
              : tool === 'Move'
                ? 'move'
                : moving
                  ? orbit
                    ? 'grab'
                    : 'default'
                  : tool === 'Text'
                    ? 'text'
                    : 'crosshair',
        }}
        onPointerDown={write}
        onPointerCancel={() => preview(undefined)}
        onWheel={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          zoom(view.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX - r.left, e.clientY - r.top)
        }}
      >
        {!scene && dry.pane}
        <g transform={`translate(${ox + view.x} ${oy + view.y}) scale(${view.zoom})`}>
          {scene && diagram && diagram(width, height)}
          {scene && !diagram && (
            <Model
              b={b}
              f={f}
              width={width}
              height={height}
              picked={typeof selection === 'object' ? selection.block : -1}
              start={start}
              edit={(i) => edit({ block: i })}
            />
          )}
          <g className="world" transform={`scale(${scaleFactor})`}>
            {b.marks.map((item, i) => {
              if (
                item.layer !== layer ||
                (dry.visible && dry.stacked && !scene) ||
                (item.type === 'Sketch' && b.op !== 'search') ||
                (draft?.type === 'Eraser' && draft.pts?.some((p) => p[0] === i))
              )
                return null
              const chosen = selection === i
              const m = chosen && draft && moving ? draft : displayedMark(item)
              return (
                <g
                  key={i}
                  data-mark={i}
                  transform={`translate(${m.x} ${m.y})`}
                  style={{
                    cursor: moving ? 'move' : undefined,
                    pointerEvents: moving || tool === 'Eraser' ? 'auto' : 'none',
                  }}
                  onPointerDown={(e) => transform(e, i)}
                  onDoubleClick={() => edit(i)}
                >
                  {m.pts &&
                    (moving || tool === 'Eraser') &&
                    !['Rectangle', 'Ellipse'].includes(m.type) && (
                      <polyline
                        data-hit=""
                        points={m.pts.map((p) => p.join(',')).join(' ')}
                        fill="none"
                        stroke="transparent"
                        strokeWidth={15 / view.zoom / scaleFactor}
                        strokeLinecap="round"
                      />
                    )}
                  {!m.pts && <rect width={m.w} height={m.h} fill="transparent" />}
                  <Drawing m={m} depth={b.depth} />
                  {chosen && (
                    <g stroke="#446cdb" strokeWidth={1.5 / view.zoom} data-ignore="">
                      <rect
                        width={m.w + 8}
                        height={m.h + 8}
                        x="-4"
                        y="-4"
                        fill="none"
                        strokeDasharray="5 3"
                      />
                      <circle
                        r={7 / view.zoom / scaleFactor}
                        cx={m.w + 4}
                        cy={m.h + 4}
                        fill="white"
                        cursor="nwse-resize"
                        onPointerDown={(e) => transform(e, i, true)}
                      />
                    </g>
                  )}
                </g>
              )
            })}
            {draft && !moving && draft.type !== 'Eraser' && (
              <g pointerEvents="none" transform={`translate(${draft.x} ${draft.y})`}>
                <Drawing m={draft} depth={b.depth} />
              </g>
            )}
          </g>
        </g>
      </svg>
      {scene ? (
        <div className="camera">
          <div className="seg">
            {['2D', '3D'].map((l, i) => (
              <button
                key={l}
                aria-pressed={b.depth === !!i}
                onClick={() => {
                  change({ depth: !!i }, false)
                  setOrbit(false)
                }}
              >
                {l}
              </button>
            ))}
          </div>
          {b.depth && (
            <button
              disabled={tool !== 'Select'}
              title="Orbit camera – drag the model"
              aria-pressed={orbit}
              onClick={() => setOrbit(!orbit)}
            >
              <Rotate3D />
            </button>
          )}
          <button title="Zoom model out" onClick={() => zoom(view.zoom / 1.2)}>
            <Minus />
          </button>
          <button title="Zoom model in" onClick={() => zoom(view.zoom * 1.2)}>
            <Plus />
          </button>
          <button
            title="Reset camera"
            onClick={() => {
              setOrbit(false)
              change({ ...angles, scene: camera }, false)
            }}
          >
            <Scan />
          </button>
        </div>
      ) : (
        <>
          <div className="padtitle">
            <PencilLine /> Class notes
            {b.model !== 'Notes' && (
              <button
                className="code-toggle"
                aria-pressed={dry.visible}
                title={dry.visible ? 'Hide code' : 'Show code'}
                onClick={() =>
                  change(b.enabled ? { showCode: !dry.visible } : { reference: !dry.visible }, false)
                }
              >
                <CodeXml />
                Code
              </button>
            )}
          </div>
          {dry.controls}
          <Zoom value={view.zoom} zoom={zoom} reset={() => change({ pad: camera }, false)} />
          <button
            className="clear"
            title="Clear notes"
            onClick={() => {
              select('none')
              change({ marks: b.marks.filter((m) => m.layer !== layer) })
            }}
          >
            <Trash2 />
            <span>Clear notes</span>
          </button>
        </>
      )}
      {children}
    </div>
  )
}
