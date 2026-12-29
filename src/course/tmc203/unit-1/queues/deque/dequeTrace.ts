import type { ParsedOp } from '../../../../../lessonPrimitives'

export const DQ_SPEC = {
  insertRear: ['num' as const],
  insertFront: ['num' as const],
  deleteFront: [],
  deleteRear: [],
}
export type Operation = keyof typeof DQ_SPEC
type End = 'front' | 'rear'
export type Slot = { id: number; value: number }
export type Deque = { slots: (Slot | null)[]; front: number; rear: number; serial: number }
export const empty: Deque = { slots: [null, null, null, null], front: -1, rear: -1, serial: 0 }
const size = empty.slots.length

function routine(fn: Operation) {
  const insert = fn.startsWith('insert')
  const end = fn.endsWith('Front') ? 'front' : 'rear'
  const forward = insert === (end === 'rear')
  const move = 'else ' + end + ' = (' + end + (forward ? ' + 1' : ' - 1 + MAX') + ') % MAX;'
  return insert
    ? `void ${fn}(int x) {
  if ((rear + 1) % MAX == front) {
    printf("Overflow\\n");
    return;
  }
  if (front == -1)
    front = rear = 0;
  ${move}
  q[${end}] = x;
}`
    : `int ${fn}(void) {
  int x;
  if (front == -1) {
    printf("Underflow\\n");
    return -1;
  }
  x = q[${end}];
  if (front == rear)
    front = rear = -1;
  ${move}
  return x;
}`
}
export const DQ_CODE = {
  insertFront: routine('insertFront'),
  insertRear: routine('insertRear'),
  deleteFront: routine('deleteFront'),
  deleteRear: routine('deleteRear'),
}
export const FULL_PROG = `#include <stdio.h>
#define MAX ${size}
int q[MAX], front = -1, rear = -1;
${Object.values(DQ_CODE).join('\n')}
int main(void) {
  insertRear(10); insertRear(20);
  insertFront(5); insertFront(2);
  insertRear(30);
  printf("%d ", deleteRear());
  printf("%d ", deleteFront());
  printf("%d", deleteFront());
  return 0;
}`

// A reserved slot is still blank between advancing the index and writing x.
// A blank after deletion means unused. The C program need not clear memory.
export function order(s: Deque) {
  if (s.front < 0) return []
  const items: Slot[] = []
  for (let i = 0; i < size; i++) {
    const index = (s.front + i) % size
    const item = s.slots[index]
    if (item) items.push(item)
    if (index === s.rear) break
  }
  return items
}

export type DQFrame = {
  fn: Operation
  command: string
  opIdx: number
  stage: 'check' | 'move' | 'write' | 'read' | 'release' | 'return' | 'reject'
  hot: number[]
  say: string
  calc: string
  before: Deque
  state: Deque
  focus: number
  x?: number
  result?: number | 'Overflow' | 'Underflow'
}

