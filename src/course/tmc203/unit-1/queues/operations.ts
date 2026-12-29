export type QOp = { k: 'insert'; raw: string; arg: number } | { k: 'delete'; raw: string }

export function parseQueueOperations(str: string): QOp[] {
  const parts = str
    .split(/[,;\n]+/)
    .map((x) => x.trim())
    .filter(Boolean)
  if (!parts.length) throw Error('Write at least one step.')
  if (parts.length > 12) throw Error('Keep it to 12 steps, so it fits in class.')
  return parts.map((raw) => {
    const words = raw.split(/\s+/)
    const cmd = words[0].toLowerCase()
    if (cmd === 'insert') {
      if (words.length !== 2 || !/^-?\d{1,3}$/.test(words[1])) {
        throw Error('Write it as "insert num" (e.g. insert 25).')
      }
      return { k: 'insert', raw, arg: Number(words[1]) }
    }
    if (cmd === 'delete') {
      if (words.length !== 1) throw Error('Write it as "delete".')
      return { k: 'delete', raw }
    }
    throw Error(`"${words[0]}" is not a step here. Use: insert num, delete.`)
  })
}
