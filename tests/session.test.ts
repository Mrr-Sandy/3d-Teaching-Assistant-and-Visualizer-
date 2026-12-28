import { test } from 'node:test'
import assert from 'node:assert/strict'
import { extract, initial } from '../src/syllabus'
import { fresh, restore, schema } from '../src/session'
test('default syllabus, combined topics and subtopics', () => {
  assert.deepEqual(
    initial.units.map((u) => u.topics.map((t) => t.title)),
    [
      ['Arrays', 'Searching', 'Sorting'],
      ['Linked lists', 'Stacks', 'Queues'],
      ['Trees', 'Graphs'],
      ['Coming soon'],
      ['Coming soon'],
    ],
  )
  const c = extract(
    'Subject: CS\nUnit I: Arrays, traversal, deletion, binary search\nModule II: Binary search trees, Graphs, BFS, DFS\nUnit 3: Databases',
  )
  assert.equal(c.title, 'CS')
  assert.deepEqual(c.units[0].topics[0].subtopics, ['traversal', 'deletion'])
  assert.equal(c.units[0].topics[1].op, 'binary')
  assert.equal(c.units[1].topics[0].variant, true)
  assert.equal(c.units[1].topics[0].model, 'Trees')
  assert.deepEqual(c.units[1].topics[1].subtopics, ['BFS', 'DFS'])
  assert.equal(c.units[2].topics[0].model, 'Notes')
  assert.throws(() => extract('   '))
})
test('validate a complete session and reject corrupt data', () => {
  const s = restore(true)
  s.courses.push(extract('DSA\nUnit I: Queues, BFS, stacks\nUnit II: Trees, BST, linked lists'))
  s.courses.forEach((c, i) =>
    c.units.forEach((u, j) =>
      u.topics.forEach((t, k) => {
        s.boards[[i, j, k].join('.')] = fresh(t)
      }),
    ),
  )
  assert.deepEqual(schema.parse(JSON.parse(JSON.stringify(s))), JSON.parse(JSON.stringify(s)))
  assert.throws(() => schema.parse({ ...s, current: [2, 0, 0] }))
  assert.throws(() => schema.parse({ ...s, boards: {} }))
  s.boards['0.0.0'].edges = [[0, 99]]
  assert.throws(() => schema.parse(s))
})