export function trace(ops: ParsedOp[], initial = empty) {
  const frames: DQFrame[] = []
  const rows: string[][] = []
  let state = initial
  ops.forEach(({ k, args, raw }, opIdx) => {
    if (!Object.hasOwn(DQ_SPEC, k)) throw Error('Unknown deque operation')
    const fn = k as Operation
    const insert = fn.startsWith('insert')
    const end: End = fn.endsWith('Front') ? 'front' : 'rear'
    const start = state
    const old = start[end]
    const x = Number(args[0])
    if (insert && (!Number.isInteger(x) || Math.abs(x) > 999))
      throw Error('Expected an integer from -999 to 999.')
    const command = fn + '(' + (insert ? x : '') + ')'
    function emit(
      stage: DQFrame['stage'],
      lines: string[],
      say: string,
      calc: string,
      next = state,
      focus = -1,
      result?: DQFrame['result'],
    ) {
      const hot = lines.map((part) => {
        const line = DQ_CODE[fn].split('\n').findIndex((l) => l.trim().startsWith(part))
        if (line < 0) throw Error('Missing instruction ' + part)
        return line
      })
      frames.push({
        fn,
        command,
        opIdx,
        stage,
        hot,
        say,
        calc,
        before: state,
        state: next,
        focus,
        x: insert ? x : vacant || stage === 'check' ? undefined : start.slots[old]!.value,
        result,
      })
      state = next
    }
    const candidate = (start.rear + 1) % size
    const full = candidate === start.front
    const vacant = start.front === -1
    if (insert) {
      emit(
        'check',
        ['if ((rear'],
        full
          ? 'The slot after rear is front. Every slot is in use.'
          : 'The slot after rear is free. We have room to insert.',
        '(' +
          start.rear +
          ' + 1) % 4 = ' +
          candidate +
          (full ? ' = ' : ' ≠ ') +
          'front (' +
          start.front +
          ')',
        state,
        full ? candidate : -1,
      )
    } else {
      emit(
        'check',
        ['if (front == -1)'],
        vacant
          ? 'Both ends are −1. There is nothing to read.'
          : 'Front is valid. We can remove an item.',
        'front = ' + start.front,
        state,
        start.front,
      )
    }
    if (insert ? full : vacant) {
      const reason = insert ? 'Overflow' : 'Underflow'
      emit(
        'reject',
        ['printf', 'return'],
        insert
          ? 'Overflow. Keep all four items and reject ' + x + '.'
          : 'Underflow. Report the error and leave both ends at −1.',
        insert ? 'No write' : 'No read · return -1',
        state,
        -1,
        reason,
      )
    } else {
      const forward = insert === (end === 'rear')
      const next = (old + (forward ? 1 : size - 1)) % size
      const wraps = Math.abs(next - old) === size - 1
      const math = end + ' = (' + old + (forward ? ' + 1' : ' − 1 + 4') + ') % 4 = ' + next
      const move = (wraps ? 'Wrap ' : 'Move ') + end + ' from ' + old + ' to ' + next + '.'
      if (insert) {
        const index = vacant ? 0 : next
        if (vacant)
          emit(
            'move',
            ['if (front == -1)', 'front = rear'],
            'The first item needs both ends at slot 0.',
            'front = rear = 0',
            { ...start, front: 0, rear: 0 },
            0,
          )
        else
          emit(
            'move',
            ['if (front == -1)', 'else ' + end],
            move + ' The stored values stay put.',
            math,
            { ...start, [end]: next },
            next,
          )
        const slots = [...start.slots]
        slots[index] = { id: start.serial + 1, value: x }
        emit(
          'write',
          ['q['],
          'Write ' + x + ' at the new ' + end + '. Read from front to rear.',
          'q[' + index + '] = ' + x,
          { ...state, slots, serial: start.serial + 1 },
          index,
        )
      } else {
        const value = start.slots[old]!.value
        emit(
          'read',
          ['x = q'],
          'Save ' + value + ' before moving ' + end + '.',
          'x = q[' + old + '] = ' + value,
          state,
          old,
        )
        const slots = [...start.slots]
        slots[old] = null
        if (start.front === start.rear)
          emit(
            'release',
            ['if (front == rear)', 'front = rear'],
            'One item was left. Reset both ends to mark empty.',
            'front = rear = −1',
            { ...start, slots, front: -1, rear: -1 },
            old,
          )
        else
          emit(
            'release',
            ['if (front == rear)', 'else ' + end],
            move + ' Slot ' + old + ' is now unused.',
            math,
            { ...start, slots, [end]: next },
            next,
          )
        emit(
          'return',
          ['return x'],
          'Return the saved value, ' + value + '.',
          'return ' + value,
          state,
          -1,
          value,
        )
      }
    }
    const result = frames.at(-1)!.result
    rows.push([
      raw + (result !== undefined ? ' → ' + result : ''),
      String(state.front),
      String(state.rear),
      order(state)
        .map((s) => s.value)
        .join(' → ') || 'empty',
    ])
  })
  return { ops, frames, rows, state }
}
