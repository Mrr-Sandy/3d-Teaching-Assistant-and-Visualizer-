import circlesData from './board-data/circles.json'

const circles = circlesData as Record<string, { t: 'st' | 'fl'; d: string }[][]>

export type DryFrame = {
  fn: string
  hot: number[]
  note: Record<number, string>
  say: string
  calc: string
  c?: string
  fig: string
  log: number
  before?: string
}

export type DryResult = DryFrame[] & {
  cols?: string[] | null
  rows?: string[][]
  q?: (f: DryFrame | null) => string
}

export type AskSpec = {
  label: string
  value: string
  help?: string
  rows?: number
  fmt?: string
}

export type DryRunner = {
  name: string
  code: Record<string, string>
  sentence?: boolean
  wide?: boolean
  title?: string | ((val: string) => string)
  start: string
  ask?: AskSpec
  make: (val: string) => DryResult
}

export type PlayButton = {
  label: string
  run: (state: Record<string, any>) => { F: DryResult; q: string }
}

export type PlayRunner = {
  code: Record<string, string>
  start?: string
  wide?: boolean
  init: () => Record<string, any>
  btns: PlayButton[]
}

export type TopicRunnerSet = {
  runs: Record<string, DryRunner>
  play: PlayRunner
}

export const esc = (t: unknown) =>
  String(t)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

export const red = (t: unknown) => `<b class="red">${t}</b>`
export const blu = (t: unknown) => `<b class="blu">${t}</b>`
export const grn = (t: unknown) => `<b class="grn">${t}</b>`
export const dim = (t: unknown) => `<span class="dim">${t}</span>`
export const mono = (t: unknown) => `<code>${esc(t)}</code>`
export const has = (v: unknown) => v !== undefined && v !== null && v !== ''
export const LIS = <T,>(a: T | T[]): T[] => (Array.isArray(a) ? a : [a])

