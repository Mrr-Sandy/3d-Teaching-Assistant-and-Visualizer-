import { lineNo, type SayTone } from './diagramData'
import { cloneLState, type LFrame, type LState } from './listModel'

export type ArgType = 'num' | 'letter'
export type OpSpec = Record<string, ArgType[]>
export type ParsedOp = { k: string; raw: string; args: (number | string)[] }

export function parseOps(spec: OpSpec, str: string, max = 12): ParsedOp[] {
  const parts = String(str)
    .split(/[,;\n]+/)
    .map((x) => x.trim())
    .filter(Boolean)
  if (!parts.length) throw Error('Write at least one step.')
  if (parts.length > max) throw Error(`Keep it to ${max} steps, so it fits in class.`)
  return parts.map((raw) => {
    const words = raw.split(/\s+/)
    const key = Object.keys(spec).find((q) => q.toLowerCase() === words[0].toLowerCase())
    if (!key) {
      throw Error(
        `"${words[0]}" is not a step here. Use: ${Object.keys(spec)
          .map((q) => `${q}${spec[q].map((a) => ' ' + a).join('')}`)
          .join(', ')}.`,
      )
    }
    const argTypes = spec[key]
    if (words.length - 1 !== argTypes.length) {
      throw Error(`Write it as "${key}${argTypes.map((a) => ' ' + a).join('')}".`)
    }
    const args = words.slice(1).map((x, i) => {
      if (argTypes[i] === 'letter') {
        if (!/^[A-Za-z]$/.test(x)) throw Error(`"${x}" should be one letter.`)
        return x.toUpperCase()
      }
      if (!/^-?\d{1,3}$/.test(x)) throw Error(`"${x}" should be a number up to 3 digits.`)
      return Number(x)
    })
    return { k: key, raw, args }
  })
}

export type EmitFn = (
  fn: string,
  hot: string | string[],
  note: Record<string, string | number | boolean>,
  say: string,
  calc?: string,
  c?: SayTone,
) => void

export function simulateLMachine({
  code,
  spec,
  init,
  ops,
  row,
  input,
}: {
  code: Record<string, string>
  spec: OpSpec
  init: () => LState
  ops: Record<string, (s: LState, args: (number | string)[], emit: EmitFn) => string | void>
  row: (s: LState, op: ParsedOp, res?: string) => string[]
  input: string
}) {
  const st = init()
  const before = cloneLState(st)
  const parsed = parseOps(spec, input)
  const frames: LFrame[] = []
  const rows: string[][] = []

  parsed.forEach((op, opIdx) => {
    const out: LFrame[] = []
    const emit: EmitFn = (fn, hot, note, say, calc = '', c = '') => {
      const hotArr = (Array.isArray(hot) ? hot : [hot]).map((h) => lineNo(code, fn, h))
      const noteMap: Record<number, string> = {}
      for (const [k, v] of Object.entries(note)) {
        noteMap[lineNo(code, fn, k)] = String(v)
      }
      out.push({
        fn,
        hot: hotArr,
        note: noteMap,
        say,
        calc,
        c,
        log: rows.length,
        opIdx,
        hint: out.length === 0 ? op.raw : 'next line of code',
        state: cloneLState(st),
      })
    }
    const res = ops[op.k](st, op.args, emit)
    rows.push(row(st, op, res ?? undefined))
    out.forEach((fr, k) => {
      fr.log = k === out.length - 1 ? rows.length : rows.length - 1
      frames.push(fr)
    })
  })

  return { before, parsed, frames, rows }
}
