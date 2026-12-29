import { DemoHeader, useClassSlides } from '../../ClassSlides'
import { ClassFilm } from '../../ClassFilm'
import { UnitBoard, sections, traceHint } from '../../UnitBoard'
import source from '../../board-data/10.json'
import { lessonSequence, VIDEO, EXPLORE } from '../../../../../lessonSequence'
import { TraceWorkshop, type Case } from '../../../../../TraceWorkshop'
import { boardNavigation } from '../../../../../boardNavigation'
import { useEffect, useMemo, useState } from 'react'
import {
  AskModal,
  CodeBox,
  DemoFooter,
  FigLView,
  ProgramView,
  addN,
  adrL,
  buildL,
  chainL,
  cloneLState,
  lineNo,
  parseOps,
  simulateLMachine,
  slotL,
  tidyL,
  valsL,
  type EmitFn,
  type LFrame,
  type LState,
  type OpSpec,
} from '../../../../../lessonPrimitives'

const SLIDES = sections(source)
const sequence = lessonSequence(SLIDES)

const SLL_CODE = {
  decl: `struct node {
  int data;
  struct node *next;
};
struct node *head = NULL;`,
  insertBegin: `void insertBegin(int x) {
  struct node *p;
  p = malloc(sizeof(struct node));
  if (!p) exit(EXIT_FAILURE);
  p->data = x;
  p->next = head;
  head = p;
}`,
  insertEnd: `void insertEnd(int x) {
  struct node *p, *t = head;
  p = malloc(sizeof(struct node));
  if (!p) exit(EXIT_FAILURE);
  p->data = x;
  p->next = NULL;
  if (head == NULL) {
    head = p;
    return;
  }
  while (t->next != NULL)
    t = t->next;
  t->next = p;
}`,
  insertAfter: `void insertAfter(int key, int x) {
  struct node *p, *t = head;
  while (t != NULL && t->data != key)
    t = t->next;
  if (t == NULL) {
    printf("Not found\\n");
    return;
  }
  p = malloc(sizeof(struct node));
  if (!p) exit(EXIT_FAILURE);
  p->data = x;
  p->next = t->next;
  t->next = p;
}`,
  deleteFirst: `void deleteFirst() {
  struct node *t = head;
  if (head == NULL) {
    printf("Empty\\n");
    return;
  }
  head = head->next;
  free(t);
}`,
  deleteValue: `void deleteValue(int key) {
  struct node *t = head, *prev = NULL;
  while (t != NULL && t->data != key) {
    prev = t;
    t = t->next;
  }
  if (t == NULL) {
    printf("Not found\\n");
    return;
  }
  if (prev == NULL)
    head = t->next;
  else
    prev->next = t->next;
  free(t);
}`,
  search: `int search(int key) {
  struct node *t = head;
  int pos = 1;
  while (t != NULL) {
    if (t->data == key) return pos;
    t = t->next;
    pos = pos + 1;
  }
  return -1;
}`,
  display: `void display() {
  struct node *t = head;
  while (t != NULL) {
    printf("%d ", t->data);
    t = t->next;
  }
}`,
  reverse: `void reverse() {
  struct node *prev = NULL, *cur = head, *nxt;
  while (cur != NULL) {
    nxt = cur->next;
    cur->next = prev;
    prev = cur;
    cur = nxt;
  }
  head = prev;
}`,
}

const FULL_PROG = `#include <stdio.h>
#include <stdlib.h>
${SLL_CODE.decl}
${SLL_CODE.insertBegin}
${SLL_CODE.insertEnd}
${SLL_CODE.insertAfter}
${SLL_CODE.deleteFirst}
${SLL_CODE.deleteValue}
${SLL_CODE.search}
${SLL_CODE.display}
${SLL_CODE.reverse}
int main() {
  insertBegin(20); insertBegin(10);
  insertEnd(40); insertAfter(20, 30);
  display();
  printf("[%d] ", search(30));
  reverse(); display();
  deleteFirst(); deleteValue(20);
  deleteValue(99);
  display();
  return 0;
}`

const V = (s: LState, t: string) => s.n[t].v

