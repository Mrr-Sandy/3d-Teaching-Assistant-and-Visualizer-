import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { randomUUID, createHash } from 'node:crypto'

export function requireThat(condition, message) {
  if (!condition) throw Error(message)
}

// No shell expansion. Do not pass the user's staging area to the metadata repository.
export function run(args, { cwd = process.cwd(), env = {}, input, allow = [0] } = {}) {
  const vars = { ...process.env, GIT_TERMINAL_PROMPT: '0' }
  for (const key of [
    'GIT_DIR',
    'GIT_WORK_TREE',
    'GIT_INDEX_FILE',
    'GIT_COMMON_DIR',
    'GIT_OBJECT_DIRECTORY',
    'GIT_ALTERNATE_OBJECT_DIRECTORIES',
    'GIT_NAMESPACE',
    'GIT_CONFIG_PARAMETERS',
    'GIT_CONFIG_COUNT',
  ])
    delete vars[key]
  const r = spawnSync('git', args, {
    cwd,
    env: { ...vars, ...env },
    input,
    windowsHide: true,
    maxBuffer: 64 * 1024 * 1024,
  })
  if (r.error) throw r.error
  if (!allow.includes(r.status))
    throw Error(
      (r.stderr.toString().trim() || r.stdout.toString().trim() || 'Git failed: ' + args[0]).replace(
        /https?:\/\/\S+@/g,
        '[redacted]@',
      ),
    )
  return r.stdout
}
export const git = (...args) => run(args).toString().trimEnd()
export const local = () => resolve(git('rev-parse', '--git-path', 'slate-team'))
export const head = () => git('rev-parse', 'HEAD')
export function branch() {
  const name = git('symbolic-ref', '--quiet', '--short', 'HEAD')
  requireThat(name && name !== 'team-activity', 'Use a development branch or main.')
  return name
}
export function origin() {
  const url = git('remote', 'get-url', 'origin')
  requireThat(url && !url.startsWith('-') && !url.includes('\n'), 'Expected a single origin URL.')
  requireThat(
    git('remote', 'get-url', '--push', '--all', 'origin') === url,
    'Fetch and push destinations differ. Check the intended repository.',
  )
  return url
}
export function identity(setup = false) {
  const fingerprint = createHash('sha256').update(origin()).digest('hex')
  const file = join(local(), 'identity.json')
  if (!existsSync(file)) {
    requireThat(setup, 'Run setup once in this clone.')
    git('var', 'GIT_AUTHOR_IDENT')
    mkdirSync(local(), { recursive: true })
    writeFileSync(file, JSON.stringify({ id: randomUUID(), origin: fingerprint }), {
      flag: 'wx',
      mode: 0o600,
    })
  }
  const saved = JSON.parse(readFileSync(file, 'utf8'))
  requireThat(saved.origin === fingerprint, 'Origin changed. Confirm the repository before continuing.')
  requireThat(/^[a-f0-9-]{36}$/.test(saved.id), 'Invalid local identity.')
  return saved.id
}
export function safePath(path) {
  return (
    typeof path === 'string' &&
    path.length <= 200 &&
    /^(?!.*(?:^|\/)\.)(?!.*\/\/)[\w][\w. /-]*$/.test(path) &&
    !/(?:\.pem|\.key|\.env|credentials|secrets?|password|token)/i.test(path)
  )
}
