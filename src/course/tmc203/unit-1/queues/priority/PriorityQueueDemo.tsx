import { DemoHeader, useClassSlides } from '../../ClassSlides'
import { ClassFilm } from '../../ClassFilm'
import { UnitBoard, lessonFrames, sections, traceHint } from '../../UnitBoard'
import source from '../../board-data/9.json'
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
} from '../../../../../lessonPrimitives'

const SLIDES = sections(source)
const sequence = lessonSequence(SLIDES)

const PQ_CODE = {
  decl: `struct node {
  char data;
  int pr;
  struct node *next;
};
struct node *front = NULL;`,
  insert: `void insert(char x, int pr) {
  struct node *t = front, *p;
  p = malloc(sizeof(struct node));
  if (!p) return;
  p->data = x; p->pr = pr;
  if (front == NULL || pr < front->pr) {
    p->next = front;
    front = p;
    return;
  }
  while (t->next != NULL && t->next->pr <= pr)
    t = t->next;
  p->next = t->next;
  t->next = p;
}`,
  del: `char del() {
  struct node *p = front;
  char x;
  if (front == NULL) {
    printf("Underflow\\n");
    return '-';
  }
  x = p->data;
  front = front->next;
  free(p);
  return x;
}`,
}

const FULL_PROG = `#include <stdio.h>
#include <stdlib.h>
${PQ_CODE.decl}
${PQ_CODE.insert}
${PQ_CODE.del}
int main() {
  insert('A', 3); insert('B', 1);
  insert('C', 2); insert('D', 2);
  printf("%c ", del());
  printf("%c ", del());
  printf("%c ", del());
  printf("%c", del());
  return 0;
}`

const PQ_SPEC: OpSpec = {
  insert: ['letter', 'num'],
  delete: [],
}

const pqOps: Record<string, (s: LState, args: (number | string)[], emit: EmitFn) => string | void> = {
  insert(s, [rawX, rawPr], f) {
    const x = String(rawX)
    const pr = Number(rawPr)
    tidyL(s)
    const P = s.ptr
    const p = addN(s, x, 0, { pr })
    s.tmp = { p }
    s.hl = { [p]: 'b' }
    f(
      'insert',
      ['malloc', 'p->data = x'],
      { malloc: `p = ${s.n[p].ad}`, 'p->data = x': `${x}, ${pr}` },
      `Make a new node for ${x} with priority ${pr}.`,
      'A smaller number means a higher priority.',
      'blu',
    )
    const F = P.front
    if (!F || pr < (s.n[F].pr ?? 0)) {
      s.n[p].next = F
      f(
        'insert',
        ['if (front', 'p->next = front'],
        {
          'if (front': F ? `${pr} < ${s.n[F].pr}, true` : 'empty, true',
          'p->next = front': adrL(s, F),
        },
        F
          ? `${x} has the highest priority, so it goes first.`
          : 'The queue is empty, so it goes first.',
        '',
        'red',
      )
      P.front = p
      s.tmp = {}
      s.hl = { [p]: 'g' }
      f(
        'insert',
        ['front = p', 'return~2'],
        { 'front = p': s.n[p].ad },
        'Now front stores the address of the new node.',
        '',
        'grn',
      )
      return
    }
    let t = F
    s.tmp = { p, t }
    f(
      'insert',
      ['*t = front', 'if (front'],
      { 'if (front': `${pr} < ${s.n[F].pr}, false` },
      `${x} cannot go before ${s.n[F].v}, so find its place.`,
      't starts from the front node.',
      '',
    )
    for (;;) {
      const q = s.n[t].next
      const go = q && (s.n[q].pr ?? 0) <= pr
      if (!go) {
        f(
          'insert',
          'while',
          { while: q ? `${s.n[q].pr} <= ${pr}, stop` : 'next is NULL, stop' },
          `Stop at ${s.n[t].v}. The new node goes after it.`,
          q
            ? `The next node ${s.n[q].v} has a lower priority (${s.n[q].pr}).`
            : 'There is no node after this.',
          'blu',
        )
        break
      }
      const qv = s.n[q]
      t = q
      s.tmp = { p, t }
      s.lx[p] = chainL(s, F).indexOf(t)
      f(
        'insert',
        ['while', 't = t->next'],
        { while: `${qv.pr} <= ${pr}, go on` },
        `${qv.v} stays before ${x}, so t moves to ${qv.v}.`,
        qv.pr === pr
          ? `The priority is the same, and ${qv.v} came first.`
          : `${qv.pr} is a higher priority than ${pr}.`,
        '',
      )
    }
    s.n[p].next = s.n[t].next
    s.lk = { [p]: ['next'] }
    f(
      'insert',
      'p->next = t->next',
      { 'p->next = t->next': adrL(s, s.n[t].next) },
      'First, the new node points to the next node.',
      '',
      'red',
    )
    s.n[t].next = p
    s.lk = { [t]: ['next'] }
    s.hl = { [p]: 'g' }
    f(
      'insert',
      't->next = p',
      { 't->next = p': s.n[p].ad },
      'Then t points to the new node.',
      '',
      'grn',
    )
  },
  delete(s, _a, f) {
    tidyL(s)
    const t = s.ptr.front
    f(
      'del',
      'if (front',
      { 'if (front': !t },
      t
        ? 'First check: is the queue empty? No.'
        : 'front is NULL, so the queue is empty. This is underflow.',
      '',
      t ? '' : 'red',
    )
    if (!t) {
      f('del', ['printf', "return '-'"], {}, 'There is nothing to remove, so we stop.', '', 'red')
      return 'underflow'
    }
    const x = s.n[t].v
    s.tmp = { p: t }
    s.hl = { [t]: 'r' }
    f(
      'del',
      ['*p = front', 'x = p->data'],
      { 'x = p->data': x },
      `The first node has the highest priority. It is ${x}.`,
      'The list is already in order, so we do not search.',
      'red',
    )
    s.ptr.front = s.n[t].next
    f('del', 'front = front->next', {}, 'Advance front. Keep p until the old node is freed.')
    s.n[t].free = true
    s.lx[t] = 0
    s.tmp = {}
    f(
      'del',
      ['free', 'return x'],
      { 'return x': x },
      'Free the old node and return the saved value.',
      '',
      'grn',
    )
    return `gives ${x}`
  },
}

