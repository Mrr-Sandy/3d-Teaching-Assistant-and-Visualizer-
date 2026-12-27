import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { mix, phase } from './geometry'

export function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)'
  const [reduced, set] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(query).matches)
  useEffect(() => {
    if (typeof matchMedia === 'undefined') return
    const m = matchMedia(query)
    const update = () => set(m.matches)
    update()
    m.addEventListener('change', update)
    return () => m.removeEventListener('change', update)
  }, [])
  return reduced
}

// For manual targets only. A narrated scene supplies its own time instead.
export function useMotion(target: number, ms = 560) {
  const reduced = useReducedMotion()
  const current = useRef(target)
  const [value, set] = useState(target)
  useLayoutEffect(() => {
    const origin = current.current
    if (reduced || ms <= 0 || origin === target) {
      current.current = target
      set(target)
      return
    }
    let frame = 0
    const start = performance.now()
    function tick(now: number) {
      const p = phase(now - start, 0, ms)
      current.current = mix(origin, target, p)
      set(current.current)
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, ms, reduced])
  return value
}
