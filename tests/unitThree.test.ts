import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execute, show } from '../src/courseCore'
import { unitThree } from '../src/unitThree'
for (const [i, d] of unitThree.entries())
  test(d.title, () => {
    for (const input of [d.example, d.alternate, '']) assert.ok(execute(d, input).length)
    assert.throws(() => execute(d, '?'))
    if (i >= 4)
      for (const a of [[4, -1, 4, 0], [1], [3, 2, 1], []]) {
        const final = execute(d, a.join(' ')).at(-1)!
        assert.equal(final.cells[0], show([...a].sort((x, y) => x - y)))
      }
    else assert.throws(() => execute(d, '0'))
  })
test('triangular loop counts actual inner iterations', () =>
  assert.ok(execute(unitThree[2], '4').at(-1)!.cells.includes('Operations: 10')))
