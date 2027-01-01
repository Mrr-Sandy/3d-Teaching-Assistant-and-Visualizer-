import { DemoHeader, useClassSlides } from '../../ClassSlides'
import { UnitBoard, sections, traceHint, type SourceLesson } from '../../UnitBoard'
import source from '../../board-data/13.json'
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

const DLL_SPEC: OpSpec = {
  begin: ['num'],
  after: ['num', 'num'],
  value: ['num'],
  show: [],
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

function parseDllQuestion(
  slideName: string,
  raw: string,
): { initial: number[]; input: string; defaultFn: string } {
  const trimmed = raw.trim()
  const [left, right] = trimmed.split('|').map((x) => x.trim())
  if (slideName === 'Insert') {
    if (right === undefined) throw new Error('Use "values | key newVal" (e.g. 10 30 | 10 20).')
    const initial = parseNums(left || 'empty')
    const pair = parseNums(right)
    if (pair.length !== 2) throw new Error('Give the key and new value (e.g. 10 20).')
    return { initial, input: `after ${pair[0]} ${pair[1]}`, defaultFn: 'insertAfter' }
  }
  if (right === undefined) throw new Error('Use "values | deletions" (e.g. 10 20 30 | 20 10 99).')
  const initial = parseNums(left || 'empty')
  const dels = parseNums(right)
  if (!dels.length) throw new Error('Give at least one value to delete.')
  return { initial, input: dels.map((v) => `value ${v}`).join(', '), defaultFn: 'deleteValue' }
}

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
    const parsed = parseDllQuestion(section.name, customInput)
    const sim = simulateLMachine({
      code: DLL_CODE,
      spec: DLL_SPEC,
      init: () => buildL('d', parsed.initial),
      ops: dllOps,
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

      <div key={slide} ref={boardNavigation} className="bt-body bt-stage">
        {!simInfo && (
          <UnitBoard
            source={lessonSource}
            slide={slide}
            step={step}
            lessonNo={13}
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
                code={DLL_CODE[(runNumFrame?.fn ?? defaultFn) as keyof typeof DLL_CODE]}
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
            const parsed = parseDllQuestion(section.name, v)
            simulateLMachine({
              code: DLL_CODE,
              spec: DLL_SPEC,
              init: () => buildL('d', parsed.initial),
              ops: dllOps,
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
