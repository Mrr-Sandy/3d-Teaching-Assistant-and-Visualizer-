import { useEffect, useMemo, useRef, useState } from 'react'
import { Maximize2, Minimize2 } from 'lucide-react'
import { Block } from './Model'
import { createSteps, type Frame } from './algorithms'
import type { Board } from './session'
import { OP_META, type ArrayDemoOp } from './arrayDemoMeta'
import './bubbleSortDemo.css'

const TABS = ['One step', 'Numerical', 'Play', 'Basics', 'By code', 'Master theorem']
const MAX = [3, 10, 1, 4, 5, 7]
const HINTS: (string[] | null)[] = [
  ['compare / locate', 'see the result', 'C code for this step', 'full dry run'],
  null,
  ['start playing', 'time complexity basics'],
  ['O(1) constant', 'O(log n) halving', 'O(n) linear', 'O(n²) nested loop', 'complexity by code'],
  ['line counts', 'total work', 'time complexity', 'space complexity', 'master theorem', ''],
  ['what one step reduces', 'the recurrence', 'clean form', 'read a, b, p', 'master theorem rule', 'apply formula', 'space', ''],
]

function DemoBox({
  value,
  cls = '',
  size = 50,
  is3D = false,
  className = '',
  style,
}: {
  value: number | null
  cls?: string
  size?: number
  is3D?: boolean
  className?: string
  style?: React.CSSProperties
}) {
  const display = value === null ? '' : String(value)
  if (!is3D) {
    return (
      <div className={`bs-bx ${cls} ${className}`.trim()} style={style}>
        {display}
      </div>
    )
  }
  const paint =
    value === null
      ? 'blank'
      : cls.includes('r')
        ? 'active'
        : cls.includes('g')
          ? 'found'
          : cls.includes('b')
            ? 'visited'
            : 'plain'
  const pad = Math.round(size * 0.28)
  const vw = size + pad * 2
  const vh = size + pad * 2
  return (
    <div
      className={`bs-bx-3d ${className}`.trim()}
      style={{ width: size, height: size, ...style }}
    >
      <svg
        viewBox={`${-vw / 2} ${-vh / 2} ${vw} ${vh}`}
        width={vw}
        height={vh}
        style={{ position: 'absolute', left: -pad, top: -pad, overflow: 'visible', pointerEvents: 'none' }}
        textAnchor="middle"
        fontFamily="Inter Variable, Arial, sans-serif"
      >
        <Block
          w={size * 0.88}
          h={size * 0.84}
          angle={0.44}
          tilt={0.32}
          value={value}
          paint={paint}
        />
      </svg>
    </div>
  )
}

function boxCls(f: Frame, idx: number): string {
  if (f.hit && idx === f.i) return 'g'
  if (f.failed && idx === f.i) return 'r'
  if (idx === f.i || idx === f.pair) return 'r'
  if (f.seen.includes(idx)) return 'g'
  return ''
}

