export type FilmColor = '' | 'r' | 'g' | 'b' | 'y' | 'd' | 'red' | 'grn' | 'blu' | 'dim'

export type FilmEl = {
  k: 't' | 'code' | 'box' | 'node' | 'name' | 'tok' | 'no' | 'o' | 'arr' | 'line' | 'ring' | 'ptr'
  x?: number
  y?: number
  x2?: number
  y2?: number
  w?: number
  h?: number
  v?: string | number
  z?: number
  c?: string
  a?: 'start' | 'middle' | 'end' | number
  i?: string | number
  s?: number
  rx?: number
  ry?: number
  two?: number | boolean
  up?: number | boolean
  o?: number
  sh?: number
  legs?: number | boolean
  walk?: number
  out?: number
  off?: number
}

export type FilmOp =
  | ['add', string, FilmEl]
  | ['mv', string, Partial<FilmEl>, number?]
  | ['set', string, Partial<FilmEl>]
  | ['rm', string]
  | ['x', string]
  | ['pt', number, number]
  | ['shake', string]
  | ['all', FilmOp[]]
  | ['wait', number]

export type FilmBeat = {
  c: string
  say?: string
  o?: FilmOp[]
  ask?: number | boolean
  hold?: number
}

export type FilmSpec = {
  n?: string
  title: string
  vb?: [number, number, number, number]
  beats: FilmBeat[]
  videoNo?: number
}

export type FilmNodeState = {
  e: FilmEl
  q: number
  cut?: number
  cs?: number
}

export type FilmPenState = {
  on: number
  x?: number
  y?: number
  c?: string
}

export type FilmFrame = {
  S: Record<string, FilmNodeState>
  P: FilmPenState
}

export const FR = { x: 292, y: 240, r: 126, b: 86, n: 4 }

export function fAng(i: number, n = FR.n) {
  return -Math.PI / 2 + (i * 2 * Math.PI) / n
}

export function fBox(i: number, n = FR.n, r = FR.r): [number, number] {
  const a = fAng(i, n)
  return [FR.x + r * Math.cos(a), FR.y + r * Math.sin(a)]
}

export function fEase(p: number) {
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
}

export function fW(e: FilmEl) {
  return String(e.v ?? '').length * (e.z || 30) * (e.k === 'code' ? 0.602 : 0.5)
}

export function fDur(o: FilmOp): number {
  const k = o[0]
  if (k === 'all') return Math.max(0, ...o[1].map(fDur))
  if (k === 'wait') return o[1]
  if (k === 'mv') return o[3] || 0.95
  if (k === 'rm') return 0.35
  if (k === 'x') return 0.95
  if (k === 'pt') return 0.75
  if (k === 'shake') return 0.7
  if (k === 'set') return 0.15
  const el = o[2]
  if (el.k === 't' || el.k === 'code') return Math.min(1.5, 0.3 + String(el.v ?? '').length * 0.05)
  if (el.k === 'ring' || el.k === 'ptr' || el.k === 'name') return 0.4
  return 0.42
}

