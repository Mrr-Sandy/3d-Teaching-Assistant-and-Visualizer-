import type { ReactNode } from 'react'
import { CodeBox } from '../code/CodeBox'

export function TimeCodeView({
  code,
  rows,
  step,
  marks = {},
}: {
  code: string
  rows: [string, string, string][]
  step: number
  marks?: Record<string, string>
}) {
  const note: Record<number, string> = {}
  if (step >= 1) {
    code.split('\n').forEach((l, i) => {
      if (!/^\s*[{}]*\s*$/.test(l) && i && !/else/.test(l)) {
        const match = Object.entries(marks).find(([k]) => l.includes(k))
        note[i] = match ? match[1] : '1'
      }
    })
  }
  return (
    <div className="bt-run-grid">
      <div className="bt-run-left">
        <span className="bt-tag">How many times does each line run?</span>
        <CodeBox code={code} seen={new Set()} hot={[]} note={note} all />
      </div>
      <div className="bt-run-right">
        <table className="bt-table">
          <thead>
            <tr>
              <th>Work</th>
              <th>Why</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([w, why, t], idx) => (
              <tr
                key={w}
                className={`${idx + 1 > step ? 'bt-hidden-row' : ''} ${/^space/i.test(w) ? 'bt-spc' : ''}`}
                style={{ opacity: idx + 1 <= step ? 1 : 0.12, transition: 'opacity 0.25s ease' }}
              >
                <td style={{ fontWeight: 700 }}>{w}</td>
                <td>{why}</td>
                <td style={{ fontWeight: 700, color: '#cf2f2a', whiteSpace: 'nowrap' }}>{t}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function TimeMathView({
  step,
  one,
  many,
  mean,
  space,
  p = 0,
}: {
  step: number
  one: ReactNode
  many: ReactNode
  mean: ReactNode
  space: ReactNode
  p?: number
}) {
  return (
    <div className="bt-run-grid">
      <div className="bt-run-left">
        <span className="bt-tag">1. Time for one step</span>
        <div className="bt-point in">{one}</div>
        {step >= 1 && (
          <div style={{ marginTop: 14 }}>
            <span className="bt-tag">2. Make the recurrence</span>
            <div className="bt-point in">{many}</div>
            <div className="bt-eqn">T(n) = T(n-1) + {p ? 'n' : '1'}</div>
          </div>
        )}
        {step >= 2 && (
          <div style={{ marginTop: 14 }}>
            <span className="bt-tag">
              3. Match with T(n) = <b>a</b> T(n - <b>b</b>) + n<sup>p</sup>
            </span>
            <div className="bt-eqn">
              <b className="bt-red">a = 1</b>, &nbsp;<b className="bt-blu">b = 1</b>, &nbsp;
              <b className="bt-grn">p = {p}</b>
            </div>
            <div className="bt-point in">
              {p ? (
                <>
                  The extra work is n. As n = n<sup>1</sup>, p = 1.
                </>
              ) : (
                <>
                  The extra work is 1. As 1 = n<sup>0</sup>, p = 0.
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="bt-run-right">
        {step >= 3 && (
          <div>
            <span className="bt-tag">4. Master theorem: check the value of a</span>
            <table className="bt-table" style={{ marginBottom: 14 }}>
              <tbody>
                <tr>
                  <td>a &lt; 1</td>
                  <td>
                    O(n<sup>p</sup>)
                  </td>
                </tr>
                <tr className="hot">
                  <td style={{ fontWeight: 700 }}>a = 1</td>
                  <td style={{ fontWeight: 700 }}>
                    O(n<sup>p+1</sup>)
                  </td>
                </tr>
                <tr>
                  <td>a &gt; 1</td>
                  <td>
                    O(n<sup>p</sup> × a<sup>n/b</sup>)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
        {step >= 4 && (
          <div>
            <div className="bt-point in">
              Our a = 1, so use the middle row.
              <br />
              Put p = {p}: n
              <sup>
                {p}+1
              </sup>{' '}
              = {p ? <>n<sup>2</sup></> : 'n'}
            </div>
            <span className="bt-big-badge">Time = O({p ? 'n²' : 'n'})</span>
          </div>
        )}
        {step >= 5 && (
          <div className="bt-point in" style={{ marginTop: 10 }}>
            {mean}
          </div>
        )}
        {step >= 6 && (
          <div style={{ marginTop: 14 }}>
            <span className="bt-tag">5. Space</span>
            <div className="bt-point in">{space}</div>
          </div>
        )}
      </div>
    </div>
  )
}

export function ProgramView({
  correction,
  program,
  output,
  copied,
  onCopy,
}: {
  correction?: string
  program: string
  output: string
  copied: boolean
  onCopy: () => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="bt-prog-head">
        <h2 style={{ margin: 0 }}>Full program</h2>
        <button type="button" className="bt-btn" onClick={onCopy}>
          {copied ? 'Copied' : 'Copy code'}
        </button>
        <div className="bt-spacer" />
        <span style={{ fontSize: 16, fontWeight: 600 }}>
          Output: <code>{output}</code>
        </span>
      </div>
      {correction && (
        <div>
          <b>Correction</b> · {correction}
        </div>
      )}
      <pre className="bt-prog">{program}</pre>
    </div>
  )
}

export function ExamView({
  definition,
  points,
  questions,
  step,
}: {
  definition: string
  points: string[]
  questions: string[]
  step: number
}) {
  return (
    <div className="bt-exam-grid">
      <div>
        <span className="bt-tag">Definition</span>
        <div className="bt-point in" style={{ marginBottom: 18 }}>
          {definition}
        </div>
        <div className={`bt-exam-block ${step >= 1 ? 'in' : ''}`}>
          <span className="bt-tag">Points to write</span>
          <ul>
            {points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className={`bt-exam-side bt-exam-block ${step >= 2 ? 'in' : ''}`}>
        <span className="bt-tag">Practice questions</span>
        <ol>
          {questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export function TableSlideView({
  heading,
  cols,
  rows,
  step,
  endNote,
}: {
  heading: string
  cols: string[]
  rows: ReactNode[][]
  step: number
  endNote?: ReactNode
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 960 }}>
      <h2 style={{ margin: 0 }}>{heading}</h2>
      <table className="bt-table">
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={i}
              style={{ opacity: step >= i ? 1 : 0.12, transition: 'opacity 0.25s ease' }}
            >
              {r.map((cell, k) => (
                <td key={k} style={k === 0 ? { fontWeight: 700 } : undefined}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {endNote && step >= rows.length && <div className="bt-point in">{endNote}</div>}
    </div>
  )
}
