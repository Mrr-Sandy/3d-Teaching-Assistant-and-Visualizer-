import type { Course } from '../../../syllabus'

export const combinedTitles = [
  'Basic Terminology',
  'Pointer and dynamic memory allocation',
  'Array Representation of stack',
  'Linked Representation of Stack',
  'Infix, Prefix and Postfix Expressions',
  'Array and linked representation and of queues',
  'Circular queue',
  'D-queue',
  'Priority Queue',
  'Representation of Singly Linked Lists',
  'Two-way Header List',
  'circular linked list',
  'Doubly linked list',
  'Data Structure cheat sheets',
] as const
// Keep simulator IDs independent of the topic number shown in the course.
const entries = combinedTitles.flatMap((title, unitOneTopic): Array<{
  title: string; unitOneTopic: number; unitOnePart?: 'dma' | 'linked'
}> => {
  if (unitOneTopic === 1) return [
    {title:'Pointers', unitOneTopic},
    {title:'Dynamic Memory Allocation', unitOneTopic, unitOnePart:'dma'},
  ]
  if (unitOneTopic === 5) return [
    {title:'Array Representation of Queue', unitOneTopic},
    {title:'Linked Representation of Queue', unitOneTopic, unitOnePart:'linked'},
  ]
  return [{title, unitOneTopic}]
})
export const titles = entries.map(entry => entry.title)
export const unitOne: Course = {
  title: 'Advanced DSA',
  units: [
    {
      title: 'Unit 1',
      topics: entries.map(entry => ({
        ...entry,
        model: 'Notes',
        subtopics: [],
      })),
    },
  ],
}
export interface Snapshot {
  network?: import('../../../NetworkDiagram').Network
  instruction: string
  message: string
  cells: string[]
}
export const examples = [
  '42, 17, 31',
  'alloc 8; read; write 13; free; read',
  'push 4; push 7; pop',
  'push 4; push 7; pop',
  'A + B * C',
  'enqueue 3; enqueue 8; dequeue',
  'enqueue 1; enqueue 2; enqueue 3; dequeue; enqueue 4; enqueue 5',
  'back 3; front 8; popback; popfront',
  'add 6 2; add 9 1; add 4 2; take',
  'append 3; append 5; walk',
  'append 3; append 5; walk',
  'append 3; append 5; walk',
  'append 3; append 5; reverse',
  'cheat sheets',
]
export const guides = [
  [
    'A data item is one value, such as 42. A field gives it a role, such as marks. A record groups fields about one student. Its key (S1, S2, …) identifies the student even when two marks match. This array is a data structure: the slot number gives each record a position. Step through traversal to read each marks field.',
    'Reading a known slot takes O(1) time. Scanning all records takes O(n) time and the records occupy O(n) space.',
    'Enter comma-separated marks (0–100).',
  ],
  [
    'A pointer holds an address. Allocation reserves a cell, dereferencing reads or writes it, and free ends its lifetime. This model clears p after free.',
    'One cell uses O(1) space. Each simulated cell operation is O(1). Actual allocator cost varies.',
    'alloc N, read, write N, free, fail (simulate allocation failure)',
  ],
  [
    'An array stack grows toward larger indices. Only the top element is removed. Four slots model a fixed capacity.',
    'Push and pop take O(1) time. A capacity of k uses O(k) space.',
    'push N, pop, peek',
  ],
  [
    'The top pointer references the newest node. Its next link points to the previous top.',
    'Push and pop take O(1) link operations and n live nodes occupy O(n) space.',
    'push N, pop, peek',
  ],
  [
    'Infix puts an operator between operands. Prefix puts it before both operands, postfix after both. Grouping and precedence determine operand order.',
    'Parsing and visiting the expression tree each take O(n) time and O(n) space, excluding displayed snapshots.',
    'Use binary + − * / (type - for minus), unsigned integers or names. Separate prefix/postfix tokens with spaces.',
  ],
  [
    'A queue serves the oldest item first. Compare fixed linear slots with a chain whose front and rear references move independently.',
    'Enqueue and dequeue use O(1) operations with front and rear. Storage is O(capacity) for slots or O(n) for nodes.',
    'enqueue N, dequeue, peek',
  ],
  [
    'A circular queue advances indices modulo capacity. Keeping a count distinguishes an empty ring from a full ring.',
    'Enqueue and dequeue take O(1) time with O(capacity) storage.',
    'enqueue N, dequeue, peek',
  ],
  [
    'A double-ended queue accepts insertions and removals at either end. The four-slot ring wraps in both directions.',
    'Each end operation takes O(1) time. The buffer uses O(capacity) space.',
    'front N, back N, popfront, popback',
  ],
  [
    'The smallest priority number is served first. Equal priorities leave in arrival order. The model keeps an ordered list.',
    'Ordered insertion takes O(n) time. Removing the first linked node takes O(1). Storage is O(n).',
    'add VALUE PRIORITY, take, peek',
  ],
  [
    'Head identifies the first node. Each next link leads to a successor. NULL ends the chain.',
    'With a tail, append is O(1). Traversal is O(n) time with O(1) traversal space.',
    'append N, walk',
  ],
  [
    'A permanent header is separate from data. Compare a linear header ending in NULL with a circular sentinel that anchors both ends.',
    'With a tail, append is O(1). Traversal is O(n). The header adds O(1) space.',
    'append N, walk, reverse',
  ],
  [
    'The last node links back to head. A traversal stops when it returns to its starting node.',
    'With head and tail, append is O(1). One complete traversal takes O(n) time and O(1) traversal space.',
    'append N, walk',
  ],
  [
    'Each node has previous and next links. Follow previous from tail to visit values in reverse order.',
    'With a tail, append is O(1). Forward and reverse walks take O(n) time and O(1) traversal space.',
    'append N, walk, reverse',
  ],
  [
    'Interactive Unit 1 cheat sheet notebook with two-page spreads, worked examples, C code, complexity tables, and 5-question quizzes.',
    'Use the side page-turn buttons or arrow keys to flip pages.',
    'Select a topic from the index or switch to Test yourself.',
  ],
]
export function variants(topic: number) {
  if (topic === 4) return ['Infix', 'Prefix', 'Postfix']
  if (topic === 5) return ['Array', 'Linked']
  if (topic === 10) return ['Linear header', 'Circular sentinel']
  return []
}
export function integer(token: string | undefined) {
  if (!token || !/^-?\d+$/.test(token) || Math.abs(Number(token)) > 999)
    throw Error('Use whole numbers from −999 through 999.')
  return Number(token)
}
type Emit = (instruction: string, message: string, cells: string[]) => void

