import { createElement, useLayoutEffect, useRef, type ReactNode } from 'react'
import type { LFrame } from '../../../lessonPrimitives'
import { FilmBoard } from './FilmBoard'
import type { FilmSpec } from './filmEngine'
import './unit1Board.css'

export type SourceSlide = {
  narration?: string[]
  frames?: { say: string; calc: string; figure?: unknown; lines: string[] }[]
  program?: string
  output?: string
  name: string
  hints: string[]
  states?: unknown[]
  order?: number[]
  input?: string
  notes?: { say: string; calc: string }[]
  cls?: string
  full?: boolean
  defaultVal?: string
  ask?: { label: string; value: string; help: string }
  film?: FilmSpec
}
export type SourceLesson = {
  paths: string[]
  filmConfig?: {
    fr: { x: number; y: number; r: number; b: number; n: number }
    defaultVb: [number, number, number, number]
  }
  slides: SourceSlide[]
}

export function sections(source: SourceLesson) {
  return source.slides.map((s) => ({ n: s.name, max: s.order ? s.order.length - 1 : 0 }))
}

// The HTML groups a few adjacent instructions in one teaching step.
// Retain the simulator's final state and union of executed lines for each group.
export function lessonFrames<T extends { hot: number[]; say: string; calc: string; opIdx: number }>(
  section: SourceSlide,
  input: string,
  frames: T[],
  join: (frame: T, previous: T) => boolean = () => false,
) {
  if (section.input !== input || !section.notes) return frames
  const grouped: T[] = []
  for (const frame of frames) {
    const previous = grouped.at(-1)
    if (previous && previous.opIdx === frame.opIdx && join(frame, previous)) {
      grouped.pop()
      grouped.push({ ...frame, hot: [...new Set([...previous.hot, ...frame.hot])] })
    } else grouped.push(frame)
  }
  if (grouped.length !== section.notes.length - 1) return frames
  return grouped.map((frame, i) => ({ ...frame, ...section.notes![i + 1] }))
}

export function traceHint(
  source: SourceLesson,
  slide: number,
  step: number,
  sim?: { frames: LFrame[]; parsed: { raw: string }[] } | null,
) {
  const frame = sim?.frames[step]
  return nextHint(
    source,
    slide,
    step,
    frame && frame.opIdx !== sim?.frames[step - 1]?.opIdx ? sim?.parsed[frame.opIdx].raw : undefined,
  )
}

export function nextHint(source: SourceLesson, slide: number, step: number, command?: string) {
  const section = source.slides[slide]
  const hint = section.input ? command || 'next line of code' : section.hints[step]
  return 'Next: ' + (hint || 'next step')
}

// Only compiled lesson data from scripts/unit1-board.mjs enters this renderer.
// Edited operations stay in the live simulators.
export function UnitBoard({
  source,
  slide,
  step,
  diagram,
  lessonNo,
  onAsk,
}: {
  diagram?: unknown
  source: SourceLesson
  slide: number
  step: number
  lessonNo?: number
  onAsk?: () => void
}) {
  const panel = useRef<HTMLDivElement>(null)
  const section = source.slides[slide]
  const state = diagram ?? section?.states?.[section.order?.[step] ?? step]
  useLayoutEffect(() => {
    const el = panel.current
    const stage = el?.parentElement
    if (!el || !stage) return
    if (section?.film || section?.cls === 'paper') {
      el.style.fontSize = ''
      return
    }
    const size = () => {
      const style = getComputedStyle(stage)
      const extra = Array.from(stage.children)
        .filter((c) => c !== el)
        .reduce((sum, c) => sum + c.getBoundingClientRect().height, 0)
      const available =
        stage.clientHeight -
        extra -
        parseFloat(style.paddingBlockStart) -
        parseFloat(style.paddingBlockEnd)
      el.style.fontSize = ''
      const initial = parseFloat(getComputedStyle(el).fontSize)
      for (let i = 0; i < 5 && el.offsetHeight > available; i++) {
        const font = Math.max(18, initial * Math.pow(0.93, i + 1))
        el.style.fontSize = font + 'px'
      }
    }
    size()
    const observer = new ResizeObserver(size)
    observer.observe(stage)
    document.fonts.ready.then(() => {
      if (el.isConnected) size()
    })
    return () => observer.disconnect()
  }, [section?.cls, section?.film, state, step])
  if (!diagram && section?.film) {
    return (
      <div className="unit-board unit-board-film" ref={panel} data-section={section.name}>
        <FilmBoard film={section.film} lessonNo={lessonNo} />
      </div>
    )
  }
  if (!state && section?.input) return <TraceLog step={step} />
  if (!state) return null
  function draw(value: unknown, key: number): ReactNode {
    if (typeof value === 'string') return value
    const [tag, attrs, ...children] = value as [string, Record<string, string | number>, ...unknown[]]
    const props = { ...attrs, key }
    if (typeof attrs.d === 'number') Object.assign(props, { d: source.paths[attrs.d] })
    if (tag === 'button' && 'data-ask' in attrs && onAsk) {
      Object.assign(props, { type: 'button', onClick: onAsk })
    }
    if ('data-s' in attrs) {
      const reveal = Number(attrs['data-s'])
      Object.assign(props, {
        className: [attrs.className, reveal > step ? 'waiting' : reveal === step ? 'written' : ''].join(
          ' ',
        ),
      })
    }
    if (tag === 'svg') Object.assign(props, { key: (section.order?.[step] ?? step) + '-' + key })
    return createElement(tag, props, ...children.map(draw))
  }
  return (
    <div className="unit-board" ref={panel} data-section={section.name}>
      {draw(state, 0)}
    </div>
  )
}

// Keep the last completed operation visible when a trace advances or rewinds.
function TraceLog({ step }: { step: number }) {
  const anchor = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const log = anchor.current?.parentElement?.querySelector('.bt-log')
    if (log) log.scrollTop = log.scrollHeight
  }, [step])
  return <span hidden ref={anchor} />
}
