import {
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  renameSync,
} from 'node:fs'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { local } from './git.mjs'

const roots = ['knowledge', 'project', 'handovers'].map((name) => join('.agent-workflow', name))
function* documents(dir) {
  if (!existsSync(dir) || lstatSync(dir).isSymbolicLink()) return
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name)
    if (entry.isDirectory()) yield* documents(file)
    else if (entry.isFile() && entry.name.endsWith('.md')) yield file
  }
}

// A local word index avoids rereading every note or copying full prose into context.
export function knowledge(args) {
  const all = args.includes('--all')
  const terms = [
    ...new Set(
      args.filter((a) => a !== '--all').flatMap((a) => a.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []),
    ),
  ]
  const dir = local(),
    path = join(dir, 'knowledge-v1.json')
  let old = {}
  try {
    old = JSON.parse(readFileSync(path, 'utf8')) || {}
  } catch {
    /* Rebuild on cache miss. */
  }
  const index = {},
    matches = []
  let changed = false
  for (const root of roots)
    for (const file of documents(root)) {
      const stat = lstatSync(file, { bigint: true })
      const stamp = [stat.mtimeNs, stat.ctimeNs, stat.size, stat.ino].join('-')
      let item = old[file]
      if (item?.stamp !== stamp || !Array.isArray(item.words)) {
        const body = readFileSync(file, 'utf8')
        const title = body.match(/^# +(.+)$/m)?.[1]?.slice(0, 80) || ''
        item = { stamp, title, words: [...new Set(body.toLowerCase().match(/[\p{L}\p{N}]+/gu))] }
        changed = true
      }
      index[file] = item
      const heading = (file + ' ' + item.title).toLowerCase()
      const hits = terms.filter(
        (t) => heading.includes(t) || item.words.some((w) => w.includes(t)),
      ).length
      if (!terms.length || hits)
        matches.push({
          file,
          title: item.title,
          hits,
          rank: hits * 10 + terms.filter((t) => heading.includes(t)).length,
        })
    }
  if (changed || Object.keys(index).length !== Object.keys(old).length) {
    mkdirSync(dir, { recursive: true })
    const tmp = join(dir, randomUUID() + '.tmp')
    writeFileSync(tmp, JSON.stringify(index), { mode: 0o600 })
    renameSync(tmp, path)
  }
  matches.sort((a, b) => b.rank - a.rank || a.file.localeCompare(b.file))
  let decisions = 0
  return matches
    .filter((m) => all || !m.file.includes('decisions') || ++decisions <= 3)
    .slice(0, all ? undefined : 5)
    .map(({ file, title, hits }) => ({ file, title, hits }))
}

// A recommendation, never permission to skip a safety check.
export function plan(paths) {
  if (!paths.length) return { mode: 'minimal', checks: ['answer from available context'] }
  const checks = new Set()
  let level = 1
  for (const p of paths) {
    if (
      /(?:^|\/)(?:session|syllabus|tmcCourse|main|courseCore)\.|migration|conflict|lock\.json|package\.json/i.test(
        p,
      )
    ) {
      level = 3
      checks.add('check affected contracts, data compatibility and integration')
    }
    if (/^(scripts|tests)\/workflow\//.test(p)) {
      level = 3
      checks.add('run disposable collaboration tests')
    } else if (/\.md$/i.test(p)) checks.add('check changed links and instructions')
    else if (/\.css$/i.test(p)) checks.add('inspect affected selectors and cascade')
    else {
      level = Math.max(level, 2)
      checks.add('check types and affected behavior only')
      if (/shared|motion|video|player|animation/i.test(p))
        checks.add('check affected consumers and timing')
    }
  }
  return { mode: ['minimal', 'light', 'standard', 'advanced'][level], checks: [...checks] }
}

export function brief(result) {
  if (result.tasks)
    return {
      developer: result.developer,
      active: result.tasks.length,
      tasks: result.tasks.map((t) => ({
        developer: t.developer.slice(0, 8),
        task: t.task,
        summary: t.summary,
        state: t.state,
        stale: t.stale,
        overlap: t.overlap,
      })),
    }
  if (result.published)
    return { task: result.published.task, state: result.published.state, overlaps: result.overlaps }
  if (result.commits !== undefined) {
    const { base, incoming, changes, commits, ...rest } = result
    if (base === incoming) return { branch: rest.branch, current: true }
    return {
      ...rest,
      base,
      incoming,
      commits: commits.split('\n').filter(Boolean).length,
      paths: changes.split('\n').filter(Boolean).length,
      review: !!commits,
    }
  }
  return result
}
