import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  duplicateRegister,
  findByField,
  registerRecords,
  wordsChapters,
  wordsDuration,
  wordsStory,
} from '../src/course/tmc203/unit-1/basic-terminology/wordsStory'

test('primary key roll uniquely identifies a record even when names repeat', () => {
  assert.equal(registerRecords.length, 3)
  assert.equal(findByField(duplicateRegister, 'name', 'Asha').length, 2)
  const byRoll = findByField(duplicateRegister, 'roll', 2)
  assert.equal(byRoll.length, 1)
  assert.equal(byRoll[0].fullName, 'Asha Verma')
})

test('all Words chapters have English cues and valid durations', () => {
  assert.deepEqual([...new Set(wordsStory.map((b) => b.chapter))], wordsChapters)
  for (const beat of wordsStory) {
    assert.doesNotMatch(beat.text + beat.question, /[\u0900-\u097F]/)
    assert.ok(wordsDuration(beat) >= 5000)
  }
})
