import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execute } from '../src/courseCore'
import { unitTwo } from '../src/unitTwo'
for (const def of unitTwo)
  test(def.title, () => {
    for (const mode of def.modes.length ? def.modes : [''])
      for (const input of [def.example, def.alternate, '']) {
        const f = execute(def, input, mode)
        assert.ok(f.length)
        assert.deepEqual(f, execute(def, input, mode))
      }
    assert.throws(() => execute(def, '?'))
  })
test('removing a binary left child preserves the right slot and inorder traversal', () => {
  const f = execute(unitTwo[3], 'A>L:B A>R:C !B', 'Inorder').at(-1)!
  assert.ok(f.cells.includes('A · L ∅ · R C'))
  assert.ok(f.cells.includes('Visited: A → C'))
  assert.throws(() => execute(unitTwo[3], 'A>R:B A>R:C'))
})
test('tree links, MST certificates and directed distances', () => {
  const run = (i: number, s: string, m?: string) => execute(unitTwo[i], s, m).at(-1)!
  assert.ok(run(5, 'R>A R>B').cells.includes('A · left (child) ∅ · right (sibling) B'))
  for (const i of [9, 10, 11]) {
    assert.equal(run(i, 'A>B:4 A>C:1 C>B:2').message, 'MST weight 3')
    assert.match(run(i, 'A B').message, /Disconnected/)
  }
  assert.ok(run(13, 'A>B:8 A>C:1 C>B:2').cells.includes('B = 3'))
  assert.match(run(12, 'A>B:-2 B>A:1').message, /Negative cycle/)
  assert.throws(() => run(13, 'A>B:-1'))
  assert.deepEqual(run(6, '1').cells, ['A = 0'])
  assert.throws(() => run(0, 'A>B B>A'))
})
