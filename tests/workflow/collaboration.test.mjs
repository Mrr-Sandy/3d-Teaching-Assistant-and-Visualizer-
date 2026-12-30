import { test as scenario } from 'node:test'
import { completedFixture } from '../../scripts/workflow/maintenance.mjs'
import assert from 'node:assert/strict'
import { execFileSync, execFile } from 'node:child_process'
import { promisify } from 'node:util'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  existsSync,
  unlinkSync,
  renameSync,
} from 'node:fs'
import { resolve, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../../scripts/workflow/index.mjs', import.meta.url))
const root = resolve(
  '.agent-workflow/artifacts',
  process.env.SLATE_RUN ||
    new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').replace('.', '-').replace('Z', ''),
)
assert.ok(root.startsWith(resolve('.agent-workflow/artifacts') + sep))
mkdirSync(root, { recursive: true })
const env = {
  ...process.env,
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: join(root, 'no-config'),
  GIT_ALLOW_PROTOCOL: 'file',
}
for (const key of [
  'GIT_DIR',
  'GIT_WORK_TREE',
  'GIT_INDEX_FILE',
  'GIT_CONFIG_COUNT',
  'GIT_CONFIG_PARAMETERS',
])
  delete env[key]
const options = (cwd) => ({ cwd, env, encoding: 'utf8', stdio: 'pipe', windowsHide: true })
const git = (cwd, ...args) => execFileSync('git', args, options(cwd)).trim()
const agent = (cwd, ...args) => JSON.parse(execFileSync(process.execPath, [cli, ...args], options(cwd)))
const write = (cwd, file, s) => writeFileSync(join(cwd, file), s)
const read = (cwd, file) => readFileSync(join(cwd, file), 'utf8')
const save = (cwd, msg) => {
  git(cwd, 'add', '-A')
  git(cwd, 'commit', '-qm', msg)
}
const push = (cwd) => git(cwd, 'push', 'origin', 'HEAD:refs/heads/main')
const text = 'first\n2\n3\n4\n5\n6\n7\n8\n9\nlast\n'
let currentFixture
function test(name, exercise) {
  scenario(name, async () => {
    currentFixture = undefined
    await exercise()
    // Failure exits before cleanup, preserving the entire isolated repository.
    if (currentFixture) completedFixture(currentFixture)
  })
}
function fixture() {
  const dir = mkdtempSync(join(root, 'team-'))
  currentFixture = dir
  const remote = join(dir, 'origin.git')
  git(dir, 'init', '--bare', '-b', 'main', remote)
  const clones = ['a', 'b', 'c'].map((id) => {
    const cwd = join(dir, id)
    git(dir, 'clone', '--no-hardlinks', remote, cwd)
    git(cwd, 'config', 'user.name', 'Test ' + id)
    git(cwd, 'config', 'user.email', id + '@example.invalid')
    if (id === 'a') {
      write(cwd, 'lesson.txt', text)
      write(cwd, '.gitignore', 'private.txt\n')
      save(cwd, 'Original')
      push(cwd)
    }
    agent(cwd, 'setup')
    return cwd
  })
  return [...clones, remote]
}

test('three simultaneous activity updates share only metadata and leave the index alone', async () => {
  const [a, b, c, remote] = fixture()
  write(a, 'lesson.txt', 'staged')
  git(a, 'add', 'lesson.txt')
  write(a, 'lesson.txt', 'unstaged')
  const before = git(a, 'status', '--porcelain')
  const base = git(remote, 'rev-parse', 'main')
  await Promise.all(
    [a, b, c].map((cwd) =>
      promisify(execFile)(
        process.execPath,
        [cli, 'active', 'stack', 'Stack drawing', 'lesson.txt'],
        options(cwd),
      ),
    ),
  )
  const team = agent(a, 'team', 'lesson.txt')
  const short = agent(a, '--brief', 'team', 'lesson.txt')
  assert.equal(short.active, 3)
  assert.ok(short.tasks.every((t) => t.overlap.includes('lesson.txt')))
  assert.ok(JSON.stringify(short).length < JSON.stringify(team).length)
  console.log('team bytes', JSON.stringify(team, null, 2).length, JSON.stringify(short).length)
  assert.deepEqual(agent(a, 'team', 'lesson.txt'), team)
  assert.equal(team.tasks.length, 3)
  assert.ok(team.tasks.every((t) => t.overlap.length === 1))
  assert.equal(git(remote, 'rev-parse', 'main'), base)
  assert.equal(git(a, 'status', '--porcelain'), before)
  assert.equal(git(a, 'show', ':lesson.txt'), 'staged')
  assert.equal(read(a, 'lesson.txt'), 'unstaged')
  assert.throws(() => git(remote, 'merge-base', 'main', 'team-activity'))
  assert.equal(git(remote, 'ls-tree', '-r', '--name-only', 'team-activity').split('\n').length, 3)
  assert.throws(() => agent(a, 'active', 'stack', 'private token', 'lesson.txt'))
  assert.throws(() => agent(a, 'active', 'stack', 'Stack drawing', '.env'))
  agent(a, 'paused', 'stack', 'Stack drawing')
  assert.ok(agent(b, 'team').tasks.some((t) => t.state === 'paused'))
  agent(a, 'done', 'stack', 'Stack drawing')
  assert.equal(agent(b, 'team').tasks.length, 2)
  assert.equal(agent(a, 'team').tasks.length, 2)
  agent(a, 'active', 'stack', 'Resumed stack work', 'lesson.txt')
  assert.equal(agent(b, 'team', 'lesson.txt').tasks.length, 3)
  assert.equal(agent(b, 'team', 'other.txt').tasks.filter((t) => t.overlap.length).length, 0)
  write(b, '.git/slate-team/activity.git/active-v1.json', 'truncated')
  assert.equal(agent(b, 'team').tasks.length, 3)
})

test('sync preserves staged, unstaged, deleted and untracked edits, including same file', () => {
  const [a, b] = fixture()
  write(b, 'lesson.txt', text.replace('first', 'remote'))
  save(b, 'incoming')
  push(b)
  write(a, 'lesson.txt', text.replace('last', 'staged'))
  git(a, 'add', 'lesson.txt')
  write(a, 'lesson.txt', text.replace('last', 'unstaged'))
  write(a, 'draft.txt', 'unknown')
  unlinkSync(join(a, '.gitignore'))
  assert.match(agent(a, 'inspect').changes, /lesson/)
  assert.equal(git(a, 'log', '-1', '--format=%s'), 'Original')
  const { checkpoint } = agent(a, 'sync')
  assert.match(git(a, 'show', ':lesson.txt'), /^remote[\s\S]*staged$/)
  assert.equal(read(a, 'lesson.txt'), text.replace('first', 'remote').replace('last', 'unstaged'))
  assert.equal(read(a, 'draft.txt'), 'unknown')
  assert.equal(existsSync(join(a, '.gitignore')), false)
  assert.equal(git(a, 'show', checkpoint + ':draft.txt'), 'unknown')
  assert.match(git(a, 'show', checkpoint + '^:lesson.txt'), /^first[\s\S]*staged$/)
  assert.equal(agent(a, 'sync').commits, '')
  assert.deepEqual(agent(a, '--brief', 'sync'), { branch: 'main', current: true })
  const prior = agent(a, 'checkpoints')
  assert.equal(agent(a, '--brief', 'inspect').current, true)
  assert.equal(agent(a, 'checkpoints'), prior)
})

test('divergence, rename, normal push rejection, sync and retry preserve all contributors', () => {
  const [a, b, c] = fixture()
  renameSync(join(a, 'lesson.txt'), join(a, 'moved.txt'))
  save(a, 'rename')
  write(b, 'lesson.txt', text.replace('last', 'updated'))
  save(b, 'edit')
  write(c, 'other.txt', 'third')
  save(c, 'third')
  push(a)
  assert.throws(() => push(b))
  agent(b, 'sync')
  push(b)
  agent(c, 'sync')
  push(c)
  agent(a, 'sync')
  assert.equal(read(a, 'other.txt'), 'third')
  assert.equal(read(a, 'moved.txt'), text.replace('last', 'updated'))
  assert.equal(git(a, 'status', '--porcelain'), '')
})

test('conflict exposes three versions without changing the checkout or publishing code', () => {
  const [a, b] = fixture()
  write(a, 'lesson.txt', 'paused\n')
  write(b, 'lesson.txt', 'autoplay\n')
  save(b, 'remote')
  push(b)
  const before = git(a, 'rev-parse', 'HEAD')
  assert.throws(() => agent(a, 'sync'), /CONFLICT/)
  assert.equal(git(a, 'rev-parse', 'HEAD'), before)
  assert.equal(read(a, 'lesson.txt'), 'paused\n')
  assert.equal(git(a, 'show', ':lesson.txt'), text.trim())
  assert.match(agent(a, 'checkpoints'), /snapshot/)
  write(a, 'lesson.txt', 'paused again\n')
  save(a, 'local')
  let proposal
  assert.throws(
    () => agent(a, 'sync'),
    (error) => {
      proposal = JSON.parse(error.stderr.trim().split('\n').at(-1)).proposal
      return /committed/.test(error.message)
    },
  )
  assert.equal(git(a, 'status', '--porcelain'), '')
  assert.equal(read(proposal.dir, '1-local.txt'), 'paused again\n')
  assert.equal(read(proposal.dir, '1-incoming.txt'), 'autoplay\n')
  write(proposal.dir, '1-result.txt', 'manual pause and optional autoplay\n')
  agent(a, 'resolve', proposal.key)
  assert.equal(read(a, 'lesson.txt'), 'manual pause and optional autoplay\n')
  assert.equal(git(b, 'show', 'HEAD:lesson.txt'), 'autoplay')
  assert.equal(git(a, 'status', '--porcelain'), '')
})

test('ignored collision, interrupted operation and offline origin preserve local work', () => {
  const [a, b, , remote] = fixture()
  write(a, 'private.txt', 'private')
  write(b, 'private.txt', 'remote')
  git(b, 'add', '-f', 'private.txt')
  save(b, 'tracked')
  push(b)
  assert.throws(() => agent(a, 'sync'), /Checkpoint/)
  assert.equal(read(a, 'private.txt'), 'private')
  write(a, '.git/MERGE_HEAD', git(a, 'rev-parse', 'HEAD') + '\n')
  assert.throws(() => agent(a, 'sync'), /Unfinished/)
  unlinkSync(join(a, '.git/MERGE_HEAD'))
  renameSync(remote, remote + '.offline')
  assert.throws(() => agent(a, 'sync'))
  assert.equal(read(a, 'private.txt'), 'private')
})

test('independent feature branch stays local, knowledge lookup and maintenance are read-only', () => {
  const [a] = fixture()
  git(a, 'switch', '-c', 'local-feature')
  assert.equal(agent(a, 'sync').unpublished, true)
  mkdirSync(join(a, '.agent-workflow/knowledge'), { recursive: true })
  write(a, '.agent-workflow/knowledge/routes.md', 'Simulator ids are stable.')
  const before = git(a, 'status', '--porcelain')
  assert.equal(agent(a, 'knowledge', 'simulator')[0].hits, 1)
  assert.equal(agent(a, 'maintenance').previewOnly, true)
  assert.equal(git(a, 'status', '--porcelain'), before)
  write(a, '.git/slate-team/pending.json', '{}')
  assert.throws(() => agent(a, 'sync'), /Interrupted sync/)
})

test('concurrent code pushes and a dirty text resolution stay isolated from metadata', async () => {
  const [a, b, c, remote] = fixture()
  for (const [i, cwd] of [a, b, c].entries()) {
    write(cwd, 'part-' + i + '.txt', 'change ' + i)
    save(cwd, 'independent change ' + i)
  }
  const attempts = await Promise.allSettled(
    [a, b, c].map((cwd) =>
      promisify(execFile)('git', ['push', 'origin', 'HEAD:refs/heads/main'], options(cwd)),
    ),
  )
  assert.equal(attempts.filter((item) => item.status === 'fulfilled').length, 1)
  for (const [i, cwd] of [a, b, c].entries()) {
    if (attempts[i].status === 'fulfilled') continue
    agent(cwd, 'sync')
    push(cwd)
  }
  for (let i = 0; i < 3; i++)
    assert.equal(git(remote, 'show', 'main:part-' + i + '.txt'), 'change ' + i)
  agent(b, 'sync')
  write(b, 'lesson.txt', 'color blue, size 12\n')
  save(b, 'color')
  push(b)
  write(a, 'lesson.txt', 'color red, size 14\n')
  let review
  assert.throws(
    () => agent(a, 'sync'),
    (error) => {
      review = JSON.parse(error.stderr.trim().split('\n').at(-1)).proposal
      return /working/.test(error.message)
    },
  )
  write(review.dir, '1-result.txt', 'color blue, size 14\n')
  agent(a, 'resolve', review.key)
  assert.equal(git(a, 'show', ':lesson.txt'), 'color blue, size 12')
  assert.equal(read(a, 'lesson.txt'), 'color blue, size 14\n')
  assert.equal(git(remote, 'show', 'main:lesson.txt'), 'color blue, size 12')
  assert.equal(git(remote, 'branch', '--list', 'team-activity'), '')
})
