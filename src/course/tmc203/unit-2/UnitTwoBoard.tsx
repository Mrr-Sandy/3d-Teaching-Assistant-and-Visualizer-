import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { useNextTopic } from '../../../nextTopic'
import { boardNavigation } from '../../../boardNavigation'
import { DemoControlsShutter, type DemoControlProps } from '../../../DemoControlsShutter'
import '../../../basicTerminologyDemo.css'
import './unit2Board.css'
import { OperationsDetailVideo, type OperationKind } from './videos/OperationsDetailVideo'
import { OperationsVideo } from './videos/OperationsVideo'
import { GeneralTreesIdeaVideo } from './GeneralTreesIdeaVideo'
import { GeneralTreesLevelVideo } from './videos/GeneralTreesLevelVideo'
import { GeneralTreesProgramVideo } from './videos/GeneralTreesProgramVideo'
import { GeneralTreesStoreVideo } from './videos/GeneralTreesStoreVideo'
import { GeneralTreesTimeVideo } from './videos/GeneralTreesTimeVideo'
import { GeneralTreesWordsVideo } from './videos/GeneralTreesWordsVideo'
import { renderAst, renderSafeHtml, type AstValue } from './astRender'
import {
  UNIT2_BOARDS,
  getTopicRunners,
  type CompiledProgramSlide,
  type CompiledRunSlide,
  type CompiledSeeSlide,
  type CompiledSlide,
  type CompiledStaticSlide,
  type CompiledTopic,
} from './runners'
import {
  codeLen,
  codeLines,
  esc,
  readF,
  resetSeed,
  sideW,
  type DryFrame,
  type DryResult,
  type DryRunner,
  type PlayRunner,
} from './u2Engine'

const BW = 1600
const MIN_BH = 740

function noteWidth(x: unknown) {
  return String(x).replace(/<[^>]*>/g, '').length * 0.8
}

function unwrapAstContainer(node: AstValue, className: string): AstValue[] {
  if (
    Array.isArray(node) &&
    node[0] === 'div' &&
    typeof node[1]?.className === 'string' &&
    node[1].className.split(/\s+/).includes(className)
  ) {
    return node.slice(2) as AstValue[]
  }
  return [node]
}

