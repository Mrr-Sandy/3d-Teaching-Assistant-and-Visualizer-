import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSteps, graphEdges } from '../src/algorithms'
import { type Input, type Op, capacity, modes, code, numbers } from '../src/catalog'
const run = (op: Op, a = [5, 2, 9, 1], more: Partial<Input> = {}) => {
  const model = (Object.keys(modes) as Input['model'][]).find((m) => modes[m].some((o) => o === op))!
  const start = a.slice()
  const steps = createSteps({
    op,
    a,
    model,
    value: 7,
    target: 9,
    index: 1,
    edges: [],
    variant: false,
    ...more,
  })
  assert.deepEqual(a, start)
  assert.ok(steps.length)
  for (const s of steps) assert.ok(code[op][s.line])
  return steps
}
const last = (...args: Parameters<typeof run>) => run(...args).at(-1)!
for (const op of ['bubble', 'selection', 'insertion'] as const)
  test(op, () => {
    for (let i = 0; i < 243; i++) {
      const a = Array.from({ length: 5 }, (_, j) => (Math.floor(i / 3 ** j) % 3) - 1)
      const result = last(op, a)
      assert.deepEqual(
        result.a,
        a.slice().sort((x, y) => x - y),
      )
      assert.ok(result.comparisons >= 4)
    }
    assert.deepEqual(last(op, [7]).a, [7])
  })
test('array actions and boundary positions', () => {
  assert.deepEqual(last('create').a, [5, 2, 9, 1])
  assert.deepEqual(
    run('traverse').map((s) => s.i),
    [0, 1, 2, 3],
  )
  assert.deepEqual(last('insert').a, [5, 7, 2, 9, 1])
  assert.deepEqual(last('insert', [1], { index: 1 }).a, [1, 7])
  assert.deepEqual(last('delete').a, [5, 9, 1])
  assert.deepEqual(last('delete', [9]).a, [])
  assert.deepEqual(last('update').a, [5, 7, 9, 1])
  assert.equal(last('search', [9, 9]).i, 0)
  assert.equal(last('search').comparisons, 3)
  assert.equal(last('binary').i, 3)
  for (const op of ['binary', 'search'] as const) assert.equal(last(op, [3, 4]).hit, false)
})
test('all empty structures', () => {
  for (const op of Object.values(modes).flat())
    assert.deepEqual(last(op, []).a, ['insert', 'push', 'enqueue', 'node'].includes(op) ? [7] : [])
})
test('LIFO and FIFO', () => {
  for (const [model, add, remove] of [
    ['Stacks', 'push', 'pop'],
    ['Queues', 'enqueue', 'dequeue'],
  ] as const) {
    assert.equal(last(remove, []).code, 'Underflow')
    assert.equal(last(add, Array(capacity(model)).fill(1)).code, 'Overflow')
    const a = last(add, [1, 2]).a as number[]
    assert.equal(last('peek', a, { model }).i, model === 'Stacks' ? 2 : 0)
    assert.deepEqual(last(remove, a).a, model === 'Stacks' ? [1, 2] : [2, 7])
  }
})
test('linked lists and trees', () => {
  for (const variant of [true, false]) {
    assert.deepEqual(last('node', [1, 2], { variant }).a, [1, 7, 2])
    assert.deepEqual(last('unlink', [1, 2], { variant }).a, [1])
    assert.deepEqual(
      run('walk', [1, 2], { variant }).map((f) => f.i),
      [0, 1],
    )
  }
  for (const [op, order] of [
    ['preorder', '5219'],
    ['postorder', '1295'],
    ['inorder', '1259'],
    ['level', '5291'],
  ] as const)
    assert.equal(
      run(op)
        .map((f) => f.a[f.i])
        .join(''),
      order,
    )
  assert.equal(
    run('inorder', [9, 1, 3, 2], { variant: true })
      .map((f) => f.a[f.i])
      .join(''),
    '1239',
  )
})
test('cyclic graph and disconnected node', () => {
  const a = [1, 2, 3, 4, 5],
    edges = graphEdges('1-2,1-3,2-4,4-3', a)
  for (const [op, expected] of [
    ['bfs', '1234'],
    ['dfs', '1243'],
  ] as const)
    assert.equal(
      run(op, a, { index: 0, edges })
        .map((s) => a[s.i])
        .join(''),
      expected,
    )
  assert.throws(() => graphEdges('1-9', a))
})
test('input validation', () => {
  for (const s of ['1234', '1,,2', '1.2', 'a', '1,2,3']) assert.throws(() => numbers(s, 2))
  assert.deepEqual(numbers(' -3, 0', 2), [-3, 0])
  assert.throws(() => numbers('1 1', 2, true))
})
