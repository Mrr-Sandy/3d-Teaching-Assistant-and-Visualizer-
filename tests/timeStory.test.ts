import { test } from 'node:test'
import assert from 'node:assert/strict'
import { countSteps, timeChapters, timeDuration, timeStory } from '../src/course/tmc203/unit-1/basic-terminology/timeStory'

test('countSteps computes exact O(1), O(n), and O(n²) step counts', () => {
  assert.equal(countSteps('O(1)', 5), 1)
  assert.equal(countSteps('O(1)', 100), 1)
  assert.equal(countSteps('O(n)', 5), 5)
  assert.equal(countSteps('O(n)', 100), 100)
  assert.equal(countSteps('O(n²)', 5), 25)
  assert.equal(countSteps('O(n²)', 100), 10000)
})

test('all Time chapters have English cues and valid durations', () => {
  assert.deepEqual([...new Set(timeStory.map((b) => b.chapter))], timeChapters)
  for (const beat of timeStory) {
    assert.doesNotMatch(beat.text + beat.question, /[\u0900-\u097F]/)
    assert.ok(timeDuration(beat) >= 5000)
  }
})
