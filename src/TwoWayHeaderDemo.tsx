import { TraceWorkshop, type Case } from './TraceWorkshop'
import { boardNavigation } from './boardNavigation'
import { useEffect, useMemo, useState } from 'react'
import {
  AskModal,
  CodeBox,
  DemoFooter,
  DemoHeader,
  ExamView,
  FigLView,
  ListFig,
  ProgramView,
  TableSlideView,
  TimeCodeView,
  TimeMathView,
  addN,
  chainL,
  cloneLState,
  lineNo,
  newL,
  parseOps,
  simulateLMachine,
  tidyL,
  type EmitFn,
  type LFrame,
  type LState,
  type OpSpec,
  type SlideMeta,
} from './lessonPrimitives'

const SLIDES: SlideMeta[] = [
  { n: 'Idea', max: 4 },
  { n: 'Numerical', max: 0 },
  { n: 'Play', max: 0 },
  { n: 'Types', max: 3 },
  { n: 'Time: code', max: 6 },
  { n: 'Time: math', max: 6 },
  { n: 'Program', max: 0 },
  { n: 'Exam', max: 2 },
]

const TWH_CODE = {
  decl: `struct node {
  int data;
  struct node *prev, *next;
};
struct node *head;`,
  create: `void create() {
  head = malloc(sizeof(struct node));
  if (!head) exit(EXIT_FAILURE);
  head->data = 0;
  head->prev = head;
  head->next = head;
}`,
  insertAfter: `void insertAfter(struct node *t, int x) {
  struct node *p;
  p = malloc(sizeof(struct node));
  if (!p) exit(EXIT_FAILURE);
  p->data = x;
  p->prev = t;
  p->next = t->next;
  t->next->prev = p;
  t->next = p;
  head->data = head->data + 1;
}`,
  deleteValue: `void deleteValue(int key) {
  struct node *t = head->next;
  while (t != head && t->data != key)
    t = t->next;
  if (t == head) {
    printf("Not found\\n");
    return;
  }
  t->prev->next = t->next;
  t->next->prev = t->prev;
  free(t);
  head->data = head->data - 1;
}`,
  display: `void display() {
  struct node *t = head->next;
  while (t != head) {
    printf("%d ", t->data);
    t = t->next;
  }
}`,
}

const FULL_PROG = `#include <stdio.h>
#include <stdlib.h>
${TWH_CODE.decl}
${TWH_CODE.create}
${TWH_CODE.insertAfter}
${TWH_CODE.deleteValue}
${TWH_CODE.display}
int main() {
  create();
  insertAfter(head, 20);
  insertAfter(head, 10);
  insertAfter(head->prev, 30);
  display();
  deleteValue(20);
  deleteValue(99);
  display();
  printf("count %d", head->data);
  return 0;
}`

const TWH_SPEC: OpSpec = {
  begin: ['num'],
  end: ['num'],
  value: ['num'],
  show: [],
}

const V = (s: LState, t: string) => s.n[t].v

function initHeaderList(): LState {
  const s = newL('d', { head: null })
  const h = addN(s, 0, 0, { cls: 'y' })
  s.n[h].next = h
  s.n[h].prev = h
  s.ptr.head = h
  return s
}

function insHeader(s: LState, t: string, x: number, f: EmitFn, w: string) {
  const q = s.n[t].next!
  const p = addN(s, x, chainL(s, s.ptr.head).indexOf(t))
  s.n[p].prev = t
  s.n[p].next = q
  s.tmp = { p, t }
  s.hl = { [p]: 'b' }
  s.lk = { [p]: ['prev', 'next'] }
  f(
    'insertAfter',
    ['malloc', 'p->data', 'p->prev', 'p->next'],
    { 'p->prev': s.n[t].ad, 'p->next': s.n[q].ad },
    `${w} Set prev and next of the new node.`,
    'These are links 1 and 2.',
    'red',
  )
  s.n[q].prev = p
  s.lk = { [q]: ['prev'] }
  f(
    'insertAfter',
    't->next->prev = p',
    { 't->next->prev = p': s.n[p].ad },
    `Link 3: ${q === s.ptr.head ? 'the header' : V(s, q)} now points back to the new node.`,
    'We do not check for NULL, because there is always a next node.',
    'red',
  )
  s.n[t].next = p
  s.lk = { [t]: ['next'] }
  s.hl = { [p]: 'g' }
  s.n[s.ptr.head!].v = Number(s.n[s.ptr.head!].v) + 1
  s.tmp = {}
  f(
    'insertAfter',
    ['t->next = p', 'head->data = head->data'],
    { 't->next = p': s.n[p].ad, 'head->data = head->data': s.n[s.ptr.head!].v },
    'Link 4 is done, and the count in the header goes up.',
    `count = ${s.n[s.ptr.head!].v}`,
    'grn',
  )
}

