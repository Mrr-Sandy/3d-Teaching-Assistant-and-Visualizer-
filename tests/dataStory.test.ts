import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  scan,
  correct,
  register,
  updated,
  slot,
  story,
  chapters,
  phase,
  firstOut,
  lastOut,
} from '../src/course/tmc203/unit-1/basic-terminology/dataStory'
import { englishVoice } from '../src/useDataPlayer'

test('search counts inspected records and stops at the exact ID', () => {
  const same = register.map((r) => ({ ...r, name: 'Asha', mark: 91 }))
  assert.deepEqual(
    scan(same, 'S2').map((s) => [s.index, s.match, s.checks]),
    [
      [0, false, 1],
      [1, true, 2],
    ],
  )
  assert.deepEqual(scan([], 'S1'), [])
  const missing = scan(same, 'S4')
  assert.equal(missing.length, 3)
  assert.ok(missing.every((s) => !s.match))
  assert.equal(
    scan(
      Array.from({ length: 5000 }, (_, i) => ({ id: String(i), name: 'A', mark: 90 })),
      '4999',
    ).length,
    5000,
  )
})
test('a correction preserves the register and rejects stale indexes and invalid marks', () => {
  assert.equal(register[slot].mark, 91)
  assert.deepEqual(
    updated.map((r) => r.mark),
    [72, 95, 64],
  )
  assert.equal(updated[0], register[0])
  for (const m of [-1, 101, NaN, 9.1]) assert.throws(() => correct(register, slot, 'S2', m))
  for (const m of [0, 100]) assert.equal(correct(register, slot, 'S2', m)[slot].mark, m)
  assert.throws(() => correct([register[1], register[0]], slot, 'S2', 75))
  assert.throws(() => correct(register, -1, 'S1', 75))
})
test('all chapters have English cues, matching comparisons, and deterministic animation poses', () => {
  assert.deepEqual([...new Set(story.map((b) => b.chapter))], chapters)
  for (const b of story) {
    assert.doesNotMatch(b.text + b.question, /[\u0900-\u097F]/)
    if (b.check) assert.ok(b.code?.includes('[' + b.check.index + ']'))
  }
  assert.equal(firstOut, 'A')
  assert.equal(lastOut, 'C')
  assert.deepEqual(
    [-1, 500, 1200].map((t) => phase(t, 0, 1000)),
    [0, 0.5, 1],
  )
})
test('speech only selects English voices', () => {
  const voices = ['hi-IN', 'en-US', 'en-IN'].map((lang) => ({ lang }) as SpeechSynthesisVoice)
  assert.equal(englishVoice(voices)?.lang, 'en-IN')
  assert.equal(englishVoice(voices.slice(0, 2))?.lang, 'en-US')
  assert.equal(englishVoice(voices.slice(0, 1)), undefined)
})
