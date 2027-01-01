import { DemoHeader, useClassSlides } from '../../ClassSlides'
import { UnitBoard, sections, traceHint, type SourceLesson } from '../../UnitBoard'
import source from '../../board-data/12.json'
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
  newL,
  simulateLMachine,
  tidyL,
  valsL,
  type EmitFn,
  type LState,
  type OpSpec,
} from '../../../../../lessonPrimitives'

const lessonSource = source as unknown as SourceLesson
const SLIDES = sections(lessonSource)
const sequence = SLIDES.map((s, id) => ({ ...s, id }))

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

function initCircularList(initial: number[]): LState {
  const s = newL('s', { last: null })
  let prev: string | null = null
  let first: string | null = null
  initial.forEach((val, idx) => {
    const p = addN(s, val, idx)
    if (!first) first = p
    if (prev) s.n[prev].next = p
    prev = p
  })
  if (prev && first) {
    s.n[prev].next = first
    s.ptr.last = prev
  }
  return s
}

function parseNums(text: string): number[] {
  if (/^empty$/i.test(text.trim())) return []
  const parts = text.trim().split(/[\s,]+/).filter(Boolean)
  const nums = parts.map((p) => {
    if (!/^-?\d+$/.test(p)) throw new Error(`Invalid number "${p}".`)
    return Number(p)
  })
  if (nums.length > 5) throw new Error('Use up to 5 values.')
  return nums
}

function parseCllQuestion(
  slideName: string,
  raw: string,
): { initial: number[]; input: string; defaultFn: string } {
  const trimmed = raw.trim()
  if (slideName === 'Insert') {
    const mapped = trimmed.replace(/\binsertBegin\b/g, 'begin').replace(/\binsertEnd\b/g, 'end')
    return { initial: [], input: mapped, defaultFn: 'insertBegin' }
  }
  const [left, right] = trimmed.split('|').map((x) => x.trim())
  if (right === undefined) {
    throw new Error('Use "values | operations" (e.g. 10 20 30 | deleteFirst, display).')
  }
  const initial = parseNums(left || 'empty')
  const mapped = right.replace(/\bdeleteFirst\b/g, 'first').replace(/\bdisplay\b/g, 'show')
  return { initial, input: mapped, defaultFn: 'deleteFirst' }
}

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
    const parsed = parseCllQuestion(section.name, customInput)
    const sim = simulateLMachine({
      code: CLL_CODE,
      spec: CLL_SPEC,
      init: () => initCircularList(parsed.initial),
      ops: cllOps,
      row: (s, op, res) => {
        const items = valsL(s, H(s))
        return [`${op.raw}${res ? ` (${res})` : ''}`, items.length ? items.join(' ') : 'empty']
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

      <div key={slide} ref={boardNavigation} className="bt-body bt-stage">
        {!simInfo && (
          <UnitBoard
            source={lessonSource}
            slide={slide}
            step={step}
            lessonNo={12}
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
                <b>Do these:</b>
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
                {runNumFrame ? runNumFrame.say : 'last = NULL, the list is empty.'}
              </div>
              <div className="bt-calc">{runNumFrame ? runNumFrame.calc || '\u00a0' : '\u00a0'}</div>
              <div className="bt-fl2">
                <div style={{ flex: '1 1 360px', display: 'flex', justifyContent: 'center' }}>
                  <FigLView
                    state={runNumFrame ? runNumFrame.state : simInfo.before}
                    head={H(runNumFrame ? runNumFrame.state : simInfo.before)}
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
                code={CLL_CODE[(runNumFrame?.fn ?? defaultFn) as keyof typeof CLL_CODE]}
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
            const parsed = parseCllQuestion(section.name, v)
            simulateLMachine({
              code: CLL_CODE,
              spec: CLL_SPEC,
              init: () => initCircularList(parsed.initial),
              ops: cllOps,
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
