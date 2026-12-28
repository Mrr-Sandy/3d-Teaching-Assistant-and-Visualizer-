import { boardNavigation } from './boardNavigation'
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { DemoControlsShutter, type DemoControlProps } from './DemoControlsShutter'
import { ExprIdeaExplainerVideo } from './ExprIdeaExplainerVideo'
import { ExprPriorityExplainerVideo } from './ExprPriorityExplainerVideo'
import { ExprTimeCodeExplainerVideo } from './ExprTimeCodeExplainerVideo'
import { ExprProgramExplainerVideo } from './ExprProgramExplainerVideo'
import { ExprProgram2ExplainerVideo } from './ExprProgram2ExplainerVideo'
import './basicTerminologyDemo.css'

const SLIDES = [
  { n: 'Idea', max: 4 },
  { n: 'Priority', max: 0 },
  { n: 'By hand', max: 4 },
  { n: 'To postfix', max: 0 },
  { n: 'To prefix', max: 0 },
  { n: 'Solve postfix', max: 0 },
  { n: 'Solve prefix', max: 0 },
  { n: 'Back to infix', max: 0 },
  { n: 'Time: code', max: 0 },
  { n: 'Time: math', max: 6 },
  { n: 'Program', max: 0 },
  { n: 'Program 2', max: 0 },
  { n: 'Exam', max: 2 },
]

const PR: Record<string, number> = {
  '^': 3,
  '*': 2,
  '/': 2,
  '%': 2,
  '+': 1,
  '-': 1,
  '(': 0,
  ')': 0,
}

const CODE_BASE = {
  decl: `char st[50];
int top = -1;
void push(char c) { st[++top] = c; }
char pop() { return st[top--]; }`,
  prec: `int prec(char c) {
  if (c == '^') return 3;
  if (c == '*' || c == '/' || c == '%') return 2;
  if (c == '+' || c == '-') return 1;
  return 0;
}`,
}

const CODE_POSTFIX = {
  ...CODE_BASE,
  postfix: `void postfix(char *s, char *out) {
  int i, k = 0;
  for (i = 0; s[i] != '\\0'; i++) {
    char c = s[i];
    if (isalnum(c)) out[k++] = c;
    else if (c == '(') push(c);
    else if (c == ')') {
      while (st[top] != '(') out[k++] = pop();
      pop();
    } else {
      while (top > -1 && (prec(st[top]) > prec(c) ||
          (prec(st[top]) == prec(c) && c != '^')))
        out[k++] = pop();
      push(c);
    }
  }
  while (top > -1) out[k++] = pop();
  out[k] = '\\0';
}`,
}

const CODE_PREFIX = {
  ...CODE_BASE,
  prefix: `void prefix(char *s, char *out) {
  int i, k = 0;
  for (i = strlen(s) - 1; i >= 0; i--) {
    char c = s[i];
    if (isalnum(c)) out[k++] = c;
    else if (c == ')') push(c);
    else if (c == '(') {
      while (st[top] != ')') out[k++] = pop();
      pop();
    } else {
      while (top > -1 && (prec(st[top]) > prec(c) ||
          (prec(st[top]) == prec(c) && c == '^')))
        out[k++] = pop();
      push(c);
    }
  }
  while (top > -1) out[k++] = pop();
  out[k] = '\\0';
  for (i = 0; i < k/2; i++) {
    char t = out[i];
    out[i] = out[k-1-i]; out[k-1-i] = t;
  }
}`,
}

const CODE_EVAL = {
  decl: `int v[50], t = -1;`,
  apply: `int apply(int a, int b, char c) {
  int r = 1;
  if (c == '+') return a + b;
  if (c == '-') return a - b;
  if (c == '*') return a * b;
  if (c == '/') return a / b;
  if (c == '%') return a % b;
  while (b-- > 0) r = r * a;
  return r;
}`,
  evalPost: `int evalPost(char *s) {
  int i, a, b;
  for (i = 0; s[i] != '\\0'; i++) {
    char c = s[i];
    if (isdigit(c)) v[++t] = c - '0';
    else {
      b = v[t--];
      a = v[t--];
      v[++t] = apply(a, b, c);
    }
  }
  return v[t--];
}`,
  evalPre: `int evalPre(char *s) {
  int i, a, b;
  for (i = strlen(s) - 1; i >= 0; i--) {
    char c = s[i];
    if (isdigit(c)) v[++t] = c - '0';
    else {
      a = v[t--];
      b = v[t--];
      v[++t] = apply(a, b, c);
    }
  }
  return v[t--];
}`,
}

const CODE_INFIX = {
  steps: `Read the postfix from left to right.
If it is a letter:
  push it.
If it is an operator:
  B = pop, A = pop
  push ( A operator B )
At the end, the stack has the infix.`,
}

const FULL_PROG_1 = `#include <stdio.h>
#include <ctype.h>
#include <string.h>
${CODE_POSTFIX.decl}
${CODE_POSTFIX.prec}
${CODE_POSTFIX.postfix}
${CODE_PREFIX.prefix}
int main() {
  char out[50];
  postfix("A+B*(C^D-E)", out);
  printf("%s ", out);
  prefix("(A+B)*C-D", out);
  printf("%s", out);
  return 0;
}`

const FULL_PROG_2 = `#include <stdio.h>
#include <ctype.h>
#include <string.h>
${CODE_EVAL.decl}
${CODE_EVAL.apply}
${CODE_EVAL.evalPost}
${CODE_EVAL.evalPre}
int main() {
  printf("%d ", evalPost("532*+4-"));
  printf("%d", evalPre("-+5*324"));
  return 0;
}`

function lineNo(code: Record<string, string>, fn: string, sub: string) {
  const [t, k] = sub.split('~')
  const lines = code[fn].split('\n')
  const m = lines.map((l, i) => (l.includes(t) ? i : -1)).filter((i) => i >= 0)
  return m[(Number(k) || 1) - 1] ?? -1
}