function walkSLL(
  s: LState,
  f: EmitFn,
  fn: string,
  key: number,
  pv = false,
): [string | null, string | null] {
  let t = s.ptr.head
  let b: string | null = null
  for (;;) {
    s.tmp = pv ? { t, prev: b } : { t }
    s.hl = t ? { [t]: 'b' } : {}
    if (!t) {
      f(
        fn,
        'while',
        { while: 't is NULL, stop' },
        `t is NULL, so ${key} is not in the list.`,
        '',
        'red',
      )
      return [null, b]
    }
    const ok = V(s, t) === key
    f(
      fn,
      'while',
      { while: `${V(s, t)} != ${key}, ${!ok}` },
      ok
        ? `This node has ${key}, so we stop here.`
        : `This node has ${V(s, t)}, not ${key}. Go to the next node.`,
      `t is at address ${s.n[t].ad}`,
      ok ? 'grn' : '',
    )
    if (ok) return [t, b]
    b = t
    t = s.n[t].next
    s.tmp = pv ? { t, prev: b } : { t }
    s.hl = t ? { [t]: 'b' } : {}
    f(
      fn,
      pv ? ['  prev = t;', 't = t->next;'] : 't = t->next;',
      { 't = t->next;': adrL(s, t) },
      pv ? 't moves ahead, and prev stays one node behind it.' : 't moves to the next node.',
      `t = ${adrL(s, t)}`,
      '',
    )
  }
}

