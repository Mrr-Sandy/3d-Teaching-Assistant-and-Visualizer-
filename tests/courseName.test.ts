import { test } from 'node:test'
import assert from 'node:assert/strict'
import { upgradeCourse, tmcCourse } from '../src/tmcCourse'
test('renames both deployed course shapes while preserving unrelated subjects', () => {
  for (const units of [tmcCourse.units.slice(0, 1), tmcCourse.units]) {
    const course = upgradeCourse({ title: 'TMC 203 · Data Structures', units })
    assert.equal(course.title, 'Data Structure')
    assert.equal(course.units.length, 5)
    assert.equal(course.units[0], units[0])
  }
  const unrelated = {
    title: 'TMC 203 · Data Structures',
    units: [
      { title: 'Custom', topics: [{ title: 'Custom topic', model: 'Notes' as const, subtopics: [] }] },
    ],
  }
  assert.equal(upgradeCourse(unrelated), unrelated)
})
