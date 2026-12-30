import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  renameSync,
  symlinkSync,
  unlinkSync,
  statSync,
} from 'node:fs'
import { join, resolve } from 'node:path'
import { artifact, completedFixture, maintenance } from '../../scripts/workflow/maintenance.mjs'
import { knowledge, plan, brief } from '../../scripts/workflow/context.mjs'

const run =
  process.env.SLATE_RUN ||
  new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').replace('.', '-').replace('Z', '')
assert.match(run, /^\d{8}-\d{6}-\d{3}$/)
const root = resolve('.agent-workflow/artifacts', run)
mkdirSync(root, { recursive: true })
function isolated(name, check) {
  test(name, () => {
    const old = process.cwd()
    const dir = mkdtempSync(join(root, 'team-'))
    try {
      process.chdir(dir)
      execFileSync('git', ['init', '--quiet'], { windowsHide: true })
      check()
    } finally {
      process.chdir(old)
    }
    completedFixture(dir)
  })
}
const day = 86400000
function output(kind, state = 'success', name = 'output.txt') {
  const { id, folder } = artifact(['open', kind])
  const path = join(folder, name)
  writeFileSync(path, 'generated')
  if (state !== 'active') artifact([state, id, name])
  return { id, folder, path }
}

isolated('only completed, unchanged, registered outputs expire and preview never deletes', () => {
  const log = output('logs'),
    screen = output('screenshots'),
    report = output('reports')
  const failed = output('logs', 'failure'),
    active = output('logs', 'active')
  const resolved = output('reports', 'failure')
  artifact(['resolved', resolved.id, 'output.txt'])
  const build = output('build'),
    script = output('script')
  assert.ok(!existsSync(build.path) && !existsSync(script.path))
  const now = Date.now() + 10
  assert.equal(maintenance(false, now).eligible, 0)
  assert.equal(maintenance(false, now + day).eligible, 1)
  assert.ok(existsSync(log.path))
  assert.equal(maintenance(false, now + 2 * day).eligible, 3)
  assert.equal(maintenance(false, now + 3 * day).eligible, 4)
  assert.equal(maintenance(true, now + 4 * day).removed, 4)
  for (const item of [log, screen, report, resolved]) assert.ok(!existsSync(item.path))
  for (const item of [failed, active]) assert.ok(existsSync(item.path))
  assert.equal(maintenance(true).skipped, true)
})

isolated('protect legacy files, recovery, modified evidence, undeclared files and junctions', () => {
  const legacy = '.agent-workflow/artifacts/20000101-000000-000/logs'
  mkdirSync(legacy, { recursive: true })
  writeFileSync(join(legacy, 'mine.txt'), 'mine')
  const changed = output('logs')
  writeFileSync(changed.path, 'user edits')
  const extra = output('logs')
  writeFileSync(join(extra.folder, 'unexpected.txt'), 'user file')
  const unknown = output('logs', 'active')
  assert.throws(() => artifact(['success', unknown.id, 'different.txt']), /List every/)
  const backup = output('build', 'active', 'backup.txt')
  assert.throws(() => artifact(['success', backup.id, 'backup.txt']), /Protected/)
  const linked = output('reports')
  const link = join(linked.folder, 'linked')
  symlinkSync(resolve(legacy), link, process.platform === 'win32' ? 'junction' : 'dir')
  assert.equal(maintenance(true, Date.now() + 30 * day).removed, 0)
  for (const f of [changed, extra, backup, linked, unknown]) assert.ok(existsSync(f.path))
  assert.equal(readFileSync(join(legacy, 'mine.txt'), 'utf8'), 'mine')
  unlinkSync(link)
})

isolated(
  'local knowledge index refreshes edits, moves and removals and supports full retrieval',
  () => {
    const dir = '.agent-workflow/knowledge'
    mkdirSync(dir, { recursive: true })
    for (let i = 0; i < 20; i++)
      writeFileSync(join(dir, i + '.md'), '# Pointer ' + i + '\nReusable simulator lesson')
    assert.equal(knowledge(['simulator']).length, 5)
    const cache = '.git/slate-team/knowledge-v1.json'
    const before = statSync(cache, { bigint: true }).mtimeNs
    assert.equal(knowledge(['--all', 'simulator']).length, 20)
    assert.equal(statSync(cache, { bigint: true }).mtimeNs, before)
    writeFileSync(join(dir, '4.md'), '# Revised\nHeap')
    renameSync(join(dir, '4.md'), join(dir, 'heap.md'))
    unlinkSync(join(dir, '5.md'))
    assert.equal(knowledge(['heap'])[0].file, join(dir, 'heap.md'))
    assert.equal(knowledge(['--all', 'simulator']).length, 18)
    writeFileSync(cache, 'truncated')
    assert.equal(knowledge(['heap']).length, 1)
  },
)

test('routine output stays short and risk escalates for integration changes', () => {
  assert.equal(plan([]).mode, 'minimal')
  assert.equal(plan(['README.md']).mode, 'light')
  assert.equal(plan(['src/shared/Video.tsx']).mode, 'standard')
  assert.equal(plan(['README.md', 'src/session.ts']).mode, 'advanced')
  const changes = Array.from({ length: 1000 }, (_, i) => 'M\tfile' + i).join('\n')
  const result = brief({ base: 'a', incoming: 'b', commits: 'change', changes })
  assert.equal(result.paths, 1000)
  assert.equal(result.review, true)
  assert.ok(JSON.stringify(result).length < 150)
})
