import { lesson, numberToken, tokens, show, type Emit } from './courseCore'
export function commands(source: string) {
  const parts = tokens(source)
  if (parts.length > 30) throw Error('Use at most 30 operations.')
  return parts.map((t) => {
    const op = t[0] === '?' ? 'find' : t[0] === '!' ? 'delete' : 'insert'
    return { op, key: numberToken(op === 'insert' ? t : t.slice(1)) }
  })
}
interface Node {
  key: number
  left?: Node
  right?: Node
  h: number
}
export function searchTree(s: string, mode: string, emit: Emit) {
  let root: Node | undefined
  const height = (n?: Node) => n?.h ?? 0
  function fix(n: Node) {
    n.h = 1 + Math.max(height(n.left), height(n.right))
    return n
  }
  function rotate(n: Node, left: boolean) {
    const top = (left ? n.right : n.left)!
    if (left) {
      n.right = top.left
      top.left = n
    } else {
      n.left = top.right
      top.right = n
    }
    fix(n)
    fix(top)
    emit(
      left ? 'rotate left' : 'rotate right',
      'Promote ' + top.key,
      'Old root: ' + n.key,
      'New root: ' + top.key,
    )
    return top
  }
  function balance(n: Node) {
    fix(n)
    if (mode !== 'AVL') return n
    const delta = height(n.left) - height(n.right)
    if (delta > 1) {
      if (height(n.left!.right) > height(n.left!.left)) n.left = rotate(n.left!, true)
      return rotate(n, false)
    }
    if (delta < -1) {
      if (height(n.right!.left) > height(n.right!.right)) n.right = rotate(n.right!, false)
      return rotate(n, true)
    }
    return n
  }
  function edit(n: Node | undefined, key: number, remove: boolean): Node | undefined {
    if (!n) return remove ? undefined : { key, h: 1 }
    if (key < n.key) n.left = edit(n.left, key, remove)
    else if (key > n.key) n.right = edit(n.right, key, remove)
    else if (remove) {
      if (!n.left || !n.right) return n.left ?? n.right
      let successor = n.right
      while (successor.left) successor = successor.left
      emit('replace with inorder successor', 'Copy ' + successor.key + ' into ' + n.key)
      n.key = successor.key
      n.right = edit(n.right, successor.key, true)
    }
    return balance(n)
  }
  const nodes = (): Node[] => {
    const result: Node[] = []
    function walk(n?: Node) {
      if (n) {
        walk(n.left)
        result.push(n)
        walk(n.right)
      }
    }
    walk(root)
    return result
  }
  const dump = () => [
    'Root: ' + (root?.key ?? '∅'),
    ...nodes().map(
      (n) =>
        n.key + ' · L ' + (n.left?.key ?? '∅') + ' · R ' + (n.right?.key ?? '∅') + ' · height ' + n.h,
    ),
  ]
  emit('root = empty', 'Empty search tree')
  for (const { op, key } of commands(s)) {
    if (op === 'find') {
      let cur = root
      while (cur && cur.key !== key) {
        emit('compare and follow child', 'Compare ' + key + ' with ' + cur.key, ...dump())
        cur = key < cur.key ? cur.left : cur.right
      }
      emit('return matching node', 'Key ' + key + (cur ? ' found' : ' absent'), ...dump())
    } else {
      root = edit(root, key, op === 'delete')
      emit('update subtree root', op + ' ' + key, ...dump())
    }
  }
  if (mode === 'Threaded') {
    const order = nodes(),
      threads = new Map<Node, Node | undefined>()
    order.forEach((n, i) => {
      if (!n.right) threads.set(n, order[i + 1])
    })
    let cur = root
    while (cur?.left) cur = cur.left
    const visited: number[] = []
    while (cur) {
      visited.push(cur.key)
      if (threads.has(cur)) {
        const next = threads.get(cur)
        emit(
          'follow tagged successor thread',
          'Thread ' + cur.key + ' → ' + (next?.key ?? '∅'),
          show(visited),
        )
        cur = next
      } else {
        cur = cur.right
        while (cur?.left) cur = cur.left
        emit('follow right child then leftmost descendant', 'Next ' + cur?.key, show(visited))
      }
    }
  } else if (['Inorder', 'Preorder', 'Postorder'].includes(mode)) {
    const result: number[] = []
    const visit = (n: Node) => {
      result.push(n.key)
      emit('visit node', mode + ' visit ' + n.key, show(result))
    }
    function walk(n?: Node) {
      if (n) {
        if (mode === 'Preorder') visit(n)
        walk(n.left)
        if (mode === 'Inorder') visit(n)
        walk(n.right)
        if (mode === 'Postorder') visit(n)
      }
    }
    walk(root)
  }
}
function heap(s: string, mode: string, emit: Emit) {
  const a: number[] = [],
    better = (x: number, y: number) => (mode === 'Min heap' ? x < y : x > y)
  const swap = (i: number, j: number) => {
    ;[a[i], a[j]] = [a[j], a[i]]
    emit('swap parent and child', 'Restore heap order', show(a))
  }
  emit('heap = []', 'Empty heap')
  for (const t of tokens(s)) {
    if (t === 'pop') {
      if (!a.length) {
        emit('if empty: stop', 'Underflow')
        continue
      }
      const root = a[0],
        last = a.pop()!
      if (a.length) {
        a[0] = last
        let i = 0
        while (2 * i + 1 < a.length) {
          let c = 2 * i + 1
          if (c + 1 < a.length && better(a[c + 1], a[c])) c++
          if (!better(a[c], a[i])) break
          swap(i, c)
          i = c
        }
      }
      emit('extract root', 'Removed ' + root, show(a))
    } else {
      a.push(numberToken(t))
      let i = a.length - 1
      while (i > 0) {
        const p = Math.floor((i - 1) / 2)
        if (!better(a[i], a[p])) break
        swap(i, p)
        i = p
      }
      emit('insert and sift up', 'Heap root ' + a[0], show(a))
    }
  }
}
function hash(s: string, mode: string, emit: Emit) {
  let size = 7,
    buckets: number[][] = Array.from({ length: size }, () => [])
  const mod = (k: number, n: number) => ((k % n) + n) % n
  const bucket = (key: number) =>
    mode === 'Folding'
      ? mod(
          [...String(Math.abs(key))].reduce((a, d) => a + Number(d), 0),
          size,
        )
      : mode === 'Mid-square'
        ? mod(Number(String(key * key)[Math.floor(String(key * key).length / 2)]), size)
        : mod(key, size)
  const dump = () => buckets.map((b, i) => i + ': ' + show(b))
  function put(key: number, find: boolean) {
    let i = bucket(key)
    const open = mode === 'Linear probing' || mode === 'Double hashing'
    const step = mode === 'Double hashing' ? 1 + mod(key, size - 1) : 1
    for (let p = 0; p < size; p++) {
      emit('inspect bucket', 'Inspect ' + i + ' for ' + key, ...dump())
      if (buckets[i].includes(key)) {
        emit('key matches', find ? 'Found ' + key : 'Duplicate ' + key, ...dump())
        return
      }
      if (!open || !buckets[i].length) {
        if (!find) buckets[i].push(key)
        emit(
          find ? 'return absent' : 'store key',
          find ? 'Absent ' + key : 'Stored ' + key + ' at ' + i,
          ...dump(),
        )
        return
      }
      i = (i + step) % size
    }
    emit('stop after table-size probes', find ? 'Absent ' + key : 'Table full', ...dump())
  }
  emit('allocate buckets', 'Capacity ' + size, ...dump())
  for (const { op, key } of commands(s)) {
    if (op === 'delete') throw Error('Use a key to insert or ?key to search.')
    if (
      mode === 'Rehash' &&
      op === 'insert' &&
      !buckets[bucket(key)].includes(key) &&
      buckets.flat().length + 1 > size * 0.75
    ) {
      const old = buckets.flat()
      size = size === 7 ? 17 : size === 17 ? 37 : 79
      buckets = Array.from({ length: size }, () => [])
      emit('allocate larger table', 'Rehash to ' + size + ' buckets')
      for (const k of old) put(k, false)
    }
    put(key, op === 'find')
  }
}
const hint = 'Enter keys to insert, ?key to search or !key to delete. Duplicate keys occupy one node.'
const treeLesson = (title: string, desc: string, modes: string[], example = '8 3 12 1 5 10 ?5 !8') =>
  lesson(
    title,
    desc,
    'Search and updates follow a path of height h in O(h) time. AVL balancing keeps h = O(log n). Traversal visits n nodes in O(n).',
    hint,
    example,
    '3 2 1 ?4',
    modes,
    searchTree,
  )
