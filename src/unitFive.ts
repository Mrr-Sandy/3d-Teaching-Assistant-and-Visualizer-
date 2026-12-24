import { lesson, numberToken, tokens, show, type Emit } from './courseCore'
import { commands } from './unitFour'
type Page = { keys: number[]; children: Page[]; next?: Page }
const page = (): Page => ({ keys: [], children: [] })
function pages(source: string, mode: string, emit: Emit) {
  let root = page()
  const plus = mode === 'B+ tree',
    plain = mode === 'M-way'
  const dump = () => {
    const lines: string[] = []
    function walk(p: Page, path: string) {
      lines.push(path + ' [' + p.keys.join(' | ') + ']')
      p.children.forEach((child, i) => walk(child, path + '.' + i))
    }
    walk(root, 'root')
    if (plus) {
      let leaf = root
      while (leaf.children.length) leaf = leaf.children[0]
      const chain: string[] = []
      let p: Page | undefined = leaf
      while (p) {
        chain.push('[' + p.keys.join(', ') + ']')
        p = p.next
      }
      lines.push('Leaves: ' + show(chain))
    }
    return lines
  }
  function locate(key: number, verbose = false) {
    let p = root
    for (;;) {
      if (verbose) emit('compare page separators', 'Read page for ' + key, 'Page: ' + show(p.keys))
      let i = 0
      while (
        i < p.keys.length &&
        (p.keys[i] < key || (plus && p.children.length > 0 && p.keys[i] === key))
      )
        i++
      if (p.keys[i] === key) return true
      if (!p.children[i]) return false
      p = p.children[i]
    }
  }
  function split(parent: Page, index: number) {
    const left = parent.children[index],
      right = page(),
      median = left.keys[1]
    if (plus && !left.children.length) {
      right.keys = left.keys.splice(1)
      right.next = left.next
      left.next = right
    } else {
      right.keys = left.keys.splice(2)
      left.keys.pop()
      right.children = left.children.splice(2)
    }
    parent.keys.splice(index, 0, median)
    parent.children.splice(index + 1, 0, right)
    emit('split full child; promote separator', 'Promote ' + median, ...dump())
  }
  function insert(key: number) {
    if (plain) {
      let p = root
      for (;;) {
        const k = p.keys.findIndex((v) => v > key),
          i = k < 0 ? p.keys.length : k
        if (!p.children.length && p.keys.length < 3) {
          p.keys.splice(i, 0, key)
          return
        }
        p.children[i] ??= page()
        p = p.children[i]
      }
    }
    if (root.keys.length === 3) {
      const old = root
      root = page()
      root.children = [old]
      split(root, 0)
    }
    let p = root
    while (p.children.length) {
      let i = p.keys.filter((v) => v < key || (plus && v === key)).length
      if (p.children[i].keys.length === 3) {
        split(p, i)
        if (key >= p.keys[i]) i++
      }
      p = p.children[i]
    }
    p.keys.push(key)
    p.keys.sort((a, b) => a - b)
  }
  function extreme(p: Page, last: boolean): number {
    while (p.children[last ? p.keys.length : 0]) p = p.children[last ? p.keys.length : 0]
    return p.keys[last ? p.keys.length - 1 : 0]
  }
  function merge(p: Page, i: number) {
    const left = p.children[i],
      right = p.children[i + 1]
    left.keys.push(p.keys.splice(i, 1)[0], ...right.keys)
    left.children.push(...right.children)
    p.children.splice(i + 1, 1)
    emit('merge siblings around parent key', 'Combined child pages', ...dump())
    return left
  }
  function remove(p: Page, key: number) {
    let i = p.keys.filter((v) => v < key).length
    if (p.keys[i] === key) {
      const l = p.children[i],
        r = p.children[i + 1]
      if (l && (plain || l.keys.length >= 2)) {
        const k = extreme(l, true)
        p.keys[i] = k
        remove(l, k)
        if (!l.keys.length && plain) delete p.children[i]
      } else if (r && (plain || r.keys.length >= 2)) {
        const k = extreme(r, false)
        p.keys[i] = k
        remove(r, k)
        if (!r.keys.length && plain) delete p.children[i + 1]
      } else if (l && r) remove(merge(p, i), key)
      else {
        p.keys.splice(i, 1)
        if (plain && p.children.length) p.children.splice(i, 1)
      }
      return
    }
    let child = p.children[i]
    if (!child) return
    if (!plain && child.keys.length === 1) {
      const l = p.children[i - 1],
        r = p.children[i + 1]
      if (l && l.keys.length >= 2) {
        child.keys.unshift(p.keys[i - 1])
        p.keys[i - 1] = l.keys.pop()!
        if (l.children.length) child.children.unshift(l.children.pop()!)
        emit('borrow from left sibling', 'Rotate separator right', ...dump())
      } else if (r && r.keys.length >= 2) {
        child.keys.push(p.keys[i])
        p.keys[i] = r.keys.shift()!
        if (r.children.length) child.children.push(r.children.shift()!)
        emit('borrow from right sibling', 'Rotate separator left', ...dump())
      } else if (r) child = merge(p, i)
      else child = merge(p, --i)
    }
    remove(child, key)
    if (plain && !child.keys.length) delete p.children[i]
  }
  function leafFor(key: number) {
    let p = root
    while (p.children.length) p = p.children[p.keys.filter((k) => k <= key).length]
    return p
  }
  function firstKey(p: Page): number {
    while (p.children.length) p = p.children[0]
    return p.keys[0]
  }
  function separators(p: Page) {
    if (p.children.length) p.keys = p.children.slice(1).map(firstKey)
  }
  function removePlus(p: Page, key: number) {
    if (!p.children.length) {
      p.keys.splice(p.keys.indexOf(key), 1)
      return
    }
    const i = p.keys.filter((k) => k <= key).length,
      child = p.children[i]
    removePlus(child, key)
    if (!child.keys.length) {
      const left = p.children[i - 1],
        right = p.children[i + 1]
      if (left && left.keys.length > 1) {
        if (child.children.length) child.children.unshift(left.children.pop()!)
        else child.keys.unshift(left.keys.pop()!)
        separators(left)
        separators(child)
        emit('borrow from left page', 'Shift one entry into the underfull page')
      } else if (right && right.keys.length > 1) {
        if (child.children.length) child.children.push(right.children.shift()!)
        else child.keys.push(right.keys.shift()!)
        separators(right)
        separators(child)
        emit('borrow from right page', 'Shift one entry into the underfull page')
      } else {
        const target = left ?? child,
          removed = left ? child : right
        if (target.children.length) {
          target.children.push(...removed.children)
          separators(target)
        } else {
          target.keys.push(...removed.keys)
          target.next = removed.next
        }
        p.children.splice(left ? i : i + 1, 1)
        emit('merge adjacent pages', 'Remove the redundant parent separator')
      }
    }
    separators(p)
  }
  emit('allocate root page', 'Empty index', ...dump())
  const operations = tokens(source)
  if (operations.length > 30) throw Error('Use at most 30 operations.')
  for (const token of operations) {
    const range = /^\?(-?\d+)\.\.(-?\d+)$/.exec(token)
    if (plus && range) {
      const low = numberToken(range[1]),
        high = numberToken(range[2])
      if (low > high) throw Error('The lower bound must precede the upper bound.')
      let leaf: Page | undefined = leafFor(low)
      const matches: number[] = []
      while (leaf) {
        matches.push(...leaf.keys.filter((k) => k >= low && k <= high))
        emit(
          'scan leaf and follow next link',
          'Range ' + low + '…' + high,
          'Matches: ' + show(matches),
          'Leaf: ' + show(leaf.keys),
        )
        if (leaf.keys.some((k) => k >= high)) break
        leaf = leaf.next
      }
      continue
    }
    const [{ op, key }] = commands(token)
    const present = locate(key, op === 'find')
    if (op === 'find') {
      emit('return search result', 'Key ' + key + (present ? ' found' : ' absent'), ...dump())
      continue
    }
    if (op === 'insert' && !present) insert(key)
    if (op === 'delete') {
      if (present) {
        if (plus) removePlus(root, key)
        else remove(root, key)
        if (!root.keys.length && root.children[0]) root = root.children[0]
      }
    }
    emit(
      'publish page links',
      op + ' ' + key + (present && op === 'insert' ? ' (duplicate)' : ''),
      ...dump(),
    )
  }
}
interface RecordRow {
  key: number
  value: string
}
function files(source: string, mode: string, emit: Emit) {
  const records = new Map<number, RecordRow>(),
    index = new Map<number, number>()
  type IndexNode = { key: number; slot: number; left?: IndexNode; right?: IndexNode }
  let bst: IndexNode | undefined,
    seq = 0
  const primary = new Map<number, number[]>(),
    overflow = new Map<number, number[]>()
  function buildIndex() {
    bst = undefined
    for (const [slot, row] of records) {
      const node = { key: row.key, slot }
      if (!bst) {
        bst = node
        continue
      }
      let cur = bst
      for (;;) {
        const side = row.key < cur.key ? 'left' : 'right'
        if (!cur[side]) {
          cur[side] = node
          break
        }
        cur = cur[side]!
      }
    }
  }
  function address(key: number) {
    return mode === 'Absolute' ? key : mode === 'Relative' ? 100 + (key - 1) * 16 : key % 7
  }
  function area(key: number) {
    return Math.floor(key / 10)
  }
  function lookup(key: number) {
    if (mode === 'Sequential') {
      for (const [slot, r] of records) {
        emit('read next record', 'Inspect slot ' + slot, 'Key: ' + r.key)
        if (r.key === key) return slot
      }
    } else if (mode === 'BST index') {
      let cur = bst
      while (cur) {
        emit('compare index key', 'Read index node ' + cur.key, 'Pointer to slot ' + cur.slot)
        if (key === cur.key) return cur.slot
        cur = key < cur.key ? cur.left : cur.right
      }
    } else if (mode === 'ISAM') {
      const block = area(key)
      emit(
        'consult sparse directory',
        'Select primary block ' + block,
        'Key range ' + block * 10 + '–' + (block * 10 + 9),
      )
      for (const slot of [...(primary.get(block) ?? []), ...(overflow.get(block) ?? [])]) {
        emit('scan block and overflow', 'Inspect slot ' + slot)
        if (records.get(slot)?.key === key) return slot
      }
    } else if (['Absolute', 'Relative', 'Random access'].includes(mode)) {
      let slot = address(key)
      for (let j = 0; j < (mode === 'Random access' ? 7 : 1); j++) {
        emit('compute address and inspect slot', 'Inspect address ' + slot)
        if (records.get(slot)?.key === key) return slot
        slot = (slot + 1) % 7
      }
    } else {
      const slot = index.get(key)
      emit('look up key in dense directory', 'Index ' + key + ' → ' + (slot ?? '∅'))
      return slot
    }
    return undefined
  }
  const dump = () =>
    [...records]
      .sort(([a], [b]) => a - b)
      .map(([addr, r]) => 'Slot ' + addr + ' · key ' + r.key + ' · value ' + r.value)
  emit('open classroom file', 'Empty record file')
  for (const t of tokens(source)) {
    const m = /^([?!~]?)(\d+)(?:=([A-Za-z0-9_-]+))?$/.exec(t)
    if (!m) throw Error('Use key=value, ~key=value, ?key or !key.')
    const op = m[1],
      key = numberToken(m[2]),
      value = m[3]
    if (op === '?' || op === '!' ? value !== undefined : value === undefined)
      throw Error('Create and update require a value; search and delete require a key.')
    if (mode === 'Relative' && key < 1) throw Error('Relative record numbers start at 1.')
    const slot = lookup(key)
    if (op === '?') {
      emit(
        'return lookup result',
        slot === undefined ? 'Absent ' + key : 'Found ' + key + ' = ' + records.get(slot)!.value,
        ...dump(),
      )
      continue
    }
    if (op === '!') {
      if (slot !== undefined) {
        records.delete(slot)
        index.delete(key)
        for (const map of [primary, overflow])
          map.set(
            area(key),
            (map.get(area(key)) ?? []).filter((v) => v !== slot),
          )
        if (mode === 'BST index') buildIndex()
      }
      emit('remove matching record', slot === undefined ? 'Absent ' + key : 'Deleted ' + key, ...dump())
      continue
    }
    if (op === '~') {
      if (slot !== undefined) records.set(slot, { key, value: value! })
      emit(
        'overwrite value at matching slot',
        slot === undefined ? 'Absent ' + key : 'Updated ' + key,
        ...dump(),
      )
      continue
    }
    if (slot !== undefined) {
      emit('require unique record key', 'Duplicate ' + key, ...dump())
      continue
    }
    let addr = seq++
    if (['Relative', 'Absolute', 'Random access'].includes(mode)) {
      addr = address(key)
      if (mode === 'Random access') {
        let n = 0
        while (n < 7 && records.has(addr)) {
          n++
          addr = (addr + 1) % 7
        }
        if (n === 7) {
          emit('reject insertion', 'File full', ...dump())
          continue
        }
      }
    }
    if (mode === 'ISAM') {
      const b = area(key),
        main = primary.get(b) ?? []
      const map = main.length < 2 ? primary : overflow
      const slots = map.get(b) ?? []
      slots.push(addr)
      const keyAt = (slot: number) => (slot === addr ? key : records.get(slot)!.key)
      slots.sort((a, b) => keyAt(a) - keyAt(b))
      map.set(b, slots)
      emit('select data page', map === primary ? 'Primary block ' + b : 'Overflow block ' + b)
    }
    index.set(key, addr)
    records.set(addr, { key, value: value! })
    if (mode === 'BST index') buildIndex()
    emit('write record and maintain index', 'Created ' + key + ' at ' + addr, ...dump())
  }
}
const fileLesson = (title: string, desc: string, cost: string, modes: string[]) =>
  lesson(
    title,
    desc,
    cost,
    'Create with 11=A, update with ~11=B, find with ?11 and delete with !11. Values are short words.',
    '11=A 12=B 13=C ?13 ~12=D !11 ?11',
    '1=A 8=B 15=C ?15',
    modes,
    files,
  )
