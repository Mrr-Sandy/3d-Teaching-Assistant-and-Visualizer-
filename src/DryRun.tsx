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
  return width < 560 ? Math.max(0, width - 48) : Math.min(480, Math.round(width * 0.4))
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
  const avail = Math.max(80, w - (stacked ? 58 : 76))
  const base = clamp(
    Math.floor(avail / (0.63 * maxCols)),
    stacked ? 11 : 12,
    w > 440 ? 15 : 14,
  )
  const row = clamp(Math.floor((height - top - footer - 8) / lines.length), base + 12, base + 26)
  const rows = Math.max(1, Math.min(lines.length, Math.floor((height - top - footer) / row)))
  const max = lines.length - rows
  const first =
    manual?.frame === f
      ? clamp(manual.first, 0, max)
      : clamp(b.enabled ? Math.floor(f.pc / rows) * rows : 0, 0, max)
  const active = b.enabled ? f.pc : -1
  const y0 = top + Math.min(20, Math.max(6, (height - top - footer - rows * row) / 2))
  const context = b.enabled ? f.locals : 'Python · ' + names[b.op]
  const noteText = b.enabled && !stacked && f.code ? f.code : ''
  const localsMaxW = stacked ? w - 28 : Math.max(100, w - 210)
  const localsSize = clamp(localsMaxW / (context.length * 0.62), 10, base - 1)
  const localsLength = context.length * localsSize * 0.62 > localsMaxW ? localsMaxW : undefined
  const pointerColor = f.failed ? '#cf2f2a' : f.hit ? '#14754a' : '#d96b16'
  const highlightFill = f.hit ? '#d3ecdd' : f.failed ? '#fbdcd8' : '#fff3c4'
  function scroll(delta: number) {
    stop()
    setManual({ frame: f, first: clamp(first + delta, 0, max) })
  }
  const numX = stacked ? 42 : 48
  const codeX = stacked ? 52 : 60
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
      <rect width={w} height={height} fill="#fdfefe" fillOpacity=".98" />
      <path d={`M.5 0V${height}`} stroke="#c4cecc" strokeWidth="1.5" />
      {!stacked && (
        <>
          <rect x="16" y={Math.max(8, top / 2 - 12)} width="56" height="24" rx="6" fill="#1d2740" />
          <text
            x="44"
            y={Math.max(8, top / 2 - 12) + 16}
            textAnchor="middle"
            fill="#fff"
            fontSize="12"
            fontWeight="700"
          >
            Code
          </text>
          <text
            x="82"
            y={top / 2 + 5}
            fill="#1d2740"
            fontSize={w < 380 ? 13 : 14}
            fontWeight="650"
          >
            {names[b.op]}
          </text>
          <path d={`M14 ${top + 2}H${w - 14}`} stroke="#e4e8e6" />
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
            x="8"
            width={Math.max(0, w - 16)}
            height={row}
            rx="6"
            fill={highlightFill}
          />
          <path
            d={stacked ? 'M0 0h10 M6 -4l4 4-4 4' : 'M0 0h12 M7 -4.5l5 4.5-5 4.5'}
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
          const showNote = on && noteText && row >= base + 10
          const textY = showNote ? row * 0.4 + base * 0.3 : row / 2 + base * 0.33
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
                y={textY}
                fill={on ? pointerColor : '#90918c'}
                fontSize={base - 2}
              >
                {i + 1}
              </text>
              <text
                x={codeX}
                y={textY}
                fill="#1d2740"
                xmlSpace="preserve"
                style={{ whiteSpace: 'pre' }}
                textLength={length}
                lengthAdjust="spacingAndGlyphs"
              >
                <Source text={source} />
              </text>
              {showNote && (() => {
                const indent = source.match(/^ */)?.[0].length ?? 0
                const noteX = codeX + indent * base * 0.6
                const noteMax = Math.max(80, w - noteX - 16)
                return (
                  <text
                    x={noteX}
                    y={row * 0.8 + base * 0.16}
                    fontFamily="'Caveat', cursive"
                    fontSize={Math.min(20, Math.max(15, base + 4))}
                    fontWeight="600"
                    fill={f.hit ? '#14754a' : '#cf2f2a'}
                    textLength={noteText.length * 8.5 > noteMax ? noteMax : undefined}
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {noteText}
                  </text>
                )
              })()}
            </g>
          )
        })}
      </g>
      {footer > 0 && (
        <>
          <path d={`M14 ${height - footer}H${w - 14}`} stroke="#e4e8e6" />
          <text
            data-locals=""
            fontFamily={mono}
            x="14"
            y={height - footer / 2 + (short ? 4 : 5)}
            fill="#1a5cbf"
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
    <div className="code-scroll" style={{ top: stacked || compact ? 4 : 8 }}>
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
