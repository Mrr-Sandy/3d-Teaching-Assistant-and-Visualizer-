export type Point = { x: number; y: number }
export type Item = { id: string; label: string | number }

// Adjacent moves along a row of circular storage. Lift the wrap above intervening slots.
export function ringTravel(from: number, to: number, count: number, progress: number, lift = 1) {
  if (
    ![count, from, to].every(Number.isInteger) ||
    count < 1 ||
    Math.min(from, to) < 0 ||
    Math.max(from, to) >= count
  )
    throw Error('Expected valid circular slot indices.')
  const distance = Math.abs(from - to)
  const wraps = distance > 1 && distance === count - 1
  if (!wraps && distance > 1) throw Error('Expected neighboring slots.')
  return travel({ x: from, y: 0 }, { x: to, y: 0 }, progress, wraps ? lift : 0)
}

export function unit(n: number) {
  return Number.isNaN(n) ? 0 : Math.max(0, Math.min(1, n))
}

export function phase(time: number, start = 0, length = 1) {
  if (length <= 0) return time < start ? 0 : 1
  const x = unit((time - start) / length)
  return x * x * (3 - 2 * x)
}

export function mix(a: number, b: number, p: number) {
  return a + (b - a) * unit(p)
}

// Signed lift separates opposing paths. The endpoints are exact even after reverse seeks.
export function travel(a: Point, b: Point, p: number, lift = 0): Point {
  const u = unit(p)
  return { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) - 4 * lift * u * (1 - u) }
}

export function byId<T extends { id: string }>(items: readonly T[]) {
  const map = new Map(items.map((item) => [item.id, item]))
  if (map.size !== items.length || items.some((item) => !item.id.trim()))
    throw Error('Each object needs a distinct nonempty ID.')
  return map
}

export function memoryLayout(before: readonly Item[], after: readonly Item[], progress: number) {
  const old = byId(before),
    next = byId(after)
  const indexes = (items: readonly Item[]) => new Map(items.map((item, i) => [item.id, i]))
  const from = indexes(before),
    to = indexes(after)
  const p = unit(progress)
  const changesSize = before.length !== after.length
  const shift = changesSize ? phase(p, 0.22, 0.56) : p
  return [...new Set([...old.keys(), ...next.keys()])].map((id) => {
    const a = from.get(id),
      b = to.get(id)
    const leaving = b === undefined,
      entering = a === undefined
    const start = a ?? b!,
      end = b ?? a!
    const opacity = entering ? phase(p, 0.72, 0.28) : leaving ? 1 - phase(p, 0, 0.28) : 1
    const moving = before.length === after.length && start !== end
    const at = travel(
      { x: start, y: 0 },
      { x: end, y: 0 },
      shift,
      moving ? Math.sign(end - start) * 0.73 : 0,
    )
    return {
      id,
      label: (p < 0.5 ? (old.get(id) ?? next.get(id)!) : (next.get(id) ?? old.get(id)!)).label,
      slot: at.x,
      offset: at.y + (1 - opacity) * (leaving ? 0.65 : -0.65),
      opacity,
    }
  })
}

export function segment(a: Point, b: Point, inset: number) {
  const d = Math.hypot(b.x - a.x, b.y - a.y)
  const f = d === 0 ? 0 : Math.min(0.5, Math.max(0, inset) / d)
  return { start: travel(a, b, f), end: travel(b, a, f) }
}
