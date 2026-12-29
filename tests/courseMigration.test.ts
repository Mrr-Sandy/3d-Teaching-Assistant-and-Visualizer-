import { test } from 'node:test'
import assert from 'node:assert/strict'
import { unitOne } from '../src/course/tmc203/unit-1'
import { tmcCourse, upgradeCourse } from '../src/tmcCourse'
import { fresh, schema } from '../src/session'
test('a legacy one-unit session gains four units while keeping its active board and exercise', () => {
  const board = {
    ...fresh(unitOne.units[0].topics[6]),
    exercise: { source: 'enqueue 4', variant: '', step: 1 },
  }
  const session = schema.parse({
    version: 1,
    current: [0, 0, 6],
    courses: [unitOne],
    boards: { '0.0.6': board },
    split: 0.6,
    grid: true,
  })
  assert.deepEqual(session.boards['0.0.6'], board)
  assert.deepEqual(session.current, [0, 0, 6])
  assert.deepEqual(session.courses[0], tmcCourse)
  assert.deepEqual(schema.parse(session), session)
  const custom = { ...unitOne, title: 'My course' }
  assert.equal(upgradeCourse(custom), custom)
})
