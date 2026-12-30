import { existsSync, rmSync, writeFileSync, readFileSync, mkdirSync } from 'node:fs'
import { randomUUID, createHash } from 'node:crypto'
import { join } from 'node:path'
import { branch, git, head, identity, local, requireThat, run, safePath } from './git.mjs'

function ensureReady() {
  identity()
  for (const name of [
    'MERGE_HEAD',
    'CHERRY_PICK_HEAD',
    'REVERT_HEAD',
    'rebase-merge',
    'rebase-apply',
    'sequencer',
    'index.lock',
    'BISECT_START',
  ])
    requireThat(!existsSync(git('rev-parse', '--git-path', name)), 'Unfinished Git operation: ' + name)
  requireThat(!git('ls-files', '-u'), 'Unresolved index. Inspect conflicts first.')
  requireThat(
    !git('ls-files', '-v').match(/^[a-zS] /m),
    'Inspect sparse or hidden working files before sync.',
  )
  requireThat(!git('ls-files', '--stage').match(/^160000 /m), 'Submodules require separate review.')
}

function workTree(staged) {
  const index = join(local(), randomUUID() + '.index')
  const temp = (...args) =>
    run(args, { env: { GIT_INDEX_FILE: index } })
      .toString()
      .trim()
  try {
    temp('read-tree', staged)
    temp('add', '-A', '--', '.')
    return temp('write-tree')
  } finally {
    rmSync(index, { force: true })
  }
}

function commit(tree, parents, title) {
  return git('commit-tree', tree, ...parents.flatMap((id) => ['-p', id]), '-m', title)
}

function checkpoint(base, staged, work) {
  const ref = 'refs/slate/checkpoints/' + Date.now() + '-' + randomUUID()
  const index = commit(staged, [base], 'Local staged snapshot')
  const files = commit(work, [index], 'Local working snapshot')
  git('update-ref', ref, files)
  return ref
}

// Only regular text files with three versions can be resolved through this path.
// The assistant must supply a separate reviewed result for each conflict.
function reviewedTree(tree, messages, layer, review, left, right) {
  const entries = messages.filter((line) => /^\d{6} /.test(line))
  const paths = new Map()
  for (const entry of entries) {
    const match = entry.match(/^100644 ([a-f0-9]+) ([123])\t(.+)$/)
    if (!match || !safePath(match[3])) return {}
    const [, oid, stage, file] = match
    if (!paths.has(file)) paths.set(file, {})
    paths.get(file)[stage] = oid
  }
  if (
    !paths.size ||
    [...paths.values()].some((stages) => Object.keys(stages).length !== 3) ||
    messages.some((line) => line.startsWith('CONFLICT') && !line.startsWith('CONFLICT (content)'))
  )
    return {}
  const inputs = git('rev-parse', left + '^{tree}', right + '^{tree}')
  const key = createHash('sha256')
    .update(layer + '\n' + inputs + '\n' + entries.join('\n'))
    .digest('hex')
  const dir = join(local(), 'review', key)
  mkdirSync(dir, { recursive: true })
  const index = join(local(), randomUUID() + '.index')
  const temp = (...args) =>
    run(args, { env: { GIT_INDEX_FILE: index } })
      .toString()
      .trim()
  try {
    temp('read-tree', tree)
    let i = 0
    for (const [file, stages] of paths) {
      i++
      for (const [stage, label] of [
        ['1', 'base'],
        ['2', 'local'],
        ['3', 'incoming'],
      ]) {
        const data = run(['cat-file', 'blob', stages[stage]])
        if (data.includes(0) || !Buffer.from(data.toString()).equals(data)) return {}
        writeFileSync(join(dir, i + '-' + label + '.txt'), data)
      }
      const result = join(dir, i + '-result.txt')
      if (!review.includes(key)) continue
      const data = readFileSync(result)
      requireThat(
        data.length && !data.includes(0) && !/^(<<<<<<<|=======|>>>>>>>)/m.test(data.toString()),
        'Incomplete resolution for ' + file,
      )
      const oid = run(['hash-object', '-w', '--stdin'], { input: data }).toString().trim()
      temp('update-index', '--cacheinfo', '100644', oid, file)
    }
    return review.includes(key)
      ? { resolved: temp('write-tree') }
      : { key, dir, files: [...paths.keys()] }
  } finally {
    rmSync(index, { force: true })
  }
}

