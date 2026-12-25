import { test } from 'node:test'
import assert from 'node:assert/strict'
import { upgradeCourse, tmcCourse } from '../src/tmcCourse'
import { extract, example, initial, upgradeBasicCourse } from '../src/syllabus'
test('renames deployed course shapes while preserving unrelated subjects', () => {
  for (const legacy of ['TMC 203 · Data Structures', 'Data Structure']) {
    for (const units of [tmcCourse.units.slice(0, 1), tmcCourse.units]) {
      const course = upgradeCourse({ title: legacy, units })
      assert.equal(course.title, 'Advanced DSA')
      assert.equal(course.units.length, 5)
      assert.equal(course.units[0], units[0])
    }
  }
  const unrelated = {
    title: 'TMC 203 · Data Structures',
    units: [
      { title: 'Custom', topics: [{ title: 'Custom topic', model: 'Notes' as const, subtopics: [] }] },
    ],
  }
  assert.equal(upgradeCourse(unrelated), unrelated)
})
test('renames legacy 3-unit DSA to 5-unit Basic DSA', () => {
  const legacy = { ...extract(example), title: 'DSA' }
  const upgraded = upgradeBasicCourse(legacy)
  assert.equal(upgraded.title, 'Basic DSA')
  assert.equal(upgraded.units.length, 5)
  assert.deepEqual(upgraded.units.slice(0, 3), legacy.units)
  assert.deepEqual(upgraded, initial)
  const custom = {
    title: 'DSA',
    units: [{ title: 'Custom', topics: [{ title: 'Notes only', model: 'Notes' as const, subtopics: [] }] }],
  }
  assert.equal(upgradeBasicCourse(custom), custom)
})
