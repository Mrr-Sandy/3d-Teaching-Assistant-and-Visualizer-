import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  classifyStructure,
  typesChapters,
  typesDuration,
  typesStory,
} from '../src/course/tmc203/unit-1/basic-terminology/typesStory'

test('classifies primitive, linear, and non-linear structures accurately', () => {
  assert.equal(classifyStructure('int'), 'primitive')
  assert.equal(classifyStructure('pointer'), 'primitive')
  assert.equal(classifyStructure('array'), 'linear')
  assert.equal(classifyStructure('linked list'), 'linear')
  assert.equal(classifyStructure('tree'), 'non-linear')
  assert.equal(classifyStructure('graph'), 'non-linear')
})

test('all Types chapters have English cues and valid durations', () => {
  assert.deepEqual([...new Set(typesStory.map((b) => b.chapter))], typesChapters)
  for (const beat of typesStory) {
    assert.doesNotMatch(beat.text + beat.question, /[\u0900-\u097F]/)
    assert.ok(typesDuration(beat) >= 5000)
  }
})
