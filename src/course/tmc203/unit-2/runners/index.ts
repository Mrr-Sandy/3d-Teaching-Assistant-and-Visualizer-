import type { AstNode, AstValue } from '../astRender'
import type { TopicRunnerSet } from '../u2Engine'
import board01 from '../board-data/01.json'
import board02 from '../board-data/02.json'
import board03 from '../board-data/03.json'
import board04 from '../board-data/04.json'
import board05 from '../board-data/05.json'
import board06 from '../board-data/06.json'
import board07 from '../board-data/07.json'
import { RUNNERS_PART1 } from './part1'
import { RUNNERS_PART2 } from './part2'

export type CompiledStaticSlide = {
  kind: 'static'
  name: string
  hints: string[]
  order: number[]
  states: AstValue[]
}

export type CompiledSeeSlide = {
  kind: 'see'
  name: string
  hints: string[]
  cues: {
    question: string
    line: AstValue
    figure: AstNode
    wait: number
  }[]
  quiz: {
    question: string
    figure: AstNode
    options: string[]
    answer: string
    why: string
    hint: string
  }
}

export type CompiledRunSlide = {
  kind: 'run'
  name: string
  hints: string[]
  defaultVal: string
}

export type CompiledPlaySlide = {
  kind: 'play'
  name: string
  hints: string[]
}

export type CompiledProgramSlide = {
  kind: 'program'
  name: string
  hints: string[]
  program: string
  output: string
  order: number[]
  states: AstValue[]
}

export type CompiledVideoSlide = {
  kind: 'video'
  name: string
  videoKey: 'operations' | 'recursion' | 'search' | 'insert' | 'delete' | 'count' | 'height' | 'timeCode' | 'timeMath' | 'program' | 'idea' | 'words' | 'level' | 'store' | 'time' | 'program'
  hints: string[]
}

export type CompiledSlide =
  | CompiledStaticSlide
  | CompiledSeeSlide
  | CompiledRunSlide
  | CompiledPlaySlide
  | CompiledProgramSlide
  | CompiledVideoSlide

export type CompiledTopic = {
  id: string
  title: string
  shortTitle?: string
  paths: string[]
  slides: CompiledSlide[]
}

export const UNIT2_BOARDS: Record<number, CompiledTopic> = {
  200: board01 as CompiledTopic,
  201: board02 as CompiledTopic,
  202: board03 as CompiledTopic,
  203: board04 as CompiledTopic,
  204: board05 as CompiledTopic,
  205: board06 as CompiledTopic,
  206: board07 as CompiledTopic,
}

export function getTopicRunners(lessonId: number): TopicRunnerSet | null {
  const mk = RUNNERS_PART1[lessonId] || RUNNERS_PART2[lessonId]
  return mk ? mk() : null
}