export const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
export const ri = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
export const pickOf = <T,>(a: T[]): T => a[ri(0, a.length - 1)]
export const LA = (a: unknown[]) =>
  a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`
export const last = (v: string) => String(v).trim().slice(-1).toUpperCase()

export const readF = (f: DryFrame) =>
  Math.max(3600, 1500 + 62 * String((f.say || '') + (f.calc || '')).replace(/<[^>]*>/g, '').length)

let seed = 0
export function resetSeed() {
  seed = 0
}

function jitter(n: number, scale: number) {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453
  return ((s - Math.floor(s)) * 2 - 1) * scale
}

export function rc(x: number, y: number, r: number, c = '') {
  const n = seed++ % 7
  const list = circles[String(r)] ?? circles['26']
  const baseR = circles[String(r)] ? r : 26
  const ratio = r / baseR
  const paths = list[n].map((p) => `<path class="${p.t}" d="${p.d}"/>`).join('')
  const xform = ratio === 1 ? `translate(${x} ${y})` : `translate(${x} ${y}) scale(${ratio.toFixed(3)})`
  return `<g class="rr ${c}" transform="${xform}">${paths}</g>`
}

export function rr(x: number, y: number, w: number, h: number, c = '') {
  const n = (seed++ % 7) + 3
  const j = (k: number, s = 1.4) => jitter(n * 31 + k, s).toFixed(1)
  const fl = `M${j(1)} ${j(2)} L${(w + +j(3)).toFixed(1)} ${j(4)} L${(w + +j(5)).toFixed(1)} ${(h + +j(6)).toFixed(1)} L${j(7)} ${(h + +j(8)).toFixed(1)} Z`
  const st1 = `M${j(9)} ${j(10)} Q${(w / 2).toFixed(1)} ${j(11, 1.1)} ${w} ${j(12)} M${w} ${j(13)} Q${(w + +j(14, 1.1)).toFixed(1)} ${(h / 2).toFixed(1)} ${w} ${h} M${w} ${(h + +j(15)).toFixed(1)} Q${(w / 2).toFixed(1)} ${(h + +j(16, 1.1)).toFixed(1)} 0 ${h} M${j(17)} ${h} Q${j(18, 1.1)} ${(h / 2).toFixed(1)} 0 ${j(19)}`
  const st2 = `M${j(20, 1)} ${j(21, 1)} L${(w + +j(22, 1)).toFixed(1)} ${j(23, 1)} L${(w + +j(24, 1)).toFixed(1)} ${(h + +j(25, 1)).toFixed(1)} L${j(26, 1)} ${(h + +j(27, 1)).toFixed(1)} Z`
  return `<g class="rr ${c}" transform="translate(${x} ${y})"><path class="fl" d="${fl}"/><path class="st" d="${st1}"/><path class="st" d="${st2}"/></g>`
}

export const tx = (x: number, y: number, t: unknown, z = 28, c = '', a = 'middle') =>
  `<text x="${x}" y="${y}" font-size="${z}" class="${c}" text-anchor="${a}">${t}</text>`
export const tm = (x: number, y: number, t: unknown, z = 18, c = '', a = 'middle') =>
  `<text x="${x}" y="${y}" font-size="${z}" class="mo ${c}" text-anchor="${a}">${t}</text>`
export const wl = (x: number, y: number, t: unknown, c = '', z = 24) =>
  `<text x="${x}" y="${y}" font-size="${z}" class="b wl ${c}" text-anchor="middle">${t}</text>`

const head = (x: number, y: number, a: number, c = '') => {
  const p = (d: number) => `${(x - 13 * Math.cos(a + d)).toFixed(1)} ${(y - 13 * Math.sin(a + d)).toFixed(1)}`
  return `<path class="ln ${c}" d="M${p(0.5)}L${x} ${y}L${p(-0.5)}"/>`
}
export const ar = (x1: number, y1: number, x2: number, y2: number, c = '') =>
  `<path class="ln ${c}" d="M${x1} ${y1}L${x2} ${y2}"/>` + head(x2, y2, Math.atan2(y2 - y1, x2 - x1), c)
export const ln = (x1: number, y1: number, x2: number, y2: number, c = '') =>
  `<path class="ln ${c}" d="M${x1} ${y1}L${x2} ${y2}"/>`
export const svg = (w: number, h: number, b: string) =>
  `<svg class="fg" viewBox="0 0 ${w} ${h}" style="--w:${w}px" aria-hidden="true">${b}</svg>`

function tmWrap(x: number, y: number, t: unknown, z = 17, c = '') {
  return `<text x="${x}" y="${y}" font-size="${z}" class="mo ${c}" text-anchor="middle">${esc(t)}</text>`
}

export type TreeFigNode = {
  id: string | number
  v: string | number
  x: number
  y: number
  X?: number
  Y?: number
  cls?: string
  tag?: string | number
  sub?: string | number
}
export type TreeFigEdge = {
  a: string | number
  b: string | number
  cls?: string
  w?: string | number
  dash?: boolean
  ar?: boolean
}

export function treeFig(N: TreeFigNode[], E: TreeFigEdge[], o: Record<string, any> = {}) {
  const gx = o.gx || 78
  const gy = o.gy || 82
  const R = o.r || 26
  const X0 = o.x0 ?? 44
  const Y0 = o.y0 ?? (N.some((n) => n.tag && !n.y) ? 58 : 34)
  const by: Record<string, TreeFigNode> = {}
  let b = ''
  let mx = 0
  let my = 0
  N.forEach((n) => {
    by[String(n.id)] = n
    const nx = X0 + n.x * gx
    const ny = Y0 + n.y * gy
    n.X = nx
    n.Y = ny
    mx = Math.max(mx, nx)
    my = Math.max(my, ny)
  })
  E.forEach((e) => {
    const p = by[String(e.a)]
    const q = by[String(e.b)]
    if (!p || !q || p.X === undefined || p.Y === undefined || q.X === undefined || q.Y === undefined) return
    const d = Math.hypot(q.X - p.X, q.Y - p.Y) || 1
    const ux = (q.X - p.X) / d
    const uy = (q.Y - p.Y) / d
    const x1 = p.X + ux * R
    const y1 = p.Y + uy * R
    const x2 = q.X - ux * (R + 1)
    const y2 = q.Y - uy * (R + 1)
    b += e.ar
      ? ar(x1, y1, x2, y2, e.cls || '')
      : `<path class="ln ${e.cls || ''}" ${e.dash ? 'stroke-dasharray="7 8"' : ''} d="M${x1} ${y1}L${x2} ${y2}"/>`
    if (has(e.w)) {
      b += wl(
        (p.X + q.X) / 2 + (q.X < p.X ? -13 : q.X > p.X ? 13 : 14),
        (p.Y + q.Y) / 2 + 6,
        e.w,
        e.cls || 'dim',
      )
    }
  })
  const tagX = (n: TreeFigNode) => {
    const e = E.find((edge) => String(edge.b) === String(n.id))
    const p = e && by[String(e.a)]
    if (!p || p.X === undefined || n.X === undefined || p.Y === undefined || n.Y === undefined) return n.X ?? 0
    const w = (String(n.tag).length * (o.tz || 21) * 0.52) / 2
    const t = ((p.X - n.X) * (R + 4)) / Math.max(1, n.Y - p.Y)
    let x = n.X
    if (t >= 0) x = Math.min(n.X, n.X + t - 7 - w)
    else x = Math.max(n.X, n.X + t + 7 + w)
    return Math.max(w + 2, x)
  }
  N.forEach((n) => {
    const s = String(n.v)
    const z = s.length > 3 ? 17 : s.length > 2 ? 21 : s.length > 1 ? 25 : 30
    const nx = n.X ?? 0
    const ny = n.Y ?? 0
    b += `<g data-id="t${n.id}" data-x="${nx}" data-y="${ny}">${rc(nx, ny, R, n.cls || '')}${tx(
      nx,
      ny + z * 0.37,
      esc(s),
      z,
      'b ' + (n.cls || ''),
    )}${has(n.tag) ? tx(tagX(n), ny - R - (o.tz ? 5 : 9), n.tag, o.tz || 21, 'b red') : ''}${
      has(n.sub)
        ? o.sz
          ? tx(nx, ny + R + 24, n.sub, o.sz, 'b blu')
          : tmWrap(nx, ny + R + 20, n.sub, 17, 'dim')
        : ''
    }${
      o.side && has(o.side[n.id] ?? o.side[n.v])
        ? tx(nx + R + 5, ny + 9, o.side[n.id] ?? o.side[n.v], 24, 'b blu', 'start')
        : ''
    }</g>`
  })
  return svg(
    Math.max(mx + X0, o.minw || 0),
    Math.max(o.minh || 0, my + (N.some((n) => has(n.sub)) ? 56 : 36) + (o.pad || 0)),
    b,
  ).replace('class="fg"', 'class="fg tf" preserveAspectRatio="xMinYMin meet"')
}

export type GNode = { id: string; v: string; ch: GNode[]; ord?: string[] }
let tid = 0
export const gn = (v: string, ...ch: GNode[]): GNode => ({ id: 'g' + tid++, v, ch })

export const walk = (t: GNode | null, f: (n: GNode, d: number, p: GNode | null) => void, d = 0, p: GNode | null = null) => {
  if (!t) return
  f(t, d, p)
  t.ch.forEach((c) => walk(c, f, d + 1, t))
}

export function gLay(t: GNode | null) {
  let c = 0
  const P: { n: GNode; x: number; y: number }[] = []
  const f = (n: GNode, d: number): number => {
    let x: number
    if (!n.ch.length) x = c++
    else {
      const a = n.ch.map((k) => f(k, d + 1))
      x = (a[0] + a[a.length - 1]) / 2
    }
    P.push({ n, x, y: d })
    return x
  }
  if (t) f(t, 0)
  return P
}

export function gFig(t: GNode | null, o: Record<string, any> = {}) {
  const N: TreeFigNode[] = gLay(t).map(({ n, x, y }) => ({
    id: n.id,
    v: n.v,
    x,
    y,
    cls: (o.cls || {})[n.v] || '',
    tag: (o.tag || {})[n.v],
    sub: (o.sub || {})[n.v],
  }))
  const E: TreeFigEdge[] = []
  walk(t, (n) => n.ch.forEach((c) => E.push({ a: n.id, b: c.id, cls: (o.ec || {})[n.v + c.v] || '' })))
  return N.length ? treeFig(N, E, { gx: 84, ...o }) : svg(o.minw || 400, 120, tx(200, 70, 'empty tree', 28, 'dim'))
}

export function gParse(str: string, max = 11): GNode {
  const by: Record<string, GNode> = {}
  const seen = new Set<string>()
  const pr = String(str)
    .split(/[,;\n]+/)
    .map((x) => x.trim())
    .filter(Boolean)
  if (!pr.length) throw Error('Write at least one parent, like A: B C.')
  let root: GNode | null = null
  const nd = (v: string) => by[v] || (by[v] = gn(v))
  pr.forEach((q) => {
    const m = q.match(/^([A-Za-z])\s*:?\s*((?:[A-Za-z]\s*)*)$/)
    if (!m) throw Error(`"${esc(q)}" is not clear. Write it like A: B C.`)
    const p = m[1].toUpperCase()
    const k = (m[2].match(/[A-Za-z]/g) || []).map((x) => x.toUpperCase())
    if (root === null) {
      root = nd(p)
      seen.add(p)
    }
    if (!by[p] || !seen.has(p)) throw Error(`${p} is not in the tree yet. Write its parent first.`)
    k.forEach((c) => {
      if (seen.has(c)) throw Error(`${c} comes two times. In a tree, every node has only one parent.`)
      seen.add(c)
      by[p].ch.push(nd(c))
    })
  })
  if (seen.size > max) throw Error(`Keep it to ${max} nodes, so it fits on the board.`)
  if (seen.size < 2 || !root) throw Error('Write at least two nodes.')
  ;(root as GNode).ord = [...seen]
  let dm = 0
  let w = 0
  walk(root, (_n, d) => {
    dm = Math.max(dm, d)
  })
  walk(root, (n) => {
    w = Math.max(w, n.ch.length)
  })
  if (dm > 4) throw Error('Keep it to 5 levels, so it fits on the board.')
  if (w > (max > 11 ? 9 : 3)) throw Error('Give at most 3 children to one node, because MAX is 3 in our code.')
  return root
}

export const GH = 'Write the root first, then its children. Example: A: B C, B: D E'
export const GQ = {
  label: 'Write the tree: parent, then its children.',
  help: GH,
  fmt: 'a general tree written as "A: B C D, B: E F, D: G".',
}

export type BNode = { id: string; v: any; l: BNode | null; r: BNode | null; i?: number; s?: string; u?: number }
export const bn = (v: any, l: BNode | null = null, r: BNode | null = null): BNode => ({
  id: 'b' + tid++,
  v,
  l,
  r,
})
export const bwalk = (
  t: BNode | null,
  f: (n: BNode, d: number, p: BNode | null, s: string) => void,
  d = 0,
  p: BNode | null = null,
  s = '',
) => {
  if (!t) return
  f(t, d, p, s)
  bwalk(t.l, f, d + 1, t, 'l')
  bwalk(t.r, f, d + 1, t, 'r')
}

export const bsize = (t: BNode | null): number => {
  let c = 0
  bwalk(t, () => {
    c++
  })
  return c
}

export const blev = (t: BNode | null): BNode[] => {
  const o: BNode[] = []
  const q: BNode[] = t ? [t] : []
  while (q.length) {
    const x = q.shift()!
    o.push(x)
    if (x.l) q.push(x.l)
    if (x.r) q.push(x.r)
  }
  return o
}

export function bLay(t: BNode | null) {
  let c = 0
  const P: { n: BNode; x: number; y: number }[] = []
  const f = (n: BNode | null, d: number) => {
    if (!n) return
    f(n.l, d + 1)
    P.push({ n, x: c++, y: d })
    f(n.r, d + 1)
  }
  f(t, 0)
  return P
}

export function bFig(t: BNode | null, o: Record<string, any> = {}) {
  const k = o.key || ((n: BNode) => n.id)
  const N: TreeFigNode[] = bLay(t).map(({ n, x, y }) => ({
    id: n.id,
    v: n.v,
    x,
    y,
    cls: (o.cls || {})[k(n)] || '',
    tag: (o.tag || {})[k(n)],
    sub: (o.sub || {})[k(n)],
  }))
  const E: TreeFigEdge[] = []
  bwalk(t, (n) =>
    (['l', 'r'] as const).forEach(
      (s) =>
        n[s] &&
        E.push({
          a: n.id,
          b: n[s]!.id,
          cls: (o.ec || {})[k(n[s]!)] || '',
          w: o.w ? o.w(n, s) : undefined,
        }),
    ),
  )
  return N.length
    ? treeFig(N, E, { gx: o.gx || 66, ...o })
    : svg(o.minw || 400, 120, tx(200, 70, 'empty tree', 28, 'dim'))
}

export function bParse(str: string, max = 11, pat = /^[A-Za-z]$|^-?\d{1,2}$/): BNode {
  const w = String(str).trim().split(/[\s,]+/)
  if (!w[0] || w[0] === '-') throw Error('The first value is the root, so it cannot be empty.')
  const none = (x: string) => x === '-' || x === '.'
  w.forEach((x) => {
    if (!none(x) && !pat.test(x))
      throw Error(`"${esc(x)}" is not clear. Use letters or numbers up to 2 digits, and - for no child.`)
  })
  if (w.length > 15) throw Error('Keep it to 15 places (4 levels).')
  const nd = w.map((x) => (none(x) ? null : bn(x.toUpperCase())))
  if (nd.filter(Boolean).length > max) throw Error(`Keep it to ${max} nodes, so it fits on the board.`)
  nd.forEach((n, i) => {
    if (!n || !i) return
    const p = nd[(i - 1) >> 1]
    if (!p) throw Error(`${n.v} has no parent. Its parent place is empty.`)
    if (i % 2) p.l = n
    else p.r = n
  })
  return nd[0]!
}

export const BQ = {
  label: 'Write the binary tree level by level. Use - for an empty place.',
  help: 'Example: A B C D E - F. The children of place i are at 2i + 1 and 2i + 2.',
  fmt: 'a binary tree in level order with spaces, using - for an empty place, like "A B C D E - F".',
}

export function codeLines(C: Record<string, string>, fn: string) {
  return C[fn].split('\n')
}

export function lineNo(C: Record<string, string>, fn: string, sub: string) {
  const [t, k] = sub.split('~')
  const m = codeLines(C, fn)
    .map((l, i) => (l.includes(t) ? i : -1))
    .filter((i) => i >= 0)
  const i = m[(Number(k) || 1) - 1] ?? -1
  if (i < 0) throw Error(`no line "${sub}" in ${fn}`)
  return i
}

const noteW = (x: unknown) => String(x).replace(/<[^>]*>/g, '').length * 0.8

export function codeLen(C: Record<string, string>, fn: string, F?: DryFrame[]) {
  const L = codeLines(C, fn)
  let m = Math.max(24, ...L.map((l) => l.length))
  ;(F || []).forEach((f) => {
    if (f.fn === fn) {
      for (const i in f.note || {}) {
        m = Math.max(m, (L[Number(i)] || '').length + 2 + noteW(f.note[Number(i)]) * 0.8)
      }
    }
  })
  return m
}

export const sideW = (C: Record<string, string>, F: DryFrame[]) =>
  Math.round(
    Math.max(
      640,
      Math.min(760, Math.max(...[...new Set(F.map((f) => f.fn))].map((fn) => codeLen(C, fn, F))) * 0.602 * 20),
    ),
  )

export function rec(code: Record<string, string>, cols: string[] | null, fig: () => string) {
  const F = [] as unknown as DryResult & {
    f: (
      fn: string,
      hot: string | string[],
      note: Record<string, unknown>,
      say: string,
      calc: string,
      c?: string,
      fg?: string,
    ) => void
    row: (...r: string[]) => void
  }
  F.rows = []
  F.cols = cols
  F.f = (fn, hot, note, say, calc, c = '', fg?: string) => {
    const N: Record<number, string> = {}
    for (const k in note) N[lineNo(code, fn, k)] = String(note[k])
    F.push({
      fn,
      hot: LIS(hot).map((h) => lineNo(code, fn, h)),
      note: N,
      say,
      calc,
      c,
      fig: fg ?? fig(),
      log: F.rows!.length,
    })
  }
  F.row = (...r: string[]) => {
    F.rows!.push(r)
    if (F.length) F[F.length - 1].log = F.rows!.length
  }
  return F
}

export const mkVb = () => {
  let old: Record<string, unknown> = {}
  return (o: Record<string, unknown>) => {
    const h = `<div class="vb">${Object.keys(o).length ? '<em>Values now</em>' : ''}${Object.entries(o)
      .map(([k, v]) => `<span class="${String(old[k]) !== String(v) ? 'ch' : ''}"><b>${k}</b> = ${v}</span>`)
      .join('')}</div>`
    old = { ...o }
    return h
  }
}

export const calls = (a: string[]) => {
  const w = a
    .slice(0, -1)
    .map((t) => (t.match(/\(([A-Z])/) || [])[1])
    .filter(Boolean)
  return `<div class="vb cs"><em>Waiting</em>${w.length ? w.map((t) => `<span>${t}</span>`).join('') : dim('no one')}</div>`
}

export const outl = (k: string, a: (string | number)[], lastOne?: boolean) =>
  `<div class="outl"><em>${k}</em>${
    a.length
      ? a.map((v, i) => `<span class="${lastOne && i === a.length - 1 ? 'last' : ''}">${v}</span>`).join('')
      : dim('empty')
  }</div>`

export function qFig(L: string[], front: number, rear: number, size: number, o: { hot?: number } = {}) {
  const w = 62
  const x0 = 14
  let b = ''
  for (let i = 0; i < size; i++) {
    const v = L[i]
    const gone = i < front
    b +=
      rr(x0 + i * w, 50, w, 58, gone ? 'd' : v ? (i === o.hot ? 'g' : 'b') : '') +
      (v ? tx(x0 + i * w + w / 2, 90, v, 31, 'b ' + (gone ? 'dim' : i === o.hot ? 'grn' : '')) : '') +
      tm(x0 + i * w + w / 2, 130, i, 18, 'dim')
  }
  const cx = (i: number) => x0 + Math.min(i, size) * w + w / 2
  b +=
    tx(cx(front), 20, 'front', 23, 'b red') +
    ar(cx(front), 25, cx(front), 47, 'red') +
    tx(cx(rear), 182, 'rear', 23, 'b blu') +
    ar(cx(rear), 162, cx(rear), 138, 'blu')
  return svg(x0 * 2 + (size + 1) * w, 190, b).replace('class="fg"', 'class="fg qf"')
}

export function nodeBox(n: { v: string; ch: unknown[] } | null, o: { cc?: number; slot?: number } = {}) {
  const x = 14
  let b =
    rr(x, 34, 74, 56, 'b') +
    tx(x + 37, 73, n ? n.v : '', 31, 'b blu') +
    rr(x + 74, 34, 112, 56, o.cc ? 'y' : '') +
    tx(x + 130, 73, n ? n.ch.length : '', 29, 'b') +
    tx(x + 37, 24, 'data', 19, 'dim') +
    tx(x + 130, 24, 'childCount', 19, 'dim')
  for (let i = 0; i < 3; i++) {
    const c = n && (n.ch[i] as { v: string } | undefined)
    b +=
      rr(x + 186 + i * 92, 34, 92, 56, i === o.slot ? 'g' : '') +
      tx(x + 232 + i * 92, 73, c ? c.v : '', 31, 'b ' + (i === o.slot ? 'grn' : '')) +
      tm(x + 232 + i * 92, 24, `child[${i}]`, 16, 'dim')
  }
  return svg(490, 98, b).replace('class="fg"', 'class="fg nb"')
}

export function boxFig(t: BNode | null, o: Record<string, any> = {}) {
  const P = bLay(t)
  const by: Record<string, { n: BNode; X: number; Y: number }> = {}
  const gx = o.gx || 74
  const H = 46
  const X0 = 66
  const Y0 = o.tag ? 52 : 26
  let b = ''
  P.forEach(({ n, x, y }) => (by[n.id] = { n, X: X0 + x * gx, Y: Y0 + y * 96 }))
  P.forEach(({ n }) => {
    const p = by[n.id]
    const k = o.key ? o.key(n) : n.id
    const c = (o.cls || {})[k] || ''
    const x = p.X - 57
    b +=
      `<g data-id="x${n.id}" data-x="${p.X}" data-y="${p.Y}">` +
      rr(x, p.Y, 34, H, c) +
      rr(x + 34, p.Y, 46, H, c) +
      rr(x + 80, p.Y, 34, H, c) +
      tx(p.X, p.Y + 34, n.v, 28, 'b ' + c) +
      (['l', 'r'] as const)
        .map((s, i) => (n[s] ? '' : ln(x + (i ? 84 : 4), p.Y + H - 6, x + (i ? 110 : 30), p.Y + 6, 'dim')))
        .join('') +
      '</g>'
    ;(['l', 'r'] as const).forEach((s, i) => {
      const q = n[s] && by[n[s]!.id]
      if (q) b += ar(x + (i ? 97 : 17), p.Y + H - 12, q.X, q.Y - 3, (o.ec || {})[o.key ? o.key(n[s]!) : n[s]!.id] || '')
    })
  })
  const mx = Math.max(...P.map((p) => p.x))
  const my = Math.max(...P.map((p) => p.y))
  return svg(Math.max(X0 * 2 + mx * gx, o.minw || 0), Y0 + my * 96 + H + 14, b)
}

export const cap = (t: string, h: string) => `<div class="cap">${t}</div>${h}`

const inn = (s: string) => {
  const m = s.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"[^>]*>([\s\S]*)<\/svg>/)!
  return [+m[1], +m[2], m[3]] as const
}

export const side2 = (a: string, b: string, ta: string, tb: string) => {
  const [w1, h1, i1] = inn(a)
  const [w2, h2, i2] = inn(b)
  return svg(
    w1 + w2 + 50,
    Math.max(h1, h2) + 40,
    tx(20, 28, ta, 24, 'b dim', 'start') +
      `<g transform="translate(0 40)">${i1}</g>` +
      ln(w1 + 20, 20, w1 + 20, Math.max(h1, h2) + 20, 'dim') +
      tx(w1 + 50, 28, tb, 24, 'b dim', 'start') +
      `<g transform="translate(${w1 + 40} 40)">${i2}</g>`,
  )
}

export function tabFig(
  rows: { h: string; v: unknown[]; c?: Record<number, string> }[],
  o: { z?: number; x?: number } = {},
) {
  const z = o.z || 62
  const x = o.x || 104
  const H = 48
  let b = ''
  rows.forEach((r, j) => {
    b += tx(x - 12, j * H + 42, r.h, 23, 'b dim', 'end')
    r.v.forEach((v, i) => {
      const c = (r.c || {})[i] || ''
      b +=
        rr(x + i * z, 8 + j * H, z, H - 4, c) +
        tx(x + i * z + z / 2, j * H + 40, v, 27, 'b ' + (c && c !== 'y' ? (c === 'd' ? 'dim' : c) : ''))
    })
  })
  return svg(x + rows[0].v.length * z + 14, rows.length * H + 14, b).replace('class="fg"', 'class="fg tw"')
}

export function forest(ts: BNode[], o: Record<string, any> = {}) {
  let off = 0
  const N: TreeFigNode[] = []
  const E: TreeFigEdge[] = []
  ts.forEach((t) => {
    const P = bLay(t)
    P.forEach(({ n, x, y }) =>
      N.push({
        id: n.id,
        v: n.v,
        x: x + off,
        y,
        cls: (o.cls || {})[n.id] || '',
        tag: (o.tag || {})[n.id],
        sub: (o.sub || {})[n.id],
      }),
    )
    bwalk(t, (n) =>
      (['l', 'r'] as const).forEach(
        (s) =>
          n[s] &&
          E.push({
            a: n.id,
            b: n[s]!.id,
            cls: (o.ec || {})[n[s]!.id] || '',
            w: o.w ? o.w(n, s) : undefined,
          }),
      ),
    )
    off += P.length + 0.35
  })
  return N.length ? treeFig(N, E, { gx: 62, y0: 58, sz: 26, ...o }) : svg(400, 120, tx(200, 70, 'empty', 28, 'dim'))
}

export function places(w: string[], c: Record<number, string> = {}, up: Record<number, string> = {}, z = 62) {
  let b = ''
  w.forEach((v, i) => {
    b +=
      rr(14 + i * z, 34, z, 58, c[i] || '') +
      tx(14 + i * z + z / 2, 75, v === '-' ? '' : v, 31, 'b ' + (c[i] && c[i] !== 'y' ? c[i] : '')) +
      tm(14 + i * z + z / 2, 116, i, 18, 'dim') +
      (has(up[i]) ? tx(14 + i * z + z / 2, 24, up[i], 23, 'b red') : '')
  })
  return svg(28 + w.length * z, 126, b).replace('class="fg"', 'class="fg qf"')
}

export const rndTree = () => {
  const n = ri(5, 9)
  const L = [...'ABCDEFGHI'].slice(0, n)
  const ch: Record<string, string[]> = { A: [] }
  const dp: Record<string, number> = { A: 0 }
  for (let i = 1; i < n; i++) {
    let p: string
    do {
      p = L[ri(0, i - 1)]
    } while (ch[p].length >= 3 || dp[p] >= 3)
    ch[p].push(L[i])
    ch[L[i]] = []
    dp[L[i]] = dp[p] + 1
  }
  return L.filter((x) => ch[x].length)
    .map((x) => `${x}: ${ch[x].join(' ')}`)
    .join(', ')
}

export const rndBin = (num: boolean) => {
  const n = ri(5, 9)
  const a: number[] = [1]
  let c = 1
  while (c < n) {
    const i = ri(1, 14)
    if (!a[i] && a[(i - 1) >> 1]) {
      a[i] = 1
      c++
    }
  }
  let k = 0
  const o: (string | number)[] = []
  for (let i = 0; i < a.length; i++) o.push(a[i] ? (num ? ri(10, 99) : String.fromCharCode(65 + k++)) : '-')
  return o.join(' ')
}

export const TQ = (t: string, x = '') => ({
  ...GQ,
  rows: 5,
  label: 'Write the tree. One parent on each line, then its children.' + x,
  help: 'Example: A: B C, and on the next line B: D E' + (t ? ' ' + t : ''),
})

export const gfind = (t: GNode, v: string): [GNode | null, GNode | null] => {
  let r: GNode | null = null
  let p: GNode | null = null
  walk(t, (n, _d, q) => {
    if (n.v === v) {
      r = n
      p = q
    }
  })
  return [r, p]
}
export const gall = (t: GNode) => {
  const a: GNode[] = []
  walk(t, (n) => a.push(n))
  return a
}
export const freeL = (t: GNode) => [...letters].find((c) => !gall(t).some((n) => n.v === c))!

export function treeAnd(str: string, word: string): [GNode, string] {
  const L = String(str)
    .split(/[,;\n]+/)
    .map((x) => x.trim())
    .filter(Boolean)
  const i = L.findIndex((x) => new RegExp('^' + word + '\\b', 'i').test(x))
  if (i < 0) throw Error(`Write the last line as "${word} E".`)
  const m = L[i].match(/([A-Za-z])\s*$/)
  if (!m || L[i].trim().toLowerCase() === word.toLowerCase())
    throw Error(`Write one letter after "${word}".`)
  L.splice(i, 1)
  return [gParse(L.join('\n')), m[1].toUpperCase()]
}

export const BTQ = (v: string) => ({
  ...BQ,
  value: v,
  help: 'Write level by level, from left to right. Use - for an empty place. Example: A B C D E - F',
})

export const GEX = 'A: B C D, B: E F, D: G'
export const B6 = 'A B C D E F'

export const GN = {
  decl: `#define MAX 3
struct node {
  char data;
  int childCount;
  struct node *child[MAX];
};`,
  createNode: `struct node *createNode(char value) {
  struct node *newNode = malloc(sizeof(struct node));
  newNode->data = value;
  newNode->childCount = 0;
  return newNode;
}`,
}
export const BN = {
  decl: `struct node {
  char data;
  struct node *left, *right;
};`,
  createNode: `struct node *createNode(char value) {
  struct node *newNode = malloc(sizeof(struct node));
  newNode->data = value;
  newNode->left = NULL;
  newNode->right = NULL;
  return newNode;
}`,
}