function CodePanel({
  code,
  fn,
  seen,
  hot,
  note,
  all,
  fin,
  frames,
  cap = 999,
  maxCodeH = 560,
}: {
  code: Record<string, string>
  fn: string
  seen: Set<number>
  hot: number[]
  note: Record<number, string>
  all?: boolean
  fin?: boolean
  frames?: DryFrame[]
  cap?: number
  maxCodeH?: number
}) {
  const cw = frames ? Math.min(cap, sideW(code, frames)) : 640
  const lines = codeLines(code, fn)
  const brace = (l: string) => /^\s*[{}]*\s*$/.test(l)
  const aux = (l: string) =>
    /^\s*(\}\s*else\s*\{|else\s*\{|for \(.*|(int|char|struct node)\b[^(]*;|char c = s\[i\];)$/.test(l)
  const n = Math.max(1, lines.length)
  const len = frames
    ? codeLen(code, fn, frames)
    : Math.max(...lines.map((l, i) => l.length + (note[i] ? noteWidth(note[i]) + 2 : 0)), 24)
  const fz = Math.min(24, cw / (len * 0.602), (maxCodeH / n) * 0.64)
  const lh = Math.min(46, maxCodeH / n)

  let prevOn = false
  const maxSeen = Math.max(-1, ...seen)

  return (
    <div
      className="code"
      style={{ fontSize: `${fz.toFixed(1)}px`, ['--lh' as string]: `${lh.toFixed(1)}px` }}
    >
      {lines.map((l, i) => {
        const on =
          Boolean(all) ||
          seen.has(i) ||
          (brace(l) && prevOn) ||
          (i === 0 && !brace(l)) ||
          (aux(l) && maxSeen > i)
        if (!brace(l)) prevOn = on
        const isHot = hot.includes(i)
        if (!on && !fin) {
          const indent = ((l.match(/^ */)?.[0].length ?? 0) * 0.6).toFixed(1)
          const width = (l.trim().length * 0.6).toFixed(1)
          return (
            <div key={i} className="cl gh">
              <span style={{ marginLeft: `${indent}em`, width: `${width}em` }} />
            </div>
          )
        }
        const nText = note[i]
        const noteScale = nText
          ? (
              1.08 *
              Math.max(0.7, Math.min(1, (cw / (fz * 0.602) - l.length - 2) / Math.max(1, noteWidth(nText))))
            ).toFixed(2)
          : undefined
        return (
          <div key={i} className={`cl ${isHot ? 'hot' : on ? '' : 'off'}`}>
            <span>{l || ' '}</span>
            {nText ? (
              <i style={noteScale ? { fontSize: `${noteScale}em` } : undefined}>
                {renderSafeHtml(nText, `n-${i}`)}
              </i>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

function RunSlideView({
  runner,
  step,
  val,
  frames,
  onAsk,
  maxCodeH,
}: {
  runner: DryRunner
  step: number
  val: string
  frames: DryResult
  onAsk: () => void
  maxCodeH?: number
}) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const sayRef = useRef<HTMLDivElement | null>(null)
  const calcRef = useRef<HTMLDivElement | null>(null)
  const fgxRef = useRef<HTMLDivElement | null>(null)

  const f = step > 0 ? frames[step - 1] ?? frames[frames.length - 1] : null
  const cur = f ?? {
    fig: frames[0]?.before ?? frames[0]?.fig ?? '',
    say: runner.start || 'Tap Next to begin.',
    calc: '',
    fn: frames[0]?.fn ?? Object.keys(runner.code)[0],
    hot: [] as number[],
    note: {} as Record<number, string>,
    log: 0,
    c: '',
  }
  const seen = new Set<number>()
  frames.slice(0, step).forEach((x) => {
    if (x.fn === cur.fn) x.hot.forEach((lineIdx) => seen.add(lineIdx))
  })
  const rows = (frames.rows || []).slice(0, cur.log || 0)
  const titleStr = typeof runner.title === 'function' ? runner.title(val) : runner.title
  const qStr = runner.sentence ? '' : frames.q ? frames.q(f) : esc(val)
  const cw = sideW(runner.code, frames) + 50

  useLayoutEffect(() => {
    const root = rootRef.current
    const sEl = sayRef.current
    const cEl = calcRef.current
    const fgx = fgxRef.current
    if (!root || !sEl || !cEl || !fgx) return
    const vb = fgx.querySelector<HTMLElement>('.vb:not(.cs)')
    if (vb && !root.closest('.port')) {
      fgx.style.gridTemplateRows = `minmax(${vb.offsetHeight + 6}px, 370px)`
    } else {
      fgx.style.gridTemplateRows = ''
    }
    const logEl = root.querySelector<HTMLElement>('.log')
    if (logEl) logEl.scrollTop = logEl.scrollHeight
  }, [frames, step])

  return (
    <div
      ref={rootRef}
      className={`rn wc ${runner.wide ? 'wide' : ''} ${frames.cols ? '' : 'nolog'}`}
      style={{ ['--cw' as string]: `${cw}px` }}
    >
      <div className="lf">
        <div className="q">
          {titleStr ? <b>{titleStr} </b> : null}
          {qStr ? renderSafeHtml(qStr, 'rq') : null}
          {runner.ask ? (
            <>
              {' '}
              <button type="button" className="btn sm" onClick={onAsk}>
                Change question
              </button>
            </>
          ) : null}
        </div>
        <div ref={sayRef} className={`say ${cur.c || ''}`} data-now>
          {cur.say ? renderSafeHtml(cur.say, `rs-${step}`) : '\u00a0'}
        </div>
        <div ref={calcRef} className="calc" data-now>
          {cur.calc ? renderSafeHtml(cur.calc, `rc-${step}`) : '\u00a0'}
        </div>
        <div className="fl2">
          <div ref={fgxRef} className="fgx">
            {renderSafeHtml(cur.fig, `rf-${step}`)}
          </div>
          {frames.cols ? (
            <div className="log">
              <table className="tb lg">
                <thead>
                  <tr>
                    {frames.cols.map((c, idx) => (
                      <th key={idx}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i} className={i === rows.length - 1 ? 'last' : ''}>
                      {r.map((cell, j) => (
                        <td key={j}>{renderSafeHtml(cell, `rl-${i}-${j}`)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </div>
      <div className="rt">
        <span className="tag">C code. The yellow line is running now.</span>
        <CodePanel
          code={runner.code}
          fn={cur.fn}
          seen={seen}
          hot={cur.hot}
          note={cur.note}
          all={true}
          fin={true}
          frames={frames}
          maxCodeH={maxCodeH}
        />
      </div>
    </div>
  )
}

function PlaySlideView({ runner, maxCodeH }: { runner: PlayRunner; maxCodeH?: number }) {
  const [state] = useState<Record<string, any>>(() => runner.init())
  const [initialRun] = useState(() => {
    resetSeed()
    return runner.btns[0].run(state)
  })
  const [frames, setFrames] = useState<DryResult>(initialRun.F)
  const [qHtml, setQHtml] = useState<string>(initialRun.q)
  const [activeBtn, setActiveBtn] = useState(0)
  const [idx, setIdx] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const fgxRef = useRef<HTMLDivElement | null>(null)

  const loadButton = useCallback(
    (btnIdx: number) => {
      setPlaying(false)
      setActiveBtn(btnIdx)
      resetSeed()
      const res = runner.btns[btnIdx].run(state)
      setFrames(res.F)
      setQHtml(res.q)
      setIdx(-1)
    },
    [runner, state],
  )

  useEffect(() => {
    if (!playing) return
    if (idx >= frames.length - 1) {
      setPlaying(false)
      return
    }
    const delay = idx < 0 ? 300 : readF(frames[idx]) * speed
    const t = window.setTimeout(() => {
      setIdx((prev) => {
        if (prev >= frames.length - 1) {
          setPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, delay)
    return () => window.clearTimeout(t)
  }, [playing, idx, frames, speed])

  useLayoutEffect(() => {
    const fgx = fgxRef.current
    if (!fgx) return
    const vb = fgx.querySelector<HTMLElement>('.vb:not(.cs)')
    if (vb && !fgx.closest('.port')) {
      fgx.style.gridTemplateRows = `minmax(${vb.offsetHeight + 6}px, 370px)`
    } else {
      fgx.style.gridTemplateRows = ''
    }
  }, [frames, idx])

  const startText = runner.start || 'Press Next step. Read, look at the tree, then press again.'
  const x =
    idx < 0
      ? {
          fig: frames[0]?.before ?? frames[0]?.fig ?? '',
          fn: frames[0]?.fn ?? Object.keys(runner.code)[0],
          hot: [] as number[],
          note: {} as Record<number, string>,
          say: startText,
          calc: '',
          c: '',
        }
      : frames[idx] ?? frames[frames.length - 1]
  const cw = Math.min(720, sideW(runner.code, frames)) + 50

  return (
    <div className="rn pl nolog wc" style={{ ['--cw' as string]: `${cw}px` }}>
      <div className="lf">
        <div className="pb">
          {runner.btns.map((b, i) => (
            <button
              key={b.label}
              type="button"
              className={`btn ${i === activeBtn ? 'main' : ''}`}
              onClick={() => loadButton(i)}
            >
              {b.label}
            </button>
          ))}
        </div>
        <div className="q">{qHtml ? renderSafeHtml(qHtml, 'pq') : '\u00a0'}</div>
        <div className={`say ${x.c || ''}`}>{x.say ? renderSafeHtml(x.say, `ps-${idx}`) : '\u00a0'}</div>
        <div className="calc">{x.calc ? renderSafeHtml(x.calc, `pc-${idx}`) : '\u00a0'}</div>
        <div className="fl2">
          <div ref={fgxRef} className="fgx">
            {renderSafeHtml(x.fig, `pf-${idx}`)}
          </div>
        </div>
        <div className="pc">
          <button
            type="button"
            className="btn"
            disabled={idx < 0}
            onClick={() => {
              setPlaying(false)
              setIdx((prev) => Math.max(-1, prev - 1))
            }}
          >
            Back
          </button>
          <button
            type="button"
            className="btn main"
            disabled={idx >= frames.length - 1}
            onClick={() => {
              setPlaying(false)
              setIdx((prev) => Math.min(frames.length - 1, prev + 1))
            }}
          >
            Next step
          </button>
          <button
            type="button"
            className="btn"
            disabled={idx >= frames.length - 1 && !playing}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>
      </div>
      <div className="rt">
        <div className="pt">
          <span className="tag">The yellow line is running now</span>
          <label>
            Speed{' '}
            <select value={String(speed)} onChange={(e) => setSpeed(Number(e.target.value))}>
              <option value="1.7">Slow</option>
              <option value="1">Normal</option>
              <option value="0.5">Fast</option>
            </select>
          </label>
          <span id="pno">
            Step {idx + 1} of {frames.length}
          </span>
        </div>
        <CodePanel
          code={runner.code}
          fn={x.fn}
          seen={new Set()}
          hot={x.hot}
          note={x.note}
          all={true}
          frames={frames}
          cap={720}
          maxCodeH={maxCodeH}
        />
      </div>
    </div>
  )
}

function SeeSlideView({
  slide,
  paths,
  step,
  pick,
  onPick,
}: {
  slide: CompiledSeeSlide
  paths: string[]
  step: number
  pick: string | null
  onPick: (val: string) => void
}) {
  const mx = slide.cues.length
  const cue = step < mx ? slide.cues[step] : null
  const isQuiz = !cue
  const isCorrect = pick !== null && pick === slide.quiz.answer
  const figNodes = unwrapAstContainer(cue ? cue.figure : slide.quiz.figure, 'sf')
  const lineNodes = cue ? unwrapAstContainer(cue.line, 'sl2') : []

  return (
    <div className="see">
      <div className="sq">
        <h2>{cue ? cue.question : slide.quiz.question}</h2>
        <span className="sn">{cue ? `${step + 1} / ${mx}` : 'Try it'}</span>
      </div>
      <div className="sf">
        {figNodes.map((n, i) =>
          renderAst(n, paths, `see-${step}-${i}`, {
            onPick: isQuiz ? onPick : undefined,
          }),
        )}
      </div>
      {cue ? (
        <div className="sl2" data-now="">
          {lineNodes.map((n, i) => renderAst(n, paths, `seel-${step}-${i}`))}
        </div>
      ) : (
        <>
          <div className="pk">
            {slide.quiz.options.map((opt) => (
              <button
                key={opt}
                type="button"
                data-pk={opt}
                className={`btn ${pick === opt ? (isCorrect ? 'ok' : 'no') : ''}`}
                onClick={() => onPick(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
          <div
            id="pkr"
            className={`sl2 ${pick ? (isCorrect ? 'grn' : 'red') : ''}`}
            aria-live="polite"
          >
            {pick
              ? isCorrect
                ? `Correct. ${slide.quiz.why}`
                : slide.quiz.hint || 'Not this one. Look at the picture again.'
              : '\u00a0'}
          </div>
        </>
      )}
    </div>
  )
}

const OPERATIONS_VIDEOS: Record<string, { name: string; videoKey: 'operations' | 'recursion' | OperationKind }> = {
  Idea: { name: 'Video', videoKey: 'operations' },
  Recursion: { name: 'Recursion video', videoKey: 'recursion' },
  Search: { name: 'Search video', videoKey: 'search' },
  Insert: { name: 'Insert video', videoKey: 'insert' },
  Delete: { name: 'Delete video', videoKey: 'delete' },
  Count: { name: 'Count video', videoKey: 'count' },
  Height: { name: 'Height video', videoKey: 'height' },
  'Time: code': { name: 'Time code video', videoKey: 'timeCode' },
  'Time: math': { name: 'Time math video', videoKey: 'timeMath' },
  Program: { name: 'Program video', videoKey: 'program' },
}

const GENERAL_TREE_VIDEOS: Record<
  string,
  { name: string; videoKey: 'idea' | 'words' | 'level' | 'store' | 'time' | 'program' }
> = {
  Idea: { name: 'Video', videoKey: 'idea' },
  Words: { name: 'Words video', videoKey: 'words' },
  Level: { name: 'Level video', videoKey: 'level' },
  'Store it': { name: 'Store video', videoKey: 'store' },
  'Time: math': { name: 'Time video', videoKey: 'time' },
  Program: { name: 'Program video', videoKey: 'program' },
}

export function UnitTwoBoard({
  lessonId,
  videoMode,
  isFullscreen,
  onToggleFullscreen,
  ...controlProps
}: {
  lessonId: number
  videoMode?: 'general-trees-full'
} & DemoControlProps) {
  const baseTopic = UNIT2_BOARDS[lessonId] as CompiledTopic
  const topic = useMemo<CompiledTopic>(() => {
    const videos = lessonId === 201 ? OPERATIONS_VIDEOS : GENERAL_TREE_VIDEOS
    if (lessonId !== 201 && videoMode !== 'general-trees-full') return baseTopic
    const slides: CompiledSlide[] = []
    for (const s of baseTopic.slides) {
      slides.push(s)
      const vid = videos[s.name]
      if (vid) slides.push({ kind: 'video', name: vid.name, videoKey: vid.videoKey, hints: [] })
    }
    return { ...baseTopic, slides }
  }, [baseTopic, lessonId, videoMode])
  const nextTopic = useNextTopic()
  const runners = useMemo(() => getTopicRunners(lessonId), [lessonId])

  const [slideIdx, setSlideIdx] = useState(0)
  const [steps, setSteps] = useState<Record<number, number>>({})
  const [boardZoom, setBoardZoom] = useState(1)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [seePick, setSeePick] = useState<Record<number, string | null>>({})

  const [runVals, setRunVals] = useState<Record<string, string>>({})
  const [runFrames, setRunFrames] = useState<Record<string, DryResult>>({})
  const [askSlideName, setAskSlideName] = useState<string | null>(null)
  const [draftVal, setDraftVal] = useState('')
  const [draftErr, setDraftErr] = useState('')
  const dialogRef = useRef<HTMLDialogElement | null>(null)

  const boardRef = useRef<HTMLDivElement | null>(null)
  const pageRef = useRef<HTMLDivElement | null>(null)
  const zzRef = useRef<HTMLDivElement | null>(null)
  const tabsRef = useRef<HTMLDivElement | null>(null)
  const tabDragRef = useRef<{ x: number; left: number; moved: boolean } | null>(null)
  const [tabScroll, setTabScroll] = useState({ left: false, right: false })
  const [layout, setLayout] = useState({
    w: BW,
    h: MIN_BH,
    scale: 1,
    portrait: false,
  })

  const updateTabScroll = useCallback(() => {
    const el = tabsRef.current
    if (!el) return
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    setTabScroll({
      left: el.scrollLeft > 4,
      right: maxScroll > 4 && el.scrollLeft < maxScroll - 4,
    })
  }, [])

  useEffect(() => {
    setSlideIdx(0)
    setSteps({})
    setSeePick({})
    setRunVals({})
    setRunFrames({})
    setAskSlideName(null)
  }, [lessonId])

  useEffect(() => {
    const el = tabsRef.current
    const activeTab = el?.querySelector<HTMLElement>('[aria-selected="true"]')
    activeTab?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
    const timer = window.setTimeout(updateTabScroll, 220)
    return () => window.clearTimeout(timer)
  }, [slideIdx, updateTabScroll])

  useLayoutEffect(() => {
    updateTabScroll()
    const el = tabsRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(updateTabScroll)
    ro.observe(el)
    return () => ro.disconnect()
  }, [updateTabScroll, topic.slides.length])

  const slides = topic.slides
  const curSlide = slides[slideIdx] ?? slides[0]
  const curStep = steps[slideIdx] ?? 0

  const getRunData = useCallback(
    (sl: CompiledRunSlide): { runner: DryRunner | null; val: string; frames: DryResult | null } => {
      const runner = runners?.runs[sl.name] ?? null
      if (!runner) return { runner: null, val: sl.defaultVal, frames: null }
      const val = runVals[sl.name] ?? runner.ask?.value ?? sl.defaultVal
      const cached = runFrames[sl.name]
      if (cached) return { runner, val, frames: cached }
      resetSeed()
      return { runner, val, frames: runner.make(val) }
    },
    [runners, runVals, runFrames],
  )

  const maxStepFor = useCallback(
    (sl: CompiledSlide): number => {
      if (sl.kind === 'static' || sl.kind === 'program') {
        return Math.max(0, (sl as CompiledStaticSlide | CompiledProgramSlide).order.length - 1)
      }
      if (sl.kind === 'see') {
        return (sl as CompiledSeeSlide).cues.length
      }
      if (sl.kind === 'run') {
        const { frames } = getRunData(sl)
        return frames ? frames.length : 0
      }
      return 0
    },
    [getRunData],
  )

  const curMax = maxStepFor(curSlide)

  const measureBoard = useCallback(() => {
    const el = boardRef.current
    if (!el) return
    const w = el.clientWidth
    const h = el.clientHeight
    if (!w || !h) return
    const portrait = w < 820 || h > w * 1.05
    if (portrait) {
      setLayout({ w: 0, h: 0, scale: 1, portrait: true })
      return
    }
    // Always fill full container width and height cleanly (matching Aditya stage proportion)
    const baseScale = w / BW
    const logicalH = Math.max(580, Math.round(h / baseScale))
    setLayout({
      w: BW,
      h: logicalH,
      scale: baseScale * boardZoom,
      portrait: false,
    })
  }, [boardZoom])

  useLayoutEffect(() => {
    if (curSlide.kind === 'video') return
    measureBoard()
    const el = boardRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measureBoard)
    ro.observe(el)
    return () => ro.disconnect()
  }, [measureBoard, curSlide.kind])

  // Auto-fit static slides (`zoom` 1.3 down to 0.8) and program columns to match Aditya's board geometry
  useLayoutEffect(() => {
    const pg = pageRef.current
    const zz = zzRef.current
    if (!pg || !zz) return

    const fullHeightKind =
      curSlide.kind === 'run' ||
      curSlide.kind === 'play' ||
      curSlide.kind === 'see' ||
      curSlide.kind === 'program'

    if (fullHeightKind || layout.portrait) {
      zz.style.zoom = ''
      zz.style.height = '100%'
    } else {
      zz.style.height = ''
      let best = 0.65
      for (let v = 1.25; v >= 0.65; v -= 0.05) {
        zz.style.zoom = v.toFixed(2)
        if (pg.scrollHeight <= pg.clientHeight + 2 && pg.scrollWidth <= pg.clientWidth + 2) {
          best = v
          break
        }
      }
      zz.style.zoom = best.toFixed(2)
    }

    if (curSlide.kind !== 'program') return
    const grid = pg.querySelector<HTMLElement>('.prg2')
    if (!grid) return
    if (layout.portrait) {
      grid.style.removeProperty('--pl')
      pg.querySelectorAll<HTMLElement>('.pn').forEach((e) => {
        e.style.fontSize = ''
        e.style.display = ''
        const pf = e.querySelector<HTMLElement>('.pf')
        if (pf) {
          pf.style.display = ''
          const prev = pf.previousElementSibling as HTMLElement | null
          if (prev) prev.style.display = ''
        }
      })
      return
    }
    const linePx = Math.max(30, Math.min(37, Math.floor((grid.clientHeight / 21) * 2) / 2))
    grid.style.setProperty('--pl', `${linePx}px`)
    pg.querySelectorAll<HTMLElement>('.pn').forEach((e) => {
      e.style.display = ''
      const pf = e.querySelector<HTMLElement>('.pf')
      if (pf) {
        pf.style.display = ''
        const prev = pf.previousElementSibling as HTMLElement | null
        if (prev) prev.style.display = ''
      }
      let f = 30
      for (; f > 24; f -= 1) {
        e.style.fontSize = `${f}px`
        if (e.scrollHeight <= e.clientHeight + 1) break
      }
      if (e.matches('.mb') && e.scrollHeight > e.clientHeight + 2) {
        e.style.display = 'none'
        return
      }
      if (pf && pf.clientHeight < 120) {
        const prev = pf.previousElementSibling as HTMLElement | null
        if (prev) prev.style.display = 'none'
        pf.style.display = 'none'
        for (f = 30; f > 24; f--) {
          e.style.fontSize = `${f}px`
          if (e.scrollHeight <= e.clientHeight + 1) break
        }
      }
    })
  }, [curSlide, curStep, layout])

  useEffect(() => {
    const dlg = dialogRef.current
    if (!dlg) return
    if (askSlideName && !dlg.open) {
      dlg.showModal()
    } else if (!askSlideName && dlg.open) {
      dlg.close()
    }
  }, [askSlideName])

  const setStep = (idx: number, value: number) => {
    setSteps((prev) => ({ ...prev, [idx]: Math.max(0, Math.min(maxStepFor(slides[idx]), value)) }))
  }

  const goBack = () => {
    if (curStep > 0) {
      setStep(slideIdx, curStep - 1)
    } else if (slideIdx > 0) {
      const prevIdx = slideIdx - 1
      setSlideIdx(prevIdx)
      setSteps((prev) => ({ ...prev, [prevIdx]: maxStepFor(slides[prevIdx]) }))
    }
  }

  const goNext = () => {
    if (curStep < curMax) {
      setStep(slideIdx, curStep + 1)
    } else if (slideIdx < slides.length - 1) {
      setSlideIdx(slideIdx + 1)
    } else if (nextTopic) {
      nextTopic()
    }
  }

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedKey(key)
    window.setTimeout(() => {
      setCopiedKey((cur) => (cur === key ? null : cur))
    }, 1400)
  }

  const openAskDialog = (sl: CompiledRunSlide) => {
    const { val } = getRunData(sl)
    setDraftVal(val)
    setDraftErr('')
    setAskSlideName(sl.name)
  }

  const activeAskRunner = askSlideName && runners?.runs[askSlideName] ? runners.runs[askSlideName] : null

  const applyDraft = () => {
    if (!askSlideName || !activeAskRunner) return
    try {
      resetSeed()
      const nextF = activeAskRunner.make(draftVal)
      if (!nextF.length) throw Error('Nothing to do.')
      setRunVals((prev) => ({ ...prev, [askSlideName]: draftVal }))
      setRunFrames((prev) => ({ ...prev, [askSlideName]: nextF }))
      setSteps((prev) => ({ ...prev, [slideIdx]: 0 }))
      setAskSlideName(null)
    } catch (err) {
      setDraftErr(err instanceof Error ? err.message : String(err))
    }
  }

  const renderSlideBody = () => {
    if (curSlide.kind === 'static' || curSlide.kind === 'program') {
      const stateIdx = curSlide.order[Math.min(curStep, curSlide.order.length - 1)] ?? 0
      const ast = curSlide.states[stateIdx]
      const children =
        Array.isArray(ast) && ast[0] === 'div' && Object.keys(ast[1] ?? {}).length === 0
          ? (ast.slice(2) as AstValue[])
          : [ast]
      return children.map((node, i) =>
        renderAst(node, topic.paths, `st-${slideIdx}-${stateIdx}-${i}`, {
          step: curStep,
          copied: copiedKey === `${slideIdx}-${stateIdx}`,
          onCopy:
            curSlide.kind === 'program'
              ? () => handleCopy(curSlide.program, `${slideIdx}-${stateIdx}`)
              : undefined,
        }),
      )
    }
    if (curSlide.kind === 'see') {
      return (
        <SeeSlideView
          slide={curSlide}
          paths={topic.paths}
          step={curStep}
          pick={seePick[slideIdx] ?? null}
          onPick={(val) => setSeePick((prev) => ({ ...prev, [slideIdx]: val }))}
        />
      )
    }
    if (curSlide.kind === 'run') {
      const { runner, val, frames } = getRunData(curSlide)
      if (!runner || !frames) return null
      return (
        <RunSlideView
          runner={runner}
          step={Math.min(curStep, frames.length)}
          val={val}
          frames={frames}
          onAsk={() => openAskDialog(curSlide)}
          maxCodeH={layout.portrait ? 560 : Math.max(430, layout.h - 110)}
        />
      )
    }
    if (curSlide.kind === 'play') {
      if (!runners?.play) return null
      return (
        <PlaySlideView
          runner={runners.play}
          maxCodeH={layout.portrait ? 560 : Math.max(430, layout.h - 110)}
        />
      )
    }
    return null
  }

  const stageStyle = layout.portrait
    ? undefined
    : {
        width: `${Math.round(layout.w * layout.scale)}px`,
        height: `${Math.round(layout.h * layout.scale)}px`,
      }

  const pageStyle = layout.portrait
    ? undefined
    : {
        width: `${layout.w}px`,
        height: `${layout.h}px`,
        transform: `scale(${layout.scale})`,
        transformOrigin: 'top left' as const,
      }

  const scrollTabsBy = (delta: number) => {
    const el = tabsRef.current
    if (!el) return
    el.scrollBy({ left: delta, behavior: 'smooth' })
  }

  return (
    <div className="bt-demo u2-demo">
      <div className="bt-head">
        <div
          className={`u2-tabs-wrap ${tabScroll.left ? 'can-left' : ''} ${tabScroll.right ? 'can-right' : ''}`}
        >
          {tabScroll.left ? (
            <button
              type="button"
              className="u2-tabs-arrow left"
              aria-label="Scroll slides left"
              onClick={() => scrollTabsBy(-220)}
            >
              <ChevronLeft />
            </button>
          ) : null}
          <div
            ref={tabsRef}
            className="bt-tabs"
            role="tablist"
            aria-label={`${topic.title} slides`}
            onScroll={updateTabScroll}
            onWheel={(e) => {
              const el = tabsRef.current
              if (!el || el.scrollWidth <= el.clientWidth) return
              if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.preventDefault()
                el.scrollLeft += e.deltaY
                updateTabScroll()
              }
            }}
            onPointerDown={(e) => {
              const el = tabsRef.current
              if (!el || e.button !== 0 || el.scrollWidth <= el.clientWidth) return
              tabDragRef.current = { x: e.clientX, left: el.scrollLeft, moved: false }
            }}
            onPointerMove={(e) => {
              const el = tabsRef.current
              const d = tabDragRef.current
              if (!el || !d) return
              const dx = e.clientX - d.x
              if (Math.abs(dx) > 5) d.moved = true
              if (d.moved) {
                el.scrollLeft = d.left - dx
                updateTabScroll()
              }
            }}
            onPointerUp={() => {
              window.setTimeout(() => {
                tabDragRef.current = null
              }, 0)
            }}
            onPointerCancel={() => {
              tabDragRef.current = null
            }}
          >
            {slides.map((sl, i) => (
              <button
                key={`${sl.name}-${i}`}
                type="button"
                role="tab"
                aria-selected={i === slideIdx}
                onClick={(e) => {
                  if (tabDragRef.current?.moved) {
                    e.preventDefault()
                    return
                  }
                  setSlideIdx(i)
                }}
              >
                {i + 1}. {sl.name}
              </button>
            ))}
          </div>
          {tabScroll.right ? (
            <button
              type="button"
              className="u2-tabs-arrow right"
              aria-label="Scroll slides right"
              onClick={() => scrollTabsBy(220)}
            >
              <ChevronRight />
            </button>
          ) : null}
        </div>
        <span className="bt-count">
          {slideIdx + 1} / {slides.length}
        </span>
      </div>

      <div className="bt-body" ref={boardNavigation}>
        {curSlide.kind === 'video' ? (
          curSlide.videoKey === 'operations' || curSlide.videoKey === 'recursion' ? (
            <OperationsVideo key={curSlide.videoKey} recursive={curSlide.videoKey === 'recursion'} />
          ) : lessonId === 201 ? (
            <OperationsDetailVideo key={curSlide.videoKey} kind={curSlide.videoKey as OperationKind} />
          ) : curSlide.videoKey === 'words' ? (
            <GeneralTreesWordsVideo />
          ) : curSlide.videoKey === 'level' ? (
            <GeneralTreesLevelVideo />
          ) : curSlide.videoKey === 'store' ? (
            <GeneralTreesStoreVideo />
          ) : curSlide.videoKey === 'time' ? (
            <GeneralTreesTimeVideo />
          ) : curSlide.videoKey === 'program' ? (
            <GeneralTreesProgramVideo />
          ) : (
            <GeneralTreesIdeaVideo />
          )
        ) : (
          <div
            ref={boardRef}
            className={`u2-board ${layout.portrait ? 'port' : ''} ${boardZoom > 1 ? 'zoomed' : ''}`}
          >
            <div className="u2-stage-box" style={stageStyle}>
              <div ref={pageRef} className="u2-page" style={pageStyle}>
                <div ref={zzRef} className="u2-zz">
                  {renderSlideBody()}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bt-foot">
        <div className="bt-nav">
          <button
            data-board-step="back"
            type="button"
            className="bt-btn"
            disabled={slideIdx === 0 && curStep === 0}
            onClick={goBack}
          >
            <ArrowLeft /> Back
          </button>
          <button
            data-board-step="next"
            type="button"
            className="bt-btn main"
            disabled={!nextTopic && slideIdx === slides.length - 1 && curStep >= curMax}
            onClick={goNext}
          >
            {nextTopic && slideIdx === slides.length - 1 && curStep >= curMax ? 'Next topic' : 'Next'}{' '}
            <ArrowRight />
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="u2-dlg"
        onCancel={(e) => {
          e.preventDefault()
          setAskSlideName(null)
        }}
      >
        <h3>Change question</h3>
        {activeAskRunner?.ask ? (
          <>
            <p>{activeAskRunner.ask.label}</p>
            {activeAskRunner.ask.help ? <p className="u2-dlg-help">{activeAskRunner.ask.help}</p> : null}
            {activeAskRunner.ask.rows ? (
              <textarea
                rows={activeAskRunner.ask.rows}
                value={draftVal}
                onChange={(e) => {
                  setDraftVal(e.target.value)
                  if (draftErr) setDraftErr('')
                }}
              />
            ) : (
              <input
                type="text"
                value={draftVal}
                onChange={(e) => {
                  setDraftVal(e.target.value)
                  if (draftErr) setDraftErr('')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') applyDraft()
                }}
              />
            )}
            <div className="u2-dlg-err">{draftErr}</div>
            <div className="ctl">
              <button type="button" onClick={() => setAskSlideName(null)}>
                Cancel
              </button>
              <button type="button" className="primary" onClick={applyDraft}>
                Run
              </button>
            </div>
          </>
        ) : null}
      </dialog>

      <DemoControlsShutter
        {...controlProps}
        boardZoom={boardZoom}
        onZoomChange={setBoardZoom}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
      />
    </div>
  )
}
