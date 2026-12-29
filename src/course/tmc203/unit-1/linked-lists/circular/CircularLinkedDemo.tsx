import { DemoHeader, useClassSlides } from '../../ClassSlides'
import { ClassFilm } from '../../ClassFilm'
import { UnitBoard, lessonFrames, sections, traceHint } from '../../UnitBoard'
import source from '../../board-data/12.json'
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
  cloneLState,
  lineNo,
  newL,
  parseOps,
  simulateLMachine,
  tidyL,
  valsL,
  type EmitFn,
  type LFrame,
  type LState,
  type OpSpec,
} from '../../../../../lessonPrimitives'

const SLIDES = sections(source)
const sequence = lessonSequence(SLIDES)

const CLL_CODE = {
  decl: `struct node {
  int data;
  struct node *next;
};
struct node *last = NULL;`,
  insertBegin: `void insertBegin(int x) {
  struct node *p;
  p = malloc(sizeof(struct node));
  if (!p) exit(EXIT_FAILURE);
  p->data = x;
  if (last == NULL) {
    p->next = p;
    last = p;
    return;
  }
  p->next = last->next;
  last->next = p;
}`,
  insertEnd: `void insertEnd(int x) {
  insertBegin(x);
  last = last->next;
}`,
  deleteFirst: `void deleteFirst() {
  struct node *t;
  if (last == NULL) {
    printf("Empty\\n");
    return;
  }
  t = last->next;
  if (t == last)
    last = NULL;
  else
    last->next = t->next;
  free(t);
}`,
  display: `void display() {
  struct node *t;
  if (last == NULL) return;
  t = last->next;
  do {
    printf("%d ", t->data);
    t = t->next;
  } while (t != last->next);
}`,
}

const FULL_PROG = `#include <stdio.h>
#include <stdlib.h>
${CLL_CODE.decl}
${CLL_CODE.insertBegin}
${CLL_CODE.insertEnd}
${CLL_CODE.deleteFirst}
${CLL_CODE.display}
int main() {
  insertBegin(20); insertBegin(10);
  insertEnd(30);
  display();
  deleteFirst();
  display();
  deleteFirst(); deleteFirst(); deleteFirst();
  return 0;
}`

const CLL_SPEC: OpSpec = {
  begin: ['num'],
  end: ['num'],
  first: [],
  show: [],
}

const H = (s: LState) => (s.ptr.last ? s.n[s.ptr.last].next : null)
const V = (s: LState, t: string) => s.n[t].v

function begCLL(s: LState, x: number, f: EmitFn) {
  tidyL(s)
  const p = addN(s, x, 0)
  const L = s.ptr.last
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
  if (!L) {
    s.n[p].next = p
    s.ptr.last = p
    s.tmp = {}
    s.hl = { [p]: 'g' }
    f(
      'insertBegin',
      ['if (last', 'p->next = p', 'last = p', 'return'],
      { 'if (last': 'true', 'p->next = p': s.n[p].ad },
      'This is the only node, so it points to itself.',
      'last = p',
      'grn',
    )
    return p
  }
  s.n[p].next = s.n[L].next
  s.lk = { [p]: ['next'] }
  f(
    'insertBegin',
    ['if (last', 'p->next = last->next'],
    { 'if (last': 'false', 'p->next = last->next': adrL(s, s.n[L].next) },
    'The new node points to the first node.',
    `first = last->next = ${adrL(s, s.n[L].next)}`,
    'red',
  )
  s.n[L].next = p
  s.lk = { [L]: ['next'] }
  s.tmp = {}
  s.hl = { [p]: 'g' }
  f(
    'insertBegin',
    'last->next = p',
    { 'last->next = p': s.n[p].ad },
    'The last node now points to the new first node.',
    'The circle is closed again.',
    'grn',
  )
  return p
}