function parseInfix(str: string): string[] {
  const s = str.replace(/\s+/g, '')
  if (!s) throw Error('Write an expression first.')
  if (s.length > 19) throw Error('Keep it to 19 signs, so it fits on the board.')
  let d = 0
  let want = true
  for (const c of s) {
    if (/[A-Za-z0-9]/.test(c)) {
      if (!want) throw Error('Use one letter or digit for each value, with an operator between them.')
      want = false
    } else if (c === '(') {
      if (!want) throw Error('An operator is missing before a bracket.')
      d++
    } else if (c === ')') {
      if (want) throw Error('A value is missing before a closing bracket.')
      if (--d < 0) throw Error('There is an extra closing bracket.')
    } else if ('^*/%+-'.includes(c)) {
      if (want) throw Error(`A value is missing before ${c}.`)
      want = true
    } else {
      throw Error(`"${c}" cannot be used here.`)
    }
  }
  if (want) throw Error('The expression ends with an operator.')
  if (d) throw Error('A bracket is not closed.')
  return [...s]
}

type SimFrame = {
  fn: string
  hot: number[]
  note: Record<number, string>
  say: string
  calc: string
  c: string
  i: number
  log: number
  stack: string[]
  freshTop: boolean
}

type SimResult = {
  tk: string[]
  frames: SimFrame[]
  rows: string[][]
  cols: string[]
  stackSize: number
}

function simulateConv(pre: boolean, str: string): SimResult {
  const tk = parseInfix(str)
  const n = tk.length
  const code: Record<string, string> = pre ? CODE_PREFIX : CODE_POSTFIX
  const fn = pre ? 'prefix' : 'postfix'
  const O = pre ? ')' : '('
  const X = pre ? '(' : ')'
  const frames: SimFrame[] = []
  const rows: string[][] = []
  const st: string[] = []
  const out: string[] = []
  let mx = 0

  const pushFrame = (
    i: number,
    hotSubs: string | string[],
    noteMap: Record<string, string>,
    say: string,
    calc: string,
    c: string,
    freshTop = false,
  ) => {
    const N: Record<number, string> = {}
    for (const k in noteMap) {
      const ln = lineNo(code, fn, k)
      if (ln >= 0) N[ln] = noteMap[k]
    }
    const hot = (Array.isArray(hotSubs) ? hotSubs : [hotSubs])
      .map((h) => lineNo(code, fn, h))
      .filter((x) => x >= 0)
    mx = Math.max(mx, st.length)
    rows.push([i < 0 ? 'end' : tk[i], st.join(' ') || 'empty', out.join(' ') || '-'])
    frames.push({
      fn,
      hot,
      note: N,
      say,
      calc,
      c,
      i,
      log: rows.length,
      stack: st.slice(),
      freshTop,
    })
  }

  for (let q = 0; q < n; q++) {
    const i = pre ? n - 1 - q : q
    const c = tk[i]
    if (/[A-Za-z0-9]/.test(c)) {
      out.push(c)
      pushFrame(i, 'if (isalnum', { 'if (isalnum': c }, `${c} is a value, so write it in the answer.`, '', 'grn')
    } else if (c === O) {
      st.push(c)
      pushFrame(
        i,
        `c == '${O}') push`,
        {},
        'A bracket starts here, so push it.',
        pre ? 'We are reading from the right, so ) comes first.' : '',
        'blu',
        true,
      )
    } else if (c === X) {
      const p: string[] = []
      while (st[st.length - 1] !== O) {
        const popped = st.pop()!
        p.push(popped)
        out.push(popped)
      }
      st.pop()
      pushFrame(
        i,
        ['while (st[top]', '  pop();'],
        { 'while (st[top]': p.join(' ') || 'nothing' },
        'The bracket ends here. Pop until its pair comes.',
        `Pop ${p.join(', ') || 'nothing'} and write it in the answer. Brackets are not written.`,
        'red',
      )
    } else {
      const p: string[] = []
      const shouldPop = () => {
        const t = st[st.length - 1]
        return PR[t] > PR[c] || (PR[t] === PR[c] && (pre ? c === '^' : c !== '^'))
      }
      while (st.length && shouldPop()) {
        const popped = st.pop()!
        p.push(popped)
        out.push(popped)
      }
      const t = st[st.length - 1]
      const why = p.length
        ? `Pop ${p.join(', ')}, because its priority is ${pre ? 'higher' : 'higher or the same'}. Then push ${c}.`
        : !t
          ? 'The stack is empty, so just push it.'
          : t === O
            ? 'A bracket is on the top, so just push it.'
            : PR[t] === PR[c]
              ? pre
                ? 'The priority is the same. Reading from the right, we just push it.'
                : '^ works from right to left, so just push it.'
              : `${t} on the top has lower priority (${PR[t]}), so just push ${c}.`
      st.push(c)
      pushFrame(
        i,
        ['while (top > -1 &&', ...(p.length ? ['  out[k++] = pop();'] : []), 'push(c);~2'],
        { 'push(c);~2': 'push ' + c },
        `${c} is an operator with priority ${PR[c]}.`,
        why,
        p.length ? 'red' : 'blu',
        true,
      )
    }
  }

  const rem: string[] = []
  while (st.length) {
    const popped = st.pop()!
    rem.push(popped)
    out.push(popped)
  }
  pushFrame(
    -1,
    ['while (top > -1) out', 'out[k] ='],
    { 'while (top > -1) out': rem.join(' ') || 'nothing' },
    'The input is over, so pop everything.',
    rem.length ? `Pop ${rem.join(', ')} and write it in the answer.` : 'The stack is already empty.',
    pre ? 'red' : 'grn',
  )

  if (pre) {
    const rev = out.slice().reverse()
    rows.push(['reverse', 'empty', rev.join(' ')])
    frames.push({
      fn,
      hot: ['for (i = 0; i < k/2', 'char t = out', 'out[i] =']
        .map((h) => lineNo(code, fn, h))
        .filter((x) => x >= 0),
      note: {},
      say: `Prefix = ${rev.join(' ')}`,
      calc: 'We read from the right, so we reverse the answer at the end.',
      c: 'grn',
      i: -1,
      log: rows.length,
      stack: [],
      freshTop: false,
    })
  } else {
    frames[frames.length - 1].say = `Postfix = ${out.join(' ')}`
  }

  return {
    tk,
    frames,
    rows,
    cols: ['Sign', 'Stack', 'Answer'],
    stackSize: Math.max(4, mx),
  }
}

