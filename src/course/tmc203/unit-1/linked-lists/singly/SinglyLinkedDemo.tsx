import { DemoHeader, useClassSlides } from '../../ClassSlides'
import { UnitBoard, sections, traceHint, type SourceLesson } from '../../UnitBoard'
import source from '../../board-data/10.json'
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
  simulateLMachine,
  slotL,
  tidyL,
  valsL,
  type EmitFn,
  type LState,
  type OpSpec,
} from '../../../../../lessonPrimitives'

const lessonSource = source as unknown as SourceLesson
const SLIDES = sections(lessonSource)
const sequence = SLIDES.map((s, id) => ({ ...s, id }))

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

const SLL_SPEC: OpSpec = {
  begin: ['num'],
  end: ['num'],
  after: ['num', 'num'],
  first: [],
  value: ['num'],
  find: ['num'],
  show: [],
  reverse: [],
}

function parseNums(text: string): number[] {
  if (/^empty$/i.test(text.trim())) return []
  const parts = text.trim().split(/[\s,]+/).filter(Boolean)
  const nums = parts.map((p) => {
    if (!/^-?\d+$/.test(p)) throw new Error(`Invalid number "${p}".`)
    return Number(p)
  })
  if (nums.length > 4) throw new Error('Use up to 4 values.')
  return nums
}