const cllOps: Record<string, (s: LState, args: (number | string)[], emit: EmitFn) => string | void> = {
  begin(s, [rawX], f) {
    begCLL(s, Number(rawX), f)
  },
  end(s, [rawX], f) {
    const was = s.ptr.last
    const p = begCLL(s, Number(rawX), f)
    s.lk = {}
    if (was) s.ptr.last = p
    s.hl = { [p]: 'g' }
    f(
      'insertEnd',
      ['insertBegin(x);', 'last = last->next'],
      { 'last = last->next': s.n[p].ad },
      'Move last to the new node, so it becomes the last node.',
      was
        ? 'In a circle, the place before the first node is also the place after the last node.'
        : 'There is only one node, so nothing changes.',
      'grn',
    )
  },
  first(s, _a, f) {
    tidyL(s)
    const L = s.ptr.last
    if (!L) {
      f(
        'deleteFirst',
        ['if (last', 'printf', 'return'],
        { 'if (last': 'true' },
        'The list is empty, so we stop.',
        '',
        'red',
      )
      return 'empty'
    }
    const t = s.n[L].next!
    s.tmp = { t }
    s.hl = { [t]: 'r' }
    f(
      'deleteFirst',
      ['if (last', 't = last->next'],
      { 'if (last': 'false', 't = last->next': s.n[t].ad },
      `The first node is last->next. It has ${V(s, t)}.`,
      '',
      'red',
    )
    if (t === L) {
      s.ptr.last = null
      f(
        'deleteFirst',
        ['if (t == last)', 'last = NULL'],
        { 'if (t == last)': 'true' },
        'This was the only node, so the list is empty now.',
        'last = NULL',
        'blu',
      )
    } else {
      s.n[L].next = s.n[t].next
      s.lk = { [L]: ['next'] }
      s.lx[t] = 0
      f(
        'deleteFirst',
        ['if (t == last)', 'else', 'last->next = t->next'],
        { 'if (t == last)': 'false', 'last->next = t->next': adrL(s, s.n[t].next) },
        'The last node now points to the second node.',
        `last->next = ${adrL(s, s.n[t].next)}`,
        'blu',
      )
    }
    s.lk = {}
    s.n[t].free = true
    s.tmp = {}
    f('deleteFirst', 'free', {}, 'The old node is out of the list, so free its memory.', '', 'grn')
  },
  show(s, _a, f) {
    tidyL(s)
    const h = H(s)
    const o: (number | string)[] = []
    if (!h) {
      f('display', 'if (last', { 'if (last': 'true' }, 'The list is empty, so we stop.', '', 'red')
      return
    }
    let t = h
    do {
      o.push(V(s, t))
      s.tmp = { t }
      s.hl = { [t]: 'g' }
      const n = s.n[t].next!
      f(
        'display',
        [...(t === h ? ['if (last', 't = last->next'] : []), 'do', 'printf'],
        { printf: `prints ${V(s, t)}`, while: n === h ? 'back to first, stop' : 'go on' },
        `Visit ${V(s, t)} at address ${s.n[t].ad}.`,
        `Output: ${o.join(' ')}`,
        n === h ? 'grn' : '',
      )
      t = n
      s.tmp = { t }
      s.hl = { [t]: 'b' }
      f(
        'display',
        ['t = t->next', 'while'],
        {},
        t === h
          ? 'Back at the starting address. Stop before printing twice.'
          : 'A different address means another node. Continue.',
        'Output: ' + o.join(' '),
      )
    } while (t !== h)
    s.tmp = {}
  },
}

const cllMachineCfg = {
  code: CLL_CODE,
  spec: CLL_SPEC,
  init: () => newL('s', { last: null }),
  ops: cllOps,
  row: (s: LState, op: { raw: string }, res?: string) => {
    const items = valsL(s, H(s))
    return [`${op.raw}${res ? ` (${res})` : ''}`, items.length ? items.join(' ') : 'empty']
  },
}

const workshopCases: Case[] = [
  {
    label: 'One lap',
    input: 'end 7, end 7, end 9, show',
    question: 'Two nodes hold 7. When does one lap end?',
    options: [
      ['At the next 7', 'Same data, different address. You would skip 9.'],
      ['At NULL', 'A nonempty ring has no final NULL link.'],
      ['At the first address', 'Yes. Visit both 7s and 9 before returning to the starting node.'],
    ],
    correct: 2,
    teach:
      'Pause on the second 7. Read t and last→next aloud. If we stopped on equal data, which two values would we miss?',
    exit: 'Would a one-node ring print anything?',
    reason: 'Yes. A do-while loop visits the node once before testing for a return.',
  },
  {
    label: 'First node',
    input: 'begin 8',
    question: 'Where does the first node point?',
    options: [
      ['To itself', 'Correct. One link closes the ring.'],
      ['NULL', 'That would make a linear list.'],
    ],
    correct: 0,
    teach: 'Draw one arrow and identify both first and last.',
    exit: 'Where is the first item if we only keep last?',
    reason: 'Follow last->next once.',
  },
  {
    label: 'Add at end',
    input: 'end 10, end 20, end 30',
    question: 'After adding 30 at the end, which value stays first?',
    options: [
      ['10', 'Correct. last advances to 30, whose next points to 10.'],
      ['30', 'The insertion joins the ring before the first node. Then last moves.'],
    ],
    correct: 0,
    teach: 'Stop before last advances. Compare beginning and end insertion.',
    exit: 'What does last point to before its final move?',
    reason: 'The old last node, 20.',
  },
  {
    label: 'Remove one',
    input: 'begin 6, first',
    question: 'What represents an empty ring after deleting 6?',
    options: [
      ['last = NULL', 'Yes. Clear last before freeing the only node.'],
      ['last points to 6', 'That would keep a pointer to freed memory.'],
    ],
    correct: 0,
    teach: 'Ask which comparison detects the only node.',
    exit: 'What happens on a second deletion?',
    reason: 'The NULL guard stops before reading a node.',
  },
]

