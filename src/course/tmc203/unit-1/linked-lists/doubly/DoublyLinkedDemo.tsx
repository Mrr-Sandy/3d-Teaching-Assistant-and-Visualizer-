import { DemoHeader, useClassSlides } from '../../ClassSlides'
import { ClassFilm } from '../../ClassFilm'
import { UnitBoard, lessonFrames, sections, traceHint } from '../../UnitBoard'
import source from '../../board-data/13.json'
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

const DLL_CODE = {
  decl: `struct node {
  int data;
  struct node *prev, *next;
};
struct node *head = NULL;`,
  insertBegin: `void insertBegin(int x) {
  struct node *p;
  p = malloc(sizeof(struct node));
  if (!p) exit(EXIT_FAILURE);
  p->data = x;
  p->prev = NULL;
  p->next = head;
  if (head != NULL) head->prev = p;
  head = p;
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
  p->prev = t;
  p->next = t->next;
  if (t->next != NULL) t->next->prev = p;
  t->next = p;
}`,
  deleteValue: `void deleteValue(int key) {
  struct node *t = head;
  while (t != NULL && t->data != key)
    t = t->next;
  if (t == NULL) {
    printf("Not found\\n");
    return;
  }
  if (t->prev != NULL) t->prev->next = t->next;
  else head = t->next;
  if (t->next != NULL) t->next->prev = t->prev;
  free(t);
}`,
  display: `void display() {
  struct node *t = head, *e = NULL;
  while (t != NULL) {
    printf("%d ", t->data);
    e = t;
    t = t->next;
  }
  while (e != NULL) {
    printf("%d ", e->data);
    e = e->prev;
  }
}`,
}

const FULL_PROG = `#include <stdio.h>
#include <stdlib.h>
${DLL_CODE.decl}
${DLL_CODE.insertBegin}
${DLL_CODE.insertAfter}
${DLL_CODE.deleteValue}
${DLL_CODE.display}
int main() {
  insertBegin(30); insertBegin(10);
  insertAfter(10, 20);
  display();
  deleteValue(20);
  deleteValue(10);
  deleteValue(99);
  display();
  return 0;
}`

const V = (s: LState, t: string) => s.n[t].v

function findDLL(s: LState, f: EmitFn, fn: string, k: number): string | null {
  let t = s.ptr.head
  while (t && V(s, t) !== k) {
    s.tmp = { t }
    s.hl = { [t]: 'b' }
    f(
      fn,
      ['while', 't = t->next;'],
      { while: `${V(s, t)} != ${k}, true` },
      `This node has ${V(s, t)}, not ${k}. Go to the next node.`,
      '',
      '',
    )
    t = s.n[t].next
  }
  s.tmp = { t }
  s.hl = t ? { [t]: 'b' } : {}
  f(
    fn,
    ['while', ...(t ? [] : ['if (t == NULL)', 'printf', 'return'])],
    { while: 'stop' },
    t ? `This node has ${k}, so we stop here.` : `${k} is not in the list.`,
    '',
    t ? 'grn' : 'red',
  )
  return t
}

