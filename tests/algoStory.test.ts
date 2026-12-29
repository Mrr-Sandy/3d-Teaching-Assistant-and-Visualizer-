import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  algoChapters,
  algoDuration,
  algoInput,
  algoStory,
  biggestTrace,
  traceBiggest,
} from '../src/course/tmc203/unit-1/basic-terminology/algoStory'

test('traceBiggest records exact comparisons and updates', () => {
  assert.equal(biggestTrace.length, algoInput.length)
  assert.deepEqual(
    biggestTrace.map((s) => [s.index, s.bestValue, s.updated]),
    [
      [0, 7, true],
      [1, 7, false],
      [2, 9, true],
      [3, 9, false],
    ],
  )
  assert.deepEqual(traceBiggest([]), [])
})

test('all Algorithm chapters have English cues and valid durations', () => {
  assert.deepEqual([...new Set(algoStory.map((b) => b.chapter))], algoChapters)
  for (const beat of algoStory) {
    assert.doesNotMatch(beat.text + beat.question, /[\u0900-\u097F]/)
    assert.ok(algoDuration(beat) >= 5000)
  }
})
