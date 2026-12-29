import { Block } from '../../Model'

export function ArrayCell({
  value,
  cls = '',
  size = 50,
  is3D = false,
  className = '',
  style,
}: {
  value: number | null
  cls?: string
  size?: number
  is3D?: boolean
  className?: string
  style?: React.CSSProperties
}) {
  const display = value === null ? '' : String(value)
  if (!is3D) {
    return (
      <div className={`bs-bx ${cls} ${className}`.trim()} style={style}>
        {display}
      </div>
    )
  }
  const paint =
    value === null
      ? 'blank'
      : cls.includes('r')
        ? 'active'
        : cls.includes('g')
          ? 'found'
          : cls.includes('b')
            ? 'visited'
            : 'plain'
  const pad = Math.round(size * 0.28)
  const vw = size + pad * 2
  const vh = size + pad * 2
  return (
    <div
      className={`bs-bx-3d ${className}`.trim()}
      style={{ width: size, height: size, ...style }}
    >
      <svg
        viewBox={`${-vw / 2} ${-vh / 2} ${vw} ${vh}`}
        width={vw}
        height={vh}
        style={{ position: 'absolute', left: -pad, top: -pad, overflow: 'visible', pointerEvents: 'none' }}
        textAnchor="middle"
        fontFamily="Inter Variable, Arial, sans-serif"
      >
        <Block
          w={size * 0.88}
          h={size * 0.84}
          angle={0.44}
          tilt={0.32}
          value={value}
          paint={paint}
        />
      </svg>
    </div>
  )
}
