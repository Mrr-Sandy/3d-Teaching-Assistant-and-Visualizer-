export type StackOp = { k: 'push' | 'pop' | 'peek'; raw: string; arg?: number }
export type LinkedStackOp = StackOp & { k: 'push' | 'pop' }

export function parseStackOps(str: string, kind: 'linked'): LinkedStackOp[]
export function parseStackOps(str: string, kind: 'array'): StackOp[]
export function parseStackOps(str: string, kind: 'array' | 'linked'): StackOp[] {
  const parts = str
    .split(/[,;\n]+/)
    .map((x) => x.trim())
    .filter(Boolean)
  if (!parts.length) throw new Error('Write at least one step.')
  if (parts.length > 12) throw new Error('Keep it to 12 steps, so it fits in class.')
  return parts.map((raw) => {
    const words = raw.split(/\s+/)
    const cmd = words[0].toLowerCase()
    if (cmd === 'push') {
      if (words.length !== 2 || !/^-?\d{1,3}$/.test(words[1])) {
        throw new Error('Write it as "push num" (e.g. push 25).')
      }
      return { k: 'push', raw, arg: Number(words[1]) }
    }
    if (cmd === 'pop' || (kind === 'array' && cmd === 'peek')) {
      if (words.length !== 1) throw new Error(`Write it as "${cmd}".`)
      return { k: cmd, raw }
    }
    throw new Error(`"${words[0]}" is not a step here. Use: push num, pop${kind === 'array' ? ', peek' : ''}.`)
  })
}