const pqMachineCfg = {
  code: PQ_CODE,
  spec: PQ_SPEC,
  init: () => newL('p', { front: null }),
  ops: pqOps,
  row: (s: LState, op: { raw: string }, res?: string) => {
    const items = chainL(s, s.ptr.front).map((i) => `${s.n[i].v}${s.n[i].pr}`)
    return [`${op.raw}${res ? ` (${res})` : ''}`, items.length ? items.join(' ') : 'empty']
  },
}

const workshopCases: Case[] = [
  {
    label: 'Equal ranks',
    input: 'insert A 3, insert B 1, insert C 2, insert D 2',
    question: 'C came first. D also has rank 2. Where will D go?',
    options: [
      ['Before B', 'Rank 1 outranks rank 2 here.'],
      ['Before C', 'C arrived earlier. Check the equality in the loop.'],
      ['After C', 'Yes. The loop passes C on equality and stops before A.'],
    ],
    correct: 2,
    teach:
      'Cover the letters and read the ranks. Now uncover C and D. Which part of <= lets C keep its place?',
    exit: 'What if the loop used < instead?',
    reason: 'D would go before C in this example. Ties would lose their arrival order.',
  },
  {
    label: 'Urgent arrival',
    input: 'insert A 3, insert B 2, insert C 1',
    question: 'Which job becomes front?',
    options: [
      ['A', 'A arrived first but has rank 3.'],
      ['C', 'Correct. Rank 1 wins before the scan begins.'],
    ],
    correct: 1,
    teach: 'Contrast arrival order with service order.',
    exit: 'Could a rank 3 job wait indefinitely?',
    reason: 'Yes, if higher-ranked jobs keep arriving before each removal.',
  },
  {
    label: 'Serve one',
    input: 'insert B 1, insert C 2, insert D 2, delete',
    question: 'After serving B, which job is next?',
    options: [
      ['D', 'D joined after C.'],
      ['C', 'Yes. Only front moves. The list was already ordered.'],
    ],
    correct: 1,
    teach: 'Ask students to count comparisons during deletion.',
    exit: 'Where is the linear work?',
    reason: 'An insert may scan the entire list. Removing front takes constant time.',
  },
  {
    label: 'Empty queue',
    input: 'delete',
    question: 'What can we read when front is NULL?',
    options: [
      ['Nothing', 'Correct. Stop before dereferencing front.'],
      ['The last job', 'A removed node is no longer available.'],
    ],
    correct: 0,
    teach: 'Ask which check prevents an invalid read.',
    exit: 'Could rank zero be valid?',
    reason: 'Yes. Emptiness is tested with front, independently of rank.',
  },
]

