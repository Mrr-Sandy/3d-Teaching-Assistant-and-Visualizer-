import { lesson, tokens, values, show, type Emit } from './courseCore'
type Children = Map<string, string[]>
function tree(text: string, mode: string, emit: Emit, binary = false) {
  const children: Children = new Map(),
    parents = new Map<string, string>()
  let root = ''
  const dump = () =>
    [...children].map(([k, v]) =>
      binary ? k + ' · L ' + (v[0] || '∅') + ' · R ' + (v[1] || '∅') : k + ' → ' + show(v),
    )
  emit('root = empty', 'Begin with an empty tree')
  for (const token of tokens(text)) {
    if (/^![A-Za-z0-9]+$/.test(token)) {
      const k = token.slice(1)
      if (!children.has(k)) {
        emit('lookup node', 'Missing node ' + k, ...dump())
        continue
      }
      if (children.get(k)!.some(Boolean)) {
        emit('require a leaf', 'Keep ' + k + ': it has children', ...dump())
        continue
      }
      const p = parents.get(k)
      if (p)
        children.set(
          p,
          binary
            ? children.get(p)!.map((x) => (x === k ? '' : x))
            : children.get(p)!.filter((x) => x !== k),
        )
      else root = ''
      children.delete(k)
      parents.delete(k)
      emit('unlink leaf', k + ' removed', ...dump())
      continue
    }
    if (
      !(binary ? /^[A-Za-z0-9]+(>([LR]:)?[A-Za-z0-9]+)?$/ : /^[A-Za-z0-9]+(>[A-Za-z0-9]+)?$/).test(
        token,
      )
    )
      throw Error('Use ROOT, parent>child or !leaf.')
    const [p, child] = token.split('>')
    const [side, c] = child?.includes(':') ? child.split(':') : ['', child]
    if (!root) {
      root = p
      children.set(p, [])
    }
    if (!children.has(p)) throw Error('Introduce parent ' + p + ' first.')
    if (!c) continue
    if (children.has(c)) throw Error('Each node must have one parent and a unique label.')
    const list = children.get(p)!
    if (binary) {
      const slot = side === 'L' ? 0 : side === 'R' ? 1 : !list[0] ? 0 : 1
      if (list[slot]) throw Error('The chosen child slot is occupied.')
      list[slot] = c
    } else list.push(c)
    children.set(c, [])
    parents.set(c, p)
    emit('attach child to parent', p + ' gains child ' + c, ...dump())
  }
  if (!root) {
    emit('if root is empty: stop', 'Empty tree')
    return
  }
  if (mode === 'Child / sibling') {
    const rows: string[] = []
    for (const [p, kids] of children) {
      const siblings = children.get(parents.get(p) ?? '') ?? []
      rows.push(
        p +
          ' · left (child) ' +
          (kids[0] ?? '∅') +
          ' · right (sibling) ' +
          (siblings[siblings.indexOf(p) + 1] ?? '∅'),
      )
      emit('left = first child; right = next sibling', 'Encode ' + p, ...rows)
    }
    return
  }
  const order: string[] = []
  function visit(k: string) {
    order.push(k)
    emit('visit node', mode + ' · ' + k, 'Visited: ' + show(order), ...dump())
  }
  function dfs(k: string) {
    const kids = children.get(k)!
    if (mode !== 'Postorder' && mode !== 'Inorder') visit(k)
    if (mode === 'Inorder') {
      if (kids[0]) dfs(kids[0])
      visit(k)
      if (kids[1]) dfs(kids[1])
    } else for (const c of kids) if (c) dfs(c)
    if (mode === 'Postorder') visit(k)
  }
  if (mode === 'Level order') {
    const queue = [root]
    for (let i = 0; i < queue.length; i++) {
      visit(queue[i])
      queue.push(...children.get(queue[i])!.filter(Boolean))
    }
  } else dfs(root)
}
function huffman(s: string, _mode: string, emit: Emit) {
  type Node = { name: string; weight: number; left?: Node; right?: Node }
  const q: Node[] = values(s).map((weight, i) => ({ name: String.fromCharCode(65 + i), weight }))
  if (q.some((n) => n.weight <= 0)) throw Error('Frequencies must be positive.')
  emit('create one leaf per symbol', 'Symbol frequencies', ...q.map((n) => n.name + ' ' + n.weight))
  while (q.length > 1) {
    q.sort((a, b) => a.weight - b.weight || a.name.localeCompare(b.name))
    const left = q.shift()!,
      right = q.shift()!
    q.push({ name: left.name + right.name, weight: left.weight + right.weight, left, right })
    emit(
      'merge two minimum weights',
      'Combine ' + left.name + ' and ' + right.name,
      ...q.map((n) => n.name + ' ' + n.weight),
    )
  }
  const codes: string[] = []
  function assign(n: Node, p: string) {
    if (!n.left) {
      codes.push(n.name + ' = ' + (p || '0'))
      return
    }
    assign(n.left, p + '0')
    assign(n.right!, p + '1')
  }
  if (q[0]) assign(q[0], '')
  emit('left edge = 0; right edge = 1', 'Prefix-free code', ...codes)
}
type Edge = { a: string; b: string; w: number }
function graph(s: string, mode: string, emit: Emit) {
  const edges: Edge[] = [],
    nodes: string[] = []
  for (const token of tokens(s)) {
    const m = /^([A-Za-z0-9]+)(?:>([A-Za-z0-9]+)(?::(-?\d{1,3}))?)?$/.exec(token)
    if (!m) throw Error('Use A>B:weight or an isolated node name.')
    for (const n of [m[1], m[2]]) if (n && !nodes.includes(n)) nodes.push(n)
    if (m[2]) edges.push({ a: m[1], b: m[2], w: Number(m[3] ?? 1) })
  }
  if (nodes.length > 12 || edges.length > 32) throw Error('Use at most 12 vertices and 32 edges.')
  if (mode !== 'Floyd–Warshall') emit.network?.({ nodes, edges, directed: mode === 'Dijkstra' })
  const start = nodes[0]
  emit(
    'build adjacency',
    'Start at ' + (start ?? '∅'),
    ...edges.map((e) => e.a + ' → ' + e.b + ' · ' + e.w),
  )
  if (!start) {
    emit('stop', 'Empty graph')
    return
  }
  if (mode === 'BFS' || mode === 'DFS') {
    const seen = new Set<string>(),
      todo = [start],
      order: string[] = []
    while (todo.length) {
      const x = mode === 'BFS' ? todo.shift()! : todo.pop()!
      if (seen.has(x)) continue
      seen.add(x)
      order.push(x)
      const adjacent = edges
        .flatMap((e) => (e.a === x ? [e.b] : e.b === x ? [e.a] : []))
        .filter((n) => !seen.has(n))
      todo.push(...(mode === 'BFS' ? adjacent : adjacent.reverse()))
      emit(
        'visit vertex and schedule neighbors',
        'Visit ' + x,
        'Visited: ' + show(order),
        'Pending: ' + show(todo),
      )
    }
    return
  }
  if (mode === 'Floyd–Warshall' || mode === 'Dijkstra') {
    const dist = nodes.map((_, i) => nodes.map((_, j): number => (i === j ? 0 : Infinity)))
    for (const e of edges) {
      const i = nodes.indexOf(e.a),
        j = nodes.indexOf(e.b)
      dist[i][j] = Math.min(dist[i][j], e.w)
    }
    const display = (x: number) => (Number.isFinite(x) ? String(x) : '∞')
    if (mode === 'Floyd–Warshall') {
      for (let k = 0; k < nodes.length; k++) {
        for (let i = 0; i < nodes.length; i++)
          for (let j = 0; j < nodes.length; j++)
            dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j])
        emit(
          'D[i,j] = min(D[i,j], D[i,k] + D[k,j])',
          'Allow intermediate ' + nodes[k],
          'Columns: ' + show(nodes),
          ...dist.map((r, i) => nodes[i] + ': ' + r.map(display).join('  ')),
        )
      }
      if (dist.some((r, i) => r[i] < 0))
        emit('check diagonal', 'Negative cycle detected; affected shortest paths are undefined.')
    } else {
      if (edges.some((e) => e.w < 0)) throw Error('Dijkstra requires nonnegative weights.')
      const d = nodes.map((_, i) => (i ? Infinity : 0)),
        done = new Set<number>()
      for (;;) {
        let u = -1
        for (let i = 0; i < d.length; i++)
          if (!done.has(i) && Number.isFinite(d[i]) && (u < 0 || d[i] < d[u])) u = i
        if (u < 0) break
        done.add(u)
        for (let v = 0; v < d.length; v++) d[v] = Math.min(d[v], d[u] + dist[u][v])
        emit(
          'settle minimum; relax outgoing edges',
          'Settle ' + nodes[u],
          ...nodes.map((n, i) => n + ' = ' + display(d[i])),
        )
      }
    }
    return
  }
  const picked: Edge[] = [],
    seen = new Set([start]),
    parent = new Map(nodes.map((n) => [n, n]))
  function find(n: string): string {
    while (parent.get(n) !== n) n = parent.get(n)!
    return n
  }
  const sorted = [...edges].sort((a, b) => a.w - b.w)
  const cells = () => picked.map((e) => e.a + ' — ' + e.b + ' · ' + e.w)
  if (mode === 'Prim') {
    while (seen.size < nodes.length) {
      const e = sorted.find((e) => seen.has(e.a) !== seen.has(e.b))
      if (!e) break
      seen.add(e.a)
      seen.add(e.b)
      picked.push(e)
      emit('choose cheapest cut edge', 'Expand connected tree', ...cells())
    }
  } else
    for (const e of sorted) {
      const a = find(e.a),
        b = find(e.b)
      if (a === b) {
        emit('check component roots', 'Skip cycle ' + e.a + ' — ' + e.b, ...cells())
        continue
      }
      parent.set(a, b)
      picked.push(e)
      emit('union components', 'Accept ' + e.a + ' — ' + e.b, ...cells())
    }
  emit(
    'check edge count',
    picked.length === nodes.length - 1
      ? 'MST weight ' + picked.reduce((a, e) => a + e.w, 0)
      : 'Disconnected: no spanning tree',
    ...cells(),
  )
}
const treeHint = 'Enter a root and ordered parent>child links. Use !name to remove a leaf.'
const gt = 'A A>B A>C B>D',
  alt = 'R R>S R>T S>U !T'
