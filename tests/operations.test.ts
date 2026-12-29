import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseStackOps } from '../src/course/tmc203/unit-1/stacks/operations'
import { parseQueueOperations } from '../src/course/tmc203/unit-1/queues/operations'

test('queue commands preserve raw input, signed values and separators', () => {
  assert.deepEqual(parseQueueOperations(' INSERT -999; delete,\ninsert 0 '), [
    { k: 'insert', raw: 'INSERT -999', arg: -999 },
    { k: 'delete', raw: 'delete' },
    { k: 'insert', raw: 'insert 0', arg: 0 },
  ])
  assert.throws(() => parseQueueOperations('delete 4'), /Write it as "delete"/)
  assert.throws(() => parseQueueOperations('insert 1000'), /insert num/)
})

test('peek is only available in the array stack', () => {
  assert.deepEqual(parseStackOps('PEEK', 'array'), [{ k: 'peek', raw: 'PEEK' }])
  assert.throws(() => parseStackOps('peek', 'linked'), { message: '"peek" is not a step here. Use: push num, pop.' })
  for (const kind of ['array', 'linked'] as const) {
    const parse = (text: string) => kind === 'array' ? parseStackOps(text, 'array') : parseStackOps(text, 'linked')
    assert.deepEqual(parse('push -1; pop').map(op => op.k), ['push', 'pop'])
    assert.throws(() => parse('pop 1'), /Write it as "pop"/)
    assert.throws(() => parse('push 1000'), /push num/)
    assert.throws(() => parse(' ; '), /at least one/)
    assert.equal(parse('pop,'.repeat(12)).length, 12)
    assert.throws(() => parse('pop,'.repeat(13)), /12 steps/)
  }
})
