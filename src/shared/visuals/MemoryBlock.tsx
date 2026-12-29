const dimensions = {
  large: { w: 98, h: 66, d: 14, strokeWidth: 1.8, baseline: 7, smallFont: 19, font: 24 },
  small: { w: 78, h: 54, d: 11, strokeWidth: 1.7, baseline: 6, smallFont: 17, font: 21 },
}

export function MemoryBlock({
  size,
  x,
  y,
  value,
  topFill,
  sideFill,
  frontFill,
  stroke,
  textColor,
  selected = false,
}: {
  size: 'large' | 'small'
  x: number
  y: number
  value?: string | number
  topFill: string
  sideFill: string
  frontFill: string
  stroke: string
  textColor: string
  selected?: boolean
}) {
  const { w, h, d, strokeWidth, baseline, smallFont, font } = dimensions[size]
  const sw = selected ? 2.4 : strokeWidth
  return (
    <g>
      <polygon
        points={`${x},${y} ${x + d},${y - d * 0.7} ${x + w + d},${y - d * 0.7} ${x + w},${y}`}
        fill={topFill}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <polygon
        points={`${x + w},${y} ${x + w + d},${y - d * 0.7} ${x + w + d},${y + h - d * 0.7} ${x + w},${y + h}`}
        fill={sideFill}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect x={x} y={y} width={w} height={h} rx={3} fill={frontFill} stroke={stroke} strokeWidth={sw} />
      {value !== undefined && (
        <text
          x={x + w / 2}
          y={y + h / 2 + baseline}
          textAnchor="middle"
          fontSize={String(value).length >= 4 ? smallFont : font}
          fontWeight="800"
          fill={textColor}
        >
          {value}
        </text>
      )}
    </g>
  )
}