const sllOps: Record<string, (s: LState, args: (number | string)[], emit: EmitFn) => string | void> = {
  begin(s, [rawX], f) {
    const x = Number(rawX)
    tidyL(s)
    const p = addN(s, x, 0)
    s.tmp = { p }
    s.hl = { [p]: 'b' }
    f(
      'insertBegin',
      ['malloc', 'p->data'],
      { malloc: `p = ${s.n[p].ad}`, 'p->data': x },
      `Make a new node with ${x}.`,
      '',
      'blu',
    )
    s.n[p].next = s.ptr.head
    s.lk = { [p]: ['next'] }
    f(
      'insertBegin',
      'p->next = head',
      { 'p->next = head': adrL(s, s.ptr.head) },
      'Its next stores the address of the old first node.',
      `p->next = ${adrL(s, s.ptr.head)}`,
      'red',
    )
    s.ptr.head = p
    s.tmp = {}
    s.lk = {}
    s.hl = { [p]: 'g' }
    f(
      'insertBegin',
      'head = p',
      { 'head = p': s.n[p].ad },
      'Now head stores the address of the new node.',
      '',
      'grn',
    )
  },
  end(s, [rawX], f) {
    const x = Number(rawX)
    tidyL(s)
    const h = s.ptr.head
    const p = addN(s, x, chainL(s, h).length)
    s.n[p].next = null
    s.tmp = { p }
    s.hl = { [p]: 'b' }
    f(
      'insertEnd',
      ['malloc', 'p->data', 'p->next = NULL'],
      { malloc: `p = ${s.n[p].ad}`, 'p->data': x, 'p->next = NULL': 'last node' },
      `Make a new node with ${x}.`,
      'It will be the last node, so its next is NULL.',
      'blu',
    )
    if (!h) {
      s.ptr.head = p
      s.tmp = {}
      s.hl = { [p]: 'g' }
      f(
        'insertEnd',
        ['if (head', 'head = p', 'return'],
        { 'if (head': 'true', 'head = p': s.n[p].ad },
        'The list was empty, so this is the first node.',
        '',
        'grn',
      )
      return
    }
    let t = h
    while (s.n[t].next) {
      s.tmp = { p, t }
      s.hl = { [p]: 'b' }
      f(
        'insertEnd',
        ['while', '  t = t->next'],
        { while: `${adrL(s, s.n[t].next)} != NULL, true` },
        `${V(s, t)} is not the last node, so t moves ahead.`,
        '',
        '',
      )
      t = s.n[t].next!
    }
    s.tmp = { p, t }
    f(
      'insertEnd',
      ['*t = head', 'while'],
      { while: 'NULL, stop' },
      `${V(s, t)} is the last node, so we stop here.`,
      '',
      'blu',
    )
    s.n[t].next = p
    s.lk = { [t]: ['next'] }
    s.hl = { [p]: 'g' }
    s.tmp = {}
    f(
      'insertEnd',
      't->next = p',
      { 't->next = p': s.n[p].ad },
      'The old last node now points to the new node.',
      '',
      'grn',
    )
  },
  after(s, [rawK, rawX], f) {
    const k = Number(rawK)
    const x = Number(rawX)
    tidyL(s)
    const [t] = walkSLL(s, f, 'insertAfter', k)
    if (!t) {
      f(
        'insertAfter',
        ['if (t == NULL)', 'printf', 'return'],
        {},
        'The value was not found, so nothing is added.',
        '',
        'red',
      )
      s.tmp = {}
      return 'not found'
    }
    const p = addN(s, x, slotL(s, s.ptr.head, t))
    s.tmp = { p, t }
    s.hl = { [p]: 'b', [t]: 'b' }
    f(
      'insertAfter',
      ['malloc', 'p->data'],
      { malloc: `p = ${s.n[p].ad}`, 'p->data': x },
      `Make a new node with ${x}.`,
      '',
      'blu',
    )
    s.n[p].next = s.n[t].next
    s.lk = { [p]: ['next'] }
    f(
      'insertAfter',
      'p->next = t->next',
      { 'p->next = t->next': adrL(s, s.n[t].next) },
      'First, the new node points to the next node.',
      'If we skip this step, we lose the rest of the list.',
      'red',
    )
    s.n[t].next = p
    s.lk = { [t]: ['next'] }
    s.hl = { [p]: 'g' }
    s.tmp = {}
    f(
      'insertAfter',
      't->next = p',
      { 't->next = p': s.n[p].ad },
      `Then ${V(s, t)} points to the new node.`,
      '',
      'grn',
    )
  },
  first(s, _a, f) {
    tidyL(s)
    const t = s.ptr.head
    if (!t) {
      f(
        'deleteFirst',
        ['if (head', 'printf', 'return'],
        { 'if (head': 'true' },
        'The list is empty, so we stop.',
        '',
        'red',
      )
      return 'empty'
    }
    s.tmp = { t }
    s.hl = { [t]: 'r' }
    f(
      'deleteFirst',
      ['*t = head', 'if (head'],
      { '*t = head': s.n[t].ad, 'if (head': 'false' },
      `t stores the first node, which has ${V(s, t)}.`,
      '',
      'red',
    )
    s.ptr.head = s.n[t].next
    f(
      'deleteFirst',
      'head = head->next',
      { 'head = head->next': adrL(s, s.ptr.head) },
      'Now head moves to the second node.',
      `head = ${adrL(s, s.ptr.head)}`,
      'blu',
    )
    s.n[t].free = true
    s.tmp = {}
    f('deleteFirst', 'free', {}, 'The old first node is out of the list, so free it.', '', 'grn')
  },
  value(s, [rawK], f) {
    const k = Number(rawK)
    tidyL(s)
    const [t, b] = walkSLL(s, f, 'deleteValue', k, true)
    if (!t) {
      f(
        'deleteValue',
        ['if (t == NULL)', 'printf', 'return'],
        {},
        'The value was not found, so nothing is deleted.',
        '',
        'red',
      )
      s.tmp = {}
      return 'not found'
    }
    s.hl = { [t]: 'r' }
    const nx = s.n[t].next
    const x = slotL(s, s.ptr.head, t)
    if (!b) {
      s.ptr.head = nx
      s.lx[t] = x
      f(
        'deleteValue',
        ['if (prev', 'head = t->next'],
        { 'if (prev': 'true', 'head = t->next': adrL(s, nx) },
        'This is the first node, so head moves to the next node.',
        '',
        'red',
      )
    } else {
      s.n[b].next = nx
      s.lk = { [b]: ['next'] }
      s.lx[t] = x
      f(
        'deleteValue',
        ['else', 'prev->next = t->next'],
        { 'prev->next = t->next': adrL(s, nx) },
        `${V(s, b)} now points to the node after ${k}.`,
        `prev->next = ${adrL(s, nx)}`,
        'red',
      )
    }
    s.lk = {}
    s.tmp = {}
    s.n[t].free = true
    f('deleteValue', 'free', {}, `${k} is out of the list, so free its memory.`, '', 'grn')
  },
  find(s, [rawK], f) {
    const k = Number(rawK)
    tidyL(s)
    let t = s.ptr.head
    let i = 1
    for (; t; t = s.n[t].next, i++) {
      s.tmp = { t }
      const ok = V(s, t) === k
      s.hl = { [t]: ok ? 'g' : 'b' }
      f(
        'search',
        ok ? ['while', 'if (t->data'] : ['while', 'if (t->data', 't = t->next', 'pos = pos'],
        {
          'if (t->data': `${V(s, t)} == ${k}, ${ok}`,
          ...(ok ? {} : { 'pos = pos': `pos = ${i + 1}` }),
        },
        ok
          ? `We found ${k} at position ${i}.`
          : `This node has ${V(s, t)}, not ${k}. Go to the next node.`,
        `pos = ${i}`,
        ok ? 'grn' : '',
      )
      if (ok) {
        s.tmp = {}
        return `position ${i}`
      }
    }
    s.tmp = { t: null }
    s.hl = {}
    f(
      'search',
      ['while', 'return -1'],
      { while: 't is NULL, stop' },
      `${k} is not in the list.`,
      'We have checked every node.',
      'red',
    )
    s.tmp = {}
    return 'not found'
  },
  show(s, _a, f) {
    tidyL(s)
    const o: (number | string)[] = []
    for (let t = s.ptr.head; t; t = s.n[t].next) {
      o.push(V(s, t))
      s.tmp = { t }
      s.hl = { [t]: 'g' }
      f(
        'display',
        ['while', 'printf', 't = t->next'],
        { printf: `prints ${V(s, t)}` },
        `Print ${V(s, t)}, then go to its next.`,
        `Output: ${o.join(' ')}`,
        '',
      )
    }
    s.tmp = { t: null }
    s.hl = {}
    f(
      'display',
      'while',
      { while: 't is NULL, stop' },
      't is NULL, so the list is over.',
      `Output: ${o.join(' ') || 'nothing'}`,
      'grn',
    )
    s.tmp = {}
  },
  reverse(s, _a, f) {
    tidyL(s)
    const c = chainL(s, s.ptr.head)
    s.pos = Object.fromEntries(c.map((id, i) => [id, i]))
    let prev: string | null = null
    let cur = s.ptr.head
    const setTmp = (n?: string | null) => {
      s.tmp = n === undefined ? { prev, cur } : { prev, cur, nxt: n }
    }
    setTmp()
    f(
      'reverse',
      'prev = NULL',
      { 'prev = NULL': 'three pointers' },
      'We use three pointers: prev, cur and nxt.',
      'We will turn the arrow of each node to the node before it.',
      '',
    )
    while (cur) {
      const n = s.n[cur].next
      setTmp(n)
      s.lk = {}
      s.hl = { [cur]: 'b' }
      f(
        'reverse',
        ['while', 'nxt = cur->next'],
        { 'nxt = cur->next': adrL(s, n) },
        'First save the next node, or we lose the rest of the list.',
        `nxt = ${adrL(s, n)}`,
        '',
      )
      s.n[cur].next = prev
      s.lk = { [cur]: ['next'] }
      s.hl = { [cur]: 'r' }
      f(
        'reverse',
        'cur->next = prev',
        { 'cur->next = prev': adrL(s, prev) },
        `Now ${V(s, cur)} points to the node before it.`,
        `next of ${V(s, cur)} = ${adrL(s, prev)}`,
        'red',
      )
      prev = cur
      cur = n
      setTmp(n)
      s.lk = {}
      s.hl = {}
      f(
        'reverse',
        ['  prev = cur', 'cur = nxt'],
        { '  prev = cur': adrL(s, prev), 'cur = nxt': adrL(s, cur) },
        'Now prev and cur move one step ahead.',
        '',
        'blu',
      )
    }
    s.ptr.head = prev
    s.tmp = {}
    s.hl = prev ? { [prev]: 'g' } : {}
    f(
      'reverse',
      'head = prev',
      { 'head = prev': adrL(s, prev) },
      'cur is NULL, so head moves to the last node.',
      'The list is now reversed.',
      'grn',
    )
    s.pos = null
  },
}

