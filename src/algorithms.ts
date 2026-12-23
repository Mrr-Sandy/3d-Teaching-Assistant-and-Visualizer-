import { capacity, range, inserts, type Input, type Edge, indexMax } from './catalog'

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
  comparisons: number
  pair?: number
  tag?: string
  failed?: boolean
}
export function createSteps(input: Input): Frame[] {
  const { a, op, model, target, value, variant, edges } = input
  const n = a.length,
    k = Math.min(indexMax(input), input.index)
  const steps: Frame[] = []
  const b: (number | null)[] = a.slice()
  let comparisons = 0
  function add(
    i: number,
    line: number,
    code: string,
    desc: string,
    seen: number[] = [],
    opt: Partial<Frame> = {},
  ) {
    steps.push({
      a: b.slice(),
      i,
      line,
      code,
      desc,
      seen: seen.slice(),
      comparisons,
      hit: false,
      ...opt,
    })
  }
  const done = { hit: true },
    failed = { failed: true }
  const visit = (i: number, seen: number[], line: number) =>
    add(i, line, `Visit ${a[i]}`, `Order: ${[...seen, i].map((j) => a[j]).join(' → ')}`, seen)
  if (!n && !inserts.includes(op)) {
    const under = model === 'Stacks' || model === 'Queues'
    add(
      -1,
      0,
      under ? 'Underflow' : 'Empty structure',
      under ? 'There is no value to read or remove.' : 'Add a value to begin.',
      [],
      failed,
    )
  } else if (inserts.includes(op) && n >= capacity(model)) {
    add(-1, 0, 'Overflow', 'All slots are occupied. Remove an element first.', [], failed)
  } else if (op === 'search' || op === 'traverse' || op === 'walk') {
    for (let i = 0; i < n; i++) {
      if (op === 'walk') {
        visit(i, range(i), 1)
        continue
      }
      if (op === 'traverse') {
        add(
          i,
          1,
          `A[${i}] = ${a[i]}`,
          i === n - 1 ? 'All elements visited.' : 'Read the value, then advance one index.',
          range(i),
        )
        continue
      }
      comparisons++
      const yes = a[i] === target
      add(
        i,
        yes ? 2 : 1,
        `A[${i}] = ${a[i]} ${yes ? '=' : '≠'} ${target}`,
        yes
          ? `Found ${target} at index ${i}.`
          : i === n - 1
            ? 'No match. The target is absent.'
            : `No match. Move to index ${i + 1}.`,
        range(i),
        { hit: yes },
      )
      if (yes) break
    }
  } else if (op === 'binary') {
    b.sort((x, y) => x! - y!)
    let lo = 0,
      hi = n - 1
    while (lo <= hi) {
      const m = (lo + hi) >> 1,
        v = b[m]!,
        yes = v === target
      comparisons++
      add(
        m,
        yes ? 2 : v < target ? 3 : 4,
        `A[${m}] = ${v} ${yes ? '=' : v < target ? '<' : '>'} ${target}`,
        yes
          ? `Found at sorted index ${m}.`
          : `Range [${lo}, ${hi}]. Search the ${v < target ? 'right' : 'left'} half.`,
        range(n).filter((i) => i < lo || i > hi),
        { hit: yes, tag: 'mid' },
      )
      if (yes) break
      if (v < target) lo = m + 1
      else hi = m - 1
    }
    if (lo > hi) add(-1, 5, 'Not found', 'The search interval is empty.', range(n))
  } else if (op === 'create') {
    b.fill(null)
    add(-1, 0, `Length = ${n}`, 'Allocate the array.')
    a.forEach((v, i) => {
      b[i] = v
      add(i, 2, `A[${i}] = ${v}`, 'Initialize this slot.', range(i), { hit: i === n - 1 })
    })
  } else if (op === 'update') {
    add(k, 0, `A[${k}] = ${a[k]}`, 'Locate the value to replace.')
    b[k] = value
    add(k, 1, `A[${k}] = ${value}`, 'Updated in place.', [], done)
  } else if (op === 'node' || op === 'unlink') {
    const insert = op === 'node'
    if (insert) add(-1, 0, `New node = ${value}`, 'Allocate a node before changing the links.')
    for (let i = 0; i < (insert ? k : k + 1); i++)
      add(i, 1, `Visit ${a[i]}`, 'Follow the next pointer.', range(i))
    if (insert) b.splice(k, 0, value)
    else b.splice(k, 1)
    add(
      insert ? k : Math.min(k, n - 2),
      2,
      insert ? `Link ${value}` : `Unlink ${a[k]}`,
      `Update ${variant ? 'next and previous pointers' : 'the forward link'} at index ${k}.`,
      [],
      done,
    )
  } else if (inserts.includes(op)) {
    const j = op === 'insert' ? k : n
    b.push(null)
    add(n, 1, `Index = ${j}`, 'Reserve a free slot at the end.')
    for (let i = n; i > j; i--) {
      b[i] = b[i - 1]
      b[i - 1] = null
      add(i, 2, `A[${i}] ← A[${i - 1}]`, 'Shift one element to the right.')
    }
    b[j] = value
    add(j, op === 'insert' ? 3 : 2, `A[${j}] = ${value}`, 'The new value is in place.', [], done)
  } else if (op === 'delete' || op === 'dequeue' || op === 'pop') {
    const j = op === 'delete' ? k : op === 'pop' ? n - 1 : 0
    add(j, op === 'delete' ? 0 : 1, `Remove ${a[j]}`, 'Locate the value to remove.')
    if (op === 'delete') {
      b[j] = null
      add(j, 1, `A[${j}] is free`, 'Clear the selected slot.')
      for (let i = j; i < n - 1; i++) {
        b[i] = b[i + 1]
        b[i + 1] = null
        add(i, 2, `A[${i}] ← A[${i + 1}]`, 'Close the gap by shifting left.')
      }
      b.pop()
    } else b.splice(j, 1)
    add(-1, op === 'delete' ? 3 : 2, `Length = ${b.length}`, `Removed ${a[j]}.`, [], done)
  } else if (op === 'peek') {
    const i = model === 'Stacks' ? n - 1 : 0
    add(i, 0, model === 'Stacks' ? 'Locate top' : 'Locate front', 'The structure is not empty.')
    add(i, 1, `Value = ${a[i]}`, 'Read without removing the element.', [], done)
  } else if (['bubble', 'selection', 'insertion'].includes(op)) {
    function compare(i: number, j: number, line: number, seen: number[], hint: string) {
      comparisons++
      add(i, line, `${b[i]} ${b[i]! > b[j]! ? '>' : '≤'} ${b[j]}`, hint, seen, { pair: j })
    }
    function swap(i: number, j: number, line: number, seen: number[]) {
      ;[b[i], b[j]] = [b[j], b[i]]
      add(i, line, 'Swap complete', `Exchanged indices ${i} and ${j}.`, seen, { pair: j })
    }
    if (op === 'bubble') {
      for (let end = n - 1; end > 0; end--) {
        let changed = false
        const sorted = range(n).slice(end + 1)
        for (let i = 0; i < end; i++) {
          const change = b[i]! > b[i + 1]!
          compare(i, i + 1, 2, sorted, change ? 'Swap these neighbours.' : 'Already in order.')
          if (change) {
            swap(i, i + 1, 3, sorted)
            changed = true
          }
        }
        if (!changed) break
      }
    } else if (op === 'selection') {
      for (let i = 0; i < n - 1; i++) {
        let min = i
        for (let j = i + 1; j < n; j++) {
          const smaller = b[min]! > b[j]!
          compare(
            min,
            j,
            3,
            range(i),
            smaller ? 'Keep the smaller value on the right.' : 'Keep the current minimum.',
          )
          if (smaller) min = j
        }
        if (i !== min) swap(i, min, 4, range(i + 1))
      }
    } else {
      for (let i = 1; i < n; i++)
        for (let j = i; j > 0; j--) {
          const shift = b[j - 1]! > b[j]!
          compare(
            j - 1,
            j,
            2,
            range(j - 1),
            shift ? 'Move the value one place left.' : 'The value is in order.',
          )
          if (!shift) break
          swap(j - 1, j, 3, range(j - 1))
        }
    }
    add(
      -1,
      op === 'bubble' ? 5 : op === 'selection' ? 5 : 4,
      'Sorted',
      'The array is in ascending order.',
      range(n),
      done,
    )
  } else {
    const graph = model === 'Graphs',
      adj: number[][] = graph ? a.map(() => []) : treeLinks(a, variant)
    if (graph)
      for (const [u, v] of edges) {
        adj[u].push(v)
        adj[v].push(u)
      }
    const seen: number[] = [],
      discovered = new Set<number>()
    const record = (i: number, line: number) => {
      visit(i, seen, line)
      seen.push(i)
    }
    if (op === 'level' || op === 'bfs') {
      const queue = [graph ? k : 0]
      discovered.add(queue[0])
      for (let p = 0; p < queue.length; p++) {
        const i = queue[p]
        record(i, 2)
        for (const j of adj[i])
          if (j >= 0 && !discovered.has(j)) {
            queue.push(j)
            discovered.add(j)
          }
      }
    } else {
      function dfs(i: number) {
        if (i < 0 || discovered.has(i)) return
        discovered.add(i)
        if (graph || op === 'preorder') record(i, graph ? 1 : 0)
        if (graph) adj[i].forEach(dfs)
        else {
          dfs(adj[i][0])
          if (op === 'inorder') record(i, 1)
          dfs(adj[i][1])
          if (op === 'postorder') record(i, 2)
        }
      }
      dfs(graph ? k : 0)
    }
  }
  return steps
}
