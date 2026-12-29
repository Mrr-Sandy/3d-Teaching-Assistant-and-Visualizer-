export function CodeBox({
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
        const aux =
          /^\s*(\}\s*else\s*\{|else\s*\{|for \(.*|(int|char|struct node)\b[^(]*;|char c = s\[i\];)$/.test(
            l,
          )
        const on = Boolean(
          all || seen.has(i) || (brace && prevOn) || (i === 0 && !brace) || (aux && mxs > i) || fin,
        )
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
