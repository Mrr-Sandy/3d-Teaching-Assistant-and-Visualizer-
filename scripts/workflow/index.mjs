import { existsSync, mkdirSync, readFileSync, readdirSync, rmdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { activity } from './activity.mjs'
import { git, identity, local, requireThat } from './git.mjs'
import { sync } from './sync.mjs'

function knowledge(words) {
  const roots = ['.agent-workflow/knowledge', '.agent-workflow/project', '.agent-workflow/handovers']
  const matches = []
  for (const root of roots.filter(existsSync)) {
    for (const name of readdirSync(root, { recursive: true })) {
      if (!name.endsWith('.md')) continue
      const file = join(root, name)
      const content = readFileSync(file, 'utf8').toLowerCase()
      const hits = words.filter((w) => content.includes(w.toLowerCase())).length
      if (!words.length || hits) matches.push({ file, hits })
    }
  }
  return matches.sort((a, b) => b.hits - a.hits).slice(0, 12)
}

function retention() {
  const root = '.agent-workflow/artifacts'
  const candidates = []
  for (const run of existsSync(root) ? readdirSync(root, { withFileTypes: true }) : []) {
    if (!run.isDirectory() || !/^\d{8}-\d{6}-\d{3}$/.test(run.name)) continue
    for (const [name, days] of Object.entries({
      logs: 7,
      compilation: 7,
      screenshots: 14,
      reports: 14,
    })) {
      const file = join(root, run.name, name)
      if (existsSync(file) && Date.now() - statSync(file).mtimeMs > days * 86400000)
        candidates.push(file)
    }
  }
  return { previewOnly: true, reviewForBackupsAndUnresolvedFailures: candidates }
}

function main([command, ...args]) {
  requireThat(git('rev-parse', '--show-prefix') === '', 'Run from repository root.')
  if (command === 'knowledge') return knowledge(args)
  if (command === 'maintenance') return retention()
  if (command === 'setup') return { developer: identity(true), branch: git('branch', '--show-current') }
  if (command === 'checkpoints')
    return git('for-each-ref', '--format=%(refname) %(subject)', 'refs/slate/checkpoints')
  identity()
  const lock = join(local(), 'busy')
  requireThat(
    !existsSync(lock),
    'Workflow busy. Check for another session or interrupted operation before removing the empty busy directory.',
  )
  mkdirSync(lock)
  try {
    if (['sync', 'inspect', 'checkpoint'].includes(command)) return sync(command)
    if (command === 'resolve') {
      requireThat(
        args.length && args.every((k) => /^[a-f0-9]{64}$/.test(k)),
        'Supply reviewed resolution keys.',
      )
      return sync('sync', args)
    }
    if (['team', 'active', 'paused', 'blocked', 'done'].includes(command))
      return activity(command, args)
    throw Error(
      'Expected setup, team, active, paused, blocked, done, inspect, sync, checkpoint, checkpoints, knowledge or maintenance.',
    )
  } finally {
    rmdirSync(lock)
  }
}

try {
  console.log(JSON.stringify(main(process.argv.slice(2)), null, 2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
