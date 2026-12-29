import { useLayoutEffect, useRef, type ReactNode } from 'react'

export function VideoStage({ children, toggle }: { children: ReactNode; toggle: () => void }) {
  const frame = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const box = frame.current!
    const content = stage.current!
    // Measure the unscaled artwork so resizing cannot feed back into layout.
    const fit = () => {
      const scale = Math.min(1, (box.clientHeight - parseFloat(getComputedStyle(box).paddingBottom)) / Math.max(1, content.offsetHeight),
        box.clientWidth / Math.max(1, content.scrollWidth))
      content.style.transform = 'scale(' + scale + ')'
    }
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    observer.observe(content)
    fit()
    return () => observer.disconnect()
  }, [])

  return (
    <div
      className="dv-frame"
      ref={frame}
      title="Click to play or pause"
      onClick={(event) => {
        if ((event.target as Element).closest('button, input, select, a, [role="button"], [role="slider"]')) return
        event.stopPropagation()
        toggle()
      }}
    >
      <div className="dv-stage" ref={stage}>{children}</div>
    </div>
  )
}
