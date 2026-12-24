import { createSteps } from './algorithms'
import { lesson, values, show, type Emit } from './courseCore'
const sizeHint = 'Enter positive input sizes, up to 100.'
function growth(source: string, mode: string, emit: Emit) {
  const ns = values(source)
  if (ns.some((n) => n < 1 || n > 100)) throw Error('Use sizes from 1 to 100.')
  emit('choose a cost model', 'Count operations for each input size.')
  for (const n of ns) {
    if (mode === 'Functions')
      emit(
        'evaluate f(n)',
        'At n = ' + n,
        'constant: 1',
        'linear: ' + n,
        'n log₂ n: ' + (n * Math.log2(n)).toFixed(2),
        'quadratic: ' + n * n,
      )
    else if (mode === 'Count iterations') {
      let count = 0
      for (let i = 1; i <= n; i++) for (let j = 0; j < i; j++) count++
      emit(
        'for i = 1..n: repeat i times',
        'n = ' + n,
        'Operations: ' + count,
        'n(n+1)/2 = ' + (n * (n + 1)) / 2,
        'Auxiliary space: Θ(1)',
      )
    } else {
      const cost = 3 * n + 2
      emit(
        'bound T(n) = 3n + 2 for all n ≥ 1',
        'n = ' + n,
        'Lower: 3n = ' + 3 * n,
        'T(n) = ' + cost,
        'Upper: 5n = ' + 5 * n,
        '3n ≤ T(n) ≤ 5n ⇒ Θ(n)',
      )
    }
  }
}
function sort(source: string, mode: string, emit: Emit) {
  const a = values(source)
  emit('read array', 'Initial order', show(a))
  if (mode === 'bubble' || mode === 'insertion' || mode === 'selection') {
    const frames = createSteps({
      a,
      op: mode,
      model: 'Arrays',
      index: 0,
      value: 0,
      target: 0,
      edges: [],
      variant: false,
    })
    for (const f of frames) {
      const left = f.i >= 0 ? f.a[f.i] : null
      const right = f.pair === undefined ? null : f.a[f.pair]
      const math =
        mode === 'bubble' &&
        f.pair !== undefined &&
        (f.desc === 'Swap these neighbours.' || f.desc === 'Already in order.') &&
        typeof left === 'number' &&
        typeof right === 'number'
          ? [
              `a[${f.i}] > a[${f.pair}]?`,
              `${left} > ${right} → ${left > right ? 'Yes · swap' : 'No · leave in order'}`,
            ]
          : []
      emit(
        f.code || mode,
        f.desc,
        show(f.a.filter((n): n is number => n !== null)),
        'Comparisons: ' + f.comparisons,
        ...math,
      )
    }
    return
  }
  function swap(i: number, j: number) {
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  function quick(lo: number, hi: number) {
    if (lo >= hi) return
    const pivot = a[hi]
    let i = lo
    for (let j = lo; j < hi; j++) {
      const fits = a[j] <= pivot
      if (fits) swap(i++, j)
      emit(
        'if a[j] ≤ pivot: extend lower partition',
        'Pivot ' + pivot + ' · inspect slot ' + j,
        show(a),
        'Lower boundary: ' + i,
      )
    }
    swap(i, hi)
    emit('place pivot between partitions', 'Pivot settled at ' + i, show(a))
    quick(lo, i - 1)
    quick(i + 1, hi)
  }
  function merge(lo: number, hi: number) {
    if (hi - lo <= 1) return
    const mid = Math.floor((lo + hi) / 2)
    merge(lo, mid)
    merge(mid, hi)
    const left = a.slice(lo, mid),
      right = a.slice(mid, hi)
    let i = 0,
      j = 0
    for (let k = lo; k < hi; k++) {
      a[k] = j === right.length || (i < left.length && left[i] <= right[j]) ? left[i++] : right[j++]
      emit(
        'write smaller remaining head',
        'Write slot ' + k,
        show(a),
        'Left remaining: ' + show(left.slice(i)),
        'Right remaining: ' + show(right.slice(j)),
      )
    }
  }
  if (mode === 'Quick') quick(0, a.length - 1)
  else merge(0, a.length)
  emit('return sorted array', 'Sorted order', show(a))
}
const theory = (title: string, desc: string, mode: string) =>
  lesson(
    title,
    desc,
    'The formulas describe the modeled algorithm. The examples illustrate the bound; the inequality supplies the proof.',
    sizeHint,
    '1 2 4 8 16',
    '3 6 12',
    [mode],
    growth,
  )
const sorting = (
  title: string,
  desc: string,
  cost: string,
  mode: string,
  example = '7 2 5 2 1',
) =>
  lesson(
    title,
    desc,
    cost,
    'Enter up to 24 integers in their original order.',
    example,
    '-2 0 -3 1',
    [mode],
    sort,
  )
export const unitThree = [
  theory(
    'Growth of function',
    'Compare how constant, linear, linearithmic and quadratic work change as n doubles.',
    'Functions',
  ),
  theory(
    '-‘Big-Oh’, Theta, Omega notation',
    'O gives an eventual upper bound, Ω a lower bound, and Θ both. For n ≥ 1, 2 ≤ 2n gives the upper bound 3n+2 ≤ 5n.',
    'Bounds',
  ),
  theory(
    'Complexity of algorithm',
    'Count the body executions in a triangular nested loop. Summing the first n integers explains its quadratic growth.',
    'Count iterations',
  ),
  theory(
    'Notation of algorithm complexity',
    'Drop constant factors and lower-order terms when describing asymptotic growth. The same linear function also has a loose O(n²) bound.',
    'Bounds',
  ),
  sorting(
    'Bubble sort',
    'Swap adjacent out-of-order values. Each pass settles a large value at the end.',
    'O(n²) worst-case time and O(1) auxiliary space.',
    'bubble',
    '7 3 9 2 5',
  ),
  sorting(
    'Insertion sort',
    'Shift larger sorted elements right and insert the current key in the gap.',
    'O(n²) worst case, O(n) for sorted input, O(1) auxiliary space.',
    'insertion',
  ),
  sorting(
    'Selection sort',
    'Find the smallest remaining value and place it at the unsorted boundary.',
    'Θ(n²) comparisons and O(1) auxiliary space.',
    'selection',
  ),
  sorting(
    'Quick sort',
    'Partition around the final value and recursively sort the two sides.',
    'Average O(n log n); worst O(n²) time and O(n) recursive stack.',
    'Quick',
  ),
  sorting(
    'Merge sort',
    'Recursively split and merge sorted halves. Taking the left value on ties preserves order.',
    'Θ(n log n) time and O(n) auxiliary space.',
    'Merge',
  ),
]
