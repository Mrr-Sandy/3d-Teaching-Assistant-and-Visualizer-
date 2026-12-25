import type { Op } from './catalog'
import type { Frame } from './algorithms'

export type ArrayDemoOp =
  | 'traverse'
  | 'insert'
  | 'delete'
  | 'update'
  | 'search'
  | 'binary'
  | 'selection'
  | 'insertion'
  | 'create'

export interface OpMeta {
  title: string
  cCode: string[]
  /** Map frame.pc (from Python programFor) or keyword heuristics -> C code line indices */
  mapLine: (f: Frame, codeLen: number) => number[]
  /** Short classroom explanation for Slide 1 Math card */
  mathTitle: string
  mathLines: (a: number[], target: number, index: number, value: number) => string[]
  /** Complexity class for Slide 4 highlight */
  growthKind: 'O(1)' | 'O(log n)' | 'O(n)' | 'O(n²)'
  /** Slide 5 line-by-line cost breakdown */
  byCode: {
    notes: Record<number, { text: string; color: string }>
    rows: { label: string; value: string; cls: string }[]
    time: string
    space: string
    spaceNote: string
  }
  /** Slide 6 recurrence / Master theorem */
  master: {
    mode: 'direct' | 'subtract' | 'divide'
    passLabel: string
    recurrence: [string, string, string] // T(n) = [left, op, right]
    clean: string
    params?: { a: string; b: string; p: string; formula: string }
    table: { cond: string; res: string; pick?: boolean }[]
    conclusion: string
    time: string
    space: string
    spaceReason: string
    extraNote?: string
  }
}

export const arrayDemoOps: ArrayDemoOp[] = [
  'traverse',
  'insert',
  'delete',
  'update',
  'search',
  'binary',
  'selection',
  'insertion',
  'create',
]

export function isArrayDemoOp(op: Op): op is ArrayDemoOp {
  return arrayDemoOps.includes(op as ArrayDemoOp)
}

