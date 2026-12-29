import type { Snapshot } from './course/tmc203/unit-1'
export type Emit = ((instruction: string, message: string, ...cells: string[]) => void) & {
  network?: (value: NonNullable<Snapshot['network']>) => void
}
export interface LessonDefinition {
  title: string
  explanation: string
  cost: string
  hint: string
  example: string
  alternate: string
  modes: string[]
  run: (source: string, mode: string, emit: Emit) => void
}
export function lesson(
  title: string,
  explanation: string,
  cost: string,
  hint: string,
  example: string,
  alternate: string,
  modes: string[],
  run: LessonDefinition['run'],
): LessonDefinition {
  return { title, explanation, cost, hint, example, alternate, modes, run }
}
export function execute(def: LessonDefinition, source: string, mode = def.modes[0] ?? ''): Snapshot[] {
  if (source.length > 400) throw Error('Use at most 400 characters.')
  const frames: Snapshot[] = []
  let network: Snapshot['network']
  const emit: Emit = (instruction, message, ...cells) => {
    frames.push({ instruction, message, cells, ...(network ? { network } : {}) })
  }
  emit.network = (value) => {
    network = value
  }
  def.run(source, mode, emit)
  return frames
}
export function numberToken(s: string) {
  if (!/^-?\d+$/.test(s) || Math.abs(Number(s)) > 999) throw Error('Use integers from −999 to 999.')
  return Number(s)
}
export function tokens(s: string) {
  return s.trim() ? s.trim().split(/[\s,]+/) : []
}
export function values(s: string) {
  const ns = tokens(s).map(numberToken)
  if (ns.length > 24) throw Error('Use at most 24 values.')
  return ns
}
export function show(a: (number | string)[]) {
  return a.length ? a.join(' → ') : '∅'
}