const twhOps: Record<string, (s: LState, args: (number | string)[], emit: EmitFn) => string | void> = {
  begin(s, [rawX], f) {
    tidyL(s)
    insHeader(s, s.ptr.head!, Number(rawX), f, 't is the header.')
  },
  end(s, [rawX], f) {
    tidyL(s)
    insHeader(s, s.n[s.ptr.head!].prev!, Number(rawX), f, 't is the last node, which is head->prev.')
  },
  value(s, [rawK], f) {
    const k = Number(rawK)
    tidyL(s)
    const h = s.ptr.head!
    let t = s.n[h].next!
    while (t !== h && V(s, t) !== k) {
      s.tmp = { t }
      s.hl = { [t]: 'b' }
      f(
        'deleteValue',
        ['*t = head->next', 'while', 't = t->next;'],
        { while: `${V(s, t)} != ${k}, true` },
        `This node has ${V(s, t)}, not ${k}. Go to the next node.`,
        '',
        '',
      )
      t = s.n[t].next!
    }
    s.tmp = { t }
    if (t === h) {
      f(
        'deleteValue',
        ['while', 'if (t == head)', 'printf', 'return'],
        { 'if (t == head)': 'true' },
        `We came back to the header, so ${k} is not in the list.`,
        '',
        'red',
      )
      s.tmp = {}
      return 'not found'
    }
    s.hl = { [t]: 'r' }
    f('deleteValue', ['while', 'if (t == head)'], { while: 'stop', 'if (t == head)': 'false' }, `This node has ${k}, so we stop here.`, '', 'grn')
    const a = s.n[t].prev!
    const b = s.n[t].next!
    s.lx[t] = chainL(s, h).indexOf(t)
    s.n[a].next = b
    s.n[b].prev = a
    s.lk = { [a]: ['next'], [b]: ['prev'] }
    f(
      'deleteValue',
      ['t->prev->next', 't->next->prev'],
      { 't->prev->next': s.n[b].ad, 't->next->prev': s.n[a].ad },
      'The nodes on both sides now point to each other.',
      'The same 2 lines work for the first, middle and last node.',
      'red',
    )
    s.lk = {}
    s.tmp = {}
    s.n[t].free = true
    s.n[h].v = Number(s.n[h].v) - 1
    f(
      'deleteValue',
      ['free', 'head->data = head->data'],
      { 'head->data = head->data': s.n[h].v },
      'Free the node, and the count in the header goes down.',
      `count = ${s.n[h].v}`,
      'grn',
    )
  },
  show(s, _a, f) {
    tidyL(s)
    const h = s.ptr.head!
    const o: (number | string)[] = []
    for (let t = s.n[h].next!; t !== h; t = s.n[t].next!) {
      o.push(V(s, t))
      s.tmp = { t }
      s.hl = { [t]: 'g' }
      f('display', ['*t = head->next', 'while', 'printf', 't = t->next'], { printf: V(s, t) }, `Print ${V(s, t)}`, `Output: ${o.join(' ')}`, '')
    }
    s.hl = {}
    s.tmp = {}
    f('display', 'while', { while: 't is head, stop' }, 'We are back at the header, so we stop.', `Output: ${o.join(' ') || 'nothing'}`, 'grn')
  },
}

const twhMachineCfg = {
  code: TWH_CODE,
  spec: TWH_SPEC,
  init: initHeaderList,
  ops: twhOps,
  row: (s: LState, op: { raw: string }, res?: string) => {
    const items = chainL(s, s.ptr.head).slice(1).map((i) => V(s, i))
    return [
      `${op.raw}${res ? ` (${res})` : ''}`,
      String(s.n[s.ptr.head!].v),
      items.length ? items.join(' ') : 'empty',
    ]
  },
}