export function fStep(S: Record<string, FilmNodeState>, o: FilmOp, p: number, P: FilmPenState) {
  const k = o[0]
  if (k === 'all') {
    const dAll = fDur(o) || 1
    for (const x of o[1]) {
      const dx = fDur(x) || 1
      fStep(S, x, Math.min(1, (p * dAll) / dx), P)
    }
    return
  }
  if (k === 'wait') return
  const z = p >= 1
  if (k === 'pt') {
    const d = 6 * Math.abs(Math.sin(p * Math.PI * 2))
    P.x = o[1] + d
    P.y = o[2] - d
    P.on = !z ? 1 : 1
    return
  }
  if (k === 'add') {
    const id = o[1]
    const e: FilmEl = { ...o[2] }
    S[id] = { e, q: z ? 1 : p }
    const w = fW(e)
    const ex = e.x ?? 0
    const ey = e.y ?? 0
    if (e.k === 't' || e.k === 'code') {
      P.x = ex + (e.a === 'middle' ? -w / 2 : e.a === 'end' ? -w : 0) + w * p
      P.y = ey - 8 + 7 * Math.sin(p * String(e.v ?? '').length * 2.2) * (z ? 0 : 1)
    } else if (e.k === 'arr' || e.k === 'line') {
      P.x = ex + ((e.x2 ?? ex) - ex) * p
      P.y = ey + ((e.y2 ?? ey) - ey) * p
    } else if (e.k === 'ptr' || e.k === 'ring' || e.k === 'name') {
      P.on = 0
      return
    } else {
      const W = e.w || (e.rx ? e.rx * 2 : 56)
      P.x = ex - W / 2 + W * p
      P.y = ey + 14 * Math.sin(p * 9) * (z ? 0 : 1)
    }
    P.c = e.c
    P.on = 1
    return
  }
  const id = o[1]
  const n = S[id]
  if (!n) return
  const e: FilmEl = { ...n.e }
  n.e = e
  if (k === 'set') {
    Object.assign(e, o[2])
  } else if (k === 'mv') {
    const q = fEase(p)
    const t = o[2]
    if (e.k === 'tok' && e.legs) {
      e.walk = z ? 0 : (Math.hypot((t.x ?? e.x ?? 0) - (e.x ?? 0), (t.y ?? e.y ?? 0) - (e.y ?? 0)) / 70) * q
    }
    for (const key of Object.keys(t) as (keyof FilmEl)[]) {
      const tv = t[key]
      const ev = e[key]
      if (typeof tv === 'number' && typeof ev === 'number') {
        ;(e as Record<string, unknown>)[key] = ev + (tv - ev) * q
      } else if (z) {
        ;(e as Record<string, unknown>)[key] = tv
      }
    }
  } else if (k === 'shake') {
    e.sh = z ? 0 : p
  } else if (k === 'rm') {
    if (z) delete S[id]
    else e.o = (e.o ?? 1) * (1 - p)
  } else if (k === 'x') {
    if (z) {
      delete S[id]
      return
    }
    const s = ((e.w || 60) / 2) * 0.7
    n.cut = Math.min(1, p / 0.45)
    n.cs = s
    P.on = 1
    P.c = 'red'
    if (p < 0.45) {
      P.x = (e.x ?? 0) - s + 2 * s * n.cut
      P.y = (e.y ?? 0) - s + 2 * s * n.cut
    }
    if (p > 0.65) e.o = 1 - (p - 0.65) / 0.35
  }
}

export function filmView(
  beats: FilmBeat[],
  pre: Record<string, FilmNodeState>[],
  i: number,
  t: number,
): FilmFrame {
  const S: Record<string, FilmNodeState> = {}
  const P: FilmPenState = { on: 0 }
  const prev = pre[i] || {}
  for (const k of Object.keys(prev)) {
    S[k] = { ...prev[k], e: { ...prev[k].e } }
  }
  let T = 0.45
  for (const o of beats[i]?.o || []) {
    const d = fDur(o)
    if (t < T) break
    P.on = 0
    fStep(S, o, Math.min(1, (t - T) / (d || 1)), P)
    T += d + 0.12
  }
  if (t > T + 0.5) P.on = 0
  return { S, P }
}

export function filmPlan(beats: FilmBeat[]) {
  const pre: Record<string, FilmNodeState>[] = [{}]
  const T: number[] = []
  beats.forEach((b, i) => {
    const S = filmView(beats, pre, i, 1e9).S
    pre.push(S)
    const d = (b.o || []).reduce((s, o) => s + fDur(o) + 0.12, 0)
    const words = String(b.c)
      .replace(/<[^>]*>/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length
    T.push(Math.max(0.45 + d + 0.9, words * 0.36 + 1.3) + (b.hold || 0))
  })
  return { pre, T }
}

// Deterministic hand-drawn rectangle paths (fill + double stroke)
const roughRectCache = new Map<string, { fl: string; st: string }>()

export function roughRect(x: number, y: number, w: number, h: number, seed = 0) {
  const key = `${w},${h},${seed % 7}`
  const cached = roughRectCache.get(key)
  if (cached) return cached

  let s = (seed % 7) + 3
  const rnd = () => {
    s = (s * 16807) % 2147483647
    return ((s - 1) / 2147483646) * 2 - 1
  }
  const j = (amp = 1.4) => Number((rnd() * amp).toFixed(1))

  const fl = `M${x + j()} ${y + j()} L${x + w + j()} ${y + j()} L${x + w + j()} ${y + h + j()} L${x + j()} ${y + h + j()} Z`
  const edge = (x1: number, y1: number, x2: number, y2: number) => {
    const mx = (x1 + x2) / 2 + j(1.2)
    const my = (y1 + y2) / 2 + j(1.2)
    return `M${x1 + j(1.1)} ${y1 + j(1.1)} Q${mx} ${my} ${x2 + j(1.1)} ${y2 + j(1.1)}`
  }
  const st = [
    edge(x, y, x + w, y),
    edge(x + w, y, x + w, y + h),
    edge(x + w, y + h, x, y + h),
    edge(x, y + h, x, y),
    edge(x, y, x + w, y),
    edge(x + w, y, x + w, y + h),
    edge(x + w, y + h, x, y + h),
    edge(x, y + h, x, y),
  ].join(' ')

  const res = { fl, st }
  roughRectCache.set(key, res)
  return res
}
