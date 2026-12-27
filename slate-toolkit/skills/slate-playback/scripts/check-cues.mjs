// Run with Node. No network or project dependencies.
import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
const nonempty = (v) => typeof v === 'string' && v.trim().length > 0
function list(a, label) {
  assert(
    Array.isArray(a) && a.length && a.every(nonempty) && new Set(a).size === a.length,
    label + ' needs distinct nonempty strings',
  )
}
try {
  assert(process.argv[2], 'Pass a cue JSON file')
  const { languages, cues } = JSON.parse(readFileSync(process.argv[2], 'utf8'))
  list(languages, 'languages')
  assert(Array.isArray(cues) && cues.length, 'Missing cues')
  list(
    cues.map((c) => c.id),
    'cue ids',
  )
  let total = 0
  for (const [i, c] of cues.entries()) {
    const ok = (value, what) => assert(value, c.id + ' · ' + what)
    list(c.actors, c.id + ' actors')
    for (const key of ['action', 'before', 'after']) ok(nonempty(c[key]), 'missing ' + key)
    ok(Number.isSafeInteger(c.durationMs) && c.durationMs > 0, 'durationMs must be a positive integer')
    if (i) ok(c.before === cues[i - 1].after, 'before must match previous after')
    for (const lang of languages) ok(nonempty(c.caption?.[lang]), 'missing caption for ' + lang)
    total += c.durationMs
  }
  console.log(cues.length + ' cues, ' + total + ' ms before speech holds, ' + languages.join(', '))
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
}