const workshopCases: Case[] = [
  {
    label: 'Count or value?',
    input: 'end 10, end 20, value 2',
    question: 'H stores a count of 2. Will deleting 2 remove anything?',
    options: [
      ['Remove H', 'H stores metadata and stays in the list.'],
      ['No match', 'Right. Only 10 and 20 are data. Stop when t returns to H.'],
    ],
    correct: 1,
    teach:
      'Ask where the search begins. Compare the linear header in the 3D board, which ends at NULL.',
    exit: 'What if a data node also held 2?',
    reason: 'Remove that node. H stays and its count decreases.',
  },
  {
    label: 'First insertion',
    input: 'begin 8',
    question: 'In the empty ring, which node is on both sides of 8?',
    options: [
      ['NULL', 'Here the header links back to itself.'],
      ['H', 'Yes. H is both predecessor and successor.'],
    ],
    correct: 1,
    teach: 'Pause at link 3. Trace next and prev separately.',
    exit: 'How many nodes exist after this insert?',
    reason: 'Two allocated nodes, but only one data item.',
  },
  {
    label: 'Last removal',
    input: 'begin 5, value 5',
    question: 'What remains after removing the only item?',
    options: [
      ['H with two self-links', 'Yes. H remains and count returns to zero.'],
      ['No allocated nodes', 'The permanent header is still needed.'],
    ],
    correct: 0,
    teach: 'Draw the two self-links before running the code.',
    exit: 'Where does an empty linear header end?',
    reason: 'At NULL. This video uses a circular sentinel instead.',
  },
  {
    label: 'Read the list',
    input: 'end 5, end 9, show',
    question: 'Which values are printed?',
    options: [
      ['2, 5, 9', '2 is the header count.'],
      ['5, 9', 'Yes. Start after H and stop before revisiting H.'],
    ],
    correct: 1,
    teach: 'Ask why checking only for NULL would fail here.',
    exit: 'What is the time to list n items?',
    reason: 'Each item is visited once, so the time is linear.',
  },
]