export function ArrayClassDemo({
  board,
  onNumbersChange,
  isFullscreen,
  onToggleFullscreen,
}: {
  board: Board
  onNumbersChange: (nums: number[]) => void
  isFullscreen?: boolean
  onToggleFullscreen?: () => void
}) {
  const op = board.op as ArrayDemoOp
  const meta = OP_META[op]
  const [cur, setCur] = useState(0)
  const [is3D, setIs3D] = useState(false)
  const [at, setAt] = useState([0, 0, 0, 0, 0, 0])
  const [dlgOpen, setDlgOpen] = useState(false)
  const [autoJump, setAutoJump] = useState<0 | 1 | 2>(1)
  const [boxDrafts, setBoxDrafts] = useState<string[]>(() =>
    (board.a.length ? board.a : [12, 7, 19, 31, 8, 24]).map(String),
  )
  const boxRefs = useRef<(HTMLInputElement | null)[]>([])
  const [err, setErr] = useState('')
  const [n4, setN4] = useState(5)
  const [playIdx, setPlayIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(4)

  const frames = useMemo(() => createSteps(board, true), [board])
  const keyFrames = useMemo(() => createSteps(board, false), [board])

  // Reset steps cleanly when operation or array changes
  const syncKey = `${op}|${board.a.join(',')}|${board.target}|${board.index}|${board.value}`
  useEffect(() => {
    setPlayIdx(0)
    setPlaying(false)
    setAt((prev) => [0, 0, ...prev.slice(2)])
  }, [syncKey])

  const s = Math.min(at[cur], cur === 1 ? Math.max(0, keyFrames.length - 1) : MAX[cur])
  const curMax = cur === 1 ? Math.max(0, keyFrames.length - 1) : MAX[cur]

  useEffect(() => {
    if (!playing || cur !== 2) return
    if (playIdx >= frames.length - 1) {
      setPlaying(false)
      return
    }
    const timer = window.setTimeout(() => setPlayIdx((x) => Math.min(x + 1, frames.length - 1)), 1200 / speed)
    return () => clearTimeout(timer)
  }, [playing, cur, playIdx, frames.length, speed])

  function setStep(slide: number, val: number) {
    setAt((prev) => prev.map((x, i) => (i === slide ? val : x)))
  }
  function next() {
    if (s < curMax) setStep(cur, s + 1)
    else if (cur < 5) {
      setPlaying(false)
      setCur(cur + 1)
    }
  }
  function back() {
    if (s > 0) setStep(cur, s - 1)
    else if (cur > 0) {
      setPlaying(false)
      setCur(cur - 1)
    }
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (dlgOpen || (e.target instanceof HTMLElement && e.target.matches('input,textarea,select')))
        return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        e.stopPropagation()
        next()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        e.stopPropagation()
        back()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })

  function openNumberEditor() {
    setBoxDrafts((board.a.length ? board.a : [7, 3, 9, 2, 5]).slice(0, 8).map(String))
    setErr('')
    setDlgOpen(true)
    setTimeout(() => boxRefs.current[0]?.select(), 30)
  }

  function updateBox(idx: number, raw: string) {
    const clean = raw.replace(/[^0-9-]/g, '').replace(/(?!^)-/g, '')
    const negative = clean.startsWith('-')
    const digitsOnly = clean.replace(/-/g, '')
    setErr('')
    if (autoJump > 0 && !negative && digitsOnly.length >= autoJump) {
      const chunks: string[] = []
      for (let k = 0; k < digitsOnly.length; k += autoJump) chunks.push(digitsOnly.slice(k, k + autoJump))
      setBoxDrafts((prev) => {
        const nextArr = prev.slice()
        let curIdx = idx
        for (const chunk of chunks) {
          if (curIdx >= 8) break
          if (curIdx < nextArr.length) nextArr[curIdx] = chunk
          else nextArr.push(chunk)
          curIdx++
        }
        return nextArr
      })
      if (idx + chunks.length < boxDrafts.length) {
        boxRefs.current[idx + chunks.length]?.focus()
        boxRefs.current[idx + chunks.length]?.select()
      } else if (boxDrafts.length < 8 && chunks[chunks.length - 1].length === autoJump) {
        const newIdx = Math.min(7, idx + chunks.length)
        setBoxDrafts((prev) => (prev.length <= newIdx ? [...prev, ''] : prev))
        setTimeout(() => {
          boxRefs.current[newIdx]?.focus()
          boxRefs.current[newIdx]?.select()
        }, 0)
      }
      return
    }
    const capped = (negative ? '-' : '') + digitsOnly.slice(0, 3)
    setBoxDrafts((prev) => prev.map((v, i) => (i === idx ? capped : v)))
  }

  function handleBoxKeyDown(e: React.KeyboardEvent<HTMLInputElement>, idx: number) {
    if (e.key === ' ' || e.key === ',' || e.key === 'ArrowRight') {
      e.preventDefault()
      if (idx + 1 < boxDrafts.length) {
        boxRefs.current[idx + 1]?.focus()
        boxRefs.current[idx + 1]?.select()
      } else if (boxDrafts.length < 8 && (e.key === ' ' || e.key === ',')) {
        const nextIdx = boxDrafts.length
        setBoxDrafts((prev) => [...prev, ''])
        setTimeout(() => boxRefs.current[nextIdx]?.focus(), 20)
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault()
      boxRefs.current[idx - 1]?.focus()
      boxRefs.current[idx - 1]?.select()
    } else if (e.key === 'Backspace' && boxDrafts[idx] === '' && boxDrafts.length > 2) {
      e.preventDefault()
      setBoxDrafts((prev) => prev.filter((_, i) => i !== idx))
      setTimeout(() => boxRefs.current[Math.max(0, idx - 1)]?.focus(), 20)
    }
  }

  function applyNumbers(e: React.FormEvent) {
    e.preventDefault()
    const cleaned = boxDrafts.map((x) => x.trim()).filter((x) => x !== '')
    if (cleaned.length < 1 || cleaned.length > 10 || cleaned.some((x) => !/^-?\d{1,3}$/.test(x))) {
      setErr('Enter 1 to 10 whole numbers (−999 to 999).')
      return
    }
    onNumbersChange(cleaned.map(Number))
    setDlgOpen(false)
  }

  const fallbackFrame: Frame = {
    a: board.a,
    i: -1,
    code: 'Empty array',
    desc: 'Add elements using Change numbers.',
    seen: [],
    hit: false,
    line: 0,
    pc: 0,
    locals: 'n = 0',
    comparisons: 0,
    detail: false,
  }
  const f0 = keyFrames[0] ?? frames[0] ?? fallbackFrame
  const fResult = keyFrames[Math.min(1, keyFrames.length - 1)] ?? f0
  const fNum = keyFrames[Math.min(s, Math.max(0, keyFrames.length - 1))] ?? f0
  const fPlay = frames[Math.min(playIdx, Math.max(0, frames.length - 1))] ?? f0
  const activeLines1 = s >= 3 ? meta.mapLine(fResult, meta.cCode.length) : []
  const activeLines2 = meta.mapLine(fNum, meta.cCode.length)
  const activeLines3 = meta.mapLine(fPlay, meta.cCode.length)

  const hint =
    cur === 1
      ? s < keyFrames.length - 1
        ? `step ${s + 2} of ${keyFrames.length}`
        : 'press Play'
      : HINTS[cur]![s]

  const growthCount = (kind: 'O(1)' | 'O(log n)' | 'O(n)' | 'O(n²)', size: number) =>
    kind === 'O(1)' ? 1 : kind === 'O(log n)' ? Math.max(1, Math.ceil(Math.log2(size + 1))) : kind === 'O(n)' ? size : size * size

  const renderCode = (hot: number[], note: Record<number, { text: string; color: string }> = {}, ghost = false) => (
    <div className="bs-code">
      {meta.cCode.map((line, k) => {
        if (ghost) {
          return (
            <div key={k} className="bs-cl gh">
              <span>{k === 0 ? 'code revealed on step 3' : ''}</span>
            </div>
          )
        }
        return (
          <div key={k} className={`bs-cl${hot.includes(k) ? ' hot' : ''}`}>
            <span>{line}</span>
            {note[k] && <i style={{ color: note[k].color }}>{note[k].text}</i>}
          </div>
        )
      })}
    </div>
  )

  return (
    <div className="bs-demo" aria-label={`${meta.title} class demo`}>
      <div className="bs-demo-head">
        <span className="bs-demo-title">{meta.title}</span>
        <nav className="bs-tabs" aria-label="Lesson slides">
          {TABS.map((name, i) => (
            <button
              key={name}
              aria-current={cur === i ? 'true' : undefined}
              onClick={() => {
                setPlaying(false)
                setCur(i)
              }}
            >
              {i + 1}. {name}
            </button>
          ))}
        </nav>
        <span className="bs-head-spacer" />
        <div className="bs-head-actions">
          <div className="bs-dim-seg" role="group" aria-label="View dimension">
            <button aria-pressed={!is3D} onClick={() => setIs3D(false)}>
              Class
            </button>
            <button aria-pressed={is3D} onClick={() => setIs3D(true)}>
              3D
            </button>
          </div>
          {onToggleFullscreen && (
            <button
              className="bs-switch-btn"
              title={isFullscreen ? 'Exit full screen' : 'Full screen'}
              onClick={onToggleFullscreen}
            >
              {isFullscreen ? <Minimize2 /> : <Maximize2 />}
              {isFullscreen ? 'Exit full' : 'Full screen'}
            </button>
          )}
        </div>
      </div>

      <div className="bs-body bs-fade" key={cur}>
        {/* SLIDE 1: ONE STEP */}
        {cur === 0 && (
          <>
            <div className="bs-top-strip bs-k">
              <span className="bs-b">
                {meta.title}: [{board.a.join(', ')}]
              </span>
              <button className="bs-btn" onClick={openNumberEditor}>
                Change numbers
              </button>
              <span className="bs-head-spacer" />
              <span className="bs-dim">
                n = {board.a.length}
                {['search', 'binary'].includes(op) ? `,  target = ${board.target}` : ''}
                {['insert', 'delete', 'update'].includes(op) ? `,  idx = ${Math.min(board.index, board.a.length)}` : ''}
                {['insert', 'update'].includes(op) ? `,  val = ${board.value}` : ''}
              </span>
            </div>
            <div className="bs-cols">
              <div style={{ ['--bs-z' as string]: '48px' }}>
                <span className="bs-tag">Array</span>
                <div className="bs-rows-pair">
                  <div>
                    <div className="bs-row" style={{ gap: is3D ? 10 : 4, flexWrap: 'wrap' }}>
                      {f0.a.map((v, k) => (
                        <DemoBox
                          key={k}
                          value={v}
                          size={48}
                          is3D={is3D}
                          cls={s >= 1 ? boxCls(f0, k) : ''}
                        />
                      ))}
                    </div>
                    <div className="bs-ix" style={{ gap: is3D ? 10 : 4 }}>
                      {f0.a.map((_, k) => (
                        <span key={k} style={{ width: 48 }}>[{k}]</span>
                      ))}
                    </div>
                  </div>
                  {s >= 2 && (
                    <>
                      <svg width="30" height="48" fill="none" stroke="#1d2740" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 24h24M19 16l9 8-9 8" />
                      </svg>
                      <div className="bs-fade">
                        <div className="bs-row" style={{ gap: is3D ? 10 : 4, flexWrap: 'wrap' }}>
                          {fResult.a.map((v, k) => (
                            <DemoBox
                              key={k}
                              value={v}
                              size={48}
                              is3D={is3D}
                              cls={boxCls(fResult, k)}
                            />
                          ))}
                        </div>
                        <div className="bs-k bs-blu" style={{ fontSize: 19, marginTop: 4 }}>
                          {fResult.code}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {s >= 1 && (
                  <div className="bs-math bs-fade">
                    <span className="bs-tag">Logic / Math</span>
                    <div className="bs-k bs-b" style={{ fontSize: 28, marginTop: 6 }}>
                      {meta.mathTitle}
                    </div>
                    {meta.mathLines(board.a, board.target, board.index, board.value).map((line, i) => (
                      <div key={i} className="bs-k" style={{ fontSize: 22, lineHeight: 1.3 }}>
                        • {line}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bs-side">
                <span className="bs-tag">C code</span>
                {renderCode(
                  activeLines1,
                  s >= 3 && activeLines1[0] !== undefined
                    ? { [activeLines1[0]]: { text: fResult.code, color: fResult.hit ? '#14754a' : '#cf2f2a' } }
                    : {},
                  s < 3,
                )}
              </div>
            </div>
          </>
        )}

        {/* SLIDE 2: NUMERICAL */}
        {cur === 1 && (
          <div className="bs-cols num-cols">
            <div>
              <div className="bs-strip">
                <div className="bs-row" style={{ ['--bs-z' as string]: '40px', gap: is3D ? 8 : 4, flexWrap: 'wrap' }}>
                  {fNum.a.map((v, x) => (
                    <DemoBox
                      key={x}
                      value={v}
                      size={40}
                      is3D={is3D}
                      cls={boxCls(fNum, x)}
                    />
                  ))}
                </div>
                <div className="bs-k bs-fade" key={`num-${s}`} style={{ lineHeight: 1.1 }}>
                  <div className="bs-dim" style={{ fontSize: 17 }}>
                    Step {s + 1} of {keyFrames.length} · Comparisons: {fNum.comparisons}
                  </div>
                  <div className={`bs-b ${fNum.hit ? 'bs-grn' : fNum.failed ? 'bs-red' : 'bs-blu'}`} style={{ fontSize: 25 }}>
                    {fNum.code} — {fNum.desc}
                  </div>
                </div>
              </div>

              <table className="bs-fam bs-k" style={{ fontSize: 18 }}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Array state</th>
                    <th>Action</th>
                    <th>Index</th>
                  </tr>
                </thead>
                <tbody>
                  {keyFrames.slice(0, s + 1).map((kf, idx) => (
                    <tr
                      key={idx}
                      className={idx === s ? 'pick' : ''}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setStep(1, idx)}
                    >
                      <td>{idx + 1}</td>
                      <td style={{ fontFamily: 'Consolas, monospace', fontSize: 13 }}>
                        [{kf.a.map((x) => (x === null ? '_' : x)).join(', ')}]
                      </td>
                      <td>{kf.code}</td>
                      <td>{kf.i < 0 ? '—' : kf.i}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bs-side">
              <span className="bs-tag">C code</span>
              {renderCode(
                activeLines2,
                activeLines2[0] !== undefined
                  ? { [activeLines2[0]]: { text: fNum.locals, color: '#cf2f2a' } }
                  : {},
              )}
            </div>
          </div>
        )}

        {/* SLIDE 3: PLAY */}
        {cur === 2 && (
          <div className="bs-cols">
            <div>
              <div
                className={`bs-k bs-b ${fPlay.hit ? 'bs-grn' : fPlay.failed ? 'bs-red' : 'bs-blu'}`}
                style={{ fontSize: 27, minHeight: 36 }}
              >
                {fPlay.code}
              </div>
              <div className="bs-k bs-dim" style={{ fontSize: 20, marginBottom: 14 }}>
                {fPlay.desc}
              </div>
              <div className="bs-row" style={{ ['--bs-z' as string]: '54px', gap: is3D ? 12 : 6, flexWrap: 'wrap', marginTop: 18 }}>
                {fPlay.a.map((v, k) => (
                  <div key={k} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                    <DemoBox value={v} size={54} is3D={is3D} cls={boxCls(fPlay, k)} />
                    <span style={{ fontFamily: 'Consolas, monospace', fontSize: 12, color: '#566173' }}>
                      [{k}]{k === fPlay.i ? ' ←' : ''}
                    </span>
                  </div>
                ))}
              </div>
              <div className="bs-k" style={{ fontSize: 22, marginTop: 16 }}>
                Step: {playIdx + 1} / {frames.length} &nbsp;&nbsp;&nbsp; Comparisons: {fPlay.comparisons}
              </div>
              <div className="bs-ctl">
                <button
                  className="bs-btn main"
                  style={{ minWidth: 88 }}
                  onClick={() => {
                    if (playing) setPlaying(false)
                    else {
                      if (playIdx >= frames.length - 1) setPlayIdx(0)
                      setPlaying(true)
                    }
                  }}
                >
                  {playing ? 'Pause' : playIdx >= frames.length - 1 ? 'Again' : 'Play'}
                </button>
                <button
                  className="bs-btn"
                  disabled={playIdx >= frames.length - 1}
                  onClick={() => {
                    setPlaying(false)
                    setPlayIdx((x) => Math.min(x + 1, frames.length - 1))
                  }}
                >
                  One line
                </button>
                <button
                  className="bs-btn"
                  onClick={() => {
                    setPlaying(false)
                    setPlayIdx(0)
                  }}
                >
                  Restart
                </button>
                <label>
                  Speed
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                  />
                </label>
              </div>
            </div>
            <div className="bs-side">
              <span className="bs-tag">C code, running</span>
              {renderCode(
                activeLines3,
                activeLines3[0] !== undefined
                  ? { [activeLines3[0]]: { text: fPlay.locals, color: fPlay.hit ? '#14754a' : '#cf2f2a' } }
                  : {},
              )}
            </div>
          </div>
        )}

        {/* SLIDE 4: BASICS */}
        {cur === 3 && (
          <>
            <div className="bs-half">
              <div>
                <div className="bs-k bs-b" style={{ fontSize: 32 }}>
                  Time complexity = how many runs as n grows
                </div>
                <div className="bs-k" style={{ fontSize: 23, marginTop: 8, lineHeight: 1.35 }}>
                  <b>{meta.title}</b> belongs to{' '}
                  <span className="bs-b bs-red">{meta.growthKind}</span>.
                  <br />
                  Each green box below represents <b>1 operation</b>.
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14 }}>
                  <span className="bs-k" style={{ fontSize: 22 }}>n =</span>
                  <button className="bs-btn" onClick={() => setN4((x) => Math.max(1, x - 1))}>−</button>
                  <b className="bs-k" style={{ fontSize: 26, minWidth: 24, textAlign: 'center' }}>{n4}</b>
                  <button className="bs-btn" onClick={() => setN4((x) => Math.min(10, x + 1))}>+</button>
                  <span className="bs-k bs-b bs-grn" style={{ fontSize: 28, marginLeft: 8 }}>
                    Runs: {growthCount(meta.growthKind, n4)}
                  </span>
                </div>
              </div>
              <div className="bs-side">
                <div
                  className="bs-cells"
                  style={{
                    gridTemplateColumns:
                      meta.growthKind === 'O(n²)'
                        ? `repeat(${n4}, 17px)`
                        : `repeat(${growthCount(meta.growthKind, n4)}, 17px)`,
                  }}
                >
                  {Array.from({ length: growthCount(meta.growthKind, n4) }).map((_, idx) => (
                    <u key={`${n4}-${idx}`} className="on" />
                  ))}
                </div>
              </div>
            </div>
            <table className="bs-fam bs-k">
              <thead>
                <tr>
                  <th>Pattern</th>
                  <th>n = 5</th>
                  <th>n = 10</th>
                  <th>Short form</th>
                </tr>
              </thead>
              <tbody>
                {(['O(1)', 'O(log n)', 'O(n)', 'O(n²)'] as const).map((kind) => (
                  <tr key={kind} className={meta.growthKind === kind ? 'pick' : ''}>
                    <td>
                      {kind === 'O(1)'
                        ? 'Direct jump (no loop)'
                        : kind === 'O(log n)'
                          ? 'Halving each step'
                          : kind === 'O(n)'
                            ? 'One loop over n'
                            : 'Loop inside a loop'}
                    </td>
                    <td>{growthCount(kind, 5)}</td>
                    <td>{growthCount(kind, 10)}</td>
                    <td className="bs-b bs-red">{kind}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* SLIDE 5: BY CODE */}
        {cur === 4 && (
          <div className="bs-cols">
            <div>
              <span className="bs-tag">Our {meta.title} code</span>
              {renderCode(
                Object.keys(meta.byCode.notes).map(Number),
                meta.byCode.notes,
              )}
            </div>
            <div className="bs-side bs-k bs-r5">
              {meta.byCode.rows.map((r, i) => (
                <div key={i} className="ln bs-fade">
                  <span>{r.label}</span>
                  <b className={r.cls}>{r.value}</b>
                </div>
              ))}
              <div className="ln tot bs-fade">
                <b>Time</b>
                <b className="bs-red">{meta.byCode.time}</b>
              </div>
              <div className="ln tot bs-fade" style={{ marginTop: 16 }}>
                <b>Space</b>
                <b className="bs-red">{meta.byCode.space}</b>
              </div>
              <div className="bs-dim" style={{ fontSize: 20, marginTop: 8 }}>
                {meta.byCode.spaceNote}
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 6: MASTER THEOREM */}
        {cur === 5 && (
          <div className="bs-cols bs-k">
            <div>
              <span className="bs-tag">1. Make the recurrence</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                <div className="bs-row" style={{ gap: is3D ? 8 : 4 }}>
                  {board.a.slice(0, 5).map((v, k) => (
                    <DemoBox
                      key={k}
                      value={v}
                      size={40}
                      is3D={is3D}
                      cls={meta.master.mode === 'divide' && k === Math.floor((Math.min(5, board.a.length) - 1) / 2) ? 'g' : ''}
                    />
                  ))}
                </div>
                <span style={{ fontSize: 20 }}>{meta.master.passLabel}</span>
              </div>
              {s >= 1 && (
                <div className="bs-rec bs-fade">
                  <div><b>T(n)</b></div>
                  <div><b>=</b></div>
                  <div className="bs-blu"><b>{meta.master.recurrence[0]}</b></div>
                  {meta.master.recurrence[1] && <div><b>{meta.master.recurrence[1]}</b></div>}
                  {meta.master.recurrence[2] && <div className="bs-grn"><b>{meta.master.recurrence[2]}</b></div>}
                </div>
              )}
              {s >= 2 && (
                <div className="bs-fade" style={{ fontSize: 24, marginTop: 8 }}>
                  {meta.master.clean}
                </div>
              )}
              {s >= 3 && meta.master.params && (
                <div className="bs-fade" style={{ fontSize: 26, marginTop: 10 }}>
                  <b className="bs-red">a = {meta.master.params.a}</b>, &nbsp;
                  <b className="bs-blu">b = {meta.master.params.b}</b>, &nbsp;
                  <b className="bs-grn">p = {meta.master.params.p}</b>
                  <div className="bs-dim" style={{ fontSize: 21, marginTop: 4 }}>
                    {meta.master.params.formula}
                  </div>
                </div>
              )}
            </div>
            <div className="bs-side">
              <span className="bs-tag">
                {meta.master.mode === 'divide'
                  ? '2. Divide-and-Conquer Master Theorem'
                  : meta.master.mode === 'subtract'
                    ? '2. Subtract-and-Conquer Master Theorem'
                    : '2. Constant-Time Check'}
              </span>
              <table className="bs-fam" style={{ fontSize: 23 }}>
                <tbody>
                  {meta.master.table.map((row, i) => (
                    <tr key={i} className={row.pick && s >= 4 ? 'pick' : ''}>
                      <td className={row.pick ? 'bs-b' : ''}>{row.cond}</td>
                      <td className={row.pick ? 'bs-b' : ''}>{row.res}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ marginTop: 10, fontSize: 22 }}>{meta.master.conclusion}</div>
              <span className="bs-big-badge bs-wr">Time = {meta.master.time}</span>
              <div style={{ marginTop: 14 }}>
                <span className="bs-tag">3. Space</span>
                <div style={{ fontSize: 22, marginTop: 4 }}>
                  {meta.master.spaceReason} → <b className="bs-red">Space = {meta.master.space}</b>
                </div>
                {meta.master.extraNote && (
                  <div className="bs-blu" style={{ fontSize: 19, marginTop: 6 }}>
                    💡 {meta.master.extraNote}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bs-foot">
        <div className="bs-hint">{hint ? `Next: ${hint}` : 'End of the lesson'}</div>
        <span className="bs-head-spacer" />
        <div className="bs-nav">
          <button className="bs-btn" disabled={cur === 0 && s === 0} onClick={back}>
            Back
          </button>
          <button className="bs-btn main" disabled={cur === 5 && s === curMax} onClick={next}>
            Next
          </button>
        </div>
      </div>

      {dlgOpen && (
        <div className="bs-dlg-backdrop" onClick={() => setDlgOpen(false)}>
          <form className="bs-dlg bs-dlg-wide" onSubmit={applyNumbers} onClick={(e) => e.stopPropagation()}>
            <p style={{ margin: '0 0 6px', fontWeight: 700, fontSize: 16 }}>
              Edit array boxes
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, color: '#566173' }}>
                No commas needed — jump with <b>Space</b>, <b>Tab</b>, or arrows.
              </span>
              <div className="bs-dim-seg" role="group" aria-label="Auto-advance to next box">
                {([0, 1, 2] as const).map((m) => (
                  <button key={m} type="button" aria-pressed={autoJump === m} onClick={() => setAutoJump(m)}>
                    {m === 0 ? 'Manual' : `${m}-digit auto`}
                  </button>
                ))}
              </div>
            </div>
            <div className="bs-edit-grid">
              {boxDrafts.map((val, idx) => (
                <div key={idx} className="bs-edit-cell">
                  <input
                    ref={(el) => {
                      boxRefs.current[idx] = el
                    }}
                    className="bs-edit-box"
                    inputMode="numeric"
                    value={val}
                    aria-label={`Element ${idx}`}
                    onChange={(e) => updateBox(idx, e.target.value)}
                    onKeyDown={(e) => handleBoxKeyDown(e, idx)}
                    onFocus={(e) => e.currentTarget.select()}
                  />
                  <span className="bs-edit-idx">[{idx}]</span>
                  {boxDrafts.length > 2 && (
                    <button
                      type="button"
                      className="bs-edit-del"
                      title={`Remove box ${idx}`}
                      onClick={() => setBoxDrafts((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              {boxDrafts.length < 8 && (
                <button
                  type="button"
                  className="bs-edit-add"
                  title="Add array box"
                  onClick={() => {
                    const nextIdx = boxDrafts.length
                    setBoxDrafts((prev) => [...prev, ''])
                    setTimeout(() => boxRefs.current[nextIdx]?.focus(), 20)
                  }}
                >
                  +
                </button>
              )}
            </div>
            {err && <p className="bs-red" style={{ margin: '8px 0 0', fontSize: 13 }}>{err}</p>}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 16 }}>
              <button
                type="button"
                className="bs-btn"
                onClick={() => {
                  const st = new Set<number>()
                  const count = Math.max(2, Math.min(8, boxDrafts.length))
                  while (st.size < count) st.add(1 + Math.floor(Math.random() * 98))
                  setBoxDrafts([...st].map(String))
                }}
              >
                Random
              </button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="bs-btn" onClick={() => setDlgOpen(false)}>Cancel</button>
                <button type="submit" className="bs-btn main">Use these numbers</button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
