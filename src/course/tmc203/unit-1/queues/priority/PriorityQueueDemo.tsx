import { DemoHeader, useClassSlides } from '../../ClassSlides'
import { UnitBoard, sections, traceHint, type SourceLesson } from '../../UnitBoard'
import source from '../../board-data/9.json'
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
  lineNo,
  newL,
  simulateLMachine,
  tidyL,
  type EmitFn,
  type LState,
  type OpSpec,
} from '../../../../../lessonPrimitives'

const lessonSource = source as unknown as SourceLesson
const SLIDES = sections(lessonSource)
const sequence = SLIDES.map((s, id) => ({ ...s, id }))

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

function parsePriorityQuestion(raw: string, isDelete: boolean): string {
  const trimmed = raw.trim()
  if (/^empty$/i.test(trimmed)) return isDelete ? 'delete' : ''
  if (/^(insert|delete)\b/i.test(trimmed)) return trimmed
  const tokens = trimmed.split(/[\s,]+/).filter(Boolean)
  if (!tokens.length || tokens.length > 4) {
    throw new Error('Enter up to four items like A3 B1 C2 D2, or type empty.')
  }
  const cmds = tokens.map((tok) => {
    const m = /^([A-Za-z])(\d+)$/.exec(tok)
    if (!m) throw new Error(`Invalid item "${tok}". Use a letter followed by priority (e.g. A3).`)
    return `insert ${m[1].toUpperCase()} ${m[2]}`
  })
  if (isDelete) {
    for (let i = 0; i <= tokens.length; i++) cmds.push('delete')
  }
  return cmds.join(', ')
}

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
  const section = lessonSource.slides[slide]
  const [steps, setSteps] = useState<Record<number, number>>({})
  const [autoPlay, setAutoPlay] = useState(false)
  const [copied, setCopied] = useState(false)

  const [customInputs, setCustomInputs] = useState<Record<number, string>>({})
  const [askOpen, setAskOpen] = useState(false)
  const [askInput, setAskInput] = useState('')
  const [askErr, setAskErr] = useState('')

  const customInput = customInputs[slide]
  const numSim = useMemo(() => {
    if (!customInput) return null
    const opsStr = parsePriorityQuestion(customInput, section?.name === 'Delete')
    if (!opsStr) return null
    return simulateLMachine({ ...pqMachineCfg, input: opsStr })
  }, [customInput, section?.name])

  const curMax = numSim ? numSim.frames.length : (SLIDES[slide]?.max ?? 0)
  const step = Math.min(steps[slide] ?? 0, curMax)

  useEffect(() => {
    if (!autoPlay || !numSim) return
    if (step >= curMax) {
      setAutoPlay(false)
      return
    }
    const id = setTimeout(() => {
      setSteps((p) => ({ ...p, [slide]: Math.min(curMax, (p[slide] ?? 0) + 1) }))
    }, 1800)
    return () => clearTimeout(id)
  }, [autoPlay, numSim, slide, step, curMax])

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

  const runNumFrame = numSim && step > 0 ? numSim.frames[step - 1] : null
  const runSeen = useMemo(() => {
    const set = new Set<number>()
    if (!numSim) return set
    const fn = runNumFrame?.fn ?? 'insert'
    numSim.frames.slice(0, step).forEach((fr) => {
      if (fr.fn === fn) fr.hot.forEach((l) => set.add(l))
    })
    return set
  }, [numSim, step, runNumFrame])

  const hintText =
    step < curMax
      ? traceHint(lessonSource, slide, step, numSim)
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

      <div key={slide} ref={boardNavigation} className="bt-body bt-stage">
        {!numSim && (
          <UnitBoard
            source={lessonSource}
            slide={slide}
            step={step}
            lessonNo={9}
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

        {numSim && (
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
                    setAskInput(customInput ?? section?.ask?.value ?? '')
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

        {section?.program !== undefined && (
          <ProgramView
            correction="Check malloc before writing to the new node. If allocation fails, insert returns without changing the queue."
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
        showAuto={!!numSim}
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
        helpText={section?.ask?.help ?? 'Allowed: A3 B1 C2 D2, or insert letter num, delete.'}
        onChange={(v) => {
          setAskInput(v)
          setAskErr('')
        }}
        onClose={() => setAskOpen(false)}
        onSubmit={() => {
          const v = askInput.trim()
          if (!v || v === section?.ask?.value) {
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
            const opsStr = parsePriorityQuestion(v, section?.name === 'Delete')
            if (opsStr) simulateLMachine({ ...pqMachineCfg, input: opsStr })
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
