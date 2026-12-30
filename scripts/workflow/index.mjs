import { existsSync, mkdirSync, rmdirSync } from 'node:fs'
import { join } from 'node:path'
import { activity } from './activity.mjs'
import { git, identity, local, requireThat } from './git.mjs'
import { sync } from './sync.mjs'

import { brief, knowledge, plan } from './context.mjs'
import { artifact, maintenance } from './maintenance.mjs'

function main([command, ...args]) {
  requireThat(git('rev-parse', '--show-prefix') === '', 'Run from repository root.')
  if (command === 'knowledge') return knowledge(args)
  if (command === 'plan') return plan(args)
  if (command === 'maintenance') return maintenance()
  if (command === 'setup') return { developer: identity(true), branch: git('branch', '--show-current') }
  if (command === 'checkpoints')
    return git('for-each-ref', '--format=%(refname) %(subject)', 'refs/slate/checkpoints')
  const lock = join(local(), 'busy')
  requireThat(
    !existsSync(lock),
    'Workflow busy. Check for another session or interrupted operation before removing the empty busy directory.',
  )
  identity()
  mkdirSync(lock)
  try {
    if (command === 'artifact') return artifact(args)
    if (command === 'active' || command === 'done') {
      try {
        const result = maintenance(true)
        if (result.removed) console.error('Expired managed files removed:', result.removed)
      } catch {
        console.error('Maintenance skipped. Check private registry permissions.')
      }
    }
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
      'Expected setup, team, active, paused, blocked, done, inspect, sync, resolve, checkpoint, checkpoints, plan, knowledge, artifact or maintenance.',
    )
  } finally {
    rmdirSync(lock)
  }
}

try {
  const args = process.argv.slice(2)
  const compact = args[0] === '--brief'
  const result = main(compact ? args.slice(1) : args)
  console.log(compact ? JSON.stringify(brief(result)) : JSON.stringify(result, null, 2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