export function CircularLinkedDemo({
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

  const [numStr, setNumStr] = useState('begin 20, begin 10, end 30, first, show')
  const [askOpen, setAskOpen] = useState(false)
  const [askInput, setAskInput] = useState('')
  const [askErr, setAskErr] = useState('')

  const [playVal, setPlayVal] = useState('25')
  const [playState, setPlayState] = useState<LState>(() => {
    const sim = simulateLMachine({ ...cllMachineCfg, input: 'end 10, end 20, end 30' })
    const last = cloneLState(sim.frames[sim.frames.length - 1].state)
    tidyL(last)
    return last
  })
  const [playQueue, setPlayQueue] = useState<LFrame[]>([])
  const [playCur, setPlayCur] = useState<LFrame | null>(null)

  const numSim = useMemo(() => {
    const sim = simulateLMachine({ ...cllMachineCfg, input: numStr })
    return {
      ...sim,
      frames: lessonFrames(
        source.slides[1],
        numStr,
        sim.frames,
        (frame) =>
          frame.fn === 'display' && frame.hot.includes(lineNo(CLL_CODE, 'display', 't = t->next')),
      ),
    }
  }, [numStr])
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
    const parsed = parseOps(CLL_SPEC, cmd)[0]
    const out: LFrame[] = []
    cllOps[parsed.k](st, parsed.args, (fn, hot, note, say, calc = '', c = '') => {
      const hotArr = (Array.isArray(hot) ? hot : [hot]).map((h) => lineNo(CLL_CODE, fn, h))
      const noteMap: Record<number, string> = {}
      for (const [k, v] of Object.entries(note)) noteMap[lineNo(CLL_CODE, fn, k)] = String(v)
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

  const runNumFrame = slide === 1 && step > 0 ? numSim.frames[step - 1] : null
  const runSeen = useMemo(() => {
    const set = new Set<number>()
    if (slide !== 1) return set
    const fn = runNumFrame?.fn ?? 'insertBegin'
    numSim.frames.slice(0, step).forEach((fr) => {
      if (fr.fn === fn) fr.hot.forEach((l) => set.add(l))
    })
    return set
  }, [slide, step, numSim, runNumFrame])

  const hintText =
    step < curMax
      ? traceHint(source, slide, step, numSim)
      : page < sequence.length - 1
        ? `Next: ${sequence[page + 1].n}`
        : 'End of Circular linked list'

  return (
    <div
      className="bt-demo dq workshop"
      style={{ '--board-zoom': controls.boardZoom } as React.CSSProperties}
    >
      <DemoHeader
        title="Circular linked list"
        slides={sequence}
        slide={page}
        onSelectSlide={controls.select}
        controls={controls.shutter}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
      />

      {controls.showVideo ? (
        <div className="bt-body">
          <ClassFilm source={source} slide={slide} topic={12} machine={cllMachineCfg} />
        </div>
      ) : (
        <div key={slide < 0 ? 'workshop' : slide} ref={boardNavigation} className="bt-body bt-stage">
          {slide < 0 && (
            <TraceWorkshop
              video={slide === VIDEO}
              onExplore={() => setPage(sequence.findIndex((s) => s.id === EXPLORE))}
              machine={cllMachineCfg}
              cases={workshopCases}
            />
          )}
          <UnitBoard source={source} slide={slide} step={step} />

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
                  {runNumFrame ? runNumFrame.say : 'last = NULL, the list is empty.'}
                </div>
                <div className="bt-calc">{runNumFrame ? runNumFrame.calc || '\u00a0' : '\u00a0'}</div>
                <div className="bt-fl2">
                  <div style={{ flex: '1 1 360px', display: 'flex', justifyContent: 'center' }}>
                    <FigLView
                      state={runNumFrame ? runNumFrame.state : numSim.before}
                      head={H(runNumFrame ? runNumFrame.state : numSim.before)}
                      circ
                    />
                  </div>
                  <div className="bt-log">
                    <table className="bt-table">
                      <thead>
                        <tr>
                          <th>Step</th>
                          <th>List from first to last</th>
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
                  code={CLL_CODE[(runNumFrame?.fn ?? 'insertBegin') as keyof typeof CLL_CODE]}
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
                  <button
                    type="button"
                    className="bt-btn"
                    onClick={() => {
                      const picks = ['begin #', 'end #', 'first', 'show']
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
                  <FigLView state={playState} head={H(playState)} circ />
                </div>
              </div>
              <div className="bt-run-right">
                <span className="bt-tag">C code, running</span>
                <CodeBox
                  code={CLL_CODE[(playCur?.fn ?? 'insertBegin') as keyof typeof CLL_CODE]}
                  seen={new Set()}
                  hot={playCur?.hot ?? []}
                  note={playCur?.note ?? {}}
                  all
                />
              </div>
            </div>
          )}

          {slide === 5 && (
            <ProgramView
              correction="Check malloc before writing to the new node. If allocation fails, the program stops with EXIT_FAILURE."
              program={FULL_PROG}
              output="10 20 30 20 30 Empty"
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
        helpText="Allowed: begin num, end num, first, show (max 12 steps)."
        onChange={(v) => {
          setAskInput(v)
          setAskErr('')
        }}
        onClose={() => setAskOpen(false)}
        onSubmit={() => {
          const v = askInput.trim()
          try {
            simulateLMachine({ ...cllMachineCfg, input: v })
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
