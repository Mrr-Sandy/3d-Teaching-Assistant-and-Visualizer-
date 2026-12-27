import type { ReactNode } from 'react'
import { byId, memoryLayout, phase, segment, travel, unit, type Item, type Point } from './geometry'
import { Connector, Pointer, Token } from './parts'

type Cursor = { index: number; label: string; color?: string }
export function MemoryRow({
  before,
  after = before,
  p = 1,
  cursor,
  label,
  renderItem,
  active,
  showIndex = true,
}: {
  before: readonly Item[]
  after?: readonly Item[]
  p?: number
  cursor?: Cursor
  label: string
  active?: string
  renderItem?: (item: Item, active: boolean) => ReactNode
  showIndex?: boolean
}) {
  const n = Math.max(before.length, after.length)
  const positions = memoryLayout(before, after, p)
  const x = (index: number) => 60 + index * 110
  // Leave room above and below the slots for both lanes of an exchange.
  const y = 140
  const boxHeight = 260
  const width = Math.max(230, n * 110 + 10)
  return (
    <svg
      viewBox={`0 0 ${width} ${boxHeight}`}
      width="100%"
      role="img"
      aria-label={label}
      style={{ display: 'block' }}
    >
      {!n && (
        <text x={width / 2} y={y} textAnchor="middle" fill="currentColor">
          Empty
        </text>
      )}
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <rect
            x={x(i) - 49}
            y={y - 34}
            width={98}
            height={68}
            rx={12}
            fill="none"
            stroke="currentColor"
            strokeOpacity=".36"
            strokeDasharray="4 4"
          />
          {showIndex && (
            <text x={x(i)} y={19} textAnchor="middle" fill="currentColor" fontSize={16}>
              [{i}]
            </text>
          )}
        </g>
      ))}
      {cursor && cursor.index >= 0 && cursor.index <= n - 1 && (
        <Pointer at={{ x: x(cursor.index), y: y + 66 }} label={cursor.label} color={cursor.color} />
      )}
      {positions.map(
        ({ id, label, slot, offset, opacity }) =>
          opacity > 0 && (
            <g
              key={id}
              data-motion-id={id}
              transform={`translate(${x(slot)} ${y + offset * 103})`}
              opacity={opacity}
            >
              {renderItem ? (
                renderItem({ id, label }, id === active)
              ) : (
                <Token
                  at={{ x: 0, y: 0 }}
                  label={label}
                  height={56}
                  size={23}
                  fill={id === active ? '#7ee4c0' : '#cee5ff'}
                />
              )}
            </g>
          ),
      )}
    </svg>
  )
}

export type Vertex = Item & Point
export type Link = readonly [string, string]
export type NetworkFrame = { nodes: readonly Vertex[]; links: readonly Link[] }
export function networkLayout(before: NetworkFrame, after: NetworkFrame, p: number) {
  const a = byId(before.nodes),
    b = byId(after.nodes)
  const nodes = [...new Set([...a.keys(), ...b.keys()])].map((id) => {
    const start = a.get(id),
      end = b.get(id)
    const point = travel(start ?? end!, end ?? start!, p)
    return {
      ...(p < 0.5 ? (start ?? end!) : (end ?? start!)),
      ...point,
      opacity: start ? (end ? 1 : 1 - phase(p, 0, 0.3)) : phase(p, 0.35, 0.45),
    }
  })
  const edges = (frame: NetworkFrame, map: Map<string, Vertex>) =>
    new Map(
      frame.links.map((pair) => {
        if (!map.has(pair[0]) || !map.has(pair[1]))
          throw Error('Connector endpoints must exist in the same frame.')
        if (pair[0] === pair[1]) throw Error('Use a custom Stroke for a self-loop.')
        return [JSON.stringify(pair), pair] as const
      }),
    )
  const old = edges(before, a),
    next = edges(after, b)
  const links = [...new Set([...old.keys(), ...next.keys()])].map((id) => {
    const pair = old.get(id) ?? next.get(id)!
    // During reparenting, keep the original branch visible until its replacement arrives.
    const retained = pair.every((key) => a.has(key) && b.has(key))
    const progress = old.has(id)
      ? next.has(id)
        ? 1
        : retained
          ? 1 - phase(p, 0.63, 0.37)
          : 1 - phase(p, 0, 0.4)
      : retained
        ? phase(p, 0.18, 0.57)
        : phase(p, 0.5, 0.5)
    const reversed = JSON.stringify([pair[1], pair[0]])
    const flip = old.has(id) !== next.has(id) && (old.has(reversed) || next.has(reversed))
    return {
      id,
      pair,
      progress,
      proposed: !old.has(id) && p < 1,
      bend: flip ? (old.has(id) ? 1 : -1) * 24 * Math.sin(Math.PI * unit(p)) : 0,
    }
  })
  return { nodes, links }
}

// The caller supplies the actual layout and traversal. No algorithm runs during render.
export function NetworkMotion({
  before,
  after = before,
  p = 1,
  trace,
  focus,
  directed = false,
  label,
  viewBox = '0 0 560 290',
  radius = 25,
}: {
  before: NetworkFrame
  after?: NetworkFrame
  p?: number
  trace?: Link
  focus?: string
  directed?: boolean
  label: string
  viewBox?: string
  radius?: number
}) {
  const { nodes, links } = networkLayout(before, after, unit(p))
  const points = byId(nodes)
  return (
    <svg viewBox={viewBox} width="100%" style={{ display: 'block' }} role="img" aria-label={label}>
      {links.map(({ id, pair: [a, b], progress, bend, proposed }) => {
        const { start, end } = segment(points.get(a)!, points.get(b)!, radius + 3)
        const highlight =
          trace &&
          ((trace[0] === a && trace[1] === b) || (!directed && trace[0] === b && trace[1] === a))
        const reverse = highlight && trace[0] === b
        return (
          <g key={id}>
            <Connector
              from={start}
              to={end}
              p={progress}
              bend={bend}
              dashed={proposed}
              color={proposed ? 'var(--motion-path,#058568)' : '#91a7c1'}
              arrow={directed}
            />
            {highlight && (
              <Connector
                from={reverse ? end : start}
                to={reverse ? start : end}
                p={unit(p) * progress}
                color="var(--motion-path,#058568)"
                width={5}
                arrow
              />
            )}
          </g>
        )
      })}
      {nodes.map((v) => (
        <g key={v.id} opacity={v.opacity} data-motion-id={v.id}>
          <circle
            cx={v.x}
            cy={v.y}
            r={radius}
            fill={focus === v.id ? '#ffcf83' : '#dcecff'}
            stroke={focus === v.id ? '#aa560c' : '#547698'}
            strokeWidth={2}
          />
          <text x={v.x} y={v.y + 6} textAnchor="middle" fontSize={18} fontWeight={700} fill="#15233a">
            {v.label}
          </text>
        </g>
      ))}
    </svg>
  )
}
