import { useNextTopic } from '../../../nextTopic'
import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'
import { DemoControlsShutter } from '../../../DemoControlsShutter'
import type { SlideMeta } from '../../../lessonPrimitives'

export function useClassSlides(
  sequence: (SlideMeta & { id: number })[],
  page: number,
  setPage: (n: number) => void,
  step: number,
  max: number,
  setSteps: Dispatch<SetStateAction<Record<number, number>>>,
  stop: () => void,
  modal: boolean,
) {
  const nextTopic = useNextTopic()
  const [boardZoom, onZoomChange] = useState(1)
  const [showVideo, show] = useState(false)
  const { id, n } = sequence[page]
  const hasInlineVideos = sequence.some((s) => /^Video\b/.test(s.n))
  const isFilmSlide = /^Video\b/.test(n)
  const autoFilm = !hasInlineVideos && (n === 'Program' || n === 'Time: code')
  const hasVideo = !hasInlineVideos && (id === 0 || autoFilm)
  function select(index: number) {
    stop()
    show(false)
    setPage(index)
  }
  function move(dir: number) {
    stop()
    if (showVideo) {
      show(false)
      if (dir > 0 && sequence[page + 1]) select(page + 1)
      else if (dir > 0) nextTopic?.()
    } else if (step + dir >= 0 && step + dir <= max) {
      setSteps((old) => ({ ...old, [id]: step + dir }))
    } else if (dir > 0 && autoFilm) show(true)
    else if (sequence[page + dir]) select(page + dir)
    else if (dir > 0) nextTopic?.()
  }
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (
        modal ||
        e.defaultPrevented ||
        (e.target as HTMLElement).closest('input,select,textarea,button,[contenteditable=true]')
      )
        return
      if (showVideo && e.key === 'Escape') {
        show(false)
        return
      }
      if (id < 0) return
      if ((showVideo || isFilmSlide) && e.key === ' ') return
      const dir = e.key === 'PageDown' || e.key === ' ' ? 1 : e.key === 'PageUp' ? -1 : 0
      if (dir) {
        e.preventDefault()
        move(dir)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return {
    boardZoom,
    showVideo,
    select,
    goNext: () => move(1),
    goBack: () => move(-1),
    hint: showVideo
      ? sequence[page + 1]
        ? 'Next: ' + sequence[page + 1].n
        : undefined
      : hasVideo && step === max
        ? 'Next: Video'
        : undefined,
    shutter: {
      boardZoom,
      onZoomChange,
      hasVideo,
      showVideo,
      onToggleVideo: () => {
        stop()
        show(!showVideo)
      },
    },
  }
}
export function DemoHeader({
  title,
  slides,
  slide,
  onSelectSlide,
  isFullscreen,
  onToggleFullscreen,
  controls,
}: {
  title: string
  slides: SlideMeta[]
  slide: number
  onSelectSlide: (i: number) => void
  isFullscreen: boolean
  onToggleFullscreen: () => void
  controls: ReturnType<typeof useClassSlides>['shutter']
}) {
  return (
    <>
      <div className="bt-head">
        <div className="bt-tabs" role="tablist" aria-label={title + ' slides'}>
          {slides.map((s, i) => (
            <button
              key={s.n}
              type="button"
              role="tab"
              className="bt-tab"
              aria-selected={slide === i}
              ref={(el) => {
                if (el && slide === i) el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
              }}
              aria-label={s.n}
              onClick={() => onSelectSlide(i)}
            >
              {i + 1}. {s.n}
            </button>
          ))}
        </div>
      </div>
      <DemoControlsShutter
        {...controls}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
      />
    </>
  )
}