interface Expr {
  token: string
  left?: Expr
  right?: Expr
}
function expressions(text: string, variant: string, emit: Emit, detailed: boolean) {
  const op = (s: string) => ['+', '-', '*', '/'].includes(s)
  const tokens = text.match(/[A-Za-z_]\w*|\d+|[^\s]/g) ?? []
  let index = 0
  function operand(token: string | undefined): Expr {
    if (!token || !/^(?:[A-Za-z_]\w*|\d+)$/.test(token))
      throw Error('Expected a name or an unsigned integer.')
    emit('read operand', 'Read ' + token, ['Operand ' + token])
    return { token }
  }
  function combine(token: string, left: Expr, right: Expr): Expr {
    emit('join operator(left, right)', 'Attach both operands to ' + token, [
      'Left: ' + left.token,
      'Root: ' + token,
      'Right: ' + right.token,
    ])
    return { token, left, right }
  }
  function infix(minimum: number): Expr {
    const first = tokens[index++]
    let left: Expr
    if (first === '(') {
      left = infix(1)
      if (tokens[index++] !== ')') throw Error('Close the parenthesized group.')
    } else left = operand(first)
    while (index < tokens.length && op(tokens[index])) {
      const token = tokens[index],
        rank = token === '+' || token === '-' ? 1 : 2
      if (rank < minimum) break
      index++
      left = combine(token, left, infix(rank + 1))
    }
    return left
  }
  let root: Expr
  if (variant === 'Infix') {
    root = infix(1)
    if (index !== tokens.length) throw Error('Unexpected token: ' + tokens[index])
  } else {
    const stack: Expr[] = []
    const prefix = variant === 'Prefix'
    for (const token of prefix ? [...tokens].reverse() : tokens) {
      if (!op(token)) stack.push(operand(token))
      else {
        const first = stack.pop(),
          second = stack.pop()
        if (!first || !second) throw Error('Each binary operator requires two operands.')
        stack.push(prefix ? combine(token, first, second) : combine(token, second, first))
      }
      emit(
        'push subtree',
        'Pending subtree roots',
        stack.map((e) => e.token),
      )
    }
    if (stack.length !== 1) throw Error('The expression must have one final result.')
    root = stack[0]
  }
  const pre: string[] = [],
    post: string[] = [],
    infixTokens: string[] = []
  function visit(e: Expr) {
    pre.push(e.token)
    if (e.left) {
      infixTokens.push('(')
      visit(e.left)
    }
    infixTokens.push(e.token)
    if (e.right) {
      visit(e.right)
      infixTokens.push(')')
    }
    post.push(e.token)
  }
  visit(root)
  emit('visit root before / between / after children', 'Three readings of the same tree', [
    'Infix: ' + infixTokens.join(' '),
    'Prefix: ' + pre.join(' '),
    'Postfix: ' + post.join(' '),
  ])
  if (detailed && post.every((token) => op(token) || /^\d+$/.test(token))) {
    const values: number[] = []
    for (const token of post) {
      if (!op(token)) {
        values.push(Number(token))
        continue
      }
      const right = values.pop()!,
        left = values.pop()!
      if (token === '/' && right === 0) {
        emit('check divisor', 'Division by zero has no numerical result.', ['divisor = 0'])
        break
      }
      const result =
        token === '+'
          ? left + right
          : token === '-'
            ? left - right
            : token === '*'
              ? left * right
              : left / right
      if (!Number.isFinite(result)) {
        emit('check result', 'Result exceeds the numerical display range.', [])
        break
      }
      values.push(result)
      emit(
        'apply operator to left and right',
        left + ' ' + token + ' ' + right + ' = ' + result,
        values.map((v) => 'stack value = ' + v),
      )
    }
  }
}

