export const models = [
  'Arrays',
  'Stacks',
  'Queues',
  'Linked lists',
  'Trees',
  'Graphs',
  'Notes',
] as const
export type Model = (typeof models)[number]
export const modes = {
  Arrays: [
    'traverse',
    'insert',
    'delete',
    'update',
    'search',
    'binary',
    'bubble',
    'selection',
    'insertion',
    'create',
  ],
  Stacks: ['push', 'pop', 'peek'],
  Queues: ['enqueue', 'dequeue', 'peek'],
  'Linked lists': ['walk', 'node', 'unlink'],
  Trees: ['inorder', 'preorder', 'postorder', 'level'],
  Graphs: ['bfs', 'dfs'],
  Notes: [],
} as const
export type Op = (typeof modes)[Model][number]
export const names: Record<Op, string> = {
  traverse: 'Traversal',
  insert: 'Insertion',
  delete: 'Deletion',
  update: 'Update value',
  search: 'Linear search',
  binary: 'Binary search',
  bubble: 'Bubble sort',
  selection: 'Selection sort',
  insertion: 'Insertion sort',
  create: 'Array creation',
  push: 'Push',
  pop: 'Pop',
  peek: 'Peek',
  enqueue: 'Enqueue',
  dequeue: 'Dequeue',
  walk: 'List traversal',
  node: 'Insert node',
  unlink: 'Delete node',
  inorder: 'Inorder traversal',
  preorder: 'Preorder traversal',
  postorder: 'Postorder traversal',
  level: 'Level order',
  bfs: 'Breadth-first search',
  dfs: 'Depth-first search',
}
export const capacity = (m: Model) =>
  m === 'Stacks' ? 6 : m === 'Trees' ? 15 : m === 'Graphs' || m === 'Linked lists' ? 8 : 10
export function numbers(text: string, limit: number, unique = false) {
  if (!text.trim()) return []
  const parts = text.trim().split(/\s*,\s*|\s+/)
  if (parts.length > limit) throw Error(`Use at most ${limit} values.`)
  if (parts.some((p) => !/^-?\d{1,3}$/.test(p)))
    throw Error('Enter integers from −999 to 999, separated by commas.')
  const a = parts.map(Number)
  if (unique && new Set(a).size !== a.length) throw Error('Use unique node values.')
  return a
}
export type Edge = [number, number]
export type Input = {
  model: Model
  op: Op
  a: number[]
  value: number
  index: number
  target: number
  variant: boolean
  edges: Edge[]
}
export const inserts = ['insert', 'push', 'enqueue', 'node']
export const deletes = ['delete', 'pop', 'dequeue', 'unlink']
export const mutates = [...inserts, ...deletes, 'bubble', 'insertion', 'selection', 'update']
export const indexing = ['insert', 'delete', 'update', 'node', 'unlink', 'bfs', 'dfs']
export const indexMax = ({ a, op }: Input) => Math.max(0, a.length - (inserts.includes(op) ? 0 : 1))
export const clamp = (v: number, l: number, h: number) => Math.max(l, Math.min(v, h))
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const visits = 'visit node'
const tree = ['walk left', visits, 'walk right']
const pop = ['if empty: underflow', 'read top', 'remove top']
export const code: Record<Op, string[]> = {
  search: ['for i = 0 … n − 1', '  if A[i] == target', '    return i', 'return −1'],
  binary: [
    'while low ≤ high',
    '  mid = (low + high) // 2',
    '  if A[mid] == target: return mid',
    '  if A[mid] < target: low = mid + 1',
    '  else: high = mid − 1',
    'return −1',
  ],
  traverse: ['for i = 0 … n − 1', '  visit A[i]'],
  create: ['allocate A[n]', 'for i = 0 … n − 1', '  A[i] = input[i]'],
  insert: ['if full: overflow', 'reserve last slot', 'shift suffix right', 'A[index] = value'],
  delete: ['locate index or stop if empty', 'clear A[index]', 'shift suffix left', 'decrement length'],
  update: ['read A[index]', 'A[index] = value'],
  bubble: [
    'for end = n−1 … 1',
    '  for j = 0 … end−1',
    '    if A[j] > A[j+1]',
    '      swap neighbours',
    '  if no swaps: break',
    'return A',
  ],
  selection: [
    'for i = 0 … n−2',
    '  min = i',
    '  for j = i+1 … n−1',
    '    if A[j] < A[min]: min = j',
    '  swap(i, min)',
    'return A',
  ],
  insertion: [
    'for i = 1 … n−1',
    '  j = i',
    '  while j > 0 and A[j−1] > A[j]',
    '    swap(j−1, j); j−−',
    'return A',
  ],
  push: ['if full: overflow', 'increment top', 'A[top] = value'],
  pop,
  peek: ['if empty: underflow', 'return next value'],
  enqueue: ['if full: overflow', 'advance rear', 'A[rear] = value'],
  dequeue: ['if empty: underflow', 'read front', 'advance front'],
  walk: ['p = head', 'while p: visit p; p = p.next'],
  node: ['if full: stop', 'find predecessor', 'link new node into list'],
  unlink: ['if empty: stop', 'locate node', 'reconnect neighbours'],
  inorder: tree,
  preorder: [visits, tree[0], tree[2]],
  postorder: [tree[0], tree[2], visits],
  level: ['enqueue root', 'while queue is not empty', '  visit dequeue()', '  enqueue children'],
  bfs: [
    'mark and enqueue start',
    'while queue is not empty',
    '  visit dequeue()',
    '  enqueue unseen neighbours',
  ],
  dfs: ['mark node', visits, 'for each unseen neighbour', '  dfs(neighbour)'],
}
export function complexity(op: Op) {
  if (['dfs', 'bfs'].includes(op)) return ['O(V + E)', 'O(V)']
  if (modes.Trees.some((k) => k === op)) return ['O(n)', op === 'level' ? 'O(w)' : 'O(h)']
  return [
    op === 'binary'
      ? 'O(log n)'
      : ['selection', 'bubble', 'insertion'].includes(op)
        ? 'O(n²)'
        : ['peek', 'enqueue', 'dequeue', 'push', 'pop', 'update'].includes(op)
          ? 'O(1)'
          : 'O(n)',
    'O(1)',
  ]
}
