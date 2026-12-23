'use strict';

// Each step is an independent snapshot. Never mutate the teacher's initial data.

function createSteps({
  values: a,
  operation: op,
  target,
  index = 0,
  value = 0,
  subject = 'Arrays'
}) {
  const steps = [];
  const plus = () => ['insert', 'push', 'enqueue'].includes(op),
    minus = () => ['delete', 'pop', 'dequeue'].includes(op),
    searching = () => ['search', 'binary'].includes(op);
  const cap = () => subject === 'Stacks' ? 6 : 10,
    clamp = (x, l, h) => Math.min(h, Math.max(x, l));
  let b = a.slice(),
    n = a.length;
  const add = (i, code, desc, seen = [], hit = false, opt = {}) => steps.push({
    a: b.slice(),
    i,
    code,
    desc,
    seen,
    hit,
    ...opt
  });
  const range = n => Array.from({
    length: n
  }, (_, i) => i);
  if (!n && !plus()) {
    add(-1, 'Empty', 'Add a block to begin.');
    return steps;
  }
  if (op === 'search' || op === 'traverse') {
    for (let i = 0; i < n; i++) {
      let yes = op === 'search' && b[i] === target;
      add(i, 'A[' + i + '] = ' + b[i] + (op === 'search' ? (yes ? ' = ' : ' ≠ ') + target : ''), op === 'traverse' ? i === n - 1 ? 'All elements visited.' : 'Read the value, then advance one index.' : yes ? 'Found ' + target + ' at index ' + i + ' after ' + (i + 1) + (i === 0 ? ' comparison.' : ' comparisons.') : i === n - 1 ? 'No match. The target is absent.' : 'No match. Move to index ' + (i + 1) + '.', range(i), yes);
      if (yes) break;
    }
  } else if (op === 'binary') {
    b.sort((x, y) => x - y);
    let l = 0,
      r = n - 1;
    while (l <= r) {
      let m = Math.floor((l + r) / 2),
        v = b[m],
        yes = v === target;
      add(m, 'A[' + m + '] = ' + v + (yes ? ' = ' : v < target ? ' < ' : ' > ') + target, yes ? 'Found at sorted index ' + m + '.' : v < target ? 'Search the right half.' : 'Search the left half.', range(n).filter(i => i < l || i > r), yes, {
        tag: 'mid'
      });
      if (yes) break;
      if (v < target) l = m + 1;else r = m - 1;
    }
    if (l > r) add(-1, 'Not found', 'The search interval is empty.', range(n));
  } else if (plus()) {
    const k = op === 'insert' ? clamp(index, 0, n) : n;
    if (n >= cap()) {
      add(-1, 'Limit reached', 'Remove a block before inserting.');
      return steps;
    }
    b.push(null);
    add(k, 'index = ' + k, 'Reserve a free slot at the end.');
    for (let i = n; i > k; i--) {
      b[i] = b[i - 1];
      b[i - 1] = null;
      add(i, 'A[' + i + '] = A[' + (i - 1) + ']', 'Shift one element to the right.');
    }
    b[k] = value;
    add(k, 'A[' + k + '] = ' + value, 'The new value is in place.', [], true);
  } else if (minus()) {
    const k = op === 'delete' ? clamp(index, 0, n - 1) : op === 'pop' ? n - 1 : 0,
      v = b[k];
    add(k, 'Remove ' + v, 'Locate the value to remove.');
    b[k] = null;
    add(k, 'A[' + k + '] is free', 'Remove the selected value.');
    for (let i = k; i < n - 1; i++) {
      b[i] = b[i + 1];
      b[i + 1] = null;
      add(i, 'A[' + i + '] = A[' + (i + 1) + ']', 'Close the gap by shifting left.');
    }
    b.pop();
    add(-1, 'Length = ' + b.length, 'Removed ' + v + '.', range(b.length), true);
  } else if (op === 'peek') {
    let k = subject === 'Stacks' ? n - 1 : 0;
    add(k, 'Value = ' + b[k], 'Read the ' + (subject === 'Stacks' ? 'top' : 'next') + ' element without removing it.', [], true);
  } else {
    for (let end = n - 1; end > 0; end--) {
      let swapped = false;
      for (let i = 0; i < end; i++) {
        let change = b[i] > b[i + 1];
        add(i, b[i] + (change ? ' > ' : ' ≤ ') + b[i + 1], change ? 'Swap these adjacent values.' : 'Already in order. Continue.', range(n).slice(end + 1), false, {
          pair: i + 1
        });
        if (change) {
          [b[i], b[i + 1]] = [b[i + 1], b[i]];
          swapped = true;
          add(i, 'Swap complete', 'The larger value moved right.', range(n).slice(end + 1), false, {
            pair: i + 1
          });
        }
      }
      if (!swapped) break;
    }
    add(-1, 'Sorted', 'The array is in ascending order.', range(n), true);
  }
  return steps;
}
if (typeof module !== 'undefined') module.exports = {
  createSteps
};