function parseSllQuestion(
  slideName: string,
  raw: string,
): { initial: number[]; input: string; defaultFn: string } {
  const trimmed = raw.trim()
  if (slideName === 'Memory and search') {
    const [left, right] = trimmed.split('|').map((x) => x.trim())
    if (right === undefined) throw new Error('Use "values | target" (e.g. 10 20 30 | 30).')
    const initial = parseNums(left || 'empty')
    const target = parseNums(right)
    if (target.length !== 1) throw new Error('Give one value to search for.')
    return { initial, input: `find ${target[0]}`, defaultFn: 'search' }
  }
  if (slideName === 'Insert') {
    const mapped = trimmed
      .replace(/\binsertBegin\b/g, 'begin')
      .replace(/\binsertEnd\b/g, 'end')
      .replace(/\binsertAfter\b/g, 'after')
    return { initial: [], input: mapped, defaultFn: 'insertBegin' }
  }
  if (slideName === 'Delete') {
    const [left, right] = trimmed.split('|').map((x) => x.trim())
    if (right === undefined) throw new Error('Use "values | deletions" (e.g. 10 20 30 | 10 30).')
    const initial = parseNums(left || 'empty')
    const dels = parseNums(right)
    if (!dels.length || dels.length > 5) throw new Error('Use 1 to 5 values to delete.')
    return { initial, input: dels.map((v) => `value ${v}`).join(', '), defaultFn: 'deleteValue' }
  }
  const initial = parseNums(trimmed || 'empty')
  return { initial, input: 'reverse', defaultFn: 'reverse' }
}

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
  const section = lessonSource.slides[slide]
  const [steps, setSteps] = useState<Record<number, number>>({})
  const [autoPlay, setAutoPlay] = useState(false)
  const [copied, setCopied] = useState(false)

  const [customInputs, setCustomInputs] = useState<Record<number, string>>({})
  const [askOpen, setAskOpen] = useState(false)
  const [askInput, setAskInput] = useState('')
  const [askErr, setAskErr] = useState('')

  const customInput = customInputs[slide]
  const simInfo = useMemo(() => {
    if (!customInput || !section?.ask) return null
    const parsed = parseSllQuestion(section.name, customInput)
    const sim = simulateLMachine({
      code: SLL_CODE,
      spec: SLL_SPEC,
      init: () => buildL('s', parsed.initial),
      ops: sllOps,
      row: (s, op, res) => {
        const list = valsL(s, s.ptr.head)
        return [`${op.raw}${res ? ` (${res})` : ''}`, list.length ? list.join(' ') : 'empty']
      },
      input: parsed.input,
    })
    return { ...sim, defaultFn: parsed.defaultFn }
  }, [customInput, section])

  const curMax = simInfo ? simInfo.frames.length : (SLIDES[slide]?.max ?? 0)
  const step = Math.min(steps[slide] ?? 0, curMax)

  useEffect(() => {
    if (!autoPlay || !simInfo) return
    if (step >= curMax) {
      setAutoPlay(false)
      return
    }
    const id = setTimeout(() => {
      setSteps((p) => ({ ...p, [slide]: Math.min(curMax, (p[slide] ?? 0) + 1) }))
    }, 1800)
    return () => clearTimeout(id)
  }, [autoPlay, simInfo, slide, step, curMax])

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

  const runNumFrame = simInfo && step > 0 ? simInfo.frames[step - 1] : null
  const defaultFn = simInfo?.defaultFn ?? 'insertBegin'
  const runSeen = useMemo(() => {
    const set = new Set<number>()
    if (!simInfo) return set
    const fn = runNumFrame?.fn ?? defaultFn
    simInfo.frames.slice(0, step).forEach((fr) => {
      if (fr.fn === fn) fr.hot.forEach((l) => set.add(l))
    })
    return set
  }, [simInfo, step, runNumFrame, defaultFn])

  const hintText =
    step < curMax
      ? traceHint(lessonSource, slide, step, simInfo)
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

      <div key={slide} ref={boardNavigation} className="bt-body bt-stage">
        {!simInfo && (
          <UnitBoard
            source={lessonSource}
            slide={slide}
            step={step}
            lessonNo={10}
            onAsk={
              section?.ask
                ? () => {
                    setAutoPlay(false)
                    setAskInput(customInput ?? section.ask?.value ?? section.defaultVal ?? '')
                    setAskErr('')
                    setAskOpen(true)
                  }
                : undefined
            }
          />
        )}

        {simInfo && (
          <div className="bt-run-grid">
            <div className="bt-run-left">
              <div className="bt-qbar">
                <b>{section.name}:</b>
                <div className="bt-ops-bar">
                  {simInfo.parsed.map((op, i) => (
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
                    setAskInput(customInput ?? section.ask?.value ?? '')
                    setAskErr('')
                    setAskOpen(true)
                  }}
                >
                  Change question
                </button>
                <button
                  type="button"
                  className="bt-btn"
                  style={{ padding: '5px 10px', fontSize: 13 }}
                  onClick={() => {
                    setAutoPlay(false)
                    setCustomInputs((p) => {
                      const next = { ...p }
                      delete next[slide]
                      return next
                    })
                    setSteps((p) => ({ ...p, [slide]: 0 }))
                  }}
                >
                  Reset
                </button>
              </div>
              <div className={`bt-say ${runNumFrame?.c || ''}`}>
                {runNumFrame ? runNumFrame.say : 'Step through to trace the C code.'}
              </div>
              <div className="bt-calc">{runNumFrame ? runNumFrame.calc || '\u00a0' : '\u00a0'}</div>
              <div className="bt-fl2">
                <div style={{ flex: '1 1 360px', display: 'flex', justifyContent: 'center' }}>
                  <FigLView
                    state={runNumFrame ? runNumFrame.state : simInfo.before}
                    head={(runNumFrame ? runNumFrame.state : simInfo.before).ptr.head}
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
                      {simInfo.rows.slice(0, runNumFrame?.log ?? 0).map((row, idx, arr) => (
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

        {section?.program !== undefined && (
          <ProgramView
            correction="Check malloc before writing to the new node. If allocation fails, the program stops with EXIT_FAILURE."
            program={section.program}
            output={section.output ?? ''}
            copied={copied}
            onCopy={() => {
              navigator.clipboard?.writeText(section.program ?? '').then(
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

      <DemoFooter
        hint={controls.hint ?? hintText}
        canBack={!(page === 0 && step === 0)}
        canNext={!(page === sequence.length - 1 && step >= curMax)}
        showAuto={!!simInfo}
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
        helpText={section?.ask?.help ?? ''}
        onChange={(v) => {
          setAskInput(v)
          setAskErr('')
        }}
        onClose={() => setAskOpen(false)}
        onSubmit={() => {
          if (!section?.ask) return
          const v = askInput.trim()
          if (!v || v === section.ask.value) {
            setCustomInputs((p) => {
              const next = { ...p }
              delete next[slide]
              return next
            })
            setSteps((p) => ({ ...p, [slide]: 0 }))
            setAskOpen(false)
            return
          }
          try {
            const parsed = parseSllQuestion(section.name, v)
            simulateLMachine({
              code: SLL_CODE,
              spec: SLL_SPEC,
              init: () => buildL('s', parsed.initial),
              ops: sllOps,
              row: () => [],
              input: parsed.input,
            })
            setCustomInputs((p) => ({ ...p, [slide]: v }))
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
