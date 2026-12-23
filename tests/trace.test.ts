import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSteps, linePosition } from '../src/algorithms'
import { programFor } from '../src/programs'
import { type Input, modes, code, capacity } from '../src/catalog'
import { schema, restore } from '../src/session'

test('every dry run points to a real instruction and agrees with the key steps', () => {
  for (const model of Object.keys(modes) as Input['model'][]) {
    for (const op of modes[model])
      for (const variant of [false, true])
        for (const a of [
          [],
          [1],
          [3, 2, 1],
          [1, 3, 4],
          Array.from({ length: capacity(model) }, (_, i) => capacity(model) - i),
        ]) {
          const b: Input = {
            model,
            op,
            variant,
            a,
            index: 1,
            target: 2,
            value: 4,
            edges:
              model === 'Graphs' && a.length >= 3
                ? [
                    [0, 1],
                    [1, 2],
                    [2, 0],
                  ]
                : [],
          }
          const source = programFor(b),
            trace = createSteps(b, true)
          assert.deepEqual(
            trace.filter((f) => !f.detail),
            createSteps(b),
          )
          for (const frame of trace) {
            assert.ok(source[frame.pc]?.source.trim(), op)
            assert.ok(code[op][frame.line], op)
            assert.ok(frame.locals.length > 0)
            assert.equal(source[frame.pc].line, frame.line)
          }
        }
  }
})
test('linear search follows actual comparisons, including a miss', () => {
  const b = restore(true).boards['0.0.0']
  const run = createSteps(b, true)
  const ids = run.map((f) => programFor(b)[f.pc].id)
  assert.deepEqual(ids, [
    'loop',
    'compare',
    'loop',
    'compare',
    'loop',
    'compare',
    'loop',
    'compare',
    'found',
  ])
  assert.equal(run[b.pos].i, 2)
  assert.equal(run[b.pos].comparisons, 3)
  assert.equal(linePosition(b, 2), b.pos)
  assert.match(run[b.pos].locals, /A\[i\] = 19/)
  assert.equal(createSteps({ ...b, target: 44 }, true).at(-1)!.pc, 3)
})
test('legacy sessions retain their step and notes', () => {
  const old = restore(true),
    b = old.boards['0.0.0']
  b.pos = 2
  delete b.lineSteps
  const current = schema.parse(old).boards['0.0.0']
  assert.equal(current.pos, 5)
  assert.deepEqual(current.marks, b.marks)
})
test('binary search branches and sort swaps are recorded with local values', () => {
  const b: Input = { ...restore(true).boards['0.0.0'], op: 'binary', a: [5, 3, 2, 9], target: 5 }
  const steps = createSteps(b, true),
    ids = steps.map((f) => programFor(b)[f.pc].id)
  assert.deepEqual(ids, [
    'bounds',
    'loop',
    'middle',
    'compare',
    'side',
    'right',
    'loop',
    'middle',
    'compare',
    'found',
  ])
  assert.match(steps[5].locals, /lo = 2/)
  b.op = 'bubble'
  const swapped = createSteps(b, true).find((f) => programFor(b)[f.pc].id === 'swap')!
  assert.deepEqual(swapped.a, [3, 5, 2, 9])
  assert.equal(swapped.pair, 1)
})