export const OP_META: Record<ArrayDemoOp, OpMeta> = {
  traverse: {
    title: 'Traversal',
    cCode: [
      'for (int i = 0; i < n; i++) {',
      '  printf("%d ", a[i]);',
      '}',
    ],
    mapLine: (f) => (f.code.toLowerCase().includes('visit') || f.desc.toLowerCase().includes('visit') ? [1] : [0]),
    mathTitle: 'Visit each index from 0 to n − 1',
    mathLines: (a) => [
      `Start at i = 0 → read a[0] = ${a[0] ?? '—'}`,
      `Move i = i + 1 until i == ${a.length}`,
      `Every element is visited exactly once (${a.length} visits).`,
    ],
    growthKind: 'O(n)',
    byCode: {
      notes: { 0: { text: 'n times', color: '#1a5cbf' }, 1: { text: '1 work', color: '#14754a' } },
      rows: [
        { label: 'Single loop (0 to n−1)', value: 'n', cls: 'bs-blu' },
        { label: 'Print / visit a[i]', value: '× 1', cls: 'bs-grn' },
      ],
      time: 'O(n)',
      space: 'O(1)',
      spaceNote: 'Only one loop counter i is used.',
    },
    master: {
      mode: 'subtract',
      passLabel: 'Visit 1 element, then (n − 1) remain.',
      recurrence: ['T(n-1)', '+', '1'],
      clean: 'T(n) = T(n-1) + n⁰',
      params: { a: '1', b: '1', p: '0', formula: 'n^(0+1) = n¹ = n' },
      table: [
        { cond: 'a < 1', res: 'O(n^p)' },
        { cond: 'a = 1', res: 'O(n^(p+1))', pick: true },
        { cond: 'a > 1', res: 'O(n^p × a^(n/b))' },
      ],
      conclusion: 'a = 1 and p = 0 → n^(0+1) = n',
      time: 'O(n)',
      space: 'O(1)',
      spaceReason: 'No extra array — only counter i.',
    },
  },
  create: {
    title: 'Array creation',
    cCode: [
      'int a[n];',
      'for (int i = 0; i < n; i++) {',
      '  a[i] = input[i];',
      '}',
    ],
    mapLine: (f) => (f.pc === 0 ? [0] : f.pc === 1 ? [1] : [2]),
    mathTitle: 'Reserve contiguous slots, then fill 0..n−1',
    mathLines: (a) => [
      `Allocate ${a.length} consecutive memory boxes`,
      `Write a[0] = ${a[0] ?? '—'}, a[1] = ${a[1] ?? '—'}, …`,
      `Total memory = n × 4 bytes = ${a.length * 4} bytes (for int).`,
    ],
    growthKind: 'O(n)',
    byCode: {
      notes: {
        0: { text: 'n boxes', color: '#cf2f2a' },
        1: { text: 'n times', color: '#1a5cbf' },
        2: { text: '1 write', color: '#14754a' },
      },
      rows: [
        { label: 'Loop over input', value: 'n', cls: 'bs-blu' },
        { label: 'Write a[i] = input[i]', value: '× 1', cls: 'bs-grn' },
      ],
      time: 'O(n)',
      space: 'O(n)',
      spaceNote: 'Allocates a brand-new array of size n.',
    },
    master: {
      mode: 'subtract',
      passLabel: 'Write 1 slot, then (n − 1) slots remain.',
      recurrence: ['T(n-1)', '+', '1'],
      clean: 'T(n) = T(n-1) + n⁰',
      params: { a: '1', b: '1', p: '0', formula: 'n^(0+1) = n' },
      table: [
        { cond: 'a < 1', res: 'O(n^p)' },
        { cond: 'a = 1', res: 'O(n^(p+1))', pick: true },
        { cond: 'a > 1', res: 'O(n^p × a^(n/b))' },
      ],
      conclusion: 'a = 1 and p = 0 → n^(0+1) = n',
      time: 'O(n)',
      space: 'O(n)',
      spaceReason: 'Stores n new elements in contiguous memory.',
    },
  },
  insert: {
    title: 'Insertion',
    cCode: [
      'if (n == cap) return;',
      'for (int i = n; i > idx; i--)',
      '  a[i] = a[i - 1];',
      'a[idx] = val;',
      'n++;',
    ],
    mapLine: (f) => (f.failed ? [0] : f.pc <= 1 ? [1] : f.pc === 2 ? [1] : f.pc === 3 ? [2] : [3, 4]),
    mathTitle: 'Shift suffix right to make room at idx',
    mathLines: (a, _t, idx, val) => {
      const k = Math.min(idx, a.length)
      return [
        `Target position: idx = ${k}, value = ${val}`,
        `Shift right: elements from ${k} to ${Math.max(k, a.length - 1)} (${Math.max(0, a.length - k)} shifts)`,
        `Then write a[${k}] = ${val}.`,
      ]
    },
    growthKind: 'O(n)',
    byCode: {
      notes: {
        0: { text: '1 check', color: '#14754a' },
        1: { text: 'up to n', color: '#1a5cbf' },
        2: { text: '1 shift', color: '#14754a' },
        3: { text: '1 write', color: '#14754a' },
      },
      rows: [
        { label: 'Shift loop (worst: idx = 0)', value: 'n', cls: 'bs-blu' },
        { label: 'Copy & write', value: '× 1', cls: 'bs-grn' },
      ],
      time: 'O(n)',
      space: 'O(1)',
      spaceNote: 'Shifts elements in-place — no second array.',
    },
    master: {
      mode: 'subtract',
      passLabel: 'Shift 1 element right, then (n − 1) remain.',
      recurrence: ['T(n-1)', '+', '1'],
      clean: 'T(n) = T(n-1) + n⁰',
      params: { a: '1', b: '1', p: '0', formula: 'n^(0+1) = n' },
      table: [
        { cond: 'a < 1', res: 'O(n^p)' },
        { cond: 'a = 1', res: 'O(n^(p+1))', pick: true },
        { cond: 'a > 1', res: 'O(n^p × a^(n/b))' },
      ],
      conclusion: 'Worst case (idx = 0): shift all n elements.',
      time: 'O(n)',
      space: 'O(1)',
      spaceReason: 'In-place shift uses only index variable i.',
      extraNote: 'Best case (insert at end): O(1) — zero shifts!',
    },
  },
  delete: {
    title: 'Deletion',
    cCode: [
      'if (n == 0) return;',
      'int removed = a[idx];',
      'for (int i = idx; i < n-1; i++)',
      '  a[i] = a[i + 1];',
      'n--;',
    ],
    mapLine: (f) => (f.failed ? [0] : f.pc <= 1 ? [1] : f.pc <= 3 ? [2] : f.pc === 4 ? [3] : [4]),
    mathTitle: 'Remove a[idx] and close the gap left',
    mathLines: (a, _t, idx) => {
      const k = Math.min(idx, Math.max(0, a.length - 1))
      return [
        `Remove a[${k}] = ${a[k] ?? '—'}`,
        `Shift left: elements ${k + 1}..${Math.max(k, a.length - 1)} (${Math.max(0, a.length - 1 - k)} shifts)`,
        `Decrease array size n by 1.`,
      ]
    },
    growthKind: 'O(n)',
    byCode: {
      notes: {
        1: { text: '1 read', color: '#14754a' },
        2: { text: 'up to n', color: '#1a5cbf' },
        3: { text: '1 shift', color: '#14754a' },
        4: { text: '1 op', color: '#14754a' },
      },
      rows: [
        { label: 'Shift loop (worst: idx = 0)', value: 'n', cls: 'bs-blu' },
        { label: 'Copy element left', value: '× 1', cls: 'bs-grn' },
      ],
      time: 'O(n)',
      space: 'O(1)',
      spaceNote: 'Only variable removed and counter i.',
    },
    master: {
      mode: 'subtract',
      passLabel: 'Shift 1 element left, then (n − 1) remain.',
      recurrence: ['T(n-1)', '+', '1'],
      clean: 'T(n) = T(n-1) + n⁰',
      params: { a: '1', b: '1', p: '0', formula: 'n^(0+1) = n' },
      table: [
        { cond: 'a < 1', res: 'O(n^p)' },
        { cond: 'a = 1', res: 'O(n^(p+1))', pick: true },
        { cond: 'a > 1', res: 'O(n^p × a^(n/b))' },
      ],
      conclusion: 'Worst case (idx = 0): shift (n−1) elements left.',
      time: 'O(n)',
      space: 'O(1)',
      spaceReason: 'In-place compaction — no new array.',
      extraNote: 'Best case (delete last element): O(1) — zero shifts!',
    },
  },
  update: {
    title: 'Update value',
    cCode: [
      'if (idx < 0 || idx >= n) return;',
      'int old = a[idx];',
      'a[idx] = val;',
    ],
    mapLine: (f) => (f.failed ? [0] : f.pc <= 1 ? [1] : [2]),
    mathTitle: 'Direct jump using index arithmetic',
    mathLines: (a, _t, idx, val) => {
      const k = Math.min(idx, Math.max(0, a.length - 1))
      return [
        `address = base + idx × 4 = 0x1000 + ${k} × 4 = 0x${(0x1000 + k * 4).toString(16)}`,
        `Replace a[${k}]: ${a[k] ?? '—'} → ${val}`,
        `No loop needed — single step regardless of n!`,
      ]
    },
    growthKind: 'O(1)',
    byCode: {
      notes: {
        0: { text: '1 check', color: '#14754a' },
        1: { text: '1 read', color: '#14754a' },
        2: { text: '1 write', color: '#cf2f2a' },
      },
      rows: [
        { label: 'No loop — direct index access', value: '1', cls: 'bs-grn' },
      ],
      time: 'O(1)',
      space: 'O(1)',
      spaceNote: 'Modifies the slot directly in memory.',
    },
    master: {
      mode: 'direct',
      passLabel: 'Jump straight to a[idx] in 1 step.',
      recurrence: ['1', '', ''],
      clean: 'T(n) = c (constant)',
      table: [
        { cond: 'n = 10', res: '1 step', pick: true },
        { cond: 'n = 1,000', res: '1 step', pick: true },
        { cond: 'n = 1,000,000', res: '1 step', pick: true },
      ],
      conclusion: 'Arrays support O(1) random access — no recursion or loop needed.',
      time: 'O(1)',
      space: 'O(1)',
      spaceReason: 'Zero extra array allocation.',
    },
  },
  search: {
    title: 'Linear search',
    cCode: [
      'for (int i = 0; i < n; i++) {',
      '  if (a[i] == target)',
      '    return i;',
      '}',
      'return -1;',
    ],
    mapLine: (f) => (f.hit ? [2] : f.failed ? [4] : f.pc === 0 ? [0] : [1]),
    mathTitle: 'Check one element at a time',
    mathLines: (a, target) => [
      `Target = ${target}`,
      `Compare a[0] = ${a[0] ?? '—'} == ${target} ? ${a[0] === target ? 'Yes! Found.' : 'No, move to i = 1'}`,
      `Worst case: check all ${a.length} boxes.`,
    ],
    growthKind: 'O(n)',
    byCode: {
      notes: {
        0: { text: 'up to n', color: '#1a5cbf' },
        1: { text: '1 check', color: '#14754a' },
        2: { text: 'early exit', color: '#cf2f2a' },
      },
      rows: [
        { label: 'Loop (worst: missing / last)', value: 'n', cls: 'bs-blu' },
        { label: 'Compare a[i] == target', value: '× 1', cls: 'bs-grn' },
      ],
      time: 'O(n)',
      space: 'O(1)',
      spaceNote: 'Only one index variable i.',
    },
    master: {
      mode: 'subtract',
      passLabel: 'Check 1 box, then (n − 1) boxes remain.',
      recurrence: ['T(n-1)', '+', '1'],
      clean: 'T(n) = T(n-1) + n⁰',
      params: { a: '1', b: '1', p: '0', formula: 'n^(0+1) = n' },
      table: [
        { cond: 'a < 1', res: 'O(n^p)' },
        { cond: 'a = 1', res: 'O(n^(p+1))', pick: true },
        { cond: 'a > 1', res: 'O(n^p × a^(n/b))' },
      ],
      conclusion: 'a = 1 and p = 0 → O(n) worst case.',
      time: 'O(n)',
      space: 'O(1)',
      spaceReason: 'Iterative search needs constant memory.',
      extraNote: 'Best case (found at index 0): O(1)!',
    },
  },
  binary: {
    title: 'Binary search',
    cCode: [
      'int lo = 0, hi = n - 1;',
      'while (lo <= hi) {',
      '  int mid = (lo + hi) / 2;',
      '  if (a[mid] == target) return mid;',
      '  if (a[mid] < target) lo = mid + 1;',
      '  else hi = mid - 1;',
      '}',
      'return -1;',
    ],
    mapLine: (f) => {
      if (f.hit) return [3]
      if (f.failed) return [7]
      if (f.pc === 0) return [0]
      if (f.pc === 1) return [1]
      if (f.pc === 2) return [2]
      if (f.pc <= 4) return [3]
      if (f.pc <= 6) return [4]
      return [5]
    },
    mathTitle: 'Check the middle — throw away half!',
    mathLines: (a, target) => {
      const sorted = [...a].sort((x, y) => x - y)
      const mid = Math.floor((sorted.length - 1) / 2)
      const mv = sorted[mid] ?? 0
      return [
        `Sorted: [${sorted.join(', ')}] · mid = ⌊(0 + ${sorted.length - 1}) / 2⌋ = ${mid}`,
        `Compare a[${mid}] = ${mv} vs target = ${target}`,
        mv === target
          ? 'Exact match found on first check!'
          : mv < target
            ? `${mv} < ${target} → discard LEFT half, search right!`
            : `${mv} > ${target} → discard RIGHT half, search left!`,
      ]
    },
    growthKind: 'O(log n)',
    byCode: {
      notes: {
        0: { text: '1 setup', color: '#14754a' },
        1: { text: 'halves each time', color: '#1a5cbf' },
        2: { text: 'log₂ n runs', color: '#1a5cbf' },
        3: { text: '1 check', color: '#14754a' },
      },
      rows: [
        { label: 'Search range halves every step', value: 'log₂ n', cls: 'bs-blu' },
        { label: 'Middle check & bound update', value: '× 1', cls: 'bs-grn' },
      ],
      time: 'O(log n)',
      space: 'O(1)',
      spaceNote: 'Only lo, hi, and mid variables (iterative).',
    },
    master: {
      mode: 'divide',
      passLabel: 'Each step throws away HALF of the array!',
      recurrence: ['T(n/2)', '+', '1'],
      clean: 'T(n) = 1·T(n/2) + n⁰',
      params: { a: '1', b: '2', p: '0', formula: 'n^(log₂ 1) = n⁰ = 1 → Case 2' },
      table: [
        { cond: 'Case 1: a > b^d', res: 'O(n^(log_b a))' },
        { cond: 'Case 2: a = b^d', res: 'O(n^d log n)', pick: true },
        { cond: 'Case 3: a < b^d', res: 'O(n^d)' },
      ],
      conclusion: 'a = 1, b = 2, d = 0 → b^d = 2⁰ = 1 = a → Case 2!',
      time: 'O(log n)',
      space: 'O(1)',
      spaceReason: 'Iterative version uses only lo, hi, mid.',
      extraNote: 'Prerequisite: array must already be sorted!',
    },
  },
  selection: {
    title: 'Selection sort',
    cCode: [
      'for (int i = 0; i < n-1; i++) {',
      '  int m = i;',
      '  for (int j = i+1; j < n; j++)',
      '    if (a[j] < a[m]) m = j;',
      '  if (m != i) swap(a[i], a[m]);',
      '}',
    ],
    mapLine: (f) => {
      if (f.pc === 0) return [0]
      if (f.pc === 1) return [1]
      if (f.pc === 2) return [2]
      if (f.pc <= 4) return [3]
      return [4]
    },
    mathTitle: 'Find smallest in unsorted part, place at front',
    mathLines: (a) => {
      let m = 0
      for (let i = 1; i < a.length; i++) if (a[i] < a[m]) m = i
      return [
        `Pass 1 scans indices 0..${a.length - 1}`,
        `Smallest value is ${a[m]} at index m = ${m}`,
        m === 0 ? `Already at index 0 — no swap needed.` : `Swap a[0] (${a[0]}) with a[${m}] (${a[m]}).`,
      ]
    },
    growthKind: 'O(n²)',
    byCode: {
      notes: {
        0: { text: 'n−1 passes', color: '#1a5cbf' },
        2: { text: 'scans left', color: '#1a5cbf' },
        3: { text: '1 compare', color: '#14754a' },
        4: { text: '≤1 swap/pass', color: '#cf2f2a' },
      },
      rows: [
        { label: 'Outer loop (passes)', value: 'n', cls: 'bs-blu' },
        { label: 'Inner loop (find min)', value: '× n', cls: 'bs-blu' },
        { label: 'Compare a[j] < a[m]', value: '× 1', cls: 'bs-grn' },
      ],
      time: 'O(n²)',
      space: 'O(1)',
      spaceNote: 'Sorts in-place using only index m and temp.',
    },
    master: {
      mode: 'subtract',
      passLabel: 'Scan (n−1) items to fix 1 minimum at front.',
      recurrence: ['T(n-1)', '+', '(n-1)'],
      clean: 'T(n) = T(n-1) + n¹',
      params: { a: '1', b: '1', p: '1', formula: 'n^(1+1) = n²' },
      table: [
        { cond: 'a < 1', res: 'O(n^p)' },
        { cond: 'a = 1', res: 'O(n^(p+1))', pick: true },
        { cond: 'a > 1', res: 'O(n^p × a^(n/b))' },
      ],
      conclusion: 'a = 1, p = 1 → always n(n−1)/2 comparisons!',
      time: 'O(n²)',
      space: 'O(1)',
      spaceReason: 'In-place — at most (n−1) swaps total.',
    },
  },
  insertion: {
    title: 'Insertion sort',
    cCode: [
      'for (int i = 1; i < n; i++) {',
      '  int j = i;',
      '  while (j > 0 && a[j-1] > a[j]) {',
      '    swap(a[j-1], a[j]);',
      '    j--;',
      '  }',
      '}',
    ],
    mapLine: (f) => {
      if (f.pc === 0) return [0]
      if (f.pc === 1) return [1]
      if (f.pc === 2) return [2]
      if (f.pc === 3) return [3]
      return [4]
    },
    mathTitle: 'Insert key into the already-sorted left side',
    mathLines: (a) => [
      `Sorted left prefix starts as [${a[0] ?? '—'}]`,
      `Take key a[1] = ${a[1] ?? '—'} and compare left: ${a[0]} > ${a[1]} ? ${(a[0] ?? 0) > (a[1] ?? 0) ? 'Yes, shift right!' : 'No, already fits!'}`,
      `Repeat until every element joins the sorted prefix.`,
    ],
    growthKind: 'O(n²)',
    byCode: {
      notes: {
        0: { text: 'n−1 items', color: '#1a5cbf' },
        2: { text: 'up to i shifts', color: '#1a5cbf' },
        3: { text: '1 swap', color: '#cf2f2a' },
      },
      rows: [
        { label: 'Outer loop (each card)', value: 'n', cls: 'bs-blu' },
        { label: 'Inner while (worst: reversed)', value: '× n', cls: 'bs-blu' },
        { label: 'Compare & shift left', value: '× 1', cls: 'bs-grn' },
      ],
      time: 'O(n²)',
      space: 'O(1)',
      spaceNote: 'Sorts in-place like playing cards in hand.',
    },
    master: {
      mode: 'subtract',
      passLabel: 'Sort (n−1) items, then insert the nth item.',
      recurrence: ['T(n-1)', '+', '(n-1)'],
      clean: 'T(n) = T(n-1) + n¹',
      params: { a: '1', b: '1', p: '1', formula: 'n^(1+1) = n²' },
      table: [
        { cond: 'a < 1', res: 'O(n^p)' },
        { cond: 'a = 1', res: 'O(n^(p+1))', pick: true },
        { cond: 'a > 1', res: 'O(n^p × a^(n/b))' },
      ],
      conclusion: 'Worst case (reversed): a = 1, p = 1 → O(n²).',
      time: 'O(n²)',
      space: 'O(1)',
      spaceReason: 'In-place — zero extra array.',
      extraNote: 'Best case (already sorted): O(n) — inner while never runs!',
    },
  },
}