export function TwoWayHeaderDemo({
  isFullscreen,
  onToggleFullscreen,
  onSwitchToClassic,
}: {
  isFullscreen: boolean
  onToggleFullscreen: () => void
  onSwitchToClassic: () => void
}) {
  const [slide, setSlide] = useState(-1)
  const [steps, setSteps] = useState<Record<number, number>>({})
  const [autoPlay, setAutoPlay] = useState(false)
  const [copied, setCopied] = useState(false)

  const [numStr, setNumStr] = useState('begin 20, begin 10, end 30, value 20, value 99')
  const [askOpen, setAskOpen] = useState(false)
  const [askInput, setAskInput] = useState('')
  const [askErr, setAskErr] = useState('')

  const [playVal, setPlayVal] = useState('25')
  const [playState, setPlayState] = useState<LState>(() => {
    const sim = simulateLMachine({ ...twhMachineCfg, input: 'end 10, end 20' })
    const last = cloneLState(sim.frames[sim.frames.length - 1].state)
    tidyL(last)
    return last
  })
  const [playQueue, setPlayQueue] = useState<LFrame[]>([])
  const [playCur, setPlayCur] = useState<LFrame | null>(null)

  const numSim = useMemo(() => simulateLMachine({ ...twhMachineCfg, input: numStr }), [numStr])
  const curMax = slide === 1 ? numSim.frames.length : (SLIDES[slide]?.max ?? 0)
  const step = Math.min(steps[slide] ?? 0, curMax)

  useEffect(() => {
    if (!autoPlay || slide !== 1) return
    if (step >= curMax) {
      setAutoPlay(false)
      return
    }
    const id = setTimeout(() => {
      setSteps((p) => ({ ...p, [1]: Math.min(curMax, (p[1] ?? 0) + 1) }))
    }, 1800)
    return () => clearTimeout(id)
  }, [autoPlay, slide, step, curMax])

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

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (askOpen) return
      if ((e.target as HTMLElement).closest('input,select,textarea,button')) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault()
        setAutoPlay(false)
        if (step < curMax) setSteps((p) => ({ ...p, [slide]: (p[slide] ?? 0) + 1 }))
        else if (slide < SLIDES.length - 1) setSlide((s) => s + 1)
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        setAutoPlay(false)
        if (step > 0) setSteps((p) => ({ ...p, [slide]: Math.max(0, (p[slide] ?? 0) - 1) }))
        else if (slide >= 0) setSlide((s) => s - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [askOpen, slide, step, curMax])

  const goNext = () => {
    if (step < curMax) setSteps((p) => ({ ...p, [slide]: (p[slide] ?? 0) + 1 }))
    else if (slide < SLIDES.length - 1) setSlide((s) => s + 1)
  }
  const goBack = () => {
    if (step > 0) setSteps((p) => ({ ...p, [slide]: Math.max(0, (p[slide] ?? 0) - 1) }))
    else if (slide >= 0) setSlide((s) => s - 1)
  }

  const triggerPlayOp = (cmd: string) => {
    if (playQueue.length) return
    const st = cloneLState(playState)
    tidyL(st)
    const parsed = parseOps(TWH_SPEC, cmd)[0]
    const out: LFrame[] = []
    twhOps[parsed.k](st, parsed.args, (fn, hot, note, say, calc = '', c = '') => {
      const hotArr = (Array.isArray(hot) ? hot : [hot]).map((h) => lineNo(TWH_CODE, fn, h))
      const noteMap: Record<number, string> = {}
      for (const [k, v] of Object.entries(note)) noteMap[lineNo(TWH_CODE, fn, k)] = String(v)
      out.push({ fn, hot: hotArr, note: noteMap, say, calc, c, log: 0, opIdx: 0, hint: '', state: cloneLState(st) })
    })
    if (!out.length) return
    const [first, ...rest] = out
    setPlayCur(first)
    setPlayState(first.state)
    setPlayQueue(rest)
  }

  const runNumFrame = slide === 1 && step > 0 ? numSim.frames[step - 1] : null
  const runSeen = useMemo(() => {
    const set = new Set<number>()
    if (slide !== 1) return set
    const fn = runNumFrame?.fn ?? 'insertAfter'
    numSim.frames.slice(0, step).forEach((fr) => {
      if (fr.fn === fn) fr.hot.forEach((l) => set.add(l))
    })
    return set
  }, [slide, step, numSim, runNumFrame])

  const hintText =
    step < curMax
      ? 'Tap Next for the next step.'
      : slide < SLIDES.length - 1
        ? `Next: ${SLIDES[slide + 1].n}`
        : 'End of Two-way header list'

  return (
    <div className="bt-demo dq workshop">
      <DemoHeader
        title="Two-way header list"
        slides={[{ n: 'Explore', max: 0 }, ...SLIDES]}
        slide={slide + 1}
        onSelectSlide={(idx) => {
          setAutoPlay(false)
          setSlide(idx - 1)
        }}
        viewLabel="Two-way header list view"
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
        onSwitchToClassic={onSwitchToClassic}
      />

      <div key={slide} ref={boardNavigation} className="bt-stage">
        {' '}
        {slide === -1 && <TraceWorkshop machine={twhMachineCfg} cases={workshopCases} />}
        {slide === 0 && (
          <div className="bt-grid">
            <div>
              <h2>What is a two-way header list?</h2>
              <div className="bt-points">
                <div className="bt-point in">
                  In a doubly linked list, the first and last nodes have NULL on one side. So insert and delete must
                  check for NULL every time.
                </div>
                <div className={`bt-point ${step >= 1 ? 'in' : ''}`}>
                  To avoid this, we add one extra node at the start, called the <b className="bt-red">header node</b>. It
                  does not store list data. We can keep the <b className="bt-blu">number of nodes</b> in it.
                </div>
                <div className={`bt-point ${step >= 2 ? 'in' : ''}`}>
                  In a <b className="bt-red">two-way header list</b>, the last node is also joined back to the header,
                  in both directions.
                </div>
                <div className={`bt-point ${step >= 3 ? 'in' : ''}`}>
                  Even when the list is empty, the header is there, and it points to itself. So head is never NULL.
                </div>
                <div className={`bt-point ${step >= 4 ? 'in' : ''}`}>
                  Now every data node has a node before it and a node after it. So{' '}
                  <b className="bt-grn">the same code works</b> for the first, middle and last node.
                </div>
              </div>
            </div>
            <div className="bt-figure">
              {step < 1 ? (
                <ListFig
                  kind="d"
                  nodes={[
                    { id: 'a', v: 10, ad: 3120, x: 0, next: 'b', prev: null },
                    { id: 'b', v: 20, ad: 1480, x: 1, next: null, prev: 'a' },
                  ]}
                  ptr={{ head: 'a' }}
                />
              ) : step === 3 ? (
                <ListFig
                  kind="d"
                  circ
                  nodes={[{ id: 'h', v: 0, ad: 2000, x: 0, next: 'h', prev: 'h', cls: 'y' }]}
                  ptr={{ head: 'h' }}
                />
              ) : (
                <ListFig
                  kind="d"
                  circ
                  nodes={[
                    { id: 'h', v: 2, ad: 2000, x: 0, next: 'a', prev: 'b', cls: 'y' },
                    { id: 'a', v: 10, ad: 3120, x: 1, next: 'b', prev: 'h' },
                    { id: 'b', v: 20, ad: 1480, x: 2, next: 'h', prev: 'a' },
                  ]}
                  ptr={{ head: 'h' }}
                />
              )}
            </div>
          </div>
        )}

        {slide === 1 && (
          <div className="bt-run-grid">
            <div className="bt-run-left">
              <div className="bt-qbar">
                <b>Do these:</b>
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
                    setAskInput(numStr)
                    setAskErr('')
                    setAskOpen(true)
                  }}
                >
                  Change question
                </button>
              </div>
              <div className={`bt-say ${runNumFrame?.c || ''}`}>
                {runNumFrame ? runNumFrame.say : 'The list has only the header, so the count is 0.'}
              </div>
              <div className="bt-calc">{runNumFrame ? runNumFrame.calc || '\u00a0' : '\u00a0'}</div>
              <div className="bt-fl2">
                <div style={{ flex: '1 1 380px', display: 'flex', justifyContent: 'center' }}>
                  <FigLView
                    state={runNumFrame ? runNumFrame.state : numSim.before}
                    head={(runNumFrame ? runNumFrame.state : numSim.before).ptr.head}
                    circ
                  />
                </div>
                <div className="bt-log">
                  <table className="bt-table">
                    <thead>
                      <tr>
                        <th>Step</th>
                        <th>Count in header</th>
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
                code={TWH_CODE[(runNumFrame?.fn ?? 'insertAfter') as keyof typeof TWH_CODE]}
                seen={runSeen}
                hot={runNumFrame?.hot ?? []}
                note={runNumFrame?.note ?? {}}
                fin={step === curMax}
              />
            </div>
          </div>
        )}

        {slide === 2 && (
          <div className="bt-run-grid">
            <div className="bt-run-left">
              <fieldset disabled={playQueue.length > 0} className="bt-play-bar" style={{ marginBottom: 12 }}>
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
                <button type="button" className="bt-btn" onClick={() => triggerPlayOp('value 20')}>
                  Delete 20
                </button>
                <button type="button" className="bt-btn" onClick={() => triggerPlayOp('show')}>
                  Show
                </button>
                <button
                  type="button"
                  className="bt-btn"
                  onClick={() => {
                    const picks = ['begin #', 'end #', 'value 20', 'show']
                    const pick = picks[Math.floor(Math.random() * picks.length)]
                    triggerPlayOp(pick.replace('#', String(10 + Math.floor(Math.random() * 89))))
                  }}
                >
                  Random
                </button>
              {! /^-?\d{1,3}$/.test(playVal.trim()) && <span role="alert">Enter a whole number from -999 to 999.</span>}</fieldset>
              <div className={`bt-say ${playCur?.c || ''}`}>
                {playCur ? playCur.say : 'Press a button and watch the code run.'}
              </div>
              <div className="bt-calc">{playCur ? playCur.calc || '\u00a0' : '\u00a0'}</div>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
                <FigLView state={playState} head={playState.ptr.head} circ />
              </div>
            </div>
            <div className="bt-run-right">
              <span className="bt-tag">C code, running</span>
              <CodeBox
                code={TWH_CODE[(playCur?.fn ?? 'insertAfter') as keyof typeof TWH_CODE]}
                seen={new Set()}
                hot={playCur?.hot ?? []}
                note={playCur?.note ?? {}}
                all
              />
            </div>
          </div>
        )}

        {slide === 3 && (
          <TableSlideView
            heading="Types of header lists"
            cols={['Type', 'What the last node stores', 'The list is empty when']}
            step={step}
            rows={[
              ['Grounded header list', 'NULL', <code>head-&gt;next == NULL</code>],
              ['Circular header list', 'address of the header', <code>head-&gt;next == head</code>],
              ['Two-way circular header list', 'next = header, and header->prev = last', <code>head-&gt;next == head</code>],
            ]}
            endNote={
              <>
                Books write <b className="bt-blu">START</b> for the address of the header,{' '}
                <b className="bt-blu">FORW</b> for next and <b className="bt-blu">BACK</b> for prev.
              </>
            }
          />
        )}

        {slide === 4 && (
          <TimeCodeView
            code={TWH_CODE.insertAfter}
            step={step}
            rows={[
              ['Insert at the beginning', 'We insert after the header.', 'O(1)'],
              ['Insert at the end', 'head->prev gives the last node.', 'O(1)'],
              ['Delete a known node', 'We change 2 addresses, with no NULL check.', 'O(1)'],
              ['Count the nodes', 'The header already stores the count.', 'O(1)'],
              ['Search or print', 'We visit all n nodes.', 'O(n)'],
              ['Space', 'There are n nodes and 1 header.', 'O(n)'],
            ]}
          />
        )}

        {slide === 5 && (
          <TimeMathView
            step={step}
            one="To search, we check one node and move to the next. Checking one node is constant work."
            many="After checking 1 node, n-1 nodes are left before we come back to the header."
            mean="So search takes O(n). Insert at both ends and counting the nodes take O(1)."
            space="There are n + 1 nodes. The extra 1 is constant, so space is O(n)."
          />
        )}

        {slide === 6 && (
          <ProgramView
            program={FULL_PROG}
            output="10 20 30 Not found 10 30 count 2"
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

        {slide === 7 && (
          <ExamView
            step={step}
            definition="A two-way header list is a doubly linked list that always has a special node, the header, at the beginning. In the circular form, the last node points to the header and the header points back to the last node."
            points={[
              'The header node does not store list data. It can store the number of nodes.',
              'The list is empty when head->next = head and head->prev = head.',
              'Insert after t: change 4 addresses. No NULL check is needed.',
              'Delete t: change 2 addresses. The same code works for every node.',
              'Insert at the end takes O(1), using head->prev.',
              'Uses: polynomials, text editors, memory management.',
            ]}
            questions={[
              'What is a header linked list? Explain its types.',
              'Write algorithms to insert and delete in a two-way circular header list.',
              'What are the advantages of a header node?',
              'Draw a two-way header list with 3 nodes and mark all links.',
              'How do we know that a header list is empty?',
            ]}
          />
        )}
      </div>

      <DemoFooter
        hint={hintText}
        canBack={!(slide === -1 && step === 0)}
        canNext={!(slide === SLIDES.length - 1 && step >= curMax)}
        showAuto={slide === 1}
        autoPlay={autoPlay}
        onToggleAuto={() => {
          if (autoPlay) setAutoPlay(false)
          else {
            if (step >= curMax) setSteps((p) => ({ ...p, [1]: 0 }))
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
        helpText="Allowed: begin num, end num, value num, show (max 12 steps)."
        onChange={(v) => {
          setAskInput(v)
          setAskErr('')
        }}
        onClose={() => setAskOpen(false)}
        onSubmit={() => {
          const v = askInput.trim()
          try {
            simulateLMachine({ ...twhMachineCfg, input: v })
            setNumStr(v)
            setSteps((p) => ({ ...p, [1]: 0 }))
            setAskOpen(false)
          } catch (err) {
            setAskErr(err instanceof Error ? err.message : 'Invalid input.')
          }
        }}
      />
    </div>
  )
}