const applyOp = (a: number, b: number, c: string) =>
  c === '+'
    ? a + b
    : c === '-'
      ? a - b
      : c === '*'
        ? a * b
        : c === '/'
          ? Math.trunc(a / b)
          : c === '%'
            ? a % b
            : a ** b

function simulateEval(pre: boolean, str: string): SimResult {
  const tk = [...str.replace(/\s+/g, '')]
  if (!tk.length || tk.length > 15) throw Error('Use 3 to 15 signs.')
  if (tk.some((c) => !/[0-9^*/%+\-]/.test(c))) {
    throw Error('Use only single digits and the operators + - * / % ^.')
  }
  const fn = pre ? 'evalPre' : 'evalPost'
  const n = tk.length
  const frames: SimFrame[] = []
  const rows: string[][] = []
  const st: number[] = []
  let mx = 0

  const pushFrame = (
    i: number,
    hotSubs: string | string[],
    noteMap: Record<string, string>,
    say: string,
    calc: string,
    c: string,
    freshTop = false,
  ) => {
    const N: Record<number, string> = {}
    for (const k in noteMap) {
      const ln = lineNo(CODE_EVAL, fn, k)
      if (ln >= 0) N[ln] = noteMap[k]
    }
    const hot = (Array.isArray(hotSubs) ? hotSubs : [hotSubs])
      .map((h) => lineNo(CODE_EVAL, fn, h))
      .filter((x) => x >= 0)
    mx = Math.max(mx, st.length)
    rows.push([i < 0 ? 'end' : tk[i], calc && i >= 0 ? calc : '-', st.join(' ') || 'empty'])
    frames.push({
      fn,
      hot,
      note: N,
      say,
      calc,
      c,
      i,
      log: rows.length,
      stack: st.map(String),
      freshTop,
    })
  }

  for (let q = 0; q < n; q++) {
    const i = pre ? n - 1 - q : q
    const c = tk[i]
    if (/\d/.test(c)) {
      st.push(+c)
      pushFrame(i, 'if (isdigit', { 'if (isdigit': 'push ' + c }, `${c} is a number, so push it.`, '', 'blu', true)
    } else {
      if (st.length < 2) {
        throw Error(`"${c}" does not get two numbers. Check the ${pre ? 'prefix' : 'postfix'} order.`)
      }
      const p = st.pop()!
      const r = st.pop()!
      const a = pre ? p : r
      const b = pre ? r : p
      if ((c === '/' || c === '%') && b === 0) throw Error('This one divides by 0. Change a number.')
      if (c === '^' && (b < 0 || Math.abs(a ** b) > 99999)) {
        throw Error('This power is too big or negative for the board.')
      }
      const v = applyOp(a, b, c)
      st.push(v)
      pushFrame(
        i,
        ['a = v', 'b = v', 'apply'],
        { 'a = v': `a = ${a}`, 'b = v': `b = ${b}`, apply: String(v) },
        `${c} is an operator, so pop two numbers and solve.`,
        `${a} ${c} ${b} = ${v}`,
        'red',
        true,
      )
    }
  }

  if (st.length !== 1) throw Error('Some numbers are left without an operator.')
  const ans = st.pop()!
  pushFrame(
    -1,
    'return v',
    { 'return v': String(ans) },
    `Answer = ${ans}`,
    'Only one number is left in the stack. This is the answer.',
    'grn',
  )

  return {
    tk,
    frames,
    rows,
    cols: ['Sign', 'Work', 'Stack'],
    stackSize: Math.max(4, mx),
  }
}

function simulateToInfix(str: string): SimResult {
  const tk = [...str.replace(/\s+/g, '')]
  if (tk.length < 3 || tk.length > 11) throw Error('Use 3 to 11 signs.')
  if (tk.some((c) => !/[A-Za-z0-9^*/%+\-]/.test(c))) {
    throw Error('Use only letters, digits and operators.')
  }
  const frames: SimFrame[] = []
  const rows: string[][] = []
  const st: string[] = []

  const pushFrame = (i: number, hot: number[], say: string, calc: string, c: string) => {
    rows.push([i < 0 ? 'end' : tk[i], st.join('  ,  ') || 'empty'])
    frames.push({
      fn: 'steps',
      hot,
      note: {},
      say,
      calc,
      c,
      i,
      log: rows.length,
      stack: [],
      freshTop: false,
    })
  }

  tk.forEach((c, i) => {
    if (/[A-Za-z0-9]/.test(c)) {
      st.push(c)
      pushFrame(i, [1, 2], `${c} is a value, so push it.`, '', 'blu')
    } else {
      if (st.length < 2) throw Error(`"${c}" does not get two values.`)
      const b = st.pop()!
      const a = st.pop()!
      st.push(`(${a}${c}${b})`)
      pushFrame(
        i,
        [3, 4, 5],
        `${c} is an operator, so pop two and join them.`,
        `B = ${b}, A = ${a}, push (${a}${c}${b})`,
        'red',
      )
    }
  })

  if (st.length !== 1) throw Error('Some values are left without an operator.')
  pushFrame(-1, [6], `Infix = ${st[0]}`, '', 'grn')

  return {
    tk,
    frames,
    rows,
    cols: ['Sign', 'Stack'],
    stackSize: 4,
  }
}

