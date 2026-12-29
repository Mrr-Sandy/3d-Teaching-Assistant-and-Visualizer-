import { test } from 'node:test'
import assert from 'node:assert/strict'
import { empty, trace, order, DQ_CODE, type Operation, type Deque } from '../src/course/tmc203/unit-1/queues/deque/dequeTrace'
import { ringTravel } from '../src/motion'

function run(k: Operation, s = empty, x = 5) {
  return trace([{ k, raw: k, args: k.startsWith('insert') ? [x] : [] }], s)
}

test('wrap to the last slot before writing. Equal values keep distinct IDs', () => {
  const first = run('insertRear').state
  const { frames, state } = run('insertFront', first)
  assert.deepEqual(
    frames.map((f) => f.stage),
    ['check', 'move', 'write'],
  )
  assert.equal(frames[1].state.front, 3)
  assert.equal(frames[1].state.slots[3], null)
  assert.deepEqual(
    order(state).map((i) => i.id),
    [2, 1],
  )
  assert.equal(state.slots[0], first.slots[0])
  assert.deepEqual(
    first.slots.map((i) => i?.value),
    [5, undefined, undefined, undefined],
  )
  const removed = run('deleteRear', state)
  assert.equal(removed.state.rear, 3)
  assert.deepEqual(
    removed.frames.map((f) => f.stage),
    ['check', 'read', 'release', 'return'],
  )
  assert.equal(run('insertRear', removed.state).state.rear, 0)
  assert.equal(run('deleteFront', state).state.front, 0)
})

test('bounded deque agrees with a reference list for every sequence through seven calls', () => {
  function check(s: Deque, list: number[], depth: number) {
    if (!depth) return
    for (const fn of Object.keys(DQ_CODE) as Operation[]) {
      const x = (depth % 3) - 1
      const { state, frames } = run(fn, s, x)
      const next = [...list]
      const result = frames.at(-1)!.result
      if (fn.startsWith('insert')) {
        if (list.length === 4) {
          assert.equal(result, 'Overflow')
          assert.equal(state, s)
        } else if (fn === 'insertRear') next.push(x)
        else next.unshift(x)
      } else if (!list.length) {
        assert.equal(result, 'Underflow')
        assert.equal(state, s)
      } else assert.equal(result, fn === 'deleteRear' ? next.pop() : next.shift())
      assert.deepEqual(
        order(state).map((i) => i.value),
        next,
      )
      assert.equal(state.slots.filter(Boolean).length, next.length)
      assert.equal(state.front === -1, !next.length)
      assert.equal(state.rear === -1, !next.length)
      assert.equal((state.rear + 1) % 4 === state.front, next.length === 4)
      for (const f of frames) {
        const lines = f.hot.map((i) => DQ_CODE[fn].split('\n')[i]).join(' ')
        assert.match(
          lines,
          {
            check: /if /,
            move: /front = rear = 0|else (front|rear) =/,
            write: /\] = x/,
            read: /x = q/,
            release: /front = rear = -1|else (front|rear) =/,
            return: /return x/,
            reject: /printf.*return/,
          }[f.stage],
        )
      }
      check(state, next, depth - 1)
    }
  }
  check(empty, [], 7)
})

test('negative values, zero, underflow and out-of-range input remain distinct', () => {
  for (const value of [-999, -1, 0, 999]) {
    for (const fn of ['deleteFront', 'deleteRear'] as const) {
      const { state, frames } = run(fn, run('insertFront', empty, value).state)
      assert.equal(frames.at(-1)!.result, value)
      assert.equal(run(fn, state).frames.at(-1)!.result, 'Underflow')
    }
  }
  for (const bad of [1000, -1000, 1.5, NaN]) assert.throws(() => run('insertRear', empty, bad))
})

test('ring motion lifts wrap moves, reverses and rejects invalid jumps', () => {
  assert.deepEqual(ringTravel(0, 3, 4, 0.5, 30), { x: 1.5, y: -30 })
  assert.deepEqual(ringTravel(3, 0, 4, 0.75), ringTravel(0, 3, 4, 0.25))
  assert.equal(ringTravel(1, 2, 4, 0.5).y, 0)
  assert.throws(() => ringTravel(-1, 0, 4, 1))
  assert.throws(() => ringTravel(0, 2, 4, 1))
})