function combine(left, right, layer, ref, review) {
  const result = run(['merge-tree', '--write-tree', left, right], { allow: [0, 1] })
    .toString()
    .trimEnd()
  const [tree, ...messages] = result.split('\n')
  if (messages.length) {
    const proposal = reviewedTree(tree, messages, layer, review, left, right)
    if (proposal.resolved) return proposal.resolved
    git('update-ref', ref + '-incoming', right)
    throw Error(
      JSON.stringify({
        layer,
        checkpoint: ref,
        base: git('merge-base', left, right),
        local: left,
        incoming: right,
        conflicts: messages,
        proposal,
        unchanged: true,
      }),
    )
  }
  return tree
}

// Replay each layer against its original base. The merge base of two synthetic
// children is exactly the snapshot on which the local edits were made.
function replay(original, edits, incoming, layer, ref, review) {
  if (edits === original) return incoming
  if (original === incoming || edits === incoming) return edits
  const base = commit(original, [], 'Layer base')
  return combine(
    commit(edits, [base], 'Local ' + layer),
    commit(incoming, [base], 'Updated ' + layer),
    layer,
    ref,
    review,
  )
}

function patch(from, to, cached) {
  if (from === to) return null
  const input = run([
    'diff',
    '--binary',
    '--full-index',
    '--no-renames',
    '--no-ext-diff',
    '--no-textconv',
    from,
    to,
    '--',
  ])
  return (...flags) =>
    run(['apply', '--whitespace=nowarn', ...(cached ? ['--cached'] : []), ...flags, '-'], { input })
}

export function sync(command, review = []) {
  ensureReady()
  const journal = join(local(), 'pending.json')
  requireThat(
    !existsSync(journal),
    'Interrupted sync. Inspect ' + journal + ' and compare the recorded trees first.',
  )
  const name = branch(),
    base = head()
  if (command === 'checkpoint') {
    const staged = git('write-tree')
    return { checkpoint: checkpoint(base, staged, workTree(staged)) }
  }
  const upstream = run([
    'for-each-ref',
    '--format=%(upstream:remotename) %(upstream:remoteref)',
    'refs/heads/' + name,
  ])
    .toString()
    .trim()
  requireThat(!upstream || upstream.startsWith('origin refs/heads/'), 'Check non-origin upstream.')
  const target = upstream ? upstream.slice('origin '.length) : 'refs/heads/' + name
  requireThat(target !== 'refs/heads/team-activity', 'Invalid tracking branch.')
  const advertised = git('ls-remote', '--heads', 'origin', target)
  if (!advertised) {
    requireThat(
      !upstream && name !== 'main',
      'Expected upstream is missing. Investigate before publishing.',
    )
    return { branch: name, unpublished: true, base }
  }
  if (advertised.split('\t')[0] === base)
    return { branch: name, base, incoming: base, changes: '', commits: '' }
  git('fetch', '--no-tags', '--no-recurse-submodules', 'origin', target)
  const incoming = git('rev-parse', 'FETCH_HEAD')
  const changes = git('diff', '--name-status', base + '...' + incoming, '--')
  const result = {
    branch: name,
    base,
    incoming,
    changes,
    commits: git('log', '--oneline', base + '..' + incoming),
  }
  if (!result.commits || command === 'inspect') return result
  const staged = git('write-tree'),
    work = workTree(staged)
  const ref = checkpoint(base, staged, work)
  try {
    const common = git('merge-base', base, incoming)
    const next =
      common === base
        ? incoming
        : commit(
            combine(base, incoming, 'committed', ref, review),
            [base, incoming],
            'Integrate ' + target,
          )
    const before = git('rev-parse', base + '^{tree}'),
      after = git('rev-parse', next + '^{tree}')
    requireThat(
      !git('ls-tree', '-r', after).match(/^160000 /m),
      'Review new submodules before integration.',
    )
    const indexTree = replay(before, staged, after, 'staged', ref, review)
    const filesTree = replay(staged, work, indexTree, 'working', ref, review)
    const files = patch(work, filesTree, false),
      index = patch(staged, indexTree, true)
    files?.('--check')
    index?.('--check')
    requireThat(
      branch() === name && head() === base && git('write-tree') === staged && workTree(staged) === work,
      'Local work changed during preparation. Retry after inspecting.',
    )
    writeFileSync(
      journal,
      JSON.stringify({ name, ref, base, staged, work, next, indexTree, filesTree }),
      { flag: 'wx' },
    )
    files?.()
    index?.()
    requireThat(
      git('write-tree') === indexTree && workTree(indexTree) === filesTree,
      'Review local layers before updating HEAD.',
    )
    git('update-ref', '-m', 'Slate sync ' + target, 'refs/heads/' + name, next, base)
    rmSync(journal)
    return { ...result, integrated: next, checkpoint: ref }
  } catch (error) {
    throw Error('Checkpoint ' + ref + ' retained. Inspect status before retrying.\n' + error.message)
  }
}
