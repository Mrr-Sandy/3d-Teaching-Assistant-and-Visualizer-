import { useEffect, type Dispatch, type SetStateAction } from 'react'

type Setter<T> = Dispatch<SetStateAction<T>>

interface SlideNavigation {
  auto: boolean
  isRun: boolean
  step: number
  slideMax: number
  slideIdx: number
  slideCount: number
  showVideo: boolean
  hasVideo: boolean
  setAuto: Setter<boolean>
  setStep: Setter<number>
  setShowVideo: Setter<boolean>
  setSlideIdx: Setter<number>
  nextTopic?: () => void
}

// For lessons with a single step counter and a video at the end of a slide.
export function useLessonNavigation({
  auto, isRun, step, slideMax, slideIdx, slideCount, showVideo, hasVideo,
  setAuto, setStep, setShowVideo, setSlideIdx, nextTopic,
}: SlideNavigation) {
  useEffect(() => {
    if (!auto || !isRun) return
    if (step >= slideMax) {
      setAuto(false)
      return
    }
    const id = window.setTimeout(() => setStep((s) => Math.min(slideMax, s + 1)), 2200)
    return () => window.clearTimeout(id)
  }, [auto, isRun, step, slideMax, setAuto, setStep])

  const goNext = () => {
    setAuto(false)
    if (!showVideo && step < slideMax) setStep((s) => s + 1)
    else if (hasVideo && !showVideo) setShowVideo(true)
    else if (slideIdx < slideCount - 1) {
      setShowVideo(false)
      setSlideIdx((i) => i + 1)
    } else nextTopic?.()
  }

  const goBack = () => {
    setAuto(false)
    if (showVideo) setShowVideo(false)
    else if (step > 0) setStep((s) => s - 1)
    else if (slideIdx > 0) {
      setShowVideo(false)
      setSlideIdx((i) => i - 1)
    }
  }

  return { goNext, goBack }
}
