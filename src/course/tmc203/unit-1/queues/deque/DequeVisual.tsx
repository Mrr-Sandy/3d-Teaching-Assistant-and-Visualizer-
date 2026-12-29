import { useLayoutEffect, useRef, useState } from 'react'
import { memoryLayout, phase, ringTravel, useMotion } from '../../../../../motion'
import { DQ_CODE, order, type Deque, type DQFrame } from './dequeTrace'
import { CodeBox } from '../../../../../lessonPrimitives'

const x = (slot: number) => 64 + slot * 120
const items = (state: Deque) => order(state).map((s) => ({ id: String(s.id), label: s.value }))

export function DequeVisual({
  before,
  state,
  p,
  focus = -1,
  frame,
}: {
  before: Deque
  state: Deque
  p: number
  focus?: number
  frame?: DQFrame
}) {
  const list = items(state)
  const cells = state.slots
  function marker(end: 'front' | 'rear') {
    const a = before[end],
      b = state[end]
    if (a < 0 && b < 0) return null
    const direction = end === 'front' ? 1 : -1
    const base = direction === 1 ? 50 : 190
    const tint = direction === 1 ? '#1a5cbf' : '#c62823'
    const start = a < 0 ? b : a,
      finish = b < 0 ? a : b
    const point = ringTravel(start, finish, cells.length, p, 30 * direction)
    const wrap = Math.abs(start - finish) === cells.length - 1
    return (
      <g fill={tint} opacity={a < 0 ? p : b < 0 ? 1 - p : 1}>
        {wrap && (
          <path
            d={
              'M' +
              x(start) +
              ' ' +
              base +
              ' q' +
              (x(finish) - x(start)) / 2 +
              ' ' +
              -60 * direction +
              ' ' +
              (x(finish) - x(start)) +
              ' 0'
            }
            stroke={tint}
            strokeWidth="2.5"
            strokeDasharray="6 6"
            opacity=".6"
            fill="none"
          />
        )}
        <g transform={'translate(' + x(point.x) + ' ' + (base + point.y) + ')'} data-end={end}>
          <rect x="-47" y="-16" width="94" height="32" rx="16" />
          <path d={'M-8 ' + direction * 14 + 'h16l-8 ' + direction * 10 + 'Z'} />
          <text y="6" fontSize="18" fill="#ffffff">
            {end} {p < 0.5 ? start : finish}
          </text>
        </g>
      </g>
    )
  }
  return (
    <div className="dq-visual">
      <div className="dq-label">
        <span>MAX = 4</span>
        {frame?.x !== undefined && (
          <span style={{ color: '#1a5cbf', opacity: frame.stage === 'read' ? phase(p, 0, 0.6) : 1 }}>
            x = {frame.x}
          </span>
        )}
        <span>
          {list.length === 4
            ? 'Full'
            : state.front === -1
              ? 'Empty · both −1'
              : list.length + ' of 4 used'}
        </span>
      </div>
      <svg
        viewBox="0 0 488 240"
        role="img"
        aria-label={
          'Front ' +
          state.front +
          ', rear ' +
          state.rear +
          '. ' +
          cells.map((c, i) => 'Slot ' + i + ' ' + (c?.value ?? 'unused')).join(', ')
        }
        textAnchor="middle"
        fontWeight="700"
      >
        {cells.map((cell, i) => {
          const old = before.slots[i]
          const item = cell ?? old
          const visibility = cell === old ? 1 : cell ? phase(p, 0, 0.85) : 1 - phase(p, 0, 0.85)
          return (
            <g key={i} transform={'translate(' + x(i) + ' 120)'}>
              <rect
                x="-53"
                y="-43"
                width="106"
                height="86"
                rx="5"
                stroke={focus === i ? '#14754a' : '#1d2740'}
                strokeWidth={focus === i ? 4 : 2}
                fill={focus === i ? '#d3ecdd' : '#fff'}
                strokeDasharray={cell || focus === i ? '' : '6 5'}
              />
              <text y="-19" fill={cell ? '#495d78' : '#566173'} fontSize="17">
                q[{i}]
              </text>
              {item && visibility > 0 ? (
                <text
                  data-item={item.id}
                  y={23 + (1 - visibility) * (cell ? -25 : 24)}
                  opacity={visibility}
                  fontSize="33"
                  fill="#1d2740"
                >
                  {item.value}
                </text>
              ) : (
                <text y="21" fill="#566173" fontSize="26">
                  –
                </text>
              )}
            </g>
          )
        })}
        {marker('front')}
        {marker('rear')}
      </svg>
      <div
        className="dq-order"
        aria-label={'Queue order ' + (list.map((i) => i.label).join(', ') || 'empty')}
      >
        <span>Front → rear</span>
        {list.length === 0 && !order(before).length ? (
          <strong>Empty</strong>
        ) : (
          <svg viewBox="0 0 320 50" aria-hidden="true">
            {memoryLayout(items(before), list, p).map((item) => (
              <g
                key={item.id}
                opacity={item.opacity}
                transform={'translate(' + (40 + 80 * item.slot) + ' ' + (25 + item.offset * 22) + ')'}
              >
                <rect x="-36" y="-21" width="72" height="42" rx="9" fill="#dbe8fb" />
                <text textAnchor="middle" y="8" fontSize="23" fontWeight="700" fill="#1d2740">
                  {item.label}
                </text>
              </g>
            ))}
            {!list.length && p === 1 && (
              <text x="8" y="33" fill="#1d2740" fontSize="22">
                Empty
              </text>
            )}
          </svg>
        )}
      </div>
    </div>
  )
}