const SLIDE_RUN_CONFIG: Record<
  number,
  { title: string; startMsg: string; spec: OpSpec; initial: number[]; defInput: string; help: string }
> = {
  1: {
    title: 'Insert:',
    startMsg: 'head = NULL, the list is empty.',
    spec: { begin: ['num'], end: ['num'], after: ['num', 'num'] },
    initial: [],
    defInput: 'begin 20, begin 10, end 40, after 20 30',
    help: 'Allowed: begin num, end num, after key num. "after 20 30" puts 30 after 20.',
  },
  2: {
    title: 'Delete:',
    startMsg: 'We start with 10, 20, 30, 40.',
    spec: { first: [], value: ['num'] },
    initial: [10, 20, 30, 40],
    defInput: 'first, value 30, value 99',
    help: 'Allowed: first, value num (max 12 steps).',
  },
  3: {
    title: 'Traverse and search:',
    startMsg: 'To see any node, we must start from head.',
    spec: { show: [], find: ['num'] },
    initial: [10, 20, 30, 40],
    defInput: 'show, find 30',
    help: 'Allowed: show, find num (max 12 steps).',
  },
  4: {
    title: 'Turn the list around:',
    startMsg: 'We reverse the list without making a new list.',
    spec: { reverse: [] },
    initial: [10, 20, 30, 40],
    defInput: 'reverse',
    help: 'Allowed: reverse.',
  },
}

