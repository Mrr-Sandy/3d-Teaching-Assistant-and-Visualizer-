import { useEffect, useRef } from 'react'

export function CheatSheetsBook({ unit = 1 }: { unit?: 1 | 2 }) {
  const iframeRef = useRef<HTMLIFrameElement>(null)

  const selectUnit = (targetUnit: 1 | 2) => {
    const doc = iframeRef.current?.contentDocument
    if (!doc) return
    const sel = doc.getElementById('unit') as HTMLSelectElement | null
    const val = String(targetUnit - 1)
    if (sel && sel.value !== val) {
      sel.value = val
      sel.dispatchEvent(new Event('change'))
    }
  }

  useEffect(() => {
    selectUnit(unit)
  }, [unit])

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 18,
        background: '#d5dedb',
      }}
    >
      <iframe
        data-board-book
        ref={iframeRef}
        key={unit}
        src={`/cheat-sheets.html#u${unit}`}
        title={`Data Structure cheat sheets — Unit ${unit}`}
        onLoad={() => selectUnit(unit)}
        style={{
          width: '100%',
          height: '100%',
          border: 0,
          display: 'block',
        }}
      />
    </div>
  )
}
