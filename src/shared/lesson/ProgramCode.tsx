import { useLayoutEffect, useRef } from 'react'
import './programCode.css'

export function ProgramCode({ code }: { code: string }) {
  const frame = useRef<HTMLDivElement>(null)
  const listing = useRef<HTMLPreElement>(null)

  useLayoutEffect(() => {
    const box = frame.current!
    const pre = listing.current!

    function fit() {
      const height = box.clientHeight
      if (!height || !box.clientWidth) return

      // Measure the actual wrapped C source. CSS columns keep selection and
      // reading order intact, including blank lines and indentation.
      let bestSize = 0
      let bestColumns = 1
      for (let columns = 1; columns <= 4; columns++) {
        pre.style.columnCount = String(columns)
        let low = bestSize + 1
        let high = 22
        while (low <= high) {
          const size = Math.floor((low + high) / 2)
          pre.style.fontSize = size + 'px'
          if (pre.offsetHeight <= height && pre.scrollWidth <= box.clientWidth) {
            bestSize = size
            bestColumns = columns
            low = size + 1
          } else {
            high = size - 1
          }
        }
        if (bestSize === 22) break
      }
      pre.style.columnCount = String(bestColumns)
      pre.style.fontSize = Math.max(1, bestSize) + 'px'
    }

    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [code])

  return (
    <div ref={frame} className="program-frame" data-no-board-tap>
      <pre ref={listing}>{code}</pre>
    </div>
  )
}
