import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  adtChapters,
  adtDuration,
  adtSampleResult,
  adtStory,
  runStackContract,
} from '../src/course/tmc203/unit-1/basic-terminology/adtStory'

test('stack ADT contract returns identical outputs for push/peek/pop', () => {
  assert.deepEqual(adtSampleResult.outputs, [30, 30])
  assert.deepEqual(adtSampleResult.stack, [10, 20])
  assert.deepEqual(runStackContract([['push', 10], ['push', 20], ['pop']]).outputs, [20])
})

test('all ADT chapters have English cues and valid durations', () => {
  assert.deepEqual([...new Set(adtStory.map((b) => b.chapter))], adtChapters)
  for (const beat of adtStory) {
    assert.doesNotMatch(beat.text + beat.question, /[\u0900-\u097F]/)
    assert.ok(adtDuration(beat) >= 5000)
  }
})
