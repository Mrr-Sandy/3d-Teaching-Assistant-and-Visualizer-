import { useMemo, type ReactNode } from 'react'
import { StoryControls } from '../../../../shared/video/StoryControls'
import { useStoryPlayer } from '../../../../useDataPlayer'
import { useVideoControls } from '../../../../useVideoControls'
import { VideoStage } from '../../../../VideoStage'
import '../../../../dataVideo.css'
import { durationFor, type GtVideoBeat } from './generalTreesVideoStories'

export function TreeVideoShell<V extends string>({
  label,
  subLabel,
  ariaLabel,
  story,
  chapters,
  lesson = 1,
  video,
  renderScene,
}: {
  lesson?: number
  video: number
  label: string
  subLabel: string
  ariaLabel: string
  story: readonly GtVideoBeat<V>[]
  chapters: readonly string[]
  renderScene: (opts: {
    beat: GtVideoBeat<V>
    t: number
    playing: boolean
    pause: () => void
  }) => ReactNode
}) {
  const recording = useMemo(() => ({ unit: 2, lesson, video }), [lesson, video])
  const p = useStoryPlayer(story, durationFor, true, recording)
  const { beat, step, time: t, playing, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)
  const pause = () => {
    if (playing) p.toggle()
  }

  return (
    <div
      className="dv"
      {...useVideoControls(playing)}
      role="region"
      aria-label={ariaLabel}
      lang="en"
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).closest('input,select')) return
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          if (e.key === 'ArrowLeft') previous()
          else next()
        }
      }}
    >
      <VideoStage toggle={p.toggle}>
        <div className="dv-top">
          <span className="dv-label">
            {label} <span> / {subLabel}</span>
          </span>
        </div>
        <h2>{beat.question}</h2>
        <div className="dv-scene">{renderScene({ beat, t, playing, pause })}</div>
      </VideoStage>
      <StoryControls player={p} story={story} chapters={chapters} beat={beat} />
    </div>
  )
}