const PLAY_SPEC: OpSpec = {
  begin: ['num'],
  end: ['num'],
  first: [],
  value: ['num'],
  find: ['num'],
  show: [],
  reverse: [],
}

const workshopCases: Case[] = [
  {
    label: 'Reverse',
    input: 'reverse',
    question: 'Before reversing the first arrow, what must we save?',
    options: [
      ['10', 'The current value cannot lead us to the remaining nodes.'],
      ['Address of 20', 'Yes. nxt keeps the rest reachable after 10 points to NULL.'],
      ['NULL', 'NULL marks the new end, but cannot recover the rest.'],
    ],
    correct: 1,
    teach:
      'Stop when 10 points to NULL. Start at head. Can you reach 20? Now start at nxt and follow the remaining links.',
    exit: 'Which address becomes head?',
    reason:
      'Read prev when cur becomes NULL. It holds the address of 30. Only the links and head changed.',
  },
  {
    label: 'New head',
    input: 'begin 5',
    question: 'What should the new node point to?',
    options: [
      ['Old head', 'Yes. The link keeps all three original nodes reachable.'],
      ['NULL', 'That would disconnect the old list.'],
    ],
    correct: 0,
    teach: 'Cover the code. Ask which assignment must happen first.',
    exit: 'What if the old head were NULL?',
    reason: 'The same two assignments create a one-node list.',
  },
  {
    label: 'Bypass',
    input: 'value 20',
    question: 'Which link must change to remove 20?',
    options: [
      ['10.next', 'Correct. Redirect it to 30 before freeing 20.'],
      ['30.next', 'That link describes what comes after 30.'],
    ],
    correct: 0,
    teach: 'Have a student point to the incoming arrow.',
    exit: 'What changes for deletion of 10?',
    reason: 'The incoming reference is head itself.',
  },
  {
    label: 'Missing key',
    input: 'find 99',
    question: 'When can the search safely report failure?',
    options: [
      ['At 30', 'Check its next link first.'],
      ['At NULL', 'Correct. Every reachable item has been checked.'],
    ],
    correct: 1,
    teach: 'Count comparisons separately from pointer moves.',
    exit: 'Could the address of 30 be computed from head alone?',
    reason: 'No. The addresses need not be consecutive. Follow next.',
  },
]

