export type SlideMeta = { n: string; max: number }
export type CellCls = '' | 'g' | 'r' | 'b' | 'y'
export type SayTone = '' | 'red' | 'blu' | 'grn'

export const POOL = [2000, 3120, 1480, 4050, 2760, 3600, 1890, 4400, 2310, 3950, 1240, 4720]

export function cellColors(c: CellCls = '') {
  if (c === 'r') return { fill: '#fbdcd8', stroke: '#cf2f2a', color: '#cf2f2a' }
  if (c === 'g') return { fill: '#d3ecdd', stroke: '#14754a', color: '#14754a' }
  if (c === 'b') return { fill: '#dbe8fb', stroke: '#1a5cbf', color: '#1a5cbf' }
  if (c === 'y') return { fill: '#fff3c4', stroke: '#b7791f', color: '#92400e' }
  return { fill: '#fff', stroke: '#1d2740', color: '#1d2740' }
}

export function lineNo(codeMap: Record<string, string>, fn: string, sub: string): number {
  const [t, kStr] = sub.split('~')
  const k = kStr ? Number(kStr) : 1
  const lines = (codeMap[fn] ?? '').split('\n')
  const matches = lines.map((l, i) => (l.includes(t) ? i : -1)).filter((i) => i >= 0)
  return matches[k - 1] ?? 0
}
