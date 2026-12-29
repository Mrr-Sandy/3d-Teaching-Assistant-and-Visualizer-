import type { useStoryPlayer } from '../../useDataPlayer'
import { VideoTransport } from '../../VideoTransport'

export function StoryControls({
  player,
  story,
  chapters,
  beat,
}: {
  player: ReturnType<typeof useStoryPlayer>
  story: readonly { chapter: string }[]
  chapters: readonly string[]
  beat: { chapter: string; question: string }
}) {
  return (
    <>
      <VideoTransport player={player} count={story.length} label={beat.question} />
      <div className="dv-chapters" role="group" aria-label="Video chapters">
        {chapters.map((chapter) => (
          <button
            key={chapter}
            aria-pressed={chapter === beat.chapter}
            onClick={() => player.go(story.findIndex((cue) => cue.chapter === chapter), player.playing)}
          >
            {chapter}
          </button>
        ))}
      </div>
    </>
  )
}
