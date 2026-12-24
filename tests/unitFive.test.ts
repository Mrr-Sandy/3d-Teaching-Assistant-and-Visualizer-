import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execute } from '../src/courseCore'
import { unitFive } from '../src/unitFive'
for (const d of unitFive)
  test(d.title, () => {
    for (const m of d.modes)
      for (const s of [d.example, d.alternate, '']) assert.ok(execute(d, s, m).length)
    assert.throws(() => execute(d, '?'))
  })
test('record organizations preserve distinct colliding keys through updates and deletion', () => {
  for (const d of unitFive.slice(0, 6))
    for (const m of d.modes) {
      assert.equal(execute(d, '1=A 8=B 15=C !1 ~15=D ?15', m).at(-1)!.message, 'Found 15 = D')
    }
  assert.ok(
    execute(unitFive[4], '11=A 12=B 13=C ?13', 'ISAM').some((f) => f.message === 'Overflow block 1'),
  )
})
test('multiway tree searches agree with set membership after splits, merges and root collapse', () => {
  for (const i of [6, 7, 8]) {
    const input = '8 3 15 2 7 10 16 1 4 6 9 5 12 13 14 11'
    for (let k = 1; k <= 16; k++)
      assert.equal(execute(unitFive[i], input + ' ?' + k).at(-1)!.message, 'Key ' + k + ' found')
    if (i < 8) {
      let s = input
      for (const k of [8, 1, 16, 4, 5, 2, 3, 6, 7, 9, 10, 11, 12, 13, 14, 15]) {
        s += ' !' + k
        if (s.split(' ').length >= 29) break
        assert.equal(execute(unitFive[i], s + ' ?' + k).at(-1)!.message, 'Key ' + k + ' absent')
      }
      assert.equal(execute(unitFive[i], '1 2 3 4 !1 !2 !3 !4 ?4').at(-1)!.message, 'Key 4 absent')
    }
  }
})

test('B+ removals repair leaf links and route lookups through updated separators', () => {
  const s = '1 2 3 4 5 6 7 8 9 10 !1 !2 !3 !5 !7 !9'
  assert.ok(
    execute(unitFive[8], s + ' ?2..8')
      .at(-1)!
      .cells.includes('Matches: 4 → 6 → 8'),
  )
  for (const k of [4, 6, 8, 10])
    assert.equal(execute(unitFive[8], s + ' ?' + k).at(-1)!.message, 'Key ' + k + ' found')
  assert.equal(execute(unitFive[8], s + ' !4 !6 !8 !10 ?10').at(-1)!.message, 'Key 10 absent')
})