// Manual steps can run in either direction. A seek across unrelated states settles immediately.
export function ManualVisual({ frame, initial }: { frame?: DQFrame; initial: Deque }) {
  const state = frame?.state ?? initial
  const last = useRef(state)
  const [from, setFrom] = useState(state)
  const [target, setTarget] = useState(0)
  const t = useMotion(target, 620)
  useLayoutEffect(() => {
    if (last.current === state) return
    const prev = last.current
    const adjacent =
      prev.slots.filter((c, i) => c !== state.slots[i]).length <= 1 &&
      (['front', 'rear'] as const).every(
        (k) => prev[k] < 0 || state[k] < 0 || Math.abs(prev[k] - state[k]) !== 2,
      )
    setFrom(adjacent ? prev : state)
    last.current = state
    setTarget((n) => n + 1)
  }, [state])
  return (
    <DequeVisual
      before={last.current === state ? from : state}
      state={state}
      frame={frame}
      focus={frame?.focus}
      p={Math.max(0, 1 - target + t)}
    />
  )
}

export function Instruction({ frame, seen }: { frame?: DQFrame; seen?: Set<number> }) {
  const note: Record<number, string> = {}
  if (frame && (frame.stage === 'move' || frame.stage === 'release')) {
    note[frame.hot[0]] = frame.hot[1] === frame.hot[0] + 1 ? 'true' : 'false'
    if (seen) seen = new Set([...seen, frame.hot[0] + 1])
  }
  return (
    <div className="dq-code">
      <div className="dq-label">
        <span>C · {frame?.command ?? 'insertRear(x)'}</span>
        <span>{frame?.stage ?? 'Ready'}</span>
      </div>
      <CodeBox
        code={DQ_CODE[frame?.fn ?? 'insertRear']}
        hot={frame?.hot ?? []}
        seen={seen ?? new Set()}
        note={note}
        all={!seen}
      />
    </div>
  )
}

export function Caption({ frame }: { frame?: DQFrame }) {
  return (
    <div className="dq-caption" aria-live="polite">
      <strong>{frame?.say ?? 'Choose an operation to follow its C code.'}</strong>
      <span>{frame?.calc ?? 'Front points to the first item. Rear points to the last.'}</span>
    </div>
  )
}
