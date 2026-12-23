import type { Input, Op } from './catalog'

// Each named instruction links a Python function-body line to the shorter
// pseudocode explanation in the inspector. Names stay stable as lines move.
type Listing = Record<string, [number, string]>
export function programFor({ op, model, variant }: Input) {
  const empty: [number, string] = [0, 'if not A: raise IndexError()']
  const full: [number, string] = [0, 'if len(A) == capacity: raise OverflowError()']
  const tree: Listing = { guard: [0, 'if node is None: return'] }
  const order =
    op === 'preorder'
      ? ['visit', 'left', 'right']
      : op === 'postorder'
        ? ['left', 'right', 'visit']
        : ['left', 'visit', 'right']
  order.forEach((part, index) => {
    tree[part] = [index, part === 'visit' ? 'visit(node.value)' : `walk(node.${part})`]
  })
  const programs: Record<Op, Listing> = {
    search: {
      loop: [0, 'for i in range(len(A)):'],
      compare: [1, '    if A[i] == target:'],
      found: [2, '        return i'],
      miss: [3, 'return -1'],
    },
    binary: {
      bounds: [0, 'lo, hi = 0, len(A) - 1'],
      loop: [0, 'while lo <= hi:'],
      middle: [1, '    mid = (lo + hi) // 2'],
      compare: [2, '    if A[mid] == target:'],
      found: [2, '        return mid'],
      side: [3, '    if A[mid] < target:'],
      right: [3, '        lo = mid + 1'],
      left: [4, '    else: hi = mid - 1'],
      miss: [5, 'return -1'],
    },
    traverse: { loop: [0, 'for i in range(len(A)):'], visit: [1, '    visit(A[i])'] },
    create: {
      allocate: [0, 'A = [None] * len(values)'],
      loop: [1, 'for i in range(len(values)):'],
      write: [2, '    A[i] = values[i]'],
    },
    update: { empty, read: [0, 'old = A[index]'], write: [1, 'A[index] = value'] },
    insert: {
      full,
      reserve: [1, 'A.append(None)'],
      loop: [2, 'for i in range(len(A)-1, index, -1):'],
      shift: [2, '    A[i], A[i-1] = A[i-1], None'],
      write: [3, 'A[index] = value'],
    },
    delete: {
      empty,
      read: [0, 'removed = A[index]'],
      clear: [1, 'A[index] = None'],
      loop: [2, 'for i in range(index, len(A)-1):'],
      shift: [2, '    A[i], A[i+1] = A[i+1], None'],
      remove: [3, 'A.pop()'],
    },
    bubble: {
      outer: [0, 'for end in range(len(A)-1, 0, -1):'],
      reset: [0, '    swapped = False'],
      loop: [1, '    for j in range(end):'],
      compare: [2, '        if A[j] > A[j+1]:'],
      swap: [3, '            A[j], A[j+1] = A[j+1], A[j]'],
      changed: [3, '            swapped = True'],
      early: [4, '    if not swapped: break'],
      done: [5, 'return A'],
    },
    selection: {
      outer: [0, 'for i in range(len(A)-1):'],
      reset: [1, '    m = i'],
      loop: [2, '    for j in range(i+1, len(A)):'],
      compare: [3, '        if A[j] < A[m]:'],
      minimum: [3, '            m = j'],
      check: [4, '    if m != i:'],
      swap: [4, '        A[i], A[m] = A[m], A[i]'],
      done: [5, 'return A'],
    },
    insertion: {
      outer: [0, 'for i in range(1, len(A)):'],
      reset: [1, '    j = i'],
      compare: [2, '    while j > 0 and A[j-1] > A[j]:'],
      swap: [3, '        A[j-1], A[j] = A[j], A[j-1]'],
      decrement: [3, '        j -= 1'],
      done: [4, 'return A'],
    },
    push: { full, reserve: [1, 'top = len(A)'], write: [2, 'A.append(value)'] },
    pop: { empty, read: [1, 'value = A[-1]'], remove: [2, 'A.pop()'] },
    enqueue: { full, reserve: [1, 'rear = len(A)'], write: [2, 'A.append(value)'] },
    dequeue: { empty, read: [1, 'value = A[0]'], remove: [2, 'A.popleft()'] },
    peek: { empty, read: [1, model === 'Stacks' ? 'return A[-1]' : 'return A[0]'] },
    walk: {
      head: [0, 'p = head'],
      loop: [1, 'while p is not None:'],
      visit: [1, '    visit(p.value)'],
      next: [1, '    p = p.next'],
    },
    // A sentinel before the first element keeps head insertion and deletion uniform.
    node: {
      full: [0, 'if size == capacity: raise OverflowError()'],
      allocate: [0, 'new = Node(value)'],
      head: [1, 'p = sentinel'],
      loop: [1, 'for i in range(index):'],
      next: [1, '    p = p.next'],
      link: [2, 'new.next = p.next'],
      ...(variant
        ? ({ back: [2, 'new.prev = p'], fix: [2, 'if new.next: new.next.prev = new'] } as Listing)
        : {}),
      write: [2, 'p.next = new'],
    },
    unlink: {
      empty: [0, 'if not sentinel.next: raise IndexError()'],
      head: [1, 'p = sentinel'],
      loop: [1, 'for i in range(index):'],
      next: [1, '    p = p.next'],
      read: [1, 'node = p.next'],
      ...(variant ? ({ fix: [2, 'if node.next: node.next.prev = p'] } as Listing) : {}),
      remove: [2, 'p.next = node.next'],
    },
    preorder: tree,
    inorder: tree,
    postorder: tree,
    level: {
      guard: [0, 'if root is None: return'],
      init: [0, 'q = deque([root])'],
      loop: [1, 'while q:'],
      take: [2, '    node = q.popleft()'],
      visit: [2, '    visit(node.value)'],
      left: [3, '    if node.left: q.append(node.left)'],
      right: [3, '    if node.right: q.append(node.right)'],
    },
    bfs: {
      guard: [0, 'if not adj: return'],
      init: [0, 'seen, q = {start}, deque([start])'],
      loop: [1, 'while q:'],
      take: [2, '    u = q.popleft()'],
      visit: [2, '    visit(u)'],
      edge: [3, '    for v in adj[u]:'],
      check: [3, '        if v not in seen:'],
      mark: [3, '            seen.add(v)'],
      enqueue: [3, '            q.append(v)'],
    },
    dfs: {
      guard: [0, 'if not adj: return'],
      mark: [0, 'seen.add(u)'],
      visit: [1, 'visit(u)'],
      edge: [2, 'for v in adj[u]:'],
      check: [2, '    if v not in seen:'],
      recurse: [3, '        dfs(v)'],
    },
  }
  return Object.entries(programs[op]).map(([id, [line, source]]) => ({ id, line, source }))
}