const dllOps: Record<string, (s: LState, args: (number | string)[], emit: EmitFn) => string | void> = {
  begin(s, [rawX], f) {
    const x = Number(rawX)
    tidyL(s)
    const h = s.ptr.head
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
    s.n[p].prev = null
    s.n[p].next = h
    s.lk = { [p]: ['next'] }
    f(
      'insertBegin',
      ['p->prev = NULL', 'p->next = head'],
      { 'p->prev = NULL': 'no one before', 'p->next = head': adrL(s, h) },
      'Set prev and next of the new node.',
      `prev = NULL, next = ${adrL(s, h)}`,
      'red',
    )
    if (h) s.n[h].prev = p
    s.lk = h ? { [h]: ['prev'] } : {}
    f(
      'insertBegin',
      'if (head',
      { 'if (head': h ? s.n[p].ad : 'head is NULL, skip' },
      h
        ? 'The old first node now points back to the new node.'
        : 'The list was empty, so there is no old first node.',
      '',
      'red',
    )
    s.ptr.head = p
    s.lk = {}
    s.tmp = {}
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
  after(s, [rawK, rawX], f) {
    const k = Number(rawK)
    const x = Number(rawX)
    tidyL(s)
    const t = findDLL(s, f, 'insertAfter', k)
    if (!t) {
      s.tmp = {}
      return 'not found'
    }
    const q = s.n[t].next
    const p = addN(s, x, slotL(s, s.ptr.head, t))
    s.n[p].prev = t
    s.n[p].next = q
    s.tmp = { p, t }
    s.hl = { [p]: 'b' }
    s.lk = { [p]: ['prev', 'next'] }
    f(
      'insertAfter',
      ['malloc', 'p->data', 'p->prev = t', 'p->next = t->next'],
      { malloc: `p = ${s.n[p].ad}`, 'p->prev = t': s.n[t].ad, 'p->next = t->next': adrL(s, q) },
      'Links 1 and 2: set prev and next of the new node.',
      'The old list has not changed yet, so it is safe.',
      'red',
    )
    if (q) s.n[q].prev = p
    s.lk = q ? { [q]: ['prev'] } : {}
    f(
      'insertAfter',
      'if (t->next != NULL)',
      { 'if (t->next != NULL)': q ? s.n[p].ad : 'no next, skip' },
      q
        ? `Link 3: ${V(s, q)} now points back to the new node.`
        : 't was the last node, so link 3 is not needed.',
      '',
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
      `Link 4: ${V(s, t)} now points ahead to the new node.`,
      q ? 'Both neighbors now point to the new node.' : 'The new tail has no successor.',
      'grn',
    )
  },
  value(s, [rawK], f) {
    const k = Number(rawK)
    tidyL(s)
    const t = findDLL(s, f, 'deleteValue', k)
    if (!t) {
      s.tmp = {}
      return 'not found'
    }
    const a = s.n[t].prev
    const b = s.n[t].next
    const x = slotL(s, s.ptr.head, t)
    s.hl = { [t]: 'r' }
    if (a) s.n[a].next = b
    else s.ptr.head = b
    s.lx[t] = x
    s.lk = a ? { [a]: ['next'] } : {}
    f(
      'deleteValue',
      a ? 'if (t->prev' : 'else head',
      { [a ? 'if (t->prev' : 'else head']: adrL(s, b) },
      a
        ? `${V(s, a)} now points ahead to the node after ${k}.`
        : 'This was the first node, so head moves to the next node.',
      '',
      'red',
    )
    if (b) s.n[b].prev = a
    s.lk = b ? { [b]: ['prev'] } : {}
    f(
      'deleteValue',
      'if (t->next',
      { 'if (t->next': b ? adrL(s, a) : 'no next, skip' },
      b ? `${V(s, b)} now points back to the node before ${k}.` : 'There is no node after it.',
      'Check the surviving links before freeing the removed node.',
      'red',
    )
    s.lk = {}
    s.tmp = {}
    s.n[t].free = true
    f('deleteValue', 'free', {}, 'The node is out of the list, so free its memory.', '', 'grn')
  },
  show(s, _a, f) {
    tidyL(s)
    const o: (number | string)[] = []
    let e: string | null = null
    for (let t = s.ptr.head; t; t = s.n[t].next!) {
      o.push(V(s, t))
      e = t
      s.tmp = { t }
      s.hl = { [t]: 'g' }
      f(
        'display',
        ['while (t', 'printf', 'e = t', 't = t->next'],
        { printf: V(s, t) },
        `Forward: ${V(s, t)}`,
        `Output: ${o.join(' ')}`,
        'grn',
      )
    }
    for (; e; e = s.n[e].prev ?? null) {
      o.push(V(s, e))
      s.tmp = { e }
      s.hl = { [e]: 'b' }
      f(
        'display',
        ['while (e', 'printf~2', 'e = e->prev'],
        { 'printf~2': V(s, e) },
        `Backward: ${V(s, e)}`,
        `Output: ${o.join(' ')}`,
        'blu',
      )
    }
    s.tmp = {}
  },
}

const SLIDE_RUN_CONFIG: Record<
  number,
  { title: string; startMsg: string; spec: OpSpec; initial: number[]; defInput: string; help: string }
> = {
  1: {
    title: 'Insert:',
    startMsg: 'head = NULL, the list is empty.',
    spec: { begin: ['num'], after: ['num', 'num'] },
    initial: [],
    defInput: 'begin 30, begin 10, after 10 20',
    help: 'Allowed: begin num, after key num. "after 10 20" puts 20 after 10.',
  },
  2: {
    title: 'Delete:',
    startMsg: 'We start with 10, 20, 30.',
    spec: { value: ['num'], show: [] },
    initial: [10, 20, 30],
    defInput: 'value 20, value 10, value 99',
    help: 'Allowed: value num, show. The list starts as 10 20 30.',
  },
  3: {
    title: 'Print forward, then backward:',
    startMsg: 't goes ahead with next. e comes back with prev.',
    spec: { value: ['num'], show: [] },
    initial: [10, 20, 30],
    defInput: 'show',
    help: 'Allowed: show, value num.',
  },
}

const PLAY_SPEC: OpSpec = {
  begin: ['num'],
  after: ['num', 'num'],
  value: ['num'],
  show: [],
}

const workshopCases: Case[] = [
  {
    label: 'Repair both ways',
    input: 'after 10 15',
    question: 'After inserting 15, where must 20.prev lead?',
    options: [
      ['10', 'That would skip 15 on the way back.'],
      ['15', 'Exactly. Now 15.next and 20.prev agree.'],
      ['30', 'That follows the forward direction.'],
    ],
    correct: 1,
    teach: 'Pause before the successor changes. Ask a pair to trace 10 → 15 → 20 and back.',
    exit: 'What if we changed only the forward links?',
    reason: 'Forward traversal would look correct but backward traversal would skip 15.',
  },
  {
    label: 'Remove 20',
    input: 'value 20',
    question: 'Which nodes must become neighbors?',
    options: [
      ['10 and 30', 'Yes. Both links must bypass 20 before it is freed.'],
      ['10 and 20', 'Keeping 20 reachable would leave a dangling reference.'],
    ],
    correct: 0,
    teach: 'Trace each direction separately. Check the neighbor links before free.',
    exit: 'Does removing by value always take constant time?',
    reason: 'No. The search can take linear time. Rewiring known neighbors is constant time.',
  },
  {
    label: 'Remove head',
    input: 'value 10',
    question: 'What should the new head store in prev?',
    options: [
      ['NULL', 'Yes. A linear list has no predecessor before head.'],
      ['10', 'That would point to the removed node.'],
    ],
    correct: 0,
    teach: 'Compare this boundary with the circular header in Topic 13.',
    exit: 'What happens if only the head exists?',
    reason: 'Head becomes NULL. There is no successor to update.',
  },
  {
    label: 'Remove tail',
    input: 'value 30',
    question: '30 is last. After we remove it, what must 20.next store?',
    options: [
      ['The address of 10', 'That would take us back to the start. This list is linear.'],
      ['NULL', 'Yes. 20 becomes the last node. Its prev still leads to 10.'],
      ['The address of 30', 'After free, that address would lead to a removed node.'],
    ],
    correct: 1,
    teach: 'Stop at the second if. Is there a node after 30 whose prev we can change?',
    exit: 'Now insert 15 after 20. Which link of 15 remains NULL?',
    reason: '15 is now last. Its next is NULL and its prev holds the address of 20.',
  },
  {
    label: 'Walk back',
    input: 'show',
    question: 'Which link takes us from 30 back to 20?',
    options: [
      ['30.next', 'At the tail, next is NULL.'],
      ['30.prev', 'Yes. The backward walk starts from the last visited node.'],
    ],
    correct: 1,
    teach: 'Have two groups read the outputs for each direction.',
    exit: 'Why is 30 printed twice?',
    reason: 'It ends the first walk and starts the second. The data is stored once.',
  },
]

export function DoublyLinkedDemo({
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
  })
  const [askOpen, setAskOpen] = useState(false)
  const [askInput, setAskInput] = useState('')
  const [askErr, setAskErr] = useState('')

  const [playVal, setPlayVal] = useState('25')
  const [playState, setPlayState] = useState<LState>(() => buildL('d', [10, 20, 30]))
  const [playQueue, setPlayQueue] = useState<LFrame[]>([])
  const [playCur, setPlayCur] = useState<LFrame | null>(null)

  const runCfg = SLIDE_RUN_CONFIG[slide]
  const numSim = useMemo(() => {
    const cfg = SLIDE_RUN_CONFIG[slide]
    if (!cfg) return null
    const sim = simulateLMachine({
      code: DLL_CODE,
      spec: cfg.spec,
      init: () => buildL('d', cfg.initial),
      ops: dllOps,
      row: (s, op, res) => {
        const list = valsL(s, s.ptr.head)
        return [`${op.raw}${res ? ` (${res})` : ''}`, list.length ? list.join(' ') : 'empty']
      },
      input: numStrs[slide],
    })
    return { ...sim, frames: lessonFrames(source.slides[slide], numStrs[slide], sim.frames) }
  }, [slide, numStrs])

  const isRunSlide = slide >= 1 && slide <= 3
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
    dllOps[parsed.k](st, parsed.args, (fn, hot, note, say, calc = '', c = '') => {
      const hotArr = (Array.isArray(hot) ? hot : [hot]).map((h) => lineNo(DLL_CODE, fn, h))
      const noteMap: Record<number, string> = {}
      for (const [k, v] of Object.entries(note)) noteMap[lineNo(DLL_CODE, fn, k)] = String(v)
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
  const defaultFn = slide === 1 ? 'insertBegin' : slide === 2 ? 'deleteValue' : 'display'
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
        : 'End of Doubly linked list'

  return (
    <div
      className="bt-demo dq workshop"
      style={{ '--board-zoom': controls.boardZoom } as React.CSSProperties}
    >
      <DemoHeader
        title="Doubly linked list"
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
            topic={13}
            machine={{
              code: DLL_CODE,
              init: () => buildL('d', []),
              spec: PLAY_SPEC,
              ops: dllOps,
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
                code: DLL_CODE,
                spec: PLAY_SPEC,
                init: () => buildL('d', [10, 20, 30]),
                ops: dllOps,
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
                  code={DLL_CODE[(runNumFrame?.fn ?? defaultFn) as keyof typeof DLL_CODE]}
                  seen={runSeen}
                  hot={runNumFrame?.hot ?? []}
                  note={runNumFrame?.note ?? {}}
                  fin={step === curMax}
                />
              </div>
            </div>
          )}

          {slide === 4 && (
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
                  <button type="button" className="bt-btn" onClick={() => triggerPlayOp('value 20')}>
                    Delete 20
                  </button>
                  <button type="button" className="bt-btn" onClick={() => triggerPlayOp('show')}>
                    Show both ways
                  </button>
                  <button
                    type="button"
                    className="bt-btn"
                    onClick={() => {
                      const picks = ['begin #', 'value 20', 'show']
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
                  code={DLL_CODE[(playCur?.fn ?? 'insertBegin') as keyof typeof DLL_CODE]}
                  seen={new Set()}
                  hot={playCur?.hot ?? []}
                  note={playCur?.note ?? {}}
                  all
                />
              </div>
            </div>
          )}

          {slide === 8 && (
            <ProgramView
              correction="Check malloc before writing to the new node. If allocation fails, the program stops with EXIT_FAILURE."
              program={FULL_PROG}
              output="10 20 30 30 20 10 Not found 30 30"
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
              code: DLL_CODE,
              spec: runCfg.spec,
              init: () => buildL('d', runCfg.initial),
              ops: dllOps,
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
