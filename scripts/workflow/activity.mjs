import { existsSync, mkdirSync, rmSync } from 'node:fs'
import { isAbsolute, join, resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { branch, head, identity, local, origin, requireThat, run, safePath } from './git.mjs'

const ref = 'refs/heads/team-activity'
const fields = ['developer', 'task', 'summary', 'state', 'files', 'branch', 'base', 'updated']
function validate(row) {
  const valid =
    row &&
    Object.keys(row).sort().join() === [...fields].sort().join() &&
    /^[a-f0-9-]{36}$/.test(row.developer) &&
    /^[a-z0-9][a-z0-9-]{0,47}$/.test(row.task) &&
    typeof row.summary === 'string' &&
    /^[\p{L}\p{N} .(),_-]{3,100}$/u.test(row.summary) &&
    !/(?:password|secret|token|credential|ghp_|github_pat_|https?[:.])/i.test(row.summary) &&
    ['active', 'paused', 'blocked', 'done'].includes(row.state) &&
    Array.isArray(row.files) &&
    row.files.length <= 30 &&
    row.files.every(safePath) &&
    safePath(row.branch) &&
    /^[0-9a-f]{40,64}$/.test(row.base) &&
    typeof row.updated === 'string' &&
    Number.isFinite(Date.parse(row.updated))
  requireThat(
    valid,
    'Invalid activity. Use a short non-sensitive summary, task slug and relative paths.',
  )
  return row
}

export function activity(command, args) {
  const developer = identity()
  const [task, summary, ...files] = args
  const update = command !== 'team'
  const proposed =
    update &&
    validate({
      developer,
      task,
      summary,
      files,
      state: command,
      branch: branch(),
      base: head(),
      updated: new Date().toISOString(),
    })
  const url = origin()
  const remote = existsSync(url) && !isAbsolute(url) ? resolve(url) : url
  const cwd = join(local(), 'activity.git')
  const index = join(local(), randomUUID() + '.index')
  const env = {
    GIT_INDEX_FILE: index,
    GIT_AUTHOR_NAME: 'Slate coordination',
    GIT_AUTHOR_EMAIL: 'activity@slate.invalid',
    GIT_COMMITTER_NAME: 'Slate coordination',
    GIT_COMMITTER_EMAIL: 'activity@slate.invalid',
  }
  const bare = (args, input) => run(args, { cwd, env, input }).toString().trimEnd()
  mkdirSync(cwd, { recursive: true })
  if (!existsSync(join(cwd, 'HEAD'))) bare(['init', '--bare', '--quiet'])
  requireThat(
    bare(['rev-parse', '--is-bare-repository']) === 'true',
    'Expected an isolated activity repository.',
  )
  try {
    for (let attempt = 0; attempt < 5; attempt++) {
      const parent = bare(['ls-remote', '--heads', remote, ref]).split('\t')[0]
      const rows = []
      if (parent) {
        bare(['fetch', '--quiet', '--no-tags', '--no-write-fetch-head', remote, ref])
        if (bare(['rev-parse', '--quiet', '--verify', parent + '^{commit}']) !== parent)
          throw Error('Activity changed while reading. Refresh team status.')
        const names = bare(['ls-tree', '-r', '--name-only', parent]).split('\n').filter(Boolean)
        for (const name of names) {
          requireThat(
            /^tasks\/[a-f0-9-]{36}\/[a-z0-9-]+\.json$/.test(name),
            'Unexpected content on team-activity. Do not publish to this branch.',
          )
          const row = validate(JSON.parse(bare(['show', parent + ':' + name])))
          requireThat(
            name === 'tasks/' + row.developer + '/' + row.task + '.json',
            'Mismatched activity record.',
          )
          rows.push(row)
        }
      }
      const tasks = rows
        .filter((r) => r.state !== 'done')
        .map((r) => ({
          ...r,
          stale: Date.now() - Date.parse(r.updated) > 86400000,
          overlap: r.files.filter((f) => (update ? files : args).includes(f)),
        }))
      if (!update) return { developer, tasks }
      const prior = rows.find((r) => r.developer === developer && r.task === task)
      if (prior && prior.updated > proposed.updated)
        throw Error('A newer update exists for this task. Inspect it first.')
      bare(parent ? ['read-tree', parent] : ['read-tree', '--empty'])
      const blob = bare(['hash-object', '-w', '--stdin'], JSON.stringify(proposed, null, 2) + '\n')
      bare([
        'update-index',
        '--add',
        '--cacheinfo',
        '100644',
        blob,
        'tasks/' + developer + '/' + task + '.json',
      ])
      const tree = bare(['write-tree'])
      const commit = bare([
        'commit-tree',
        tree,
        ...(parent ? ['-p', parent] : []),
        '-m',
        'Update task status',
      ])
      try {
        bare(['-c', 'push.followTags=false', 'push', '--porcelain', remote, commit + ':' + ref])
        return {
          published: proposed,
          commit,
          overlaps: tasks.filter(
            (t) => t.overlap.length && (t.developer !== developer || t.task !== task),
          ),
        }
      } catch (error) {
        // Some transports put rejection details only on stdout. Retry only
        // when another writer actually advanced the metadata branch.
        const current = bare(['ls-remote', '--heads', remote, ref]).split('\t')[0]
        if (!current || current === parent || attempt === 4) throw error
        if (current === commit) return { published: proposed, commit }
      }
    }
  } finally {
    rmSync(index, { force: true })
  }
}
