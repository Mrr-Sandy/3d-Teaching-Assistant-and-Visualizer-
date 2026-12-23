import { capacity, range, inserts, type Input, type Edge, indexMax } from './catalog'

import { programFor } from './programs'

// Edges reference insertion order. Left and right are distinct even for single-child nodes.
export function treeLinks(a: number[], bst: boolean) {
  const children = a.map(() => [-1, -1])
  for (let i = 1; i < a.length; i++) {
    let p = 0
    if (!bst) {
      children[Math.floor((i - 1) / 2)][(i - 1) % 2] = i
      continue
    }
    while (true) {
      const side = a[i] < a[p] ? 0 : 1
      if (children[p][side] < 0) {
        children[p][side] = i
        break
      }
      p = children[p][side]
    }
  }
  return children
}
export function graphEdges(text: string, a: number[]) {
  if (!text.trim()) return []
  return text.split(/[,\n]/).map((part) => {
    const pair = part.trim().match(/^(-?\d+)\s*(?:-|:|→)\s*(-?\d+)$/)
    const [u, v] = pair ? pair.slice(1).map((x) => a.indexOf(+x)) : [-1, -1]
    if (u === v || u < 0 || v < 0) throw Error('Connect two different existing values, e.g. 1-2, 2-3.')
    return [u, v] as Edge
  })
}
export type Frame = {
  a: (number | null)[]
  i: number
  code: string
  desc: string
  seen: number[]
  hit: boolean
  line: number
  pc: number
  locals: string
  comparisons: number
  detail: boolean
  pair?: number
  tag?: string
  failed?: boolean
}
// Restore a saved key-step index at its corresponding line in the expanded trace.
export function linePosition(input: Input, position: number) {
  const frames = createSteps(input, true)
  let key = 0
  for (const [i, frame] of frames.entries()) if (!frame.detail && key++ === position) return i
  return frames.length - 1
}
// Detailed and key-step playback are two views of the same recorded execution.
export function createSteps(input: Input, detailed = false): Frame[] {
  const { a, op, model, target, value, variant, edges } = input
  const n = a.length,
    k = Math.min(indexMax(input), input.index)
  const steps: Frame[] = [],
    listing = programFor(input)
  const b: (number | null)[] = a.slice()
  let comparisons = 0
  function add(
    i: number,
    id: string,
    code: string,
    desc: string,
    seen: number[] = [],
    opt: Partial<Frame> = {},
  ) {
    const pc = listing.findIndex((s) => s.id === id)
    if (pc < 0) throw Error(`Missing ${op} instruction ${id}`)
    steps.push({
      a: b.slice(),
      i,
      line: listing[pc].line,
      pc,
      code,
      desc,
      locals: code,
      seen: seen.slice(),
      comparisons,
      hit: false,
      detail: false,
      ...opt,
    })
  }
  function trace(
    i: number,
    id: string,
    code: string,
    desc: string,
    seen: number[] = [],
    opt: Partial<Frame> = {},
  ) {
    if (detailed) add(i, id, code, desc, seen, { detail: true, ...opt })
  }
  const done = { hit: true },
    failed = { failed: true }
  const order = (seen: number[]) => seen.map((j) => a[j]).join(' → ')
  const visit = (i: number, seen: number[], locals: string) =>
    add(i, 'visit', `Visit ${a[i]}`, `Order: ${order([...seen, i])}`, seen, { locals })
  if (!n && !inserts.includes(op)) {
    const under = model === 'Stacks' || model === 'Queues'
    const search = op === 'search' || op === 'binary'
    const id = search ? 'miss' : listing.some((l) => l.id === 'empty') ? 'empty' : listing[0].id
    add(
      -1,
      id,
      under ? 'Underflow' : 'Empty structure',
      under
        ? 'There is no value to read or remove.'
        : search
          ? 'The input is empty. Return −1.'
          : 'Add a value to begin.',
      [],
      { ...failed, locals: search ? 'n = 0   return −1' : 'n = 0' },
    )
  } else if (inserts.includes(op) && n >= capacity(model)) {
    add(-1, 'full', 'Overflow', 'All slots are occupied. Remove an element first.', [], {
      ...failed,
      locals: `size = ${n}   capacity = ${capacity(model)}`,
    })
  } else if (op === 'search' || op === 'traverse' || op === 'walk') {
    if (op === 'walk') trace(0, 'head', `p = ${a[0]}`, 'Start at the head.')
    for (let i = 0; i < n; i++) {
      const seen = range(i)
      if (op === 'walk') {
        const vars = `p.value = ${a[i]}`
        trace(i, 'loop', vars, 'The current node exists.', seen)
        visit(i, seen, vars)
        trace(
          i + 1 < n ? i + 1 : -1,
          'next',
          `p = ${a[i + 1] ?? 'None'}`,
          i + 1 < n ? 'Follow the next link.' : 'The tail points to None.',
          range(i + 1),
        )
        continue
      }
      const locals = `i = ${i}   A[i] = ${a[i]}` + (op === 'search' ? `   target = ${target}` : '')
      trace(i, 'loop', `i = ${i}`, 'Take the next index in the array.', seen, { locals })
      if (op === 'traverse') {
        add(
          i,
          'visit',
          `A[${i}] = ${a[i]}`,
          i === n - 1 ? 'All elements visited.' : 'Read the value, then advance one index.',
          seen,
          { locals },
        )
        continue
      }
      comparisons++
      const yes = a[i] === target
      const condition = `A[${i}] = ${a[i]} ${yes ? '=' : '≠'} ${target}`
      if (yes) {
        trace(i, 'compare', condition, 'The comparison is true. Return the current index.', seen, {
          locals,
        })
        add(i, 'found', condition, `Found ${target} at index ${i}.`, seen, {
          hit: true,
          locals: `i = ${i}   return ${i}`,
        })
        break
      }
      add(
        i,
        'compare',
        condition,
        i === n - 1 ? 'No match. The target is absent.' : `No match. Move to index ${i + 1}.`,
        seen,
        { locals },
      )
      if (i === n - 1) trace(-1, 'miss', 'return −1', 'The loop finished without a match.', range(n))
    }
  } else if (op === 'binary') {
    b.sort((x, y) => x! - y!)
    let lo = 0,
      hi = n - 1
    const bounds = () => `lo = ${lo}   hi = ${hi}`
    trace(-1, 'bounds', bounds(), 'Start with the full sorted range.')
    while (lo <= hi) {
      const m = (lo + hi) >> 1,
        v = b[m]!,
        yes = v === target
      const seen = range(n).filter((i) => i < lo || i > hi)
      const vars = { tag: 'mid', locals: `lo = ${lo}   mid = ${m}   hi = ${hi}` }
      trace(-1, 'loop', bounds(), 'The search interval is nonempty.', seen)
      trace(m, 'middle', `mid = ${m}`, 'Round the midpoint down.', seen, vars)
      comparisons++
      const condition = `A[${m}] = ${v} ${yes ? '=' : v < target ? '<' : '>'} ${target}`
      trace(
        m,
        'compare',
        `${v} == ${target}`,
        yes ? 'The values match.' : 'The values differ. Check which half to keep.',
        seen,
        vars,
      )
      if (yes) {
        add(m, 'found', condition, `Found at sorted index ${m}.`, seen, { ...vars, hit: true })
        break
      }
      trace(m, 'side', condition, `Check whether ${v} is below the target.`, seen, vars)
      const right = v < target
      if (right) lo = m + 1
      else hi = m - 1
      add(
        m,
        right ? 'right' : 'left',
        condition,
        `Search the ${right ? 'right' : 'left'} half. New range [${lo}, ${hi}].`,
        seen,
        { tag: 'mid', locals: `lo = ${lo}   mid = ${m}   hi = ${hi}` },
      )
    }
    if (lo > hi)
      add(-1, 'miss', 'Not found', 'The search interval is empty.', range(n), {
        locals: bounds() + '   return −1',
      })
  } else if (op === 'create') {
    b.fill(null)
    add(-1, 'allocate', `Length = ${n}`, 'Allocate the array.')
    a.forEach((v, i) => {
      trace(i, 'loop', `i = ${i}`, 'Select an empty slot.', range(i))
      b[i] = v
      add(i, 'write', `A[${i}] = ${v}`, 'Initialize this slot.', range(i), {
        hit: i === n - 1,
        locals: `i = ${i}   values[i] = ${v}`,
      })
    })
  } else if (op === 'update') {
    trace(-1, 'empty', `size = ${n}`, 'Check that the input is nonempty.')
    add(k, 'read', `A[${k}] = ${a[k]}`, 'Locate the value to replace.', [], {
      locals: `index = ${k}   old = ${a[k]}`,
    })
    b[k] = value
    add(k, 'write', `A[${k}] = ${value}`, 'Updated in place.', [], {
      ...done,
      locals: `index = ${k}   value = ${value}`,
    })
  } else if (op === 'node' || op === 'unlink') {
    const insert = op === 'node'
    trace(
      -1,
      insert ? 'full' : 'empty',
      `size = ${n}`,
      insert ? 'Check available capacity.' : 'Check that the list has a head.',
    )
    if (insert) add(-1, 'allocate', `New node = ${value}`, 'Allocate a node before changing the links.')
    trace(-1, 'head', 'p = sentinel', 'Start one link before the head.')
    for (let i = 0; i < k; i++) {
      trace(i - 1, 'loop', `i = ${i}   index = ${k}`, 'Move toward the predecessor.', range(i))
      add(i, 'next', `p = ${a[i]}`, 'Follow the next pointer.', range(i))
    }
    if (insert) {
      trace(
        k < n ? k : -1,
        'link',
        `new.next = ${a[k] ?? 'None'}`,
        'Point the new node at its successor.',
      )
      if (variant)
        trace(k - 1, 'back', `new.prev = ${a[k - 1] ?? 'sentinel'}`, 'Link back to the predecessor.')
    } else add(k, 'read', `node = ${a[k]}`, 'Locate the node after the predecessor.', range(k))
    if (variant)
      trace(
        k,
        'fix',
        `successor = ${a[insert ? k : k + 1] ?? 'None'}`,
        'Fix the backward link if a successor exists.',
      )
    if (insert) b.splice(k, 0, value)
    else b.splice(k, 1)
    add(
      insert ? k : Math.min(k, n - 2),
      insert ? 'write' : 'remove',
      insert ? `Link ${value}` : `Unlink ${a[k]}`,
      `Update the forward link at index ${k}.`,
      [],
      done,
    )
  } else if (inserts.includes(op)) {
    const j = op === 'insert' ? k : n
    trace(-1, 'full', `size = ${n}   capacity = ${capacity(model)}`, 'There is room for a new value.')
    if (op === 'insert') b.push(null)
    add(op === 'insert' ? n : -1, 'reserve', `Index = ${j}`, 'Reserve a free slot at the end.', [], {
      locals: `${op === 'push' ? 'top' : op === 'enqueue' ? 'rear' : 'index'} = ${j}   value = ${value}`,
    })
    for (let i = n; i > j; i--) {
      trace(i, 'loop', `i = ${i}   index = ${k}`, 'Go backward to avoid overwriting a value.')
      b[i] = b[i - 1]
      b[i - 1] = null
      add(i, 'shift', `A[${i}] ← A[${i - 1}]`, 'Shift one element to the right.', [], {
        locals: `i = ${i}   A[i] = ${b[i]}`,
      })
    }
    b[j] = value
    add(j, 'write', `A[${j}] = ${value}`, 'The new value is in place.', [], done)
  } else if (op === 'delete' || op === 'dequeue' || op === 'pop') {
    const j = op === 'delete' ? k : op === 'pop' ? n - 1 : 0
    trace(-1, 'empty', `size = ${n}`, 'The structure is not empty.')
    add(j, 'read', `Remove ${a[j]}`, 'Locate the value to remove.', [], {
      locals: `${op === 'delete' ? 'removed' : 'value'} = ${a[j]}`,
    })
    if (op === 'delete') {
      b[j] = null
      add(j, 'clear', `A[${j}] is free`, 'Clear the selected slot.')
      for (let i = j; i < n - 1; i++) {
        trace(i, 'loop', `i = ${i}   index = ${k}`, 'Select the next gap.')
        b[i] = b[i + 1]
        b[i + 1] = null
        add(i, 'shift', `A[${i}] ← A[${i + 1}]`, 'Close the gap by shifting left.', [], {
          locals: `i = ${i}   A[i] = ${b[i]}`,
        })
      }
      b.pop()
    } else b.splice(j, 1)
    add(-1, 'remove', `Length = ${b.length}`, `Removed ${a[j]}.`, [], done)
  } else if (op === 'peek') {
    const i = model === 'Stacks' ? n - 1 : 0
    add(
      i,
      'empty',
      model === 'Stacks' ? 'Locate top' : 'Locate front',
      'The structure is not empty.',
      [],
      { locals: `size = ${n}` },
    )
    add(i, 'read', `Value = ${a[i]}`, 'Read without removing the element.', [], done)
  } else if (['bubble', 'selection', 'insertion'].includes(op)) {
    function compare(i: number, j: number, seen: number[], hint: string, locals: string, tag: string) {
      comparisons++
      add(i, 'compare', `${b[i]} ${b[i]! > b[j]! ? '>' : '≤'} ${b[j]}`, hint, seen, {
        pair: j,
        locals,
        tag,
      })
    }
    function swap(i: number, j: number, seen: number[], locals: string, tag: string) {
      ;[b[i], b[j]] = [b[j], b[i]]
      add(i, 'swap', 'Swap complete', `Exchanged indices ${i} and ${j}.`, seen, {
        pair: j,
        locals,
        tag,
      })
    }
    if (op === 'bubble') {
      for (let end = n - 1; end > 0; end--) {
        let changed = false
        const sorted = range(n).slice(end + 1)
        trace(end, 'outer', `end = ${end}`, 'Start a pass over the unsorted prefix.', sorted, {
          tag: 'end',
        })
        trace(-1, 'reset', 'swapped = False', 'No swaps yet this pass.', sorted)
        for (let j = 0; j < end; j++) {
          const change = b[j]! > b[j + 1]!
          const locals = `end = ${end}   j = ${j}`
          trace(j, 'loop', locals, 'Select adjacent values.', sorted, { tag: 'j', pair: j + 1 })
          compare(
            j,
            j + 1,
            sorted,
            change ? 'Swap these neighbours.' : 'Already in order.',
            locals,
            'j',
          )
          if (change) {
            swap(j, j + 1, sorted, locals, 'j')
            changed = true
            trace(j, 'changed', 'swapped = True', 'Record the exchange.', sorted, {
              tag: 'j',
              locals: locals + '   swapped = True',
            })
          }
        }
        trace(
          -1,
          'early',
          `swapped = ${changed ? 'True' : 'False'}`,
          changed ? 'The largest remaining value has settled.' : 'No swaps. The array is sorted.',
          range(n).slice(end),
        )
        if (!changed) break
      }
    } else if (op === 'selection') {
      for (let i = 0; i < n - 1; i++) {
        let min = i
        const sorted = range(i)
        trace(i, 'outer', `i = ${i}`, 'Choose the next destination.', sorted)
        trace(i, 'reset', `m = ${i}`, 'Begin with the first unsorted value.', sorted, { tag: 'm' })
        for (let j = i + 1; j < n; j++) {
          const smaller = b[min]! > b[j]!
          const locals = `i = ${i}   m = ${min}   j = ${j}`
          trace(j, 'loop', locals, 'Check the next candidate.', sorted, { tag: 'j' })
          compare(
            min,
            j,
            sorted,
            smaller ? 'Keep the smaller value on the right.' : 'Keep the current minimum.',
            locals,
            'm',
          )
          if (smaller) {
            min = j
            trace(min, 'minimum', `m = ${j}`, 'Remember this minimum index.', sorted, { tag: 'm' })
          }
        }
        const locals = `i = ${i}   m = ${min}`
        trace(
          i,
          'check',
          locals,
          i === min ? 'Already in place.' : 'Move the minimum into position.',
          sorted,
          { pair: min },
        )
        if (i !== min) swap(i, min, range(i + 1), locals, 'i')
      }
    } else {
      for (let i = 1; i < n; i++) {
        trace(i, 'outer', `i = ${i}`, 'Extend the sorted prefix by one.', range(i))
        trace(i, 'reset', `j = ${i}`, 'Start at the new value.', range(i), { tag: 'j' })
        let j = i
        while (j > 0) {
          const shift = b[j - 1]! > b[j]!
          const locals = `i = ${i}   j = ${j}`
          compare(
            j - 1,
            j,
            range(j - 1),
            shift ? 'Move the value one place left.' : 'The value is in order.',
            locals,
            'j−1',
          )
          if (!shift) break
          swap(j - 1, j, range(j - 1), locals, 'j−1')
          j--
          trace(j, 'decrement', `j = ${j}`, 'Move the cursor left.', range(j), { tag: 'j' })
        }
        if (j === 0)
          trace(0, 'compare', 'j = 0', 'The beginning of the array stops the loop.', [], { tag: 'j' })
      }
    }
    add(-1, 'done', 'Sorted', 'The array is in ascending order.', range(n), {
      ...done,
      locals: 'return A',
    })
  } else {
    const graph = model === 'Graphs',
      adj: number[][] = graph ? a.map(() => []) : treeLinks(a, variant)
    if (graph)
      for (const [u, v] of edges) {
        adj[u].push(v)
        adj[v].push(u)
      }
    if (graph) trace(-1, 'guard', `vertices = ${n}`, 'Check that the graph has a start vertex.')
    const seen: number[] = [],
      discovered = new Set<number>()
    const record = (i: number, locals: string) => {
      visit(i, seen, locals)
      seen.push(i)
    }
    const edge = (i: number, j: number) => {
      const locals = `u = ${a[i]}   v = ${a[j]}`
      trace(i, 'edge', locals, 'Inspect the next neighbour.', seen, { pair: j })
      trace(
        i,
        'check',
        locals,
        discovered.has(j) ? 'Already discovered. Skip it.' : 'This neighbour is new.',
        seen,
        { pair: j },
      )
      return !discovered.has(j)
    }
    if (op === 'level' || op === 'bfs') {
      const queue = [graph ? k : 0]
      discovered.add(queue[0])
      const state = () => `q = [${queue.map((i) => a[i]).join(', ')}]`
      if (!graph) trace(0, 'guard', `root = ${a[0]}`, 'Check that the tree has a root.')
      trace(queue[0], 'init', state(), 'Enqueue the starting node.')
      while (queue.length) {
        trace(queue[0], 'loop', state(), 'There are nodes left to visit.', seen)
        const i = queue.shift()!,
          label = `${graph ? 'u' : 'node'} = ${a[i]}`
        trace(i, 'take', label, 'Remove the front node.', seen, { locals: label + '   ' + state() })
        record(i, label + '   ' + state())
        for (const [side, j] of adj[i].entries()) {
          if (graph) {
            if (!edge(i, j)) continue
            discovered.add(j)
            trace(j, 'mark', `v = ${a[j]}`, 'Mark this node before enqueuing it.', seen)
            queue.push(j)
            trace(j, 'enqueue', state(), 'Add this neighbour to the rear.', seen)
          } else {
            if (j >= 0) queue.push(j)
            trace(
              i,
              side ? 'right' : 'left',
              state(),
              j >= 0 ? `Enqueue child ${a[j]}.` : 'There is no child on this side.',
              seen,
              { pair: j },
            )
          }
        }
      }
    } else {
      function dfs(i: number, depth: number) {
        if (i < 0 || discovered.has(i)) return
        discovered.add(i)
        const locals = `${graph ? 'u' : 'node'} = ${a[i]}   depth = ${depth}`
        trace(
          i,
          graph ? 'mark' : 'guard',
          locals,
          graph ? 'Mark the node as seen.' : 'Check the current node.',
          seen,
        )
        if (graph || op === 'preorder') record(i, locals)
        if (graph) {
          for (const j of adj[i])
            if (edge(i, j)) {
              trace(i, 'recurse', `dfs(${a[j]})`, 'Descend into the unvisited neighbour.', seen, {
                pair: j,
              })
              dfs(j, depth + 1)
            }
        } else {
          for (const side of [0, 1]) {
            const child = adj[i][side]
            trace(
              i,
              side ? 'right' : 'left',
              `walk(${a[child] ?? 'None'})`,
              child >= 0 ? 'Descend to the child.' : 'The empty subtree returns immediately.',
              seen,
              { pair: child, locals },
            )
            dfs(child, depth + 1)
            if (side === 0 && op === 'inorder') record(i, locals)
          }
          if (op === 'postorder') record(i, locals)
        }
      }
      dfs(graph ? k : 0, 0)
    }
  }
  return steps
}