const pageLesson = (title: string, desc: string, cost: string, mode: string) =>
  lesson(
    title,
    desc,
    cost,
    'Enter integer keys, ?key to find or !key to delete.' +
      (mode === 'B+ tree' ? ' Scan a range with ?low..high.' : ''),
    '8 4 12 2 6 10 14 1 ?6' + (mode === 'B+ tree' ? ' !8 ?4..12' : ' !8'),
    '1 2 3 4 5 ?3',
    [mode],
    pages,
  )
export const unitFive = [
  fileLesson(
    'Concept of record',
    'Each record has a unique key and a value field. The record address identifies its storage location.',
    'A fixed-size field read takes O(1). A file of n fixed-size records takes O(n) space.',
    ['Indexed'],
  ),
  fileLesson(
    'Create, update, and delete',
    'Create assigns a slot, update replaces the value at that slot, and delete removes the record and its index entry.',
    'With the in-memory key directory the expected lookup time is O(1).',
    ['Indexed'],
  ),
  fileLesson(
    'File design considerations',
    'Choose the key, record size and access method for the workload. Run the same queries by scanning or by consulting an index.',
    'Sequential lookup can read n records. An index adds O(n) storage and maintenance on writes.',
    ['Sequential', 'Indexed'],
  ),
  fileLesson(
    'Sequential, Relative, Indexed and Random-access Mode',
    'Compare a scan, fixed-length relative address, dense key directory and seven-slot hashed access. Random access probes on collision.',
    'Scan O(n); relative address O(1); a dense in-memory map has expected O(1) lookup; collision probes can scan the file.',
    ['Sequential', 'Relative', 'Indexed', 'Random access'],
  ),
  fileLesson(
    'Absolute, relative, and indexed sequential files (ISAM)',
    'Absolute keys name slots. Relative record r starts at 100 + (r−1)×16. ISAM uses a sparse range directory, two primary slots per range and overflow pages.',
    'Direct addressing costs O(1); ISAM lookup includes directory access and scans the selected range and overflow.',
    ['Absolute', 'Relative', 'ISAM'],
  ),
  fileLesson(
    'Binary search trees as indexes',
    'Follow key comparisons in the index to reach a record slot. Deleting a record refreshes this small teaching index.',
    'Lookup O(h) for index height h. This model rebuilds its index after record creation or deletion.',
    ['BST index'],
  ),
  pageLesson(
    'M-way search tree: insertion, deletion',
    'Each page stores up to three ordered keys and four child ranges. Fill a leaf or descend. Deletion can replace an internal key from a neighboring subtree.',
    'Search takes O(h) page visits for fixed order; an unbalanced tree can have linear height.',
    'M-way',
  ),
  pageLesson(
    'B-Trees-searching, insertion, deletion',
    'Minimum degree two gives one to three keys per non-root page. Split before insertion; borrow or merge before descending for deletion.',
    'O(log n) page visits for fixed degree; storage O(n).',
    'B-tree',
  ),
  pageLesson(
    'B+ tree',
    'Internal keys route searches. All data keys live in leaf pages. Splitting a leaf copies a separator upward and maintains a linked chain for ordered scans.',
    'Lookup and insert take O(log n) page visits at fixed order. Sequential scans follow leaf links.',
    'B+ tree',
  ),
]