interface Link {
  id: string
  value: number
  next?: Link
  prev?: Link
  priority?: number
}
function linked(topic: number, variant: string, commands: string[], emit: Emit, detailed: boolean) {
  const stack = topic === 3,
    queue = topic === 5,
    priority = topic === 8,
    header = topic === 10
  const ring = topic === 11 || (header && variant === 'Circular sentinel')
  const two = header || topic === 12
  const sentinel: Link = { id: 'H', value: 0 }
  let head: Link | undefined,
    tail: Link | undefined,
    serial = 0
  const live = new Map<string, Link>()
  function ends() {
    if (header) {
      sentinel.next = head ?? (ring ? sentinel : undefined)
      sentinel.prev = ring ? (tail ?? sentinel) : undefined
    }
    if (tail) tail.next = ring ? (header ? sentinel : head) : undefined
    if (head && two) head.prev = header ? sentinel : undefined
  }
  function draw(line: string, message: string) {
    const label = (p?: Link) => p?.id ?? 'NULL'
    const rows = [
      (stack ? 'top' : queue || priority ? 'front' : 'head') + ' → ' + label(header ? sentinel : head),
    ]
    if (!stack) rows.push((queue || priority ? 'rear' : 'tail') + ' → ' + label(tail))
    for (const n of [...(header ? [sentinel] : []), ...live.values()]) {
      rows.push(
        n.id +
          ' · ' +
          (n === sentinel ? 'HEADER' : n.value) +
          (priority ? ' · priority ' + n.priority : '') +
          (two ? ' · prev ' + label(n.prev) : '') +
          ' · next ' +
          label(n.next),
      )
    }
    emit(line, message, rows)
  }
  ends()
  draw('initialize references', 'Empty structure')
  for (const command of commands) {
    const [action, ...args] = command.split(/\s+/)
    const insert = stack ? 'push' : queue ? 'enqueue' : priority ? 'add' : 'append'
    if (action === insert && args.length === (priority ? 2 : 1)) {
      const n: Link = { id: 'N' + ++serial, value: integer(args[0]) }
      if (priority) n.priority = integer(args[1])
      live.set(n.id, n)
      if (detailed) draw('node = allocate(value)', 'Create ' + n.id + ' and store ' + n.value + '.')
      if (priority) {
        let prev: Link | undefined,
          cur = head
        while (cur && cur.priority! <= n.priority!) {
          draw(
            'while current.priority ≤ incoming.priority: advance',
            detailed
              ? cur.priority + ' ≤ ' + n.priority + '. Advance past ' + cur.id + '.'
              : 'Compare ' + cur.id + ' with ' + n.id,
          )
          prev = cur
          cur = cur.next
        }
        if (detailed && cur)
          draw(
            'if current.priority > incoming.priority: stop',
            cur.priority + ' > ' + n.priority + '. Insert before ' + cur.id + '.',
          )
        n.next = cur
        if (prev) prev.next = n
        else head = n
        if (!cur) tail = n
      } else if (stack) {
        n.next = head
        if (detailed) draw('node.next = top', n.id + '.next points to ' + (head?.id ?? 'NULL') + '.')
        head = n
        tail ??= n
      } else {
        if (tail) tail.next = n
        else head = n
        if (detailed)
          draw(
            tail ? 'tail.next = node' : 'head = node',
            tail ? tail.id + '.next points to ' + n.id + '.' : n.id + ' becomes the first node.',
          )
        if (two) n.prev = tail
        tail = n
      }
      ends()
      draw('link new node and update endpoints', command + ' creates ' + n.id)
    } else if (
      (stack || queue || priority) &&
      !args.length &&
      (action === 'peek' || action === (stack ? 'pop' : priority ? 'take' : 'dequeue'))
    ) {
      if (!head) {
        draw('if front is NULL: stop', 'Underflow: structure is empty')
        continue
      }
      const old = head
      if (action !== 'peek') {
        head = head.next
        live.delete(old.id)
        if (!head) tail = undefined
      }
      draw(
        action === 'peek' ? 'read endpoint' : 'advance endpoint and release old node',
        action + ' returns ' + old.value,
      )
    } else if (
      !stack &&
      !queue &&
      !priority &&
      !args.length &&
      (action === 'walk' || (two && action === 'reverse'))
    ) {
      const backwards = action === 'reverse',
        start = backwards ? tail : head
      let cur = start
      if (!cur) draw('if empty: stop', 'Empty traversal')
      while (cur && cur !== sentinel) {
        draw(
          backwards ? 'visit node; follow prev' : 'visit node; follow next',
          'Visit ' + cur.id + ' = ' + cur.value,
        )
        cur = backwards ? cur.prev : cur.next
        if (cur === start) break
      }
      if (start) draw('test traversal boundary', 'Stop at ' + (cur?.id ?? 'NULL'))
    } else throw Error('Unknown command or incorrect number of arguments: ' + command)
  }
}
function slots(topic: number, commands: string[], emit: Emit, detailed: boolean) {
  const cells: (number | null)[] = Array(4).fill(null)
  const stack = topic === 2,
    linear = topic === 5,
    deque = topic === 7
  let front = 0,
    count = 0
  function draw(line: string, msg: string) {
    const rear = (front + count - 1) % 4
    emit(line, msg, [
      ...cells.map((v, i) => '[' + i + '] ' + (v ?? 'empty')),
      ...(stack
        ? ['top = ' + (count - 1)]
        : ['front = ' + (count ? front : '—'), 'rear = ' + (count ? rear : '—')]),
      'count = ' + count,
    ])
  }
  draw('initialize four empty slots', 'Capacity 4')
  for (const cmd of commands) {
    const [action, ...args] = cmd.split(/\s+/)
    const insert = stack
      ? action === 'push'
      : deque
        ? ['front', 'back'].includes(action)
        : action === 'enqueue'
    const remove = stack
      ? action === 'pop'
      : deque
        ? ['popfront', 'popback'].includes(action)
        : action === 'dequeue'
    if (insert && args.length === 1) {
      const v = integer(args[0])
      if (count === 4 || (linear && front + count === 4)) {
        draw('if insertion boundary reached: stop', 'Overflow: no available insertion slot')
        continue
      }
      const oldFront = front
      if (action === 'front') front = (front + 3) % 4
      const i = action === 'front' ? front : (front + count) % 4
      if (detailed) {
        if (stack) draw('i = top + 1', count - 1 + ' + 1 = ' + i + '. Write in this slot.')
        else if (action === 'front')
          draw(
            'front = (front - 1 + capacity) % capacity',
            '(' + oldFront + ' - 1 + 4) mod 4 = ' + i + '.',
          )
        else
          draw(
            linear ? 'i = front + count' : 'i = (front + count) % capacity',
            '(' + front + ' + ' + count + ')' + (linear ? '' : ' mod 4') + ' = ' + i + '.',
          )
      }
      cells[i] = v
      count++
      draw('write slot and increase count', cmd + ' writes slot ' + i)
    } else if ((remove || action === 'peek') && !args.length) {
      if (!count) {
        draw('if count = 0: stop', 'Underflow: structure is empty')
        continue
      }
      const back = stack || action === 'popback'
      const i = back ? (front + count - 1) % 4 : front,
        v = cells[i]
      if (detailed)
        draw(
          back ? 'i = (front + count - 1) % capacity' : 'i = front',
          back
            ? '(' + front + ' + ' + count + ' - 1) mod 4 = ' + i + '. Read ' + v + '.'
            : 'Read slot ' + i + ': ' + v + '.',
        )
      if (remove) {
        if (detailed && !back && !linear)
          draw(
            'nextFront = (front + 1) % capacity',
            '(' + front + ' + 1) mod 4 = ' + ((front + 1) % 4) + '.',
          )
        cells[i] = null
        count--
        if (!back) front = (front + 1) % 4
        if (!count && linear) front = 0
      }
      draw(
        remove ? 'read slot, clear it and update endpoints' : 'read endpoint',
        action + ' returns ' + v,
      )
    } else throw Error('Unknown command or incorrect number of arguments: ' + cmd)
  }
}
export function trace(
  topic: number,
  text: string,
  variant = variants(topic)[0],
  detailed = false,
): Snapshot[] {
  if (text.length > 400) throw Error('Use at most 400 characters per example.')
  const frames: Snapshot[] = []
  const emit: Emit = (instruction, message, cells) => {
    frames.push({ instruction, message, cells })
  }
  if (topic === 4) expressions(text, variant, emit, detailed)
  else if (topic === 0) {
    const marks = text.trim() ? text.split(',').map((x) => integer(x.trim())) : []
    if (marks.some((x) => x < 0 || x > 100)) throw Error('Marks must be between 0 and 100.')
    const cells = marks.map((v, i) => 'Record ' + i + ' · key S' + (i + 1) + ' · marks ' + v)
    emit('group fields into records', 'The collection contains ' + cells.length + ' records.', cells)
    cells.forEach((cell, i) => emit('read records[i].marks', 'Read slot ' + i + ': ' + cell, [cell]))
  } else {
    const commands = text
      .split(/[;\n]/)
      .map((x) => x.trim())
      .filter(Boolean)
    if (commands.length > 24) throw Error('Use at most 24 commands.')
    if (topic === 1) {
      let value: number | null = null,
        allocation = 0
      const draw = (line: string, msg: string) =>
        emit(line, msg, [
          value === null ? 'p → NULL' : 'p → A' + allocation,
          value === null ? 'Heap: empty' : 'A' + allocation + ' · ' + value,
        ])
      draw('p = NULL', 'No live allocation')
      for (const cmd of commands) {
        const [op, ...args] = cmd.split(/\s+/)
        if ((op === 'alloc' || op === 'write') && args.length === 1) {
          const n = integer(args[0])
          if (op === 'alloc' && value !== null)
            draw('guard existing allocation', 'Free the live cell first')
          else if (op === 'write' && value === null)
            draw('guard p before dereference', 'NULL access prevented')
          else {
            if (op === 'alloc') allocation++
            value = n
            draw(op === 'alloc' ? 'p = malloc(sizeof *p); if (p) *p = n' : '*p = n', cmd)
          }
        } else if (!args.length && ['read', 'free', 'fail'].includes(op)) {
          if (op === 'fail')
            draw('allocation returns NULL', 'Allocation failed. Existing pointer preserved.')
          if (op === 'read')
            draw('if (p) read *p', value === null ? 'NULL access prevented' : 'Read ' + value)
          if (op === 'free') {
            value = null
            draw('free(p); p = NULL', 'Released any live cell')
          }
        } else throw Error('Unknown memory command: ' + cmd)
      }
    } else if (topic === 13) {
      if (text.trim() && text.trim() !== examples[13])
        throw Error('Unknown cheat sheets command: ' + text.trim())
      emit(
        'Open the Data Structure cheat sheets notebook',
        'Two-page Unit 1 cheat sheet notebook with interactive simulations and quizzes',
        ['Unit 1', '15 topics', 'Notebook'],
      )
      emit(
        'Turn pages or jump via Index and Unit selector',
        'Use side buttons, arrow keys, Watch it, and Test yourself',
        ['Prev / Next', 'Watch it', 'Quiz'],
      )
    } else if ([2, 6, 7].includes(topic) || (topic === 5 && variant !== 'Linked'))
      slots(topic, commands, emit, detailed)
    else linked(topic, variant, commands, emit, detailed)
  }
  return frames
}
