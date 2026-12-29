export type Edge = { id: string; weight?: number }
export type Picture = {
  points: Record<string, number[]>
  edges: Edge[]
  labels?: Record<string, string>
  directed?: boolean
}
export type Frame = {
  view: string
  text: string
  title: string
  picture: Picture
  focus?: string
  path?: string[]
  kept?: string[]
  marked?: string
  reject?: boolean
  code?: string
  note?: string
  table?: string[][]
  cell?: [number, number]
}
export type Film = {
  name: string
  question: string
  options: [string, string][]
  answer: number
  input: string
  initial: string
  change: string
  exit: string
  reason: string
  preview?: Partial<Frame>
  run: (value: string) => Frame[]
}
export const cue = (picture: Picture, title: string, text: string, state: Partial<Frame> = {}): Frame =>
  ({picture, title, text, view: 'lesson', ...state})
export function numberInput(value: string, max = 30) {
  if (!/^\d{1,2}$/.test(value) || +value < 1 || +value > max)
    throw Error('Enter a whole number from 1 to ' + max + '.')
  return +value
}
export const show = (n: number) => Number.isFinite(n) ? String(n) : '∞'
export const roads = (s: string): Edge[] => s.split(' ').map(token => ({
  id: token.slice(0,2), weight: token.length > 2 ? Number(token.slice(2)) : undefined
}))
export const cities = {A:[65,145], B:[205,43], C:[205,247], D:[395,43], E:[490,225]}
export const five = (ac:number): Picture => ({
  points:cities, edges:roads('AB2 AC'+ac+' BC1 BD4 CD5 CE7 DE6')
})
