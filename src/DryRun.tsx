import { useState, useMemo } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import type { Board } from './session'
import type { Frame } from './algorithms'
import { clamp, names } from './catalog'
import { programFor } from './programs'

const mono = 'Consolas, "Liberation Mono", monospace'
const keywords = /\b(for|in|while|if|else|return|not|is|and|raise|break|None|True|False)\b/
function Source({ text }: { text: string }) {
  return (
    <>
      {text.split(keywords).map((part, i) => (
        <tspan key={i} fill={i % 2 ? '#7540a7' : undefined} fontWeight={i % 2 ? 600 : undefined}>
          {part}
        </tspan>
      ))}
    </>
  )
}
export function codeWidth(width: number) {
  return width < 560 ? Math.max(0, width - 48) : Math.min(620, Math.round(width * 0.46))
}
// Keep the code in the exported SVG under the handwriting layer. The viewport
// follows the selected frame, including backward seeks and keyboard stepping.
export function useDryRun(
  b: Board,
  f: Frame,
  width: number,
  height: number,
  pad: boolean,
  stop: () => void,
) {
  const visible = pad && b.model !== 'Notes' && (b.enabled ? b.showCode !== false : !!b.reference)
  const lines = useMemo(() => programFor(b), [b.model, b.op, b.variant])
  const [manual, setManual] = useState<{ frame: Frame; first: number }>()
  const stacked = width < 560
  const w = codeWidth(width),
    left = width - w
  const short = height < 115
  const compact = height < 175
  const top = stacked ? (short ? 36 : 42) : short ? 26 : compact ? 32 : 43,
    footer = height < 88 ? 0 : short ? 24 : compact ? 30 : 42
  const maxCols = Math.max(...lines.map((l) => l.source.length))
  const avail = Math.max(80, w - (stacked ? 58 : 72))
  const base = clamp(
    Math.floor(avail / (0.61 * maxCols)),
    stacked ? 11 : 12,
    w > 520 ? 19 : 16,
  )
  const row = clamp(Math.floor((height - top - footer - 4) / lines.length), base + 5, base + 11)
  const rows = Math.max(1, Math.min(lines.length, Math.floor((height - top - footer) / row)))
  const max = lines.length - rows
  const first =
    manual?.frame === f
      ? clamp(manual.first, 0, max)
      : clamp(b.enabled ? Math.floor(f.pc / rows) * rows : 0, 0, max)
  const active = b.enabled ? f.pc : -1
  const y0 = top + Math.min(9, Math.max(0, (height - top - footer - rows * row) / 2))
  const context = b.enabled ? f.locals : 'Python · ' + names[b.op]
  const localsSize = clamp((w - 28) / (context.length * 0.61), 10, base - 1)
  const localsLength = context.length * localsSize * 0.61 > w - 28 ? w - 28 : undefined
  const pointerColor = f.failed ? '#c6332c' : f.hit ? '#168654' : '#e75920'
  function scroll(delta: number) {
    stop()
    setManual({ frame: f, first: clamp(first + delta, 0, max) })
  }
  const numX = stacked ? 42 : 50
  const codeX = stacked ? 52 : 64
  const pane = visible && (
    <svg
      x={left}
      y={0}
      width={w}
      height={height}
      textAnchor="start"
      pointerEvents="none"
      aria-label="Algorithm dry run"
      data-dry-run=""
    >
      <rect width={w} height={height} fill="#fff" fillOpacity=".98" />
      <path d={`M.5 0V${height}`} stroke="#dcddd8" />
      {!stacked && (
        <>
          <g
            transform={`translate(16 ${top / 2 - 6})`}
            stroke="#646665"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          >
            <path d="M5 1 0 6l5 5 M13 1l5 5-5 5 M11 -1 7 13" />
          </g>
          <text
            x="44"
            y={top / 2 + 6}
            fill="#373936"
            fontSize={w < 400 ? 13 : 14}
            fontWeight="620"
          >
            {names[b.op]}
          </text>
          {w > 365 && (
            <text
              x={w - (max ? 94 : 18)}
              textAnchor="end"
              y={top / 2 + 6}
              fill="#747570"
              fontSize="12"
            >
              Python
            </text>
          )}
        </>
      )}
      {stacked && <path d={`M10 ${top - 2}H${w - 10}`} stroke="#ecece8" />}
      {active >= first && active < first + rows && (
        <g
          data-execution-arrow=""
          style={{
            transform: `translateY(${y0 + (active - first) * row}px)`,
            transition: 'transform .16s ease-out',
          }}
        >
          <rect
            x="6"
            width={Math.max(0, w - 12)}
            height={row}
            rx="5"
            fill={f.hit ? '#e1f6eb' : f.failed ? '#ffeded' : '#fff0e4'}
          />
          <path
            d={stacked ? 'M0 0h10 M6 -4l4 4-4 4' : 'M0 0h13 M8 -5l5 5-5 5'}
            transform={`translate(${stacked ? 12 : 16} ${row / 2})`}
            stroke={pointerColor}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={stacked ? '2' : '2.3'}
          />
        </g>
      )}
      <g fontFamily={mono} fontSize={base}>
        {lines.slice(first, first + rows).map(({ id, source }, j) => {
          const i = first + j,
            on = i === active
          const length = source.length * base * 0.61 > avail ? avail : undefined
          return (
            <g
              key={id}
              data-statement={id}
              aria-current={on ? 'step' : undefined}
              transform={`translate(0 ${y0 + j * row})`}
            >
              <text
                textAnchor="end"
                x={numX}
                y={row / 2 + base * 0.33}
                fill={on ? pointerColor : '#90918c'}
                fontSize={base - 2}
              >
                {i + 1}
              </text>
              <text
                x={codeX}
                y={row / 2 + base * 0.33}
                fill="#262e37"
                xmlSpace="preserve"
                style={{ whiteSpace: 'pre' }}
                textLength={length}
                lengthAdjust="spacingAndGlyphs"
              >
                <Source text={source} />
              </text>
            </g>
          )
        })}
      </g>
      {footer > 0 && (
        <>
          <path d={`M14 ${height - footer}H${w - 14}`} stroke="#e7e7e3" />
          <text
            data-locals=""
            fontFamily={mono}
            x="14"
            y={height - footer / 2 + (short ? 4 : 5)}
            fill="#384982"
            fontWeight="600"
            fontSize={localsSize}
            xmlSpace="preserve"
            style={{ whiteSpace: 'pre' }}
            textLength={localsLength}
            lengthAdjust="spacingAndGlyphs"
          >
            {context}
          </text>
        </>
      )}
    </svg>
  )
  const controls = visible && max > 0 && (
    <div className="code-scroll" style={{ top: stacked || compact ? 4 : 6 }}>
      <button title="Earlier code lines" disabled={first === 0} onClick={() => scroll(-1)}>
        <ChevronUp />
      </button>
      <button title="Later code lines" disabled={first === max} onClick={() => scroll(1)}>
        <ChevronDown />
      </button>
    </div>
  )
  return { pane, controls, visible, left, stacked }
}
