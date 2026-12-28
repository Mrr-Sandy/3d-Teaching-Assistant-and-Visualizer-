import { useEffect, useRef, useState } from 'react'

export function useVideoControls(playing: boolean) {
  const [idle, setIdle] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  function reveal() {
    window.clearTimeout(timer.current)
    setIdle(false)
    if (playing) timer.current = window.setTimeout(() => setIdle(true), 1800)
  }

  useEffect(() => {
    reveal()
    return () => window.clearTimeout(timer.current)
  }, [playing])

  return {
    'data-idle': playing && idle,
    onPointerMove: reveal,
    onPointerDown: reveal,
    onFocus: reveal,
    onKeyDownCapture: reveal,
  }
}