const treeLesson = (title: string, desc: string, modes: string[], binary = false) =>
  lesson(
    title,
    desc,
    'Traversal visits n nodes in O(n) time. Recursive depth is O(h); level order stores the frontier.',
    binary ? treeHint + ' Use A>L:B or A>R:C to choose a child slot.' : treeHint,
    gt,
    alt,
    modes,
    (s, m, e) => tree(s, m, e, binary),
  )
const edgeHint =
  'Enter edges as A>B:3. The first vertex is the start. A standalone name adds an isolated vertex.'
const g = 'A>B:4 A>C:1 C>B:2 B>D:1 C>D:5'
const graphLesson = (title: string, desc: string, cost: string, modes: string[]) =>
  lesson(title, desc, cost, edgeHint, g, 'A>B:2 C', modes, graph)
export const unitTwo = [
  treeLesson(
    'General Trees',
    'Each non-root node has one parent. Read each row as a parent and its ordered children.',
    ['Preorder'],
  ),
  treeLesson(
    'Operations',
    'Attach a child or remove a leaf. Removing a parent requires handling its descendants first.',
    ['Preorder'],
  ),
  treeLesson(
    'Trees traversals',
    'Predict when the parent is visited relative to its children or its depth.',
    ['Preorder', 'Postorder', 'Level order'],
  ),
  treeLesson(
    'Binary Trees',
    'Each parent has a left and a right slot. Children in this input fill the left slot first.',
    ['Inorder', 'Preorder', 'Postorder'],
    true,
  ),
  treeLesson(
    'Operations on binary trees',
    'Insert children, remove leaves and inspect the resulting traversal.',
    ['Level order', 'Inorder'],
    true,
  ),
  treeLesson(
    'Conversion of a general tree to binary',
    'Encode the first child as a left link and the next sibling as a right link.',
    ['Child / sibling'],
  ),
  lesson(
    'Huffman’s algorithm',
    'Combine the two least frequent subtrees. Reading a root-to-leaf path yields a symbol code.',
    'A heap implementation takes O(n log n) time and O(n) space. This small model re-sorts the queue after each merge.',
    'Enter positive frequencies for symbols A, B, C, …',
    '5 9 12 13 16 45',
    '1 1 2',
    [],
    huffman,
  ),
  treeLesson(
    'Applications of trees',
    'Model a directory hierarchy. Preorder lists a folder before its contents; postorder visits contents before the folder.',
    ['Preorder', 'Postorder'],
  ),
  graphLesson(
    'Graphs- BFS, DFS',
    'Explore undirected neighbors using a queue for BFS or a stack for DFS.',
    'Adjacency lists support O(V+E) traversal. This trace scans the edge list per visited vertex.',
    ['BFS', 'DFS'],
  ),
  graphLesson(
    'Minimum Spanning tree',
    'Connect all vertices of an undirected graph with minimum total weight. Compare two greedy choices.',
    'A spanning tree has V−1 edges. This model stores O(V+E) graph data.',
    ['Kruskal', 'Prim'],
  ),
  graphLesson(
    'Kruskal’s Algorithm',
    'Process undirected edges in ascending weight and join distinct components.',
    'Sorting costs O(E log E). Uncompressed root lookups here can take O(V) per edge.',
    ['Kruskal'],
  ),
  graphLesson(
    'Prim’s Algorithm',
    'Grow one connected tree by selecting the cheapest edge crossing its boundary.',
    'Scanning sorted edges for each addition costs O(VE) after sorting; storage O(V+E).',
    ['Prim'],
  ),
  graphLesson(
    'Floyd-Warshall algorithm',
    'For directed edges, allow one more intermediate vertex per matrix update. ∞ marks unreachable destinations.',
    'O(V³) time and O(V²) distance storage.',
    ['Floyd–Warshall'],
  ),
  graphLesson(
    'Dijkstra’s Algorithm',
    'For directed nonnegative edges, settle the closest unvisited vertex and relax its outgoing edges.',
    'This matrix implementation takes O(V²+E) time and O(V²) space.',
    ['Dijkstra'],
  ),
]
unitTwo[7] = { ...unitTwo[7], example: 'Campus Campus>Library Campus>Labs Labs>Systems' }