export function SinglyLinkedDemo({
  isFullscreen,
  onToggleFullscreen,
}: {
  isFullscreen: boolean
  onToggleFullscreen: () => void
  onSwitchToClassic: () => void
}) {
  const [page, setPage] = useState(0)
  const slide = sequence[page].id
  const [steps, setSteps] = useState<Record<number, number>>({})
  const [autoPlay, setAutoPlay] = useState(false)
  const [copied, setCopied] = useState(false)

  const [numStrs, setNumStrs] = useState<Record<number, string>>({
    1: SLIDE_RUN_CONFIG[1].defInput,
    2: SLIDE_RUN_CONFIG[2].defInput,
    3: SLIDE_RUN_CONFIG[3].defInput,
    4: SLIDE_RUN_CONFIG[4].defInput,
  })
  const [askOpen, setAskOpen] = useState(false)
  const [askInput, setAskInput] = useState('')
  const [askErr, setAskErr] = useState('')

  const [playVal, setPlayVal] = useState('25')
  const [playState, setPlayState] = useState<LState>(() => buildL('s', [10, 20, 30]))
  const [playQueue, setPlayQueue] = useState<LFrame[]>([])
  const [playCur, setPlayCur] = useState<LFrame | null>(null)

  const runCfg = SLIDE_RUN_CONFIG[slide]
  const numSim = useMemo(() => {
    const cfg = SLIDE_RUN_CONFIG[slide]
    if (!cfg) return null
    return simulateLMachine({
      code: SLL_CODE,
      spec: cfg.spec,
      init: () => buildL('s', cfg.initial),
      ops: sllOps,
      row: (s, op, res) => {
        const list = valsL(s, s.ptr.head)
        return [`${op.raw}${res ? ` (${res})` : ''}`, list.length ? list.join(' ') : 'empty']
      },
      input: numStrs[slide],
    })
  }, [slide, numStrs])

  const isRunSlide = slide >= 1 && slide <= 4
  const curMax = isRunSlide && numSim ? numSim.frames.length : (SLIDES[slide]?.max ?? 0)
  const step = Math.min(steps[slide] ?? 0, curMax)

  useEffect(() => {
    if (!autoPlay || !isRunSlide) return
    if (step >= curMax) {
      setAutoPlay(false)
      return
    }
    const id = setTimeout(() => {
      setSteps((p) => ({ ...p, [slide]: Math.min(curMax, (p[slide] ?? 0) + 1) }))
    }, 1800)
    return () => clearTimeout(id)
  }, [autoPlay, isRunSlide, slide, step, curMax])

  useEffect(() => {
    if (!playQueue.length) return
    const id = setTimeout(() => {
      const [nextFr, ...rest] = playQueue
      setPlayCur(nextFr)
      setPlayState(nextFr.state)
      setPlayQueue(rest)
    }, 950)
    return () => clearTimeout(id)
  }, [playQueue])

  const controls = useClassSlides(
    sequence,
    page,
    setPage,
    step,
    curMax,
    setSteps,
    () => setAutoPlay(false),
    askOpen,
  )
  const { goNext, goBack } = controls

  const triggerPlayOp = (cmd: string) => {
    if (playQueue.length) return
    const st = cloneLState(playState)
    tidyL(st)
    const parsed = parseOps(PLAY_SPEC, cmd)[0]
    const out: LFrame[] = []
    sllOps[parsed.k](st, parsed.args, (fn, hot, note, say, calc = '', c = '') => {
      const hotArr = (Array.isArray(hot) ? hot : [hot]).map((h) => lineNo(SLL_CODE, fn, h))
      const noteMap: Record<number, string> = {}
      for (const [k, v] of Object.entries(note)) noteMap[lineNo(SLL_CODE, fn, k)] = String(v)
      out.push({
        fn,
        hot: hotArr,
        note: noteMap,
        say,
        calc,
        c,
        log: 0,
        opIdx: 0,
        hint: '',
        state: cloneLState(st),
      })
    })
    if (!out.length) return
    const [first, ...rest] = out
    setPlayCur(first)
    setPlayState(first.state)
    setPlayQueue(rest)
  }

  const runNumFrame = isRunSlide && numSim && step > 0 ? numSim.frames[step - 1] : null
  const defaultFn =
    slide === 1 ? 'insertBegin' : slide === 2 ? 'deleteFirst' : slide === 3 ? 'display' : 'reverse'
  const runSeen = useMemo(() => {
    const set = new Set<number>()
    if (!isRunSlide || !numSim) return set
    const fn = runNumFrame?.fn ?? defaultFn
    numSim.frames.slice(0, step).forEach((fr) => {
      if (fr.fn === fn) fr.hot.forEach((l) => set.add(l))
    })
    return set
  }, [isRunSlide, numSim, step, runNumFrame, defaultFn])

  const hintText =
    step < curMax
      ? traceHint(source, slide, step, numSim)
      : page < sequence.length - 1
        ? `Next: ${sequence[page + 1].n}`
        : 'End of Singly linked list'

  return (
    <div
      className="bt-demo dq workshop"
      style={{ '--board-zoom': controls.boardZoom } as React.CSSProperties}
    >
      <DemoHeader
        title="Singly linked list"
        slides={sequence}
        slide={page}
        onSelectSlide={controls.select}
        controls={controls.shutter}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
      />

      {controls.showVideo ? (
        <div className="bt-body">
          <ClassFilm
            source={source}
            slide={slide}
            topic={10}
            machine={{
              code: SLL_CODE,
              init: () => buildL('s', []),
              spec: { ...PLAY_SPEC, after: ['num', 'num'] },
              ops: sllOps,
              row: () => [],
            }}
          />
        </div>
      ) : (
        <div key={slide < 0 ? 'workshop' : slide} ref={boardNavigation} className="bt-body bt-stage">
          {slide < 0 && (
            <TraceWorkshop
              video={slide === VIDEO}
              onExplore={() => setPage(sequence.findIndex((s) => s.id === EXPLORE))}
              machine={{
                code: SLL_CODE,
                spec: PLAY_SPEC,
                init: () => {
                  // Use the three addresses on the Idea memory board throughout this example.
                  const list = buildL('s', [10, 20, 30])
                  chainL(list, list.ptr.head).forEach((id, i) => {
                    list.n[id].ad = [4050, 2000, 3120][i]
                  })
                  list.c = 4 // @4050 is already in use
                  return list
                },
                ops: sllOps,
                row: (s) => [valsL(s, s.ptr.head).join(' ')],
              }}
              cases={workshopCases}
            />
          )}
          <UnitBoard source={source} slide={slide} step={step} />

          {isRunSlide && numSim && runCfg && (
            <div className="bt-run-grid">
              <div className="bt-run-left">
                <div className="bt-qbar">
                  <b>{runCfg.title}</b>
                  <div className="bt-ops-bar">
                    {numSim.parsed.map((op, i) => (
                      <span key={i} className={`bt-op ${runNumFrame?.opIdx === i ? 'on' : ''}`}>
                        {op.raw}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="bt-btn"
                    style={{ marginLeft: 'auto', padding: '5px 10px', fontSize: 13 }}
                    onClick={() => {
                      setAutoPlay(false)
                      setAskInput(numStrs[slide])
                      setAskErr('')
                      setAskOpen(true)
                    }}
                  >
                    Change question
                  </button>
                </div>
                <div className={`bt-say ${runNumFrame?.c || ''}`}>
                  {runNumFrame ? runNumFrame.say : runCfg.startMsg}
                </div>
                <div className="bt-calc">{runNumFrame ? runNumFrame.calc || '\u00a0' : '\u00a0'}</div>
                <div className="bt-fl2">
                  <div style={{ flex: '1 1 360px', display: 'flex', justifyContent: 'center' }}>
                    <FigLView
                      state={runNumFrame ? runNumFrame.state : numSim.before}
                      head={(runNumFrame ? runNumFrame.state : numSim.before).ptr.head}
                    />
                  </div>
                  <div className="bt-log">
                    <table className="bt-table">
                      <thead>
                        <tr>
                          <th>Step</th>
                          <th>List</th>
                        </tr>
                      </thead>
                      <tbody>
                        {numSim.rows.slice(0, runNumFrame?.log ?? 0).map((row, idx, arr) => (
                          <tr key={idx} className={idx === arr.length - 1 ? 'hot' : ''}>
                            {row.map((cell, ci) => (
                              <td key={ci}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <div className="bt-run-right">
                <span className="bt-tag">C code, written as it runs</span>
                <CodeBox
                  code={SLL_CODE[(runNumFrame?.fn ?? defaultFn) as keyof typeof SLL_CODE]}
                  seen={runSeen}
                  hot={runNumFrame?.hot ?? []}
                  note={runNumFrame?.note ?? {}}
                  fin={step === curMax}
                />
              </div>
            </div>
          )}

          {slide === 5 && (
            <div className="bt-run-grid">
              <div className="bt-run-left">
                <fieldset
                  disabled={playQueue.length > 0}
                  className="bt-play-bar"
                  style={{ marginBottom: 12 }}
                >
                  <label>
                    Value{' '}
                    <input
                      type="text"
                      inputMode="text"
                      aria-invalid={!/^-?\d{1,3}$/.test(playVal.trim())}
                      value={playVal}
                      onChange={(e) => setPlayVal(e.target.value)}
                    />
                  </label>
                  <button
                    type="button"
                    className="bt-btn"
                    onClick={() => {
                      const v = playVal.trim()
                      if (!/^-?\d{1,3}$/.test(v)) return
                      triggerPlayOp(`begin ${v}`)
                      setPlayVal(String(10 + Math.floor(Math.random() * 89)))
                    }}
                  >
                    Add first
                  </button>
                  <button
                    type="button"
                    className="bt-btn"
                    onClick={() => {
                      const v = playVal.trim()
                      if (!/^-?\d{1,3}$/.test(v)) return
                      triggerPlayOp(`end ${v}`)
                      setPlayVal(String(10 + Math.floor(Math.random() * 89)))
                    }}
                  >
                    Add last
                  </button>
                  <button type="button" className="bt-btn" onClick={() => triggerPlayOp('first')}>
                    Delete first
                  </button>
                  <button type="button" className="bt-btn" onClick={() => triggerPlayOp('show')}>
                    Show
                  </button>
                  <button type="button" className="bt-btn" onClick={() => triggerPlayOp('reverse')}>
                    Reverse
                  </button>
                  <button
                    type="button"
                    className="bt-btn"
                    onClick={() => {
                      const picks = ['begin #', 'end #', 'first', 'show', 'reverse']
                      const pick = picks[Math.floor(Math.random() * picks.length)]
                      triggerPlayOp(pick.replace('#', String(10 + Math.floor(Math.random() * 89))))
                    }}
                  >
                    Random
                  </button>
                  {!/^-?\d{1,3}$/.test(playVal.trim()) && (
                    <span role="alert">Enter a whole number from -999 to 999.</span>
                  )}
                </fieldset>
                <div className={`bt-say ${playCur?.c || ''}`}>
                  {playCur ? playCur.say : 'Press a button and watch the code run.'}
                </div>
                <div className="bt-calc">{playCur ? playCur.calc || '\u00a0' : '\u00a0'}</div>
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
                  <FigLView state={playState} head={playState.ptr.head} />
                </div>
              </div>
              <div className="bt-run-right">
                <span className="bt-tag">C code, running</span>
                <CodeBox
                  code={SLL_CODE[(playCur?.fn ?? 'insertBegin') as keyof typeof SLL_CODE]}
                  seen={new Set()}
                  hot={playCur?.hot ?? []}
                  note={playCur?.note ?? {}}
                  all
                />
              </div>
            </div>
          )}

          {slide === 9 && (
            <ProgramView
              correction="Check malloc before writing to the new node. If allocation fails, the program stops with EXIT_FAILURE."
              program={FULL_PROG}
              output="10 20 30 40 [3] 40 30 20 10 Not found 30 10"
              copied={copied}
              onCopy={() => {
                navigator.clipboard?.writeText(FULL_PROG).then(
                  () => {
                    setCopied(true)
                    setTimeout(() => setCopied(false), 1800)
                  },
                  () => {},
                )
              }}
            />
          )}
        </div>
      )}

      <DemoFooter
        hint={controls.hint ?? hintText}
        canBack={controls.showVideo || !(page === 0 && step === 0)}
        canNext={!(slide === SLIDES.length - 1 && step >= curMax)}
        showAuto={isRunSlide}
        autoPlay={autoPlay}
        onToggleAuto={() => {
          if (autoPlay) setAutoPlay(false)
          else {
            if (step >= curMax) setSteps((p) => ({ ...p, [slide]: 0 }))
            setAutoPlay(true)
          }
        }}
        onBack={() => {
          setAutoPlay(false)
          goBack()
        }}
        onNext={() => {
          setAutoPlay(false)
          goNext()
        }}
      />

      <AskModal
        open={askOpen}
        value={askInput}
        err={askErr}
        helpText={runCfg?.help ?? ''}
        onChange={(v) => {
          setAskInput(v)
          setAskErr('')
        }}
        onClose={() => setAskOpen(false)}
        onSubmit={() => {
          if (!runCfg) return
          const v = askInput.trim()
          try {
            simulateLMachine({
              code: SLL_CODE,
              spec: runCfg.spec,
              init: () => buildL('s', runCfg.initial),
              ops: sllOps,
              row: () => [],
              input: v,
            })
            setNumStrs((p) => ({ ...p, [slide]: v }))
            setSteps((p) => ({ ...p, [slide]: 0 }))
            setAskOpen(false)
          } catch (err) {
            setAskErr(err instanceof Error ? err.message : 'Invalid input.')
          }
        }}
      />
    </div>
  )
}
