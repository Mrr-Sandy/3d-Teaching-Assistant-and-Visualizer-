import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from './motion'
import { duration, story } from './course/tmc203/unit-1/basic-terminology/dataStory'

export function englishVoice(voices: SpeechSynthesisVoice[]) {
  const en = voices.filter((v) => /^en([-_]|$)/i.test(v.lang))
  return en.find((v) => /^en[-_]IN$/i.test(v.lang)) ?? en.find((v) => v.localService) ?? en[0]
}

// The clock owns cue boundaries. Speech may extend a hold, never skip a visual.
export function useStoryPlayer<T extends { view: string; text: string }>(
  beats: readonly T[],
  getDuration: (beat: T) => number,
  startActive = true,
) {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(startActive)
  const [voice, setVoice] = useState(startActive)
  const [unavailable, setUnavailable] = useState(false)
  const [speed, setSpeed] = useState(1.1)
  // A paused opening shows the same settled state as seeking back to cue zero.
  const [time, setTime] = useState(() => startActive ? 0 : getDuration(beats[0]))
  const elapsed = useRef(time)
  const [revision, restart] = useState(0)
  const reduced = useReducedMotion()
  const beat = beats[step]
  const end = getDuration(beat)
  const finished = beat.view === 'quiz' && !playing

  useEffect(() => {
    const hide = () => {
      if (document.hidden) setPlaying(false)
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
    }
  }, [])

  function go(index: number, run: boolean) {
    const next = Math.max(0, Math.min(beats.length - 1, index))
    elapsed.current = run ? 0 : getDuration(beats[next])
    setTime(elapsed.current)
    setStep(next)
    restart((n) => n + 1)
    setPlaying(run)
  }
  function toggle() {
    if (finished) go(0, true)
    else if (!playing && elapsed.current >= end) go(step, true)
    else setPlaying(!playing)
  }

  useEffect(() => {
    if (!playing) return
    let active = true,
      frame = 0,
      last = performance.now(),
      done = !voice
    let fallback = 0,
      wait = 0
    const synth = window.speechSynthesis
    let utter: SpeechSynthesisUtterance | undefined
    function finish(failed = false) {
      if (!active || done) return
      done = true
      clearTimeout(fallback)
      setUnavailable(failed)
      if (failed && utter) synth.cancel()
    }
    function speak() {
      if (!active || done || utter) return
      const selected = englishVoice(synth.getVoices())
      if (!selected) return
      clearTimeout(wait)
      const speech = new SpeechSynthesisUtterance(beat.text)
      utter = speech
      speech.lang = selected.lang
      speech.voice = selected
      speech.rate = 0.96 * speed
      speech.onend = () => finish()
      speech.onerror = () => finish(true)
      fallback = window.setTimeout(() => finish(true), Math.max(16000, (3 * end) / speed))
      try {
        synth.speak(speech)
      } catch {
        finish(true)
      }
    }
    if (voice) {
      setUnavailable(false)
      if (!synth || !window.SpeechSynthesisUtterance) finish(true)
      else {
        synth.addEventListener('voiceschanged', speak)
        wait = window.setTimeout(() => finish(true), 1300)
        speak()
      }
    }
    function tick(now: number) {
      if (!active) return
      const t = Math.min(end, elapsed.current + Math.max(0, Math.min(100, now - last)) * speed)
      last = now
      elapsed.current = t
      setTime(t)
      if (t >= end && done) {
        if (step === beats.length - 1) setPlaying(false)
        else go(step + 1, true)
      } else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      active = false
      cancelAnimationFrame(frame)
      clearTimeout(wait)
      clearTimeout(fallback)
      synth?.removeEventListener('voiceschanged', speak)
      if (utter && !done) synth.cancel()
    }
  }, [beat, beats.length, end, playing, revision, speed, step, voice])
  return {
    step,
    beat,
    playing,
    voice,
    unavailable,
    speed,
    setSpeed,
    setVoice,
    finished,
    time: reduced ? end : time,
    go,
    toggle,
  }
}

export function useDataPlayer() {
  return useStoryPlayer(story, duration)
}
