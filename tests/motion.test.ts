import assert from 'node:assert/strict'
import { test } from 'node:test'
import { execFileSync } from 'node:child_process'
import { phase, travel, segment, memoryLayout, networkLayout, type NetworkFrame } from '../src/motion'
const a = { id: 'ravi', label: 91 },
  b = { id: 'asha', label: 91 },
  c = { id: 'kabir', label: 64 }

test('equal labels cross in separate lanes with no changes to the original objects', () => {
  const old = [a, b, c],
    next = [b, a, c]
  const mid = memoryLayout(old, next, 0.5)
  assert.deepEqual(
    mid.map((m) => m.slot),
    [0.5, 0.5, 2],
  )
  assert.ok(mid[0].offset < 0 && mid[1].offset > 0)
  assert.deepEqual(
    memoryLayout(old, next, 1).map((m) => [m.id, m.slot]),
    [
      ['ravi', 1],
      ['asha', 0],
      ['kabir', 2],
    ],
  )
  assert.deepEqual(
    memoryLayout(old, next, 0).map((m) => m.slot),
    [0, 1, 2],
  )
  assert.deepEqual(memoryLayout(old, next, 0.5), mid)
  assert.deepEqual(old, [a, b, c])
  assert.throws(() => memoryLayout([a, a], next, 0.3))
})
test('insert and delete reserve a slot before revealing an arrival', () => {
  assert.deepEqual(memoryLayout([], [], 0.3), [])
  const old = [a, c],
    next = [a, b, c]
  for (const p of [0, 0.25, 0.5, 0.75, 1]) {
    const enter = memoryLayout(old, next, p).find((x) => x.id === b.id)!
    const leave = memoryLayout(next, old, 1 - p).find((x) => x.id === b.id)!
    assert.ok(Math.abs(enter.opacity - leave.opacity) < 1e-8)
    if (p <= 0.5) assert.equal(enter.opacity, 0)
    assert.equal(enter.slot, 1)
  }
  assert.equal(memoryLayout(old, next, 1).find((x) => x.id === c.id)?.slot, 2)
  assert.equal(memoryLayout(old, next, 1).find((x) => x.id === b.id)?.opacity, 1)
})
test('geometry handles instantaneous phases, bounds, signed lift and short edges', () => {
  assert.equal(phase(20, 20, 0), 1)
  assert.equal(phase(19, 20, 0), 0)
  const from = { x: 0, y: 0 },
    to = { x: 100, y: 0 }
  assert.deepEqual(travel(from, to, 0.5, 30), { x: 50, y: -30 })
  assert.deepEqual(travel(from, to, 20, 30), to)
  assert.deepEqual(segment(from, to, 10), { start: { x: 10, y: 0 }, end: { x: 90, y: 0 } })
  assert.deepEqual(segment(from, from, 50), { start: from, end: from })
  assert.equal(segment(from, to, 60).start.x, 50)
})
test('rewiring interpolates real node positions and rejects missing endpoints', () => {
  const old: NetworkFrame = {
    nodes: [
      { ...a, x: 20, y: 30 },
      { ...b, x: 90, y: 30 },
    ],
    links: [[a.id, b.id]],
  }
  const next: NetworkFrame = {
    nodes: [
      { ...a, x: 20, y: 70 },
      { ...b, x: 90, y: 0 },
    ],
    links: [[b.id, a.id]],
  }
  const half = networkLayout(old, next, 0.5)
  assert.deepEqual(
    half.nodes.map((v) => v.y),
    [50, 15],
  )
  assert.ok(half.links.every((edge) => edge.progress > 0))
  assert.deepEqual(
    networkLayout(old, next, 1).links.map((l) => l.progress),
    [0, 1],
  )
  assert.throws(() => networkLayout(old, { ...next, nodes: [] }, 1))
  assert.throws(() => networkLayout(old, { ...next, links: [[b.id, b.id]] }, 0.5))
})
test('short lookup returns only selected component imports', () => {
  const recipe = (...args: string[]) =>
    execFileSync(process.execPath, ['src/motion/recipes.mjs', ...args], { encoding: 'utf8' })
  const pair = recipe('manual', 'row')
  assert.match(pair, /useMotion/)
  assert.match(pair, /MemoryRow/)
  assert.doesNotMatch(pair, /NetworkMotion/)
  assert.ok(pair.length < 900)
  for (const key of ['network', 'edge', 'focus', 'quiz']) assert.ok(recipe('time', key).length < 1200)
})