const hashLesson = (title: string, desc: string, modes: string[], example = '2 9 16 3 ?9 ?6') =>
  lesson(
    title,
    desc,
    'With a suitable distribution and controlled load, lookup is expected O(1). Collisions can require O(n) work. Resizing reinserts all keys.',
    'Enter keys to store and ?key to find. Tables begin with seven buckets.',
    example,
    '-1 6 13 ?6',
    modes,
    hash,
  )
export const unitFour = [
  treeLesson(
    'Advance Searching techniques',
    'Compare keys to discard one search subtree at each step. Compare path length in an ordinary BST and an AVL tree.',
    ['BST', 'AVL'],
  ),
  treeLesson(
    'Search trees traversals',
    'Inorder visits search-tree keys in sorted order. Compare preorder and postorder on the same shape.',
    ['Inorder', 'Preorder', 'Postorder'],
  ),
  treeLesson(
    'threaded binary search trees',
    'Tag unused right links as successor threads. Walk inorder by following a thread or the leftmost node of the right subtree.',
    ['Threaded'],
  ),
  treeLesson(
    'Inserting, and deleting nodes in a binary search tree',
    'Insert at a missing child. Delete a leaf, splice a single child, or replace a two-child node with its successor.',
    ['BST'],
  ),
  treeLesson(
    'Height balanced (AVL) tree, concept and construction',
    'Maintain subtree heights. A balance factor outside −1…1 triggers a single or double rotation.',
    ['AVL'],
    '30 10 20 40 50',
  ),
  lesson(
    'min heap and max heap',
    'Store a complete binary tree in array order. Sift values to keep the chosen extreme at the root.',
    'Insert and extract take O(log n); peek is O(1); storage O(n).',
    'Enter integers or pop to extract the root.',
    '4 8 2 7 pop',
    '3 3 pop pop pop',
    ['Min heap', 'Max heap'],
    heap,
  ),
  hashLesson(
    'Hashing Techniques',
    'Map keys to addresses, then resolve collisions by chaining or probing.',
    ['Chaining', 'Linear probing', 'Double hashing'],
  ),
  hashLesson('Hash function', 'Compute h(k) = k mod m. Unequal keys can share a home address.', [
    'Division',
  ]),
  hashLesson(
    'common hash functions',
    'Compare division, decimal digit folding, and selecting the middle digit of the squared key.',
    ['Division', 'Folding', 'Mid-square'],
  ),
  hashLesson(
    'Linear probing',
    'On collision, advance one slot and wrap around. A complete cycle signals a full table.',
    ['Linear probing'],
  ),
  hashLesson(
    'Double hashing',
    'Use h₂(k) = 1 + k mod 6 in a seven-slot table. The nonzero step visits every slot.',
    ['Double hashing'],
  ),
  hashLesson(
    'Bucket addressing',
    'The computed bucket contains all keys assigned to that address. Search that bucket for the exact key.',
    ['Chaining'],
  ),
  hashLesson(
    'rehashing',
    'Above 75% occupancy allocate a larger table and recompute every home address.',
    ['Rehash'],
    '1 8 15 22 29 36 ?8',
  ),
]
