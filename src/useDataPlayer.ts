import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from './motion'
import { loadLessonVoice } from './course/tmc203/unit-1/lessonVoice'
import { duration, story } from './course/tmc203/unit-1/basic-terminology/dataStory'

const dataRecording = { lesson: 1, video: 1 }

export function englishVoice(voices: SpeechSynthesisVoice[]) {
  const en = voices.filter((v) => /^en([-_]|$)/i.test(v.lang))
  return en.find((v) => /^en[-_]IN$/i.test(v.lang)) ?? en.find((v) => v.localService) ?? en[0]
}

// The clock owns cue boundaries. Speech may extend a hold, never skip a visual.
export function useStoryPlayer<T extends { view: string; text: string }>(
  beats: readonly T[],
  getDuration: (beat: T) => number,
  startActive = true,
  recording?: { unit?: number; lesson: number; video: number },
) {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(startActive)
  const [voice, setVoice] = useState(startActive)
  const [unavailable, setUnavailable] = useState(false)
  const [speed, setSpeed] = useState(recording ? 1 : 1.1)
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
    let clip: HTMLAudioElement | undefined
    let utter: SpeechSynthesisUtterance | undefined
    function finish(failed = false) {
      if (!active || done) return
      done = true
      if (failed) clip?.pause()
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
      if (recording) {
        fallback = window.setTimeout(() => finish(true), 8000 + (2 * end) / speed)
        loadLessonVoice(recording.lesson, recording.unit).then((lesson) => {
          if (!active || done) return
          const cue = lesson?.[recording.video]?.[step + 1]
          if (!cue) return finish(true)
          const audio = new Audio('data:audio/mpeg;base64,' + cue[1])
          clip = audio
          audio.playbackRate = speed
          audio.onloadedmetadata = () => {
            if (active) audio.currentTime = audio.duration * (elapsed.current / end)
          }
          audio.onended = () => finish()
          audio.onerror = () => finish(true)
          void audio.play().catch(() => finish(true))
        })
      } else if (!synth || !window.SpeechSynthesisUtterance) finish(true)
      else {
        synth.addEventListener('voiceschanged', speak)
        wait = window.setTimeout(() => finish(true), 1300)
        speak()
      }
    }
    function tick(now: number) {
      if (!active) return
      const t = recording && !done
        ? clip?.duration ? Math.min(end, end * clip.currentTime / clip.duration) : elapsed.current
        : Math.min(end, elapsed.current + Math.max(0, Math.min(100, now - last)) * speed)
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
      if (clip) {
        clip.onloadedmetadata = clip.onended = clip.onerror = null
        clip.pause()
      }
      synth?.removeEventListener('voiceschanged', speak)
      if (utter && !done) synth.cancel()
    }
  }, [beat, beats.length, end, playing, recording, revision, speed, step, voice])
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
  return useStoryPlayer(story, duration, true, dataRecording)
}
