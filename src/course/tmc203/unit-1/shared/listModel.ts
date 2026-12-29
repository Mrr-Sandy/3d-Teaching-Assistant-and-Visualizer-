import { POOL, type CellCls, type SayTone } from './diagramData'

export type ListKind = 's' | 'd' | 'p'

export type LNode = {
  id: string
  v: number | string
  ad: number
  next: string | null
  prev?: string | null
  pr?: number
  free?: boolean
  cls?: CellCls
}

export type LState = {
  kind: ListKind
  ptr: Record<string, string | null>
  tmp: Record<string, string | null>
  n: Record<string, LNode>
  c: number
  hl: Record<string, CellCls>
  lk: Record<string, ('next' | 'prev')[]>
  lx: Record<string, number>
  pos: Record<string, number> | null
}

export type LFrame = {
  fn: string
  hot: number[]
  note: Record<number, string>
  say: string
  calc: string
  c: SayTone
  log: number
  opIdx: number
  hint: string
  state: LState
}

export const NK: Record<ListKind, [number, number, number, number]> = {
  s: [74, 62, 132, 46],
  d: [60, 60, 180, 44],
  p: [56, 56, 170, 42],
}

export function newL(kind: ListKind, ptr: Record<string, string | null>): LState {
  return { kind, ptr: { ...ptr }, tmp: {}, n: {}, c: 0, hl: {}, lk: {}, lx: {}, pos: null }
}

export function addN(
  st: LState,
  v: number | string,
  x: number,
  extra: Partial<LNode> = {},
): string {
  const id = 'n' + st.c
  const ad = POOL[st.c % 12] + Math.floor(st.c / 12) * 16
  st.c++
  st.n[id] = { id, v, ad, next: null, ...extra }
  st.lx[id] = x
  return id
}

export function tidyL(st: LState) {
  for (const k of Object.keys(st.n)) {
    if (st.n[k].free) delete st.n[k]
  }
  st.hl = {}
  st.lk = {}
  st.lx = {}
  st.tmp = {}
  st.pos = null
}

export function chainL(st: LState, h: string | null): string[] {
  const o: string[] = []
  let cur = h
  while (cur && st.n[cur] && !o.includes(cur) && !st.n[cur].free) {
    o.push(cur)
    cur = st.n[cur].next
  }
  return o
}

export function valsL(st: LState, h: string | null): (number | string)[] {
  return chainL(st, h).map((i) => st.n[i].v)
}

export function adrL(st: LState, id: string | null | undefined): string | number {
  return id === null || id === undefined ? 'NULL' : st.n[id].ad
}

export function slotL(st: LState, h: string | null, id: string): number {
  return Math.max(0, chainL(st, h).indexOf(id))
}

export function cloneLState(st: LState): LState {
  const nodes: Record<string, LNode> = {}
  for (const [k, v] of Object.entries(st.n)) nodes[k] = { ...v }
  const lk: Record<string, ('next' | 'prev')[]> = {}
  for (const [k, v] of Object.entries(st.lk)) lk[k] = [...v]
  return {
    kind: st.kind,
    ptr: { ...st.ptr },
    tmp: { ...st.tmp },
    n: nodes,
    c: st.c,
    hl: { ...st.hl },
    lk,
    lx: { ...st.lx },
    pos: st.pos ? { ...st.pos } : null,
  }
}

export function buildL(kind: ListKind, arr: (number | string)[], ptrName = 'head'): LState {
  const s = newL(kind, { [ptrName]: null })
  let prev: string | null = null
  arr.forEach((v) => {
    const id = addN(s, v, 0, { prev, next: null })
    if (prev) s.n[prev].next = id
    else s.ptr[ptrName] = id
    prev = id
  })
  s.lx = {}
  return s
}
