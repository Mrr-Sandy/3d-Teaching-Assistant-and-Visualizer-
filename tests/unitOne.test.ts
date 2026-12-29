import { test } from 'node:test'
import assert from 'node:assert/strict'
import { examples, titles, trace, variants } from '../src/course/tmc203/unit-1'
for (const [i, title] of titles.entries()) {
  test(title + ' produces replayable instruction states', () => {
    const frames = trace(i, examples[i])
    assert.ok(frames.length > 1)
    assert.ok(frames.every((f) => f.instruction && f.message))
    assert.deepEqual(trace(i, examples[i]), frames)
    assert.throws(() => trace(i, '?'))
  })
}
const last = (topic: number, text: string, mode?: string) => trace(topic, text, mode).at(-1)!
test('record keys survive duplicate marks; memory guards NULL, free and allocation failure', () => {
  assert.deepEqual(trace(0, '8,8')[0].cells, [
    'Record 0 · key S1 · marks 8',
    'Record 1 · key S2 · marks 8',
  ])
  assert.equal(trace(0, '')[0].cells.length, 0)
  assert.throws(() => trace(0, '101'))
  const f = trace(1, 'alloc 9; write 3; fail; read; free; read; alloc 1')
  assert.deepEqual(f[3].cells, f[2].cells)
  assert.equal(f[4].message, 'Read 3')
  assert.match(f[6].message, /NULL/)
  assert.match(f[7].cells[0], /A2/)
})
test('LIFO, FIFO, ring wrap and double-ended transitions', () => {
  for (const topic of [2, 3]) assert.equal(last(topic, 'push 1; push 2; pop').message, 'pop returns 2')
  for (const mode of variants(5))
    assert.equal(last(5, 'enqueue 1; enqueue 2; dequeue', mode).message, 'dequeue returns 1')
  const q = 'enqueue 1; enqueue 2; enqueue 3; enqueue 4; dequeue; enqueue 5'
  assert.match(last(5, q).message, /Overflow/)
  assert.equal(last(6, q).cells[0], '[0] 5')
  assert.match(last(6, q + '; enqueue 6').message, /Overflow/)
  for (const topic of [2, 3, 5, 6, 7, 8])
    assert.match(
      last(topic, ['', '', 'pop', 'pop', '', 'dequeue', 'dequeue', 'popfront', 'take'][topic]).message,
      /Underflow/,
    )
  assert.equal(last(7, 'front 1; back 2; front 3; popback; popfront').message, 'popfront returns 3')
})
test('ordered priority insertion is stable for ties', () => {
  assert.deepEqual(
    trace(8, 'add 7 3; add 9 1; add 8 3; take; take; take')
      .filter((f) => f.message.startsWith('take'))
      .map((f) => f.message),
    ['take returns 9', 'take returns 7', 'take returns 8'],
  )
})
test('nodes keep identities and terminate at the correct boundary', () => {
  for (const [topic, mode, end] of [
    [9, '', 'NULL'],
    [10, 'Linear header', 'NULL'],
    [10, 'Circular sentinel', 'H'],
    [11, '', 'N1'],
    [12, '', 'NULL'],
  ] as const) {
    const frames = trace(topic, 'append 7; append 7; walk', mode)
    assert.deepEqual(
      frames.filter((f) => f.message.startsWith('Visit')).map((f) => f.message),
      ['Visit N1 = 7', 'Visit N2 = 7'],
    )
    assert.equal(frames.at(-1)?.message, 'Stop at ' + end)
  }
  assert.match(last(10, '', 'Circular sentinel').cells.join(' '), /prev H · next H/)
  assert.match(last(10, '', 'Linear header').cells.join(' '), /prev NULL · next NULL/)
  assert.equal(trace(12, 'append 2; append 5; reverse').at(-2)?.message, 'Visit N1 = 2')
})
test('expression representations preserve grouping and operand order', () => {
  for (const [mode, expr] of [
    ['Infix', '(a-b)/c'],
    ['Prefix', '/ - a b c'],
    ['Postfix', 'a b - c /'],
  ]) {
    assert.deepEqual(last(4, expr, mode).cells, [
      'Infix: ( ( a - b ) / c )',
      'Prefix: / - a b c',
      'Postfix: a b - c /',
    ])
  }
  assert.equal(last(4, 'a+b*c').cells[1], 'Prefix: + a * b c')
  for (const expr of ['a+', '(a+b', 'a b', '(a+)']) assert.throws(() => trace(4, expr))
})