export function PriorityQueueDemo({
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

  const [numStr, setNumStr] = useState('insert A 3, insert B 1, insert C 2, insert D 2, delete, delete')
  const [askOpen, setAskOpen] = useState(false)
  const [askInput, setAskInput] = useState('')
  const [askErr, setAskErr] = useState('')

  const [playState, setPlayState] = useState<LState>(() => {
    const sim = simulateLMachine({ ...pqMachineCfg, input: 'insert A 3, insert B 1' })
    const last = cloneLState(sim.frames[sim.frames.length - 1].state)
    tidyL(last)
    return last
  })
  const [playQueue, setPlayQueue] = useState<LFrame[]>([])
  const [playCur, setPlayCur] = useState<LFrame | null>(null)

  const numSim = useMemo(() => {
    const sim = simulateLMachine({ ...pqMachineCfg, input: numStr })
    return {
      ...sim,
      frames: lessonFrames(
        source.slides[2],
        numStr,
        sim.frames,
        (frame, previous) =>
          frame.fn === 'del' && previous.hot.includes(lineNo(PQ_CODE, 'del', 'front = front->next')),
      ),
    }
  }, [numStr])
  const curMax = slide === 2 ? numSim.frames.length : (SLIDES[slide]?.max ?? 0)
  const step = Math.min(steps[slide] ?? 0, curMax)

  useEffect(() => {
    if (!autoPlay || slide !== 2) return
    if (step >= curMax) {
      setAutoPlay(false)
      return
    }
    const id = setTimeout(() => {
      setSteps((p) => ({ ...p, [2]: Math.min(curMax, (p[2] ?? 0) + 1) }))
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
    const parsed = parseOps(PQ_SPEC, cmd)[0]
    const out: LFrame[] = []
    pqOps[parsed.k](st, parsed.args, (fn, hot, note, say, calc = '', c = '') => {
      const hotArr = (Array.isArray(hot) ? hot : [hot]).map((h) => lineNo(PQ_CODE, fn, h))
      const noteMap: Record<number, string> = {}
      for (const [k, v] of Object.entries(note)) noteMap[lineNo(PQ_CODE, fn, k)] = String(v)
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

  const runNumFrame = slide === 2 && step > 0 ? numSim.frames[step - 1] : null
  const runSeen = useMemo(() => {
    const set = new Set<number>()
    if (slide !== 2) return set
    const fn = runNumFrame?.fn ?? 'insert'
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
        : 'End of Priority queue'

  return (
    <div
      className="bt-demo dq workshop"
      style={{ '--board-zoom': controls.boardZoom } as React.CSSProperties}
    >
      <DemoHeader
        title="Priority Queue"
        slides={sequence}
        slide={page}
        onSelectSlide={controls.select}
        controls={controls.shutter}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
      />

      {controls.showVideo ? (
        <div className="bt-body">
          <ClassFilm source={source} slide={slide} topic={9} machine={pqMachineCfg} />
        </div>
      ) : (
        <div key={slide < 0 ? 'workshop' : slide} ref={boardNavigation} className="bt-body bt-stage">
          {slide < 0 && (
            <TraceWorkshop
              video={slide === VIDEO}
              onExplore={() => setPage(sequence.findIndex((s) => s.id === EXPLORE))}
              machine={pqMachineCfg}
              cases={workshopCases}
            />
          )}
          <UnitBoard source={source} slide={slide} step={step} />

          {slide === 2 && (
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
                  {runNumFrame ? runNumFrame.say : 'Write: insert letter priority.'}
                </div>
                <div className="bt-calc">{runNumFrame ? runNumFrame.calc || '\u00a0' : '\u00a0'}</div>
                <div className="bt-fl2">
                  <div style={{ flex: '1 1 360px', display: 'flex', justifyContent: 'center' }}>
                    <FigLView
                      state={runNumFrame ? runNumFrame.state : numSim.before}
                      head={(runNumFrame ? runNumFrame.state : numSim.before).ptr.front}
                    />
                  </div>
                  <div className="bt-log">
                    <table className="bt-table">
                      <thead>
                        <tr>
                          <th>Step</th>
                          <th>Queue, front first</th>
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
                  code={PQ_CODE[runNumFrame?.fn as keyof typeof PQ_CODE] ?? PQ_CODE.insert}
                  seen={runSeen}
                  hot={runNumFrame?.hot ?? []}
                  note={runNumFrame?.note ?? {}}
                  fin={step === curMax}
                />
              </div>
            </div>
          )}

          {slide === 3 && (
            <div className="bt-run-grid">
              <div className="bt-run-left">
                <fieldset
                  disabled={playQueue.length > 0}
                  className="bt-play-bar"
                  style={{ marginBottom: 12 }}
                >
                  <button type="button" className="bt-btn" onClick={() => triggerPlayOp('insert X 1')}>
                    Insert, priority 1
                  </button>
                  <button type="button" className="bt-btn" onClick={() => triggerPlayOp('insert Y 2')}>
                    Priority 2
                  </button>
                  <button type="button" className="bt-btn" onClick={() => triggerPlayOp('insert Z 3')}>
                    Priority 3
                  </button>
                  <button type="button" className="bt-btn" onClick={() => triggerPlayOp('delete')}>
                    Delete
                  </button>
                  <button
                    type="button"
                    className="bt-btn"
                    onClick={() => {
                      const picks = ['insert X 1', 'insert Y 2', 'insert Z 3', 'delete']
                      triggerPlayOp(picks[Math.floor(Math.random() * picks.length)])
                    }}
                  >
                    Random
                  </button>
                </fieldset>
                <div className={`bt-say ${playCur?.c || ''}`}>
                  {playCur ? playCur.say : 'Press a button and watch the code run.'}
                </div>
                <div className="bt-calc">{playCur ? playCur.calc || '\u00a0' : '\u00a0'}</div>
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
                  <FigLView state={playState} head={playState.ptr.front} />
                </div>
              </div>
              <div className="bt-run-right">
                <span className="bt-tag">C code, running</span>
                <CodeBox
                  code={PQ_CODE[playCur?.fn as keyof typeof PQ_CODE] ?? PQ_CODE.insert}
                  seen={new Set()}
                  hot={playCur?.hot ?? []}
                  note={playCur?.note ?? {}}
                  all
                />
              </div>
            </div>
          )}

          {slide === 6 && (
            <ProgramView
              correction="Check malloc before writing to the new node. If allocation fails, insert returns without changing the queue."
              program={FULL_PROG}
              output="B C D A"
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
        showAuto={slide === 2}
        autoPlay={autoPlay}
        onToggleAuto={() => {
          if (autoPlay) setAutoPlay(false)
          else {
            if (step >= curMax) setSteps((p) => ({ ...p, [2]: 0 }))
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
        helpText="Allowed: insert letter num, delete (max 12 steps)."
        onChange={(v) => {
          setAskInput(v)
          setAskErr('')
        }}
        onClose={() => setAskOpen(false)}
        onSubmit={() => {
          const v = askInput.trim()
          try {
            simulateLMachine({ ...pqMachineCfg, input: v })
            setNumStr(v)
            setSteps((p) => ({ ...p, [2]: 0 }))
            setAskOpen(false)
          } catch (err) {
            setAskErr(err instanceof Error ? err.message : 'Invalid input.')
          }
        }}
      />
    </div>
  )
}
