import { createHash, randomUUID } from 'node:crypto'
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { local, requireThat } from './git.mjs'

const day = 86400000
const kinds = { logs: 1, reports: 2, screenshots: 2, build: 0, script: 0 }
const timestamp = /^\d{8}-\d{6}-\d{3}$/
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/
const root = () => resolve('.agent-workflow', 'artifacts')
const registry = () => join(local(), 'disposable')
const protectedName =
  /(^|[-_. ])(recovery|recover|originals?|backups?|checkpoint|keep|pinned|private|secret|credentials?|unresolved|active|failed)([-_. ]|$)|\.(bak|key|pem|env)$/i

// Inspect each ancestor, including the artifacts root. Never follow a junction.
function plain(path) {
  const stat = lstatSync(path)
  requireThat(
    !stat.isSymbolicLink() && (stat.isDirectory() || (stat.isFile() && stat.nlink === 1)),
    'Protected link or special file: ' + basename(path),
  )
  return stat
}
function checkRoot(folder) {
  const base = realpathSync('.')
  requireThat(resolve(folder).startsWith(root() + sep), 'Outside the artifact directory.')
  let current = base
  for (const part of folder.slice(resolve('.').length + 1).split(sep)) {
    current = join(current, part)
    requireThat(
      plain(current).isDirectory() && realpathSync(current) === current,
      'Unexpected artifact path.',
    )
  }
}
function inventory(folder) {
  checkRoot(folder)
  const list = []
  function walk(dir) {
    for (const name of readdirSync(dir).sort()) {
      requireThat(!protectedName.test(name) && !name.startsWith('.'), 'Protected artifact name.')
      const file = join(dir, name),
        stat = plain(file)
      if (stat.isDirectory()) walk(file)
      else
        list.push([
          file.slice(folder.length + 1),
          stat.size,
          stat.mtimeMs,
          createHash('sha256').update(readFileSync(file)).digest('hex'),
        ])
    }
  }
  walk(folder)
  return list
}

// No recursive delete. Empty directories are removed bottom-up after the file checks.
function removeFiles(folder, files) {
  checkRoot(folder)
  const dirs = new Set([folder])
  for (const [name] of files) {
    const file = join(folder, name)
    checkRoot(dirname(file))
    requireThat(plain(file).isFile(), 'Artifact changed type.')
    unlinkSync(file)
    for (let dir = dirname(file); dir !== folder; dir = dirname(dir)) dirs.add(dir)
  }
  for (const dir of [...dirs].sort((a, b) => b.length - a.length)) {
    checkRoot(dir)
    if (!readdirSync(dir).length) rmdirSync(dir)
  }
}

// Only for fresh mkdtemp test sandboxes owned by this process, after assertions pass.
export function completedFixture(folder) {
  requireThat(
    timestamp.test(basename(dirname(folder))) &&
      dirname(dirname(folder)) === root() &&
      /^team-[a-zA-Z0-9]{6}$/.test(basename(folder)),
    'Not a disposable fixture.',
  )
  checkRoot(folder)
  // Fixtures contain private test .git metadata. Refuse any links, even inside Git.
  const entries = []
  function collect(dir) {
    for (const name of readdirSync(dir)) {
      const file = join(dir, name)
      if (plain(file).isDirectory()) collect(file)
      entries.push(file)
    }
  }
  collect(folder)
  for (const file of entries) {
    checkRoot(dirname(file))
    if (plain(file).isDirectory()) rmdirSync(file)
    else unlinkSync(file)
  }
  rmdirSync(folder)
}

function locate(id, record) {
  requireThat(
    uuid.test(id) && timestamp.test(record.run) && Object.hasOwn(kinds, record.kind),
    'Invalid disposable record.',
  )
  const category = ['build', 'script'].includes(record.kind) ? 'compilation' : record.kind
  return join(root(), record.run, category, 'managed-' + id)
}

export function artifact([action, arg, ...outputs]) {
  const dir = registry()
  mkdirSync(dir, { recursive: true })
  if (action === 'open') {
    const id = randomUUID()
    const run = new Date()
      .toISOString()
      .replace(/[-:]/g, '')
      .replace('T', '-')
      .replace('.', '-')
      .replace('Z', '')
    const record = { run, kind: arg, state: 'active' }
    const folder = locate(id, record)
    for (const part of [dirname(root()), root(), join(root(), run), dirname(folder), folder]) {
      if (part === folder || !existsSync(part)) mkdirSync(part)
      requireThat(plain(part).isDirectory(), 'Unsafe directory.')
    }
    checkRoot(folder)
    writeFileSync(join(dir, id + '.json'), JSON.stringify(record), { flag: 'wx' })
    return { id, folder }
  }
  requireThat(uuid.test(arg), 'Use an ID from artifact open.')
  const path = join(dir, arg + '.json')
  const record = JSON.parse(readFileSync(path, 'utf8'))
  const folder = locate(arg, record)
  requireThat(
    (record.state === 'active' && ['success', 'failure'].includes(action)) ||
      (record.state === 'failure' && action === 'resolved'),
    'Invalid artifact transition.',
  )
  if (action === 'failure') {
    writeFileSync(path, JSON.stringify({ ...record, state: 'failure', files: inventory(folder) }))
    return { protected: true }
  }
  const files = inventory(folder)
  // Never infer ownership from extension or location. Require an exact, reviewed list.
  const named = new Set(outputs.map((name) => name.split('/').join(sep)))
  requireThat(
    files.length > 0 && files.length === named.size && files.every(([file]) => named.has(file)),
    'List every generated output by relative name. Leave mixed or unknown folders protected.',
  )
  if (action === 'resolved')
    requireThat(
      JSON.stringify(record.files) === JSON.stringify(files),
      'Failure evidence changed. Preserve it for review.',
    )
  const days = action === 'resolved' ? 3 : kinds[record.kind]
  if (!days) {
    removeFiles(folder, files)
    unlinkSync(path)
    return { removed: files.length }
  }
  writeFileSync(path, JSON.stringify({ ...record, state: action, closed: Date.now(), files }))
  return { eligibleAfterDays: days }
}

export function maintenance(apply = false, now = Date.now()) {
  const dir = registry(),
    result = { previewOnly: !apply, eligible: 0, removed: 0, protected: 0 }
  if (!existsSync(dir)) return result
  const stamp = join(dir, 'last-run')
  if (apply && existsSync(stamp) && now - lstatSync(stamp).mtimeMs < day)
    return { ...result, skipped: true }
  for (const name of readdirSync(dir)) {
    if (!name.endsWith('.json')) continue
    try {
      const path = join(dir, name)
      const record = JSON.parse(readFileSync(path, 'utf8'))
      const folder = locate(name.slice(0, -5), record)
      if (!['success', 'resolved'].includes(record.state) || !Number.isFinite(record.closed)) {
        result.protected++
        continue
      }
      const days = record.state === 'resolved' ? 3 : kinds[record.kind]
      if (now - record.closed < days * day) continue
      const current = inventory(folder)
      if (JSON.stringify(current) !== JSON.stringify(record.files)) {
        result.protected++
        continue
      }
      result.eligible += current.length
      if (apply) {
        removeFiles(folder, current)
        unlinkSync(path)
        result.removed += current.length
      }
    } catch {
      result.protected++
    }
  }
  if (apply) writeFileSync(stamp, String(now))
  return result
}
