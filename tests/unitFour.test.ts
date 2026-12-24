import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execute } from '../src/courseCore'
import { unitFour } from '../src/unitFour'
for (const d of unitFour)
  test(d.title, () => {
    for (const m of d.modes)
      for (const s of [d.example, d.alternate, '']) assert.ok(execute(d, s, m).length)
    assert.throws(() => execute(d, 'bad'))
  })
test('rotations, successor deletion, heap roots, collisions and rehash lookup', () => {
  for (const seq of ['3 2 1', '1 2 3', '3 1 2', '1 3 2'])
    assert.equal(execute(unitFour[4], seq).at(-1)!.cells[0], 'Root: 2')
  assert.equal(execute(unitFour[3], '2 1 3 !2 ?2').at(-1)!.message, 'Key 2 absent')
  assert.equal(execute(unitFour[2], '2 1 3').at(-1)!.cells[0], '1 → 2 → 3')
  for (const m of ['Min heap', 'Max heap'])
    assert.equal(
      execute(unitFour[5], '1 3 2 pop', m).at(-1)!.message,
      m === 'Min heap' ? 'Removed 1' : 'Removed 3',
    )
  for (const i of [9, 10])
    assert.equal(execute(unitFour[i], '0 7 14 21 28 35 42 49').at(-1)!.message, 'Table full')
  assert.equal(execute(unitFour[12], '1 8 15 22 29 36 ?8').at(-1)!.message, 'Found 8')
})
