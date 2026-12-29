import { NetworkDiagram } from './NetworkDiagram'
import { drag } from './tools'
import { Block } from './Model'
import type { Snapshot } from './course/tmc203/unit-1'
type Props = {
  frame: Snapshot
  width: number
  height: number
  depth: boolean
  angle: number
  tilt: number
  editBlock?: (i: number) => void
  moveBlock?: boolean
  reorder?: (a: number, b: number) => void
  previous?: Snapshot
}
export function CourseDiagram({
  frame,
  width,
  height,
  depth,
  angle,
  tilt,
  previous,
  editBlock,
  moveBlock,
  reorder,
}: Props) {
  const cells = frame.cells
  const records = cells.map((s) => /^Record (\d+) · key (\w+) · marks (-?\d+)$/.exec(s))
  const slots = cells.filter((s) => /^\[\d+\] /.test(s)).map((s) => /^\[(\d+)\] (empty|-?\d+)$/.exec(s))
  const sequence = cells[0]?.match(/^-?\d+(?: → -?\d+)*$/)
  const mathIndex = cells.findIndex((cell) => /^a\[\d+\] > a\[\d+\]\?$/.test(cell))
  const comparison = mathIndex >= 0 ? cells[mathIndex] : ''
  const decision = mathIndex >= 0 ? cells[mathIndex + 1] ?? '' : ''
  const pair = comparison.match(/^a\[(\d+)\] > a\[(\d+)\]\?$/)
  const blocks =
    records.length && records.every(Boolean)
      ? records.map((r) => ({ label: r![2], value: Number(r![3]) }))
      : slots.length && slots.every(Boolean)
        ? slots.map((r) => ({
            label: '[' + r![1] + ']',
            value: r![2] === 'empty' ? null : Number(r![2]),
          }))
        : sequence
          ? sequence[0].split(' → ').map((s, i) => ({ label: '[' + i + ']', value: Number(s) }))
          : []
  let content: React.ReactNode,
    w = 500,
    h = 110
  const linked = cells
    .map((row) => /^(N\d+|H) · (HEADER|-?\d+).*? · next (N\d+|H|NULL)$/.exec(row))
    .filter((v) => v !== null)
  if (linked.length) {
    w = Math.max(200, linked.length * 152)
    h = 156
    content = (
      <>
        {linked.map((n, i) => {
          const x = i * 152 + 60,
            target = linked.findIndex((v) => v[1] === n[3]),
            tx = target * 152 + 60
          return (
            <g key={n[1]}>
              {target >= 0 && (
                <path
                  d={
                    target === i
                      ? 'M ' + (x + 28) + ' 55 q 48 -56 -20 -22 l -3 8'
                      : target === i + 1
                        ? 'M ' + (x + 46) + ' 70 H ' + (tx - 48) + ' l -7 -4 m 7 4 l -7 4'
                        : 'M ' + x + ' 90 V 120 H ' + tx + ' V 93 l -4 8 m 4 -8 l 4 8'
                  }
                  fill="none"
                  stroke="#686962"
                  strokeWidth="2"
                />
              )}
              <rect
                x={x - 44}
                y="48"
                width="88"
                height="42"
                rx="6"
                fill={n[1] === 'H' ? '#ffcdaf' : '#d7d5fb'}
                stroke="#34352f"
                strokeWidth="2"
              />
              <text x={x} y="75" fontSize="16">
                {n[2]}
              </text>
              <text x={x} y="37" fontSize="13">
                {n[1]}
              </text>
            </g>
          )
        })}
        <text x={w / 2} y="151" fontSize="14" fill="#62645c">
          {cells.filter((c) => /^(top|head|front|tail|rear) →/.test(c)).join('    ·    ')}
        </text>
      </>
    )
  } else if (frame.network?.nodes.length) {
    w = 520
    h = 300
    content = <NetworkDiagram network={frame.network} frame={frame} />
  } else if (blocks.length) {
    const hasMath = mathIndex >= 0,
      sideBySide = hasMath && width >= 900,
      cols = Math.min(width >= 900 ? 8 : width < 650 ? 3 : 4, blocks.length),
      rows = Math.ceil(blocks.length / cols),
      arrayWidth = cols * 100 + 16,
      panelWidth = 300,
      panelGap = 50,
      panelX = sideBySide ? arrayWidth + panelGap : Math.max(0, (arrayWidth - panelWidth) / 2),
      panelY = sideBySide ? 220 : rows * 114 + 22,
      arrayX = sideBySide || !hasMath ? 0 : Math.max(0, (panelWidth - arrayWidth) / 2),
      compared = pair ? [Number(pair[1]), Number(pair[2])] : [],
      swap = decision.includes('Yes · swap')
    w = sideBySide ? arrayWidth + panelGap + panelWidth : hasMath ? Math.max(arrayWidth, panelWidth) : arrayWidth
    h = sideBySide ? Math.max(rows * 114, 380) : rows * 114 + (hasMath ? 172 : 0)
    content = (
      <>
        {blocks.map((b, i) => (
          <g
            key={i}
            data-course-block={i}
            role={editBlock ? 'button' : undefined}
            aria-label={editBlock ? 'Edit value at index ' + i : undefined}
            tabIndex={editBlock ? 0 : undefined}
            onKeyDown={
              editBlock
                ? (e) => {
                    if (e.key === 'Enter') {
                      e.stopPropagation()
                      editBlock(i)
                    }
                  }
                : undefined
            }
            onPointerDown={
              !editBlock && !moveBlock
                ? undefined
                : (e) => {
                    if (!e.isPrimary || e.button !== 0) return
                    e.stopPropagation()
                    const origin = [e.clientX, e.clientY]
                    drag(
                      e,
                      () => {},
                      (end) => {
                        if (Math.hypot(end.clientX - origin[0], end.clientY - origin[1]) < 7) {
                          if (!moveBlock) editBlock?.(i)
                          return
                        }
                        const target = document
                          .elementFromPoint(end.clientX, end.clientY)
                          ?.closest('[data-course-block]')
                        if (target) reorder?.(i, Number(target.getAttribute('data-course-block')))
                      },
                    )
                  }
            }
            transform={
              'translate(' + (arrayX + (i % cols) * 100 + 55) + ' ' + (Math.floor(i / cols) * 114 + 43) + ')'
            }
          >
            <Block
              w={72}
              h={62}
              angle={angle}
              tilt={tilt}
              flat={!depth}
              paint={
                compared.includes(i)
                  ? 'active'
                  : b.value === null
                    ? 'blank'
                    : previous && previous.cells[i] === cells[i]
                      ? 'plain'
                      : 'visited'
              }
              value={b.value}
            />
            <text y={54} fontSize={14} fill="#575852">
              {b.label}
            </text>
          </g>
        ))}
        {hasMath && pair && (
          <>
            <path
              d={
                'M ' + (arrayX + Number(pair[1]) * 100 + 91) + ' 35 Q ' +
                (arrayX + (Number(pair[1]) + Number(pair[2])) * 50 + 91) + ' 5 ' +
                (arrayX + Number(pair[2]) * 100 + 91) + ' 35 M ' +
                (arrayX + Number(pair[2]) * 100 + 82) + ' 27 L ' +
                (arrayX + Number(pair[2]) * 100 + 91) + ' 35 L ' +
                (arrayX + Number(pair[2]) * 100 + 80) + ' 40'
              }
              fill="none"
              stroke={swap ? '#cf2f2a' : '#1a5cbf'}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <g transform={'translate(' + panelX + ' ' + panelY + ')'}>
              <rect width={panelWidth} height="150" rx="10" fill="#fff" stroke="#dce0e6" />
              <path d="M0 10 Q0 0 10 0 H5 V150 H10 Q0 150 0 140 Z" fill={swap ? '#cf2f2a' : '#1a5cbf'} />
              <text x="18" y="24" textAnchor="start" fontSize="11" fontWeight="700" fill="#656662">
                {frame.instruction}
              </text>
              <text x="18" y="61" textAnchor="start" fontFamily="Caveat,cursive" fontSize="25" fontWeight="700" fill="#1d2740">
                {comparison}
              </text>
              <text x="18" y="98" textAnchor="start" fontFamily="Caveat,cursive" fontSize="25" fontWeight="700" fill={swap ? '#cf2f2a' : '#1a5cbf'}>
                {decision}
              </text>
              <text x="18" y="128" textAnchor="start" fontSize="12" fill="#656662">
                {cells[1]} · {frame.message}
              </text>
            </g>
          </>
        )}
      </>
    )
  } else {
    const branches = new Map<string, string[]>()
    const labels = new Map<string, string>()
    for (const row of cells) {
      const m = /^(root(?:\.\d+)*) \[(.*)\]$/.exec(row)
      if (!m) continue
      branches.set(m[1], [])
      labels.set(m[1], m[2] || '∅')
      const parent = m[1].slice(0, m[1].lastIndexOf('.'))
      branches.get(parent)?.push(m[1])
    }
    for (const row of cells) {
      const n = /^([^ ]+) · L (\S+) · R (\S+)(?: · height \d+)?$/.exec(row)
      const g = /^([A-Za-z0-9]+) → (.+)$/.exec(row)
      if (n)
        branches.set(
          n[1],
          [n[2], n[3]].filter((v) => v !== '∅'),
        )
      else if (
        g &&
        !row.includes(' · ') &&
        !['head', 'tail', 'front', 'rear', 'top', 'p'].includes(g[1])
      )
        branches.set(
          g[1],
          g[2].split(' → ').filter((v) => v !== '∅'),
        )
    }
    const kids = new Set([...branches.values()].flat()),
      root = [...branches.keys()].find((k) => !kids.has(k))
    if (root && [...kids].every((k) => branches.has(k))) {
      const points = new Map<string, [number, number]>()
      let next = 0,
        maxLevel = 0
      function place(node: string, level: number): number {
        const xs = (branches.get(node) ?? []).map((k) => place(k, level + 1))
        const x = xs.length ? (xs[0] + xs.at(-1)!) / 2 : next++ * 108 + 52
        points.set(node, [x, level * 78 + 32])
        maxLevel = Math.max(maxLevel, level)
        return x
      }
      place(root, 0)
      w = Math.max(108, next * 108)
      h = maxLevel * 78 + 70
      content = (
        <>
          {[...branches].flatMap(([parent, children]) =>
            children.map((child) => {
              const a = points.get(parent),
                b = points.get(child)
              return a && b ? (
                <line
                  key={parent + '-' + child}
                  x1={a[0]}
                  y1={a[1]}
                  x2={b[0]}
                  y2={b[1]}
                  stroke="#555750"
                  strokeWidth="2"
                />
              ) : null
            }),
          )}
          {[...points].map(([k, [x, y]]) => (
            <g key={k} transform={'translate(' + x + ' ' + y + ')'}>
              <rect
                x="-44"
                y="-20"
                width="88"
                height="40"
                rx="10"
                fill={k === root ? '#ffc4a3' : '#d8d7ff'}
                stroke="#33352e"
                strokeWidth="2"
              />
              <text y="5" fontSize={Math.min(17, 112 / Math.max(1, (labels.get(k) ?? k).length))}>
                {labels.get(k) ?? k}
              </text>
            </g>
          ))}
        </>
      )
    } else {
      const items = cells.length ? cells : ['∅'],
        cols = items.length > 6 && width > 640 ? 2 : 1
      const longest = Math.max(...items.map((s) => s.length)),
        cw = Math.min(650, Math.max(190, longest * 8.6 + 36))
      w = cols * cw
      h = Math.ceil(items.length / cols) * 48
      content = items.map((s, i) => (
        <g key={i} transform={'translate(' + (i % cols) * cw + ' ' + Math.floor(i / cols) * 48 + ')'}>
          <rect
            x="3"
            y="3"
            width={cw - 7}
            height="39"
            rx="6"
            fill={previous && !previous.cells.includes(s) ? '#fff0e6' : '#fff'}
            stroke="#c9cac4"
          />
          <text
            x="17"
            y="28"
            textAnchor="start"
            fontSize={Math.min(17, ((cw - 38) / Math.max(1, s.length)) * 1.6)}
            fill="#30322b"
          >
            {s}
          </text>
        </g>
      ))
    }
  }
  const caption = mathIndex >= 0
    ? []
    : [frame.instruction, frame.message].flatMap((value) => {
        const maxChars = Math.max(18, Math.floor((w - 28) / 7.2))
        const lines: string[] = []
        let line = ''
        for (const word of value.split(/\s+/)) {
          const next = line ? line + ' ' + word : word
          if (next.length > maxChars && line) {
            lines.push(line)
            line = word
          } else line = next
        }
        if (line) lines.push(line)
        return lines
      })
  const contentHeight = h
  if (caption.length) h += 12 + caption.length * 18
  const scale = Math.min(1.3, Math.max(95, width - 150) / w, Math.max(90, height - 160) / h)
  return (
    <g
      aria-label="Execution diagram"
      transform={'scale(' + scale + ') translate(' + -w / 2 + ' ' + -h / 2 + ')'}
      textAnchor="middle"
      fontFamily="Inter Variable,Arial,sans-serif"
    >
      {content}
      {caption.length > 0 && (
        <g transform={'translate(0 ' + (contentHeight + 8) + ')'}>
          <rect width={w} height={caption.length * 18 + 8} rx="7" fill="#fff" stroke="#dce0e6" />
          {caption.map((line, i) => (
            <text key={i} x="12" y={18 + i * 18} textAnchor="start" fontSize="13" fill={i === 0 ? '#1d2740' : '#656662'}>
              {line}
            </text>
          ))}
        </g>
      )}
    </g>
  )
}
