import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import type { useStoryPlayer } from './useDataPlayer'

export function VideoTransport({
  player: p,
  count,
  label,
}: {
  player: ReturnType<typeof useStoryPlayer>
  count: number
  label: string
}) {
  const { playing, step, go } = p
  const previous = () => go(step - 1, false)
  const next = () => go(step + 1, false)
  return (
    <div className="dv-controls">
      <button
        className="dv-play"
        aria-label={playing ? 'Pause video' : p.finished ? 'Replay video' : 'Play video'}
        onClick={p.toggle}
      >
        {playing ? <Pause /> : p.finished ? <RotateCcw /> : <Play />}
        {playing ? 'Pause' : p.finished ? 'Replay' : 'Play'}
      </button>
      <button aria-label="Previous cue" title="Previous cue" disabled={!step} onClick={previous}>
        <ChevronLeft />
      </button>
      <button aria-label="Next cue" title="Next cue" disabled={step === count - 1} onClick={next}>
        <ChevronRight />
      </button>
      <input
        type="range"
        aria-label="Video timeline"
        aria-valuetext={step + 1 + ' of ' + count + ' · ' + label}
        min={0}
        max={count - 1}
        value={step}
        onChange={(e) => go(Number(e.target.value), false)}
      />
      <button title="Replay from start" aria-label="Replay from start" onClick={() => go(0, true)}>
        <RotateCcw />
      </button>
      <button
        title={p.voice ? 'Mute narration' : 'Enable English narration'}
        aria-label="English voice"
        aria-pressed={p.voice}
        onClick={() => p.setVoice(!p.voice)}
      >
        {p.voice && !p.unavailable ? <Volume2 /> : <VolumeX />}
        <span>{!p.voice ? 'Muted' : p.unavailable ? 'No voice' : 'Voice'}</span>
      </button>
      <select
        aria-label="Video speed"
        value={p.speed}
        onChange={(e) => p.setSpeed(Number(e.target.value))}
      >
        {[0.5, 1, 1.1, 1.5, 2].map((n) => (
          <option key={n} value={n}>
            {n}×
          </option>
        ))}
      </select>
    </div>
  )
}