function IdeaFig({ step }: { step: number }) {
  const rows: Array<[string, string[]]> = [
    ['Infix', ['A', '+', 'B']],
    ['Prefix', ['+', 'A', 'B']],
    ['Postfix', ['A', 'B', '+']],
  ]
  return (
    <svg className="bt-svg" viewBox="0 0 540 315" style={{ maxWidth: 520 }} aria-hidden="true">
      {rows.map(([name, chars], i) => {
        if (step < i) return null
        const y = 20 + i * 102
        return (
          <g key={name}>
            <text x={18} y={y + 40} fontSize={28} fontWeight={700} fill="#1d2740">
              {name}
            </text>
            {chars.map((ch, j) => {
              const x = 164 + j * 86
              const isPlus = ch === '+'
              return (
                <g key={j}>
                  <rect
                    x={x}
                    y={y}
                    width={76}
                    height={60}
                    rx={6}
                    fill={isPlus ? '#fbdcd8' : '#fff'}
                    stroke={isPlus ? '#c62823' : '#1d2740'}
                    strokeWidth={2.5}
                  />
                  <text
                    x={x + 38}
                    y={y + 42}
                    fontSize={34}
                    fontWeight={700}
                    textAnchor="middle"
                    fill={isPlus ? '#c62823' : '#1d2740'}
                  >
                    {ch}
                  </text>
                </g>
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}

function HandFig({ step }: { step: number }) {
  const stages: Array<{ items: string[]; cls: Record<number, 'b' | 'r'> }> = [
    { items: ['A', '+', 'B', '*', 'C'], cls: {} },
    { items: ['A', '+', '(', 'B', '*', 'C', ')'], cls: { 2: 'b', 6: 'b' } },
    { items: ['(', 'A', '+', '(', 'B', '*', 'C', ')', ')'], cls: { 0: 'r', 8: 'r', 3: 'b', 7: 'b' } },
    { items: ['A', 'B', 'C', '*', '+'], cls: { 3: 'b', 4: 'r' } },
    { items: ['+', 'A', '*', 'B', 'C'], cls: { 0: 'r', 2: 'b' } },
  ]
  const cur = stages[Math.min(step, stages.length - 1)]
  const z = 54
  const w = 24 + cur.items.length * z
  return (
    <svg className="bt-svg" viewBox={`0 0 ${w} 86`} style={{ maxWidth: 520 }} aria-hidden="true">
      {cur.items.map((t, i) => {
        const x = 12 + i * z
        const c = cur.cls[i]
        const fill = c === 'r' ? '#fbdcd8' : c === 'b' ? '#dbe8fb' : '#fff'
        const stroke = c === 'r' ? '#c62823' : c === 'b' ? '#1a5cbf' : '#1d2740'
        const color = c === 'r' ? '#c62823' : c === 'b' ? '#1a5cbf' : '#1d2740'
        return (
          <g key={i}>
            <rect x={x} y={12} width={z} height={z} fill={fill} stroke={stroke} strokeWidth={2.4} rx={4} />
            <text x={x + z / 2} y={48} fontSize={28} fontWeight={700} textAnchor="middle" fill={color}>
              {t}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function StackFig({
  values,
  size,
  top,
  freshTop,
}: {
  values: string[]
  size: number
  top: number
  freshTop: boolean
}) {
  const w = 114
  const h = Math.min(48, Math.floor(240 / size))
  const x = 44
  const H = size * h + 44
  const topY = top < 0 ? 8 + size * h + 22 : 8 + (size - 1 - top) * h + h / 2

  return (
    <svg className="bt-svg" viewBox={`0 0 310 ${H}`} style={{ maxWidth: 270 }} aria-hidden="true">
      {Array.from({ length: size }, (_, i) => {
        const Y = 8 + (size - 1 - i) * h
        const val = values[i] ?? ''
        const isFresh = freshTop && i === top
        return (
          <g key={i}>
            <rect
              x={x}
              y={Y}
              width={w}
              height={h}
              fill={isFresh ? '#d3ecdd' : '#fff'}
              stroke={isFresh ? '#14754a' : '#1d2740'}
              strokeWidth={2.3}
              rx={4}
            />
            <text x={x - 14} y={Y + h / 2 + 6} fontSize={16} fontFamily="Consolas, monospace" fill="#566173" textAnchor="end">
              {i}
            </text>
            {val !== '' && (
              <text
                x={x + w / 2}
                y={Y + h * 0.68}
                fontSize={Math.min(26, h * 0.56)}
                fontWeight={700}
                textAnchor="middle"
                fill={isFresh ? '#14754a' : '#1d2740'}
              >
                {val}
              </text>
            )}
          </g>
        )
      })}
      {top < 0 ? (
        <text x={x + w / 2} y={topY + 4} fontSize={22} fontWeight={700} fill="#c62823" textAnchor="middle">
          top = -1
        </text>
      ) : (
        <g>
          <line x1={x + w + 54} y1={topY} x2={x + w + 8} y2={topY} stroke="#c62823" strokeWidth={2.8} />
          <path
            d={`M ${x + w + 18} ${topY - 7} L ${x + w + 8} ${topY} L ${x + w + 18} ${topY + 7}`}
            fill="none"
            stroke="#c62823"
            strokeWidth={2.8}
          />
          <text x={x + w + 62} y={topY + 7} fontSize={22} fontWeight={700} fill="#c62823">
            top = {top}
          </text>
        </g>
      )}
    </svg>
  )
}

function TokenChips({
  tokens,
  activeIdx,
  isDone,
}: {
  tokens: string[]
  activeIdx: number
  isDone: (i: number) => boolean
}) {
  return (
    <span className="bt-tks">
      {tokens.map((c, i) => (
        <span key={i} className={i === activeIdx ? 'on' : isDone(i) ? 'dn' : ''}>
          {c}
        </span>
      ))}
    </span>
  )
}

function CodeBox({
  code,
  seen,
  hot,
  note,
  all,
  fin,
}: {
  code: string
  seen: Set<number>
  hot: number[]
  note: Record<number, string>
  all?: boolean
  fin?: boolean
}) {
  const lines = code.split('\n')
  const mxs = Math.max(-1, ...seen)
  let prevOn = false
  return (
    <div className="bt-code">
      {lines.map((l, i) => {
        const brace = /^\s*[{}]*\s*$/.test(l)
        const aux = /^\s*(\}\s*else\s*\{|else\s*\{|for \(.*|(int|char|struct node)\b[^(]*;|char c = s\[i\];)$/.test(l)
        const on = Boolean(all || seen.has(i) || (brace && prevOn) || (i === 0 && !brace) || (aux && mxs > i) || fin)
        if (!brace) prevOn = on
        if (!on) {
          return (
            <div key={i} className="bt-cl bt-gh">
              <span
                style={{
                  marginLeft: `${(l.match(/^ */)?.[0].length ?? 0) * 7}px`,
                  width: `${Math.max(24, l.trim().length * 7)}px`,
                }}
              />
            </div>
          )
        }
        return (
          <div key={i} className={`bt-cl ${hot.includes(i) ? 'hot' : ''}`}>
            <span>{l || ' '}</span>
            {note[i] && <i>{note[i]}</i>}
          </div>
        )
      })}
    </div>
  )
}

export function ExpressionsDemo({
  isFullscreen,
  onToggleFullscreen,
  onOpenSyllabus,
  onOpenAdvancedUnit1,
  gridOn,
  onToggleGrid,
  onOpenGuide,
  onOpenUnits,
  onExport,
  onSettings,
}: DemoControlProps & {
  onSwitchToClassic?: () => void
}) {
  const [slide, setSlide] = useState(0)
  const [steps, setSteps] = useState<Record<number, number>>({})
  const [autoPlay, setAutoPlay] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [boardZoom, setBoardZoom] = useState(1)
  const [showVideo, setShowVideo] = useState(false)

  const [postfixExpr, setPostfixExpr] = useState('A+B*(C^D-E)')
  const [prefixExpr, setPrefixExpr] = useState('(A+B)*C-D')
  const [evalPostExpr, setEvalPostExpr] = useState('532*+4-')
  const [evalPreExpr, setEvalPreExpr] = useState('-+5*324')
  const [toInfixExpr, setToInfixExpr] = useState('ABC*+D-')

  const [askSlide, setAskSlide] = useState<number | null>(null)
  const [askInput, setAskInput] = useState('')
  const [askErr, setAskErr] = useState('')

  const postSim = useMemo(() => simulateConv(false, postfixExpr), [postfixExpr])
  const preSim = useMemo(() => simulateConv(true, prefixExpr), [prefixExpr])
  const evalPostSim = useMemo(() => simulateEval(false, evalPostExpr), [evalPostExpr])
  const evalPreSim = useMemo(() => simulateEval(true, evalPreExpr), [evalPreExpr])
  const toInfixSim = useMemo(() => simulateToInfix(toInfixExpr), [toInfixExpr])

  const getSim = (sIdx: number): SimResult | null => {
    if (sIdx === 3) return postSim
    if (sIdx === 4) return preSim
    if (sIdx === 5) return evalPostSim
    if (sIdx === 6) return evalPreSim
    if (sIdx === 7) return toInfixSim
    return null
  }

  const maxOf = (sIdx: number) => {
    const sim = getSim(sIdx)
    return sim ? sim.frames.length : SLIDES[sIdx].max
  }

  const curMax = maxOf(slide)
  const step = Math.min(steps[slide] ?? 0, curMax)
  const hasVideo = slide === 0 || slide === 1 || slide === 8 || slide === 10 || slide === 11
  const isRunSlide = !showVideo && slide >= 3 && slide <= 7

  useEffect(() => {
    if (!autoPlay || !isRunSlide) return
    if (step >= curMax) {
      setAutoPlay(false)
      return
    }
    const id = setTimeout(() => {
      setSteps((prev) => ({ ...prev, [slide]: Math.min(curMax, (prev[slide] ?? 0) + 1) }))
    }, 1800)
    return () => clearTimeout(id)
  }, [autoPlay, isRunSlide, slide, step, curMax])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (askSlide !== null) return
      if ((e.target as HTMLElement).closest('input,select,textarea,button')) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault()
        setAutoPlay(false)
        goNext()
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        setAutoPlay(false)
        goBack()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function goNext() {
    if (!showVideo && step < curMax) setSteps((p) => ({ ...p, [slide]: step + 1 }))
    else if (hasVideo && !showVideo) setShowVideo(true)
    else if (slide < SLIDES.length - 1) {
      setShowVideo(false)
      setSlide(slide + 1)
    }
  }

  function goBack() {
    if (showVideo) setShowVideo(false)
    else if (step > 0) setSteps((p) => ({ ...p, [slide]: step - 1 }))
    else if (slide > 0) {
      setShowVideo(false)
      setSlide(slide - 1)
    }
  }

  function openAsk(sIdx: number) {
    setAutoPlay(false)
    setAskSlide(sIdx)
    setAskErr('')
    if (sIdx === 3) setAskInput(postfixExpr)
    else if (sIdx === 4) setAskInput(prefixExpr)
    else if (sIdx === 5) setAskInput(evalPostExpr)
    else if (sIdx === 6) setAskInput(evalPreExpr)
    else if (sIdx === 7) setAskInput(toInfixExpr)
  }

  function submitAsk(e: React.FormEvent) {
    e.preventDefault()
    if (askSlide === null) return
    const v = askInput.trim()
    try {
      if (askSlide === 3) {
        simulateConv(false, v)
        setPostfixExpr(v)
      } else if (askSlide === 4) {
        simulateConv(true, v)
        setPrefixExpr(v)
      } else if (askSlide === 5) {
        simulateEval(false, v)
        setEvalPostExpr(v)
      } else if (askSlide === 6) {
        simulateEval(true, v)
        setEvalPreExpr(v)
      } else if (askSlide === 7) {
        simulateToInfix(v)
        setToInfixExpr(v)
      }
      setSteps((p) => ({ ...p, [askSlide]: 0 }))
      setAskSlide(null)
    } catch (err) {
      setAskErr(err instanceof Error ? err.message : 'Invalid input.')
    }
  }

  const copyProgram = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(key)
      setTimeout(() => setCopied(null), 1600)
    })
  }

  const activeSim = getSim(slide)
  const simFrame = activeSim && step > 0 ? activeSim.frames[step - 1] : null

  return (
    <div className="bt-demo" role="region" aria-label="Infix, prefix and postfix classroom lesson">
      <div className={`bt-head bt-head-${slide === 0 ? 'idea' : slide === 1 ? 'num' : 'prog'}`}>
        <div className="bt-tabs" role="tablist" aria-label="Expressions slides">
          {SLIDES.map((s, i) => (
            <button
              key={s.n}
              type="button"
              role="tab"
              aria-selected={slide === i}
              onClick={() => {
                setAutoPlay(false)
                setShowVideo(false)
                setSlide(i)
              }}
            >
              {i + 1}. {s.n}
            </button>
          ))}
        </div>
      </div>

      <div ref={boardNavigation} className="bt-body" style={{ zoom: boardZoom }}>
        {slide === 0 &&
          (showVideo ? (
            <ExprIdeaExplainerVideo />
          ) : (
            <div className="bt-grid">
              <div>
                <h2>Three ways to write an expression</h2>
                <div className={`bt-point ${step >= 0 ? 'in' : ''}`}>
                  <b className="blu">Infix</b>: the operator is written{' '}
                  <b className="red">between</b> the two values, like <span className="nw">A + B</span>. This is how we
                  write in maths.
                </div>
                <div className={`bt-point ${step >= 1 ? 'in' : ''}`}>
                  <b className="blu">Prefix</b>: the operator is written{' '}
                  <b className="red">before</b> the values, like <span className="nw">+ A B</span>. It is also called
                  Polish notation.
                </div>
                <div className={`bt-point ${step >= 2 ? 'in' : ''}`}>
                  <b className="blu">Postfix</b>: the operator is written{' '}
                  <b className="red">after</b> the values, like <span className="nw">A B +</span>. It is also called
                  reverse Polish notation.
                </div>
                <div className={`bt-point ${step >= 3 ? 'in' : ''}`}>
                  Infix is easy for us, but not for a computer. In <span className="nw">A + B * C</span>, it must first
                  check the brackets and the priority of each operator.
                </div>
                <div className={`bt-point ${step >= 4 ? 'in' : ''}`}>
                  In postfix, the operators are already in the order in which they are used. So it needs{' '}
                  <b className="grn">no brackets and no priority</b>. The computer reads it once from left to right and
                  gets the answer.
                </div>
              </div>
              <div className="bt-fig">
                <IdeaFig step={step} />
              </div>
            </div>
          ))}

        {slide === 1 &&
          (showVideo ? (
            <ExprPriorityExplainerVideo />
          ) : (
            <div className="bt-single">
              <h2>Which operator is solved first?</h2>
              <table className="bt-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Operator</th>
                    <th>Priority</th>
                    <th>If two have the same priority</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bt-row in">
                    <td className="b">( )</td>
                    <td>solved before everything</td>
                    <td>solve the inner bracket first</td>
                  </tr>
                  <tr className="bt-row in">
                    <td className="b">^ power</td>
                    <td>
                      <b className="red">3 (highest)</b>
                    </td>
                    <td>
                      go from <b className="red">right to left</b>: 2^3^2 = 2^9
                    </td>
                  </tr>
                  <tr className="bt-row in">
                    <td className="b">* / %</td>
                    <td>
                      <b className="blu">2</b>
                    </td>
                    <td>go from left to right</td>
                  </tr>
                  <tr className="bt-row in">
                    <td className="b">+ -</td>
                    <td>
                      <b className="grn">1 (lowest)</b>
                    </td>
                    <td>go from left to right</td>
                  </tr>
                </tbody>
              </table>
              <div className="bt-point in" style={{ marginTop: 18 }}>
                Remember this table. Every conversion in this chapter uses it.
              </div>
            </div>
          ))}

        {slide === 2 && (
          <div className="bt-grid">
            <div>
              <h2>A quick way to convert by hand</h2>
              <div className={`bt-point ${step >= 0 ? 'in' : ''}`}>
                Take A + B * C. Here * has a higher priority than +, so B * C is solved first.
              </div>
              <div className={`bt-point ${step >= 1 ? 'in' : ''}`}>
                Put a bracket around the part that is solved first: <span className="nw">A + (B * C)</span>
              </div>
              <div className={`bt-point ${step >= 2 ? 'in' : ''}`}>
                Then put a bracket around the next operation. Here it is the whole expression:{' '}
                <span className="nw">(A + (B * C))</span>
              </div>
              <div className={`bt-point ${step >= 3 ? 'in' : ''}`}>
                For <b className="red">postfix</b>, move each operator to the place of its own{' '}
                <b className="blu">closing</b> bracket. Then remove all brackets:{' '}
                <span className="nw">A B C * +</span>
              </div>
              <div className={`bt-point ${step >= 4 ? 'in' : ''}`}>
                For <b className="red">prefix</b>, move each operator to the place of its own{' '}
                <b className="blu">opening</b> bracket. Then remove all brackets:{' '}
                <span className="nw">+ A * B C</span>
              </div>
            </div>
            <div className="bt-fig">
              <HandFig step={step} />
            </div>
          </div>
        )}

        {activeSim && (
          <div className="bt-run-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="bt-run-meta">
                <TokenChips
                  tokens={activeSim.tk}
                  activeIdx={simFrame ? simFrame.i : -2}
                  isDone={(i) => {
                    if (!simFrame) return false
                    if (simFrame.i === -1) return true
                    return slide === 4 || slide === 6 ? i > simFrame.i : i < simFrame.i
                  }}
                />
                <button type="button" className="bt-btn sm" onClick={() => openAsk(slide)}>
                  Change question
                </button>
              </div>
              <div
                className={`bt-say ${
                  simFrame?.c === 'red'
                    ? 'red'
                    : simFrame?.c === 'blu'
                      ? 'blu'
                      : simFrame?.c === 'grn'
                        ? 'grn'
                        : ''
                }`}
              >
                {simFrame
                  ? simFrame.say
                  : slide === 3
                    ? 'Read from left to right, one sign at a time.'
                    : slide === 4
                      ? 'We use the same method, but read from right to left.'
                      : slide === 5
                        ? 'Push a number. For an operator, pop two numbers, solve, and push the result.'
                        : slide === 6
                          ? 'Read from right to left. Here the first popped number is a.'
                          : 'Tap Next to begin.'}
              </div>
              {simFrame?.calc && <div className="bt-calc">{simFrame.calc}</div>}
              <div className="bt-fl2">
                {slide !== 7 && (
                  <div className="bt-fig" style={{ padding: 12 }}>
                    <StackFig
                      values={simFrame ? simFrame.stack : []}
                      size={activeSim.stackSize}
                      top={simFrame ? simFrame.stack.length - 1 : -1}
                      freshTop={Boolean(simFrame?.freshTop)}
                    />
                  </div>
                )}
                <div className="bt-log">
                  <table className="bt-table sm">
                    <thead>
                      <tr>
                        {activeSim.cols.map((col) => (
                          <th key={col}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {activeSim.rows.slice(0, simFrame?.log ?? 0).map((r, idx, arr) => (
                        <tr key={idx} className={idx === arr.length - 1 ? 'hot' : ''}>
                          {r.map((cell, ci) => (
                            <td key={ci} className={ci === 0 ? 'b' : ''}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="bt-run-right">
              <span className="bt-tag">{slide === 7 ? 'Steps' : 'C code, written as it runs'}</span>
              {(() => {
                const fn = simFrame?.fn ?? activeSim.frames[0].fn
                const codeObj: Record<string, string> =
                  slide === 3
                    ? CODE_POSTFIX
                    : slide === 4
                      ? CODE_PREFIX
                      : slide === 5 || slide === 6
                        ? CODE_EVAL
                        : CODE_INFIX
                const seen = new Set<number>()
                activeSim.frames.slice(0, step).forEach((fr) => {
                  if (fr.fn === fn) fr.hot.forEach((h) => seen.add(h))
                })
                return (
                  <CodeBox
                    code={codeObj[fn]}
                    seen={seen}
                    hot={simFrame?.hot ?? []}
                    note={simFrame?.note ?? {}}
                    fin={step === curMax}
                  />
                )
              })()}
            </div>
          </div>
        )}

        {slide === 8 &&
          (showVideo ? (
            <ExprTimeCodeExplainerVideo />
          ) : (
            <div className="bt-run-grid">
            <div>
              <span className="bt-tag">How many times does each line run?</span>
              {(() => {
                const lines = CODE_POSTFIX.postfix.split('\n')
                const note: Record<number, string> = {}
                lines.forEach((l, i) => {
                  if (!/^\s*[{}]*\s*$/.test(l) && i && !/else/.test(l)) {
                    if (l.includes('for (i')) note[i] = 'n'
                    else if (l.includes('while (st') || l.includes('while (top > -1 &&') || l.includes('out[k++] = pop')) {
                      note[i] = 'pops'
                    } else {
                      note[i] = '1'
                    }
                  }
                })
                return <CodeBox code={CODE_POSTFIX.postfix} seen={new Set()} hot={[]} note={note} all />
              })()}
            </div>
            <div className="bt-run-right">
              <table className="bt-table sm">
                <thead>
                  <tr>
                    <th>Work</th>
                    <th>Why</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Reading', 'One loop reads n signs.', 'O(n)'],
                    ['All the pops', 'Each operator is pushed once and popped once. So there are at most n pops in total.', 'O(n)'],
                    ['Total', 'n + n = 2n. It is not n × n.', 'O(n)'],
                    ['Solving postfix', 'One loop, with the same small work for each sign.', 'O(n)'],
                    ['Extra space', 'The stack can hold up to n signs.', 'O(n)'],
                  ].map((r) => (
                    <tr key={r[0]} className="bt-row in">
                      <td className="b">{r[0]}</td>
                      <td>{r[1]}</td>
                      <td className="b">
                        <b className="red nw">{r[2]}</b>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          ))}

        {slide === 9 && (
          <div className="bt-grid">
            <div>
              <span className="bt-tag">1. Time for one step</span>
              <div className={`bt-point ${step >= 0 ? 'in' : ''}`}>
                For one sign, we push it, pop it or write it. On average, this is constant work.
              </div>
              {step >= 1 && (
                <div>
                  <span className="bt-tag">2. Make the recurrence</span>
                  <div className="bt-point in">After reading 1 sign, n-1 signs are left.</div>
                  <div className="bt-eqn">T(n) = T(n-1) + 1</div>
                </div>
              )}
              {step >= 2 && (
                <div>
                  <span className="bt-tag">
                    3. Match with T(n) = <b>a</b> T(n - <b>b</b>) + n<sup>p</sup>
                  </span>
                  <div className="bt-eqn">
                    <b className="red">a = 1</b>, &nbsp;<b className="blu">b = 1</b>, &nbsp;
                    <b className="grn">p = 0</b>
                  </div>
                  <div className="bt-point in">
                    The extra work is 1. As 1 = n<sup>0</sup>, p = 0.
                  </div>
                </div>
              )}
            </div>
            <div className="bt-exam-side">
              {step >= 3 && (
                <div>
                  <span className="bt-tag">4. Master theorem: check the value of a</span>
                  <table className="bt-table sm">
                    <tbody>
                      <tr>
                        <td>a &lt; 1</td>
                        <td>O(n<sup>p</sup>)</td>
                      </tr>
                      <tr className="hot">
                        <td className="b">
                          <b className="red">a = 1</b>
                        </td>
                        <td className="b">
                          <b className="red">O(n<sup>p+1</sup>)</b>
                        </td>
                      </tr>
                      <tr>
                        <td>a &gt; 1</td>
                        <td>O(n<sup>p</sup> × a<sup>n/b</sup>)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
              {step >= 4 && (
                <div style={{ marginTop: 10 }}>
                  <div className="bt-point in">
                    Our a = 1, so use the middle row.
                    <br />
                    Put p = 0: n<sup>0+1</sup> = n
                  </div>
                  <span className="bt-big-badge">Time = O(n)</span>
                </div>
              )}
              {step >= 5 && (
                <div className="bt-point in">
                  There is a while loop inside the for loop, but it is not n². In total, each operator is popped only
                  once.
                </div>
              )}
              {step >= 6 && (
                <div>
                  <span className="bt-tag">5. Space</span>
                  <div className="bt-point in">
                    The stack and the answer can both have n signs, so the extra space is O(n).
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {slide === 10 &&
          (showVideo ? (
            <ExprProgramExplainerVideo />
          ) : (
            <div>
              <div className="bt-prog-head">
                <h2>Full program</h2>
                <button type="button" className="bt-btn sm" onClick={() => copyProgram('p1', FULL_PROG_1)}>
                  {copied === 'p1' ? 'Copied' : 'Copy code'}
                </button>
                <span className="bt-prog-out">
                  Output: <code>ABCD^E-*+ -*+ABCD</code>
                </span>
              </div>
              <pre className="bt-prg">{FULL_PROG_1}</pre>
            </div>
          ))}

        {slide === 11 &&
          (showVideo ? (
            <ExprProgram2ExplainerVideo />
          ) : (
            <div>
              <div className="bt-prog-head">
                <h2>Full program</h2>
                <button type="button" className="bt-btn sm" onClick={() => copyProgram('p2', FULL_PROG_2)}>
                  {copied === 'p2' ? 'Copied' : 'Copy code'}
                </button>
                <span className="bt-prog-out">
                  Output: <code>7 7</code>
                </span>
              </div>
              <pre className="bt-prg">{FULL_PROG_2}</pre>
            </div>
          ))}

        {slide === 12 && (
          <div className="bt-ex">
            <div>
              <span className="bt-tag">Definition</span>
              <div className="bt-point in">
                Infix has the operator between operands (A+B), prefix before them (+AB), and postfix after them (AB+).
                Prefix and postfix need no brackets.
              </div>
              <div className={`bt-exam-block ${step >= 1 ? 'in' : ''}`}>
                <span className="bt-tag">Points to write</span>
                <ul>
                  <li>
                    Value: write it in the answer. Opening bracket: push it. Closing bracket: pop until the opening
                    bracket.
                  </li>
                  <li>Operator: pop while the top has higher or the same priority, then push it.</li>
                  <li>^ works from right to left. So if the top is also ^, do not pop it.</li>
                  <li>Prefix: read from the right, pop only for higher priority, and reverse the answer.</li>
                  <li>
                    Solving postfix: the second popped number is a, the first is b. The result is a operator b.
                  </li>
                  <li>Time is O(n) and stack space is O(n).</li>
                </ul>
              </div>
            </div>
            <div className={`bt-exam-side bt-exam-block ${step >= 2 ? 'in' : ''}`}>
              <span className="bt-tag">Practice questions</span>
              <ol>
                <li>Convert A+B*(C^D-E) to postfix. Show the stack in a table.</li>
                <li>Convert (A+B)*C-D to prefix. Show the stack.</li>
                <li>Evaluate 5 3 2 * + 4 - using a stack.</li>
                <li>Convert A^B^C to postfix and explain why it is not AB^C^.</li>
                <li>Why do compilers like postfix?</li>
                <li>Write a C program to convert infix to postfix.</li>
              </ol>
            </div>
          </div>
        )}
      </div>

      <div className="bt-foot">
        <div className="bt-nav">
          {isRunSlide && (
            <button
              type="button"
              className="bt-btn"
              aria-pressed={autoPlay}
              onClick={() => {
                if (autoPlay) setAutoPlay(false)
                else {
                  if (step >= curMax) setSteps((p) => ({ ...p, [slide]: 0 }))
                  setAutoPlay(true)
                }
              }}
            >
              {autoPlay ? <Pause /> : <Play />} {autoPlay ? 'Pause' : 'Auto play'}
            </button>
          )}
          <button data-board-step="back"
            type="button"
            className="bt-btn"
            disabled={slide === 0 && step === 0}
            onClick={() => {
              setAutoPlay(false)
              goBack()
            }}
          >
            <ArrowLeft /> Back
          </button>
          <button data-board-step="next"
            type="button"
            className="bt-btn main"
            disabled={slide === SLIDES.length - 1 && step >= curMax}
            onClick={() => {
              setAutoPlay(false)
              goNext()
            }}
          >
            Next <ArrowRight />
          </button>
        </div>
      </div>
      <DemoControlsShutter
        boardZoom={boardZoom}
        onZoomChange={setBoardZoom}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
        hasVideo={hasVideo}
        showVideo={showVideo}
        onToggleVideo={() => setShowVideo((v) => !v)}
        onOpenSyllabus={onOpenSyllabus}
        onOpenAdvancedUnit1={onOpenAdvancedUnit1}
        gridOn={gridOn}
        onToggleGrid={onToggleGrid}
        onOpenGuide={onOpenGuide}
        onOpenUnits={onOpenUnits}
        onExport={onExport}
        onSettings={onSettings}
      />

      {askSlide !== null && (
        <div className="bt-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setAskSlide(null)}>
          <form className="bt-modal" onSubmit={submitAsk} onClick={(e) => e.stopPropagation()}>
            <h3>Change question</h3>
            <p>
              {askSlide === 3 || askSlide === 4
                ? 'Write an infix expression.'
                : askSlide === 5
                  ? 'Write a postfix expression with single digits.'
                  : askSlide === 6
                    ? 'Write a prefix expression with single digits.'
                    : 'Write a postfix expression.'}
            </p>
            <input
              type="text"
              className="bt-modal-input"
              value={askInput}
              onChange={(e) => {
                setAskInput(e.target.value)
                setAskErr('')
              }}
              autoFocus
              spellCheck={false}
            />
            <p style={{ fontSize: 13, color: '#566173' }}>
              {askSlide === 3 || askSlide === 4
                ? 'One letter or digit for each value. Operators: + - * / % ^ and round brackets. Example: (A+B)*C-D/E'
                : askSlide === 5
                  ? 'Example: 532*+4- means 5 3 2 * + 4 -'
                  : askSlide === 6
                    ? 'Example: -+5*324 means - + 5 * 3 2 4'
                    : 'Example: AB+C*'}
            </p>
            {askErr && (
              <p className="bt-modal-err" role="alert">
                {askErr}
              </p>
            )}
            <div className="bt-modal-actions">
              <button type="button" className="bt-btn" onClick={() => setAskSlide(null)}>
                Cancel
              </button>
              <button type="submit" className="bt-btn main">
                Solve this
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
