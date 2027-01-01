import { DemoHeader, useClassSlides } from '../../ClassSlides'
import { UnitBoard, sections, traceHint, type SourceLesson } from '../../UnitBoard'
import source from '../../board-data/11.json'
import { boardNavigation } from '../../../../../boardNavigation'
import { useEffect, useMemo, useState } from 'react'
import {
  AskModal,
  CodeBox,
  DemoFooter,
  FigLView,
  ProgramView,
  addN,
  chainL,
  cloneLState,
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

const TWH_SPEC: OpSpec = {
  begin: ['num'],
  end: ['num'],
  value: ['num'],
  show: [],
}

const V = (s: LState, t: string) => s.n[t].v

function initHeaderList(initial: number[] = []): LState {
  const s = newL('d', { head: null })
  const h = addN(s, 0, 0, { cls: 'y' })
  s.n[h].next = h
  s.n[h].prev = h
  s.ptr.head = h
  for (const val of initial) {
    const t = s.n[h].prev!
    const p = addN(s, val, chainL(s, h).length)
    s.n[p].prev = t
    s.n[p].next = h
    s.n[h].prev = p
    s.n[t].next = p
    s.n[h].v = Number(s.n[h].v) + 1
  }
  return cloneLState(s)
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
    f(
      'deleteValue',
      ['while', 'if (t == head)'],
      { while: 'stop', 'if (t == head)': 'false' },
      `This node has ${k}, so we stop here.`,
      '',
      'grn',
    )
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
      f(
        'display',
        ['*t = head->next', 'while', 'printf', 't = t->next'],
        { printf: V(s, t) },
        `Print ${V(s, t)}`,
        `Output: ${o.join(' ')}`,
        '',
      )
    }
    s.hl = {}
    s.tmp = {}
    f(
      'display',
      'while',
      { while: 't is head, stop' },
      'We are back at the header, so we stop.',
      `Output: ${o.join(' ') || 'nothing'}`,
      'grn',
    )
  },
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

function parseTwhQuestion(
  slideName: string,
  raw: string,
): { initial: number[]; input: string; defaultFn: string } {
  const trimmed = raw.trim()
  if (slideName === 'Insert') {
    const mapped = trimmed.replace(/\binsertBegin\b/g, 'begin').replace(/\binsertEnd\b/g, 'end')
    return { initial: [], input: mapped, defaultFn: 'insertAfter' }
  }
  const [left, right] = trimmed.split('|').map((x) => x.trim())
  if (right === undefined) throw new Error('Use "values | deletions" (e.g. 10 20 30 | 20 99).')
  const initial = parseNums(left || 'empty')
  const dels = parseNums(right)
  if (!dels.length) throw new Error('Give at least one value to delete.')
  return { initial, input: dels.map((v) => `value ${v}`).join(', '), defaultFn: 'deleteValue' }
}

export function TwoWayHeaderDemo({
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
    const parsed = parseTwhQuestion(section.name, customInput)
    const sim = simulateLMachine({
      code: TWH_CODE,
      spec: TWH_SPEC,
      init: () => initHeaderList(parsed.initial),
      ops: twhOps,
      row: (s, op, res) => {
        const items = chainL(s, s.ptr.head)
          .slice(1)
          .map((i) => V(s, i))
        return [
          `${op.raw}${res ? ` (${res})` : ''}`,
          String(s.n[s.ptr.head!].v),
          items.length ? items.join(' ') : 'empty',
        ]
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
  const defaultFn = simInfo?.defaultFn ?? 'insertAfter'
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
        : 'End of Two-way header list'

  return (
    <div
      className="bt-demo dq workshop"
      style={{ '--board-zoom': controls.boardZoom } as React.CSSProperties}
    >
      <DemoHeader
        title="Two-way header list"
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
            lessonNo={11}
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
                {runNumFrame ? runNumFrame.say : 'The list has only the header, so the count is 0.'}
              </div>
              <div className="bt-calc">{runNumFrame ? runNumFrame.calc || '\u00a0' : '\u00a0'}</div>
              <div className="bt-fl2">
                <div style={{ flex: '1 1 380px', display: 'flex', justifyContent: 'center' }}>
                  <FigLView
                    state={runNumFrame ? runNumFrame.state : simInfo.before}
                    head={(runNumFrame ? runNumFrame.state : simInfo.before).ptr.head}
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
                code={TWH_CODE[(runNumFrame?.fn ?? defaultFn) as keyof typeof TWH_CODE]}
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
            const parsed = parseTwhQuestion(section.name, v)
            simulateLMachine({
              code: TWH_CODE,
              spec: TWH_SPEC,
              init: () => initHeaderList(parsed.initial),
              ops: twhOps,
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
