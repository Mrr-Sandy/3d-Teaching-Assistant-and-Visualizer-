import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  baseItems,
  deletedItems,
  insertedItems,
  mergedResult,
  opsChapters,
  opsDuration,
  opsStory,
  searchItems,
  sortedItems,
} from '../src/course/tmc203/unit-1/basic-terminology/opsStory'

test('search, insert, delete, sort, and merge compute exact results', () => {
  assert.equal(searchItems(baseItems, 9), 2)
  assert.equal(searchItems(baseItems, 99), -1)
  assert.deepEqual(
    insertedItems.map((x) => x.label),
    [7, 3, 8, 9, 5],
  )
  assert.deepEqual(
    deletedItems.map((x) => x.label),
    [7, 3, 5],
  )
  assert.deepEqual(
    sortedItems.map((x) => x.label),
    [3, 5, 7, 9],
  )
  assert.deepEqual(mergedResult, [3, 5, 7, 9])
})

test('all Operations chapters have English cues and valid durations', () => {
  assert.deepEqual([...new Set(opsStory.map((b) => b.chapter))], opsChapters)
  for (const beat of opsStory) {
    assert.doesNotMatch(beat.text + beat.question, /[\u0900-\u097F]/)
    assert.ok(opsDuration(beat) >= 5000)
  }
})
