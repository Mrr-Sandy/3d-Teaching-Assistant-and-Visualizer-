import { useNextTopic } from './nextTopic'
import { boardNavigation } from './boardNavigation'
import { ProgramCode } from './shared/lesson/ProgramCode'
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { DemoControlsShutter, type DemoControlProps } from './DemoControlsShutter'
import topicsJson from './unitTwoTopicsData.json'
import './basicTerminologyDemo.css'
import { films, FirstDiagram, TeachingVideo } from './course/tmc203/unit-2/TeachingVideo'
import programs from './course/tmc203/unit-2/programs.json'
import { UnitTwoBoard } from './course/tmc203/unit-2/UnitTwoBoard'
import { UNIT2_BOARDS } from './course/tmc203/unit-2/runners'

type TalkSlide = { kind: 'talk'; n: string; h: string; items: string[] }
type TableSlide = { kind: 'table'; n: string; h: string; cols: string[]; rows: string[][]; end?: string }
type TimeSlide = { kind: 'time'; n: string; code: string; sum: string[]; rows: string[][] }
type DeriveSlide = { kind: 'derive'; n: string; note: string }
type MathSlide = { kind: 'math'; n: string; one: string; many: string; mean: string; space: string }
type ProgSlide = { kind: 'prog'; n: string; code: string; out: string }
type VideoSlide = {kind: 'video'; n: string}
type ExamSlide = { kind: 'exam'; n: string; def: string; pts: string[]; qs: string[] }

export type Unit2Slide = TalkSlide | TableSlide | TimeSlide | DeriveSlide | MathSlide | ProgSlide | ExamSlide | VideoSlide

export interface Unit2TopicData {
  title: string
  slides: Unit2Slide[]
}

export const UNIT2_TOPICS_DATA: Record<string, Unit2TopicData> = Object.fromEntries(
  Object.entries(topicsJson as Record<string,Unit2TopicData>).map(([id, topic]) => {
    if (!films[Number(id)]) return [id,topic]
    const slides = topic.slides.map(s => s.kind === 'prog'
      ? {...s, code:(programs as Record<string,string>)[id]} : s)
    slides.splice(1,0,{kind:'video',n:'Video'})
    return [id,{...topic,slides}]
  })
)

function maxStepOf(sl: Unit2Slide): number {
  if (sl.kind === 'talk') return Math.max(0, sl.items.length - 1)
  if (sl.kind === 'table') return Math.max(0, sl.rows.length - 1 + (sl.end ? 1 : 0))
  if (sl.kind === 'time') return Math.max(0, sl.rows.length - 1)
  if (sl.kind === 'math') return 3
  if (sl.kind === 'exam') return 2
  return 0
}

function TopicIllustration({ title, slideName }: { title: string; slideName: string }) {
  const isGraph = /graph|spanning|kruskal|prim|floyd|dijkstra/i.test(title)
  if (isGraph) {
    return (
      <svg className="bt-svg" viewBox="0 0 340 200" style={{ maxWidth: 380 }} aria-label={slideName}>
        <line x1="80" y1="55" x2="260" y2="55" stroke="#1d4ed8" strokeWidth="2.6" />
        <line x1="80" y1="55" x2="80" y2="150" stroke="#64748b" strokeWidth="2.4" />
        <line x1="260" y1="55" x2="260" y2="150" stroke="#15803d" strokeWidth="2.6" />
        <line x1="80" y1="150" x2="260" y2="150" stroke="#64748b" strokeWidth="2.4" />
        <line x1="80" y1="55" x2="260" y2="150" stroke="#dc2626" strokeWidth="2.4" strokeDasharray="5 4" />
        {[
          { id: 'A', x: 80, y: 55, c: '#fee2e2', s: '#dc2626' },
          { id: 'B', x: 260, y: 55, c: '#eff6ff', s: '#1d4ed8' },
          { id: 'C', x: 80, y: 150, c: '#eff6ff', s: '#1d4ed8' },
          { id: 'D', x: 260, y: 150, c: '#dcfce7', s: '#15803d' },
        ].map((n) => (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r="20" fill={n.c} stroke={n.s} strokeWidth="2.2" />
            <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a">
              {n.id}
            </text>
          </g>
        ))}
      </svg>
    )
  }

  return (
    <svg className="bt-svg" viewBox="0 0 340 200" style={{ maxWidth: 380 }} aria-label={slideName}>
      <line x1="170" y1="34" x2="95" y2="96" stroke="#475569" strokeWidth="2.4" />
      <line x1="170" y1="34" x2="245" y2="96" stroke="#475569" strokeWidth="2.4" />
      <line x1="95" y1="96" x2="55" y2="160" stroke="#475569" strokeWidth="2.4" />
      <line x1="95" y1="96" x2="135" y2="160" stroke="#475569" strokeWidth="2.4" />
      <line x1="245" y1="96" x2="285" y2="160" stroke="#475569" strokeWidth="2.4" />
      {[
        { id: 'A', x: 170, y: 34, c: '#fee2e2', s: '#dc2626' },
        { id: 'B', x: 95, y: 96, c: '#eff6ff', s: '#1d4ed8' },
        { id: 'C', x: 245, y: 96, c: '#eff6ff', s: '#1d4ed8' },
        { id: 'D', x: 55, y: 160, c: '#dcfce7', s: '#15803d' },
        { id: 'E', x: 135, y: 160, c: '#dcfce7', s: '#15803d' },
        { id: 'F', x: 285, y: 160, c: '#dcfce7', s: '#15803d' },
      ].map((n) => (
        <g key={n.id}>
          <circle cx={n.x} cy={n.y} r="19" fill={n.c} stroke={n.s} strokeWidth="2.2" />
          <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a">
            {n.id}
          </text>
        </g>
      ))}
    </svg>
  )
}

export function UnitTwoTopicDemo({
  lessonId,
  isFullscreen,
  onToggleFullscreen,
  ...controlProps
}: {
  lessonId: number
} & DemoControlProps) {
  if (UNIT2_BOARDS[lessonId]) {
    return (
      <UnitTwoBoard
        lessonId={lessonId}
        isFullscreen={isFullscreen}
        onToggleFullscreen={onToggleFullscreen}
        {...controlProps}
      />
    )
  }
  return (
    <LegacyUnitTwoTopicDemo
      lessonId={lessonId}
      isFullscreen={isFullscreen}
      onToggleFullscreen={onToggleFullscreen}
      {...controlProps}
    />
  )
}

function LegacyUnitTwoTopicDemo({
  lessonId,
  isFullscreen,
  onToggleFullscreen,
  ...controlProps
}: {
  lessonId: number
} & DemoControlProps) {
  const topic = UNIT2_TOPICS_DATA[String(lessonId)]
  const nextTopic = useNextTopic()
  const [slide, setSlide] = useState(0)
  const [steps, setSteps] = useState<Record<number, number>>({})
  const [boardZoom, setBoardZoom] = useState(1)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setSlide(0)
    setSteps({})
    setCopied(false)
  }, [lessonId])

  if (!topic || !topic.slides.length) return null

  const curSlide = topic.slides[slide] ?? topic.slides[0]
  const curMax = curSlide.kind === 'video' ? films[lessonId].length-1 : maxStepOf(curSlide)
  const step = Math.min(steps[slide] ?? 0, curMax)

  function goNext() {
    if (step < curMax) setSteps((p) => ({ ...p, [slide]: step + 1 }))
    else if (slide < topic.slides.length - 1) {
      if (topic.slides[slide+1].kind === 'video') setSteps(p=>({...p,[slide+1]:0}))
      setSlide(slide + 1)
    }
    else nextTopic?.()
  }

  function goBack() {
    if (step > 0) setSteps((p) => ({ ...p, [slide]: step - 1 }))
    else if (slide > 0) {
      if (topic.slides[slide-1].kind === 'video') setSteps(p=>({...p,[slide-1]:films[lessonId].length-1}))
      setSlide(slide - 1)
    }
  }

  return (
    <div
      className="bt-demo"
      role="region"
      aria-label={`${topic.title} classroom lesson`}
      style={{ '--board-zoom': boardZoom } as React.CSSProperties}
    >
      <div className="bt-head">
        <div className="bt-tabs" role="tablist" aria-label={`${topic.title} slides`}>
          {topic.slides.map((s, i) => (
            <button
              key={`${s.n}-${i}`}
              type="button"
              role="tab"
              aria-selected={slide === i}
              onClick={() => setSlide(i)}
            >
              {i + 1}. {s.n}
            </button>
          ))}
        </div>
      </div>

      <div ref={boardNavigation} className="bt-body">
        {curSlide.kind === 'video' && <TeachingVideo key={lessonId} id={lessonId} index={step}
          select={i=>setSteps(p=>({...p,[slide]:i}))}/>}
        {curSlide.kind === 'talk' && (
          <div className="bt-grid">
            <div>
              <h2>{curSlide.h}</h2>
              {curSlide.items.map((txt, idx) => (
                <div key={idx} className={`bt-point ${step >= idx ? 'in' : ''}`}>
                  {txt}
                </div>
              ))}
            </div>
            <div className="bt-fig">
              {films[lessonId] ? <FirstDiagram id={lessonId} slide={curSlide.n}/> :
                <TopicIllustration title={topic.title} slideName={curSlide.h} />}
            </div>
          </div>
        )}

        {curSlide.kind === 'table' && (
          <div className="bt-single">
            <h2>{curSlide.h}</h2>
            <table className="bt-table">
              <thead>
                <tr>
                  {curSlide.cols.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {curSlide.rows.map((r, i) => (
                  <tr key={i} className={`bt-row ${step >= i ? 'in' : ''}`}>
                    {r.map((cell, k) => (
                      <td key={k} className={k === 0 ? 'b' : undefined}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {curSlide.end && (
              <div className={`bt-point ${step >= curSlide.rows.length ? 'in' : ''}`} style={{ marginTop: 14 }}>
                {curSlide.end}
              </div>
            )}
          </div>
        )}

        {curSlide.kind === 'time' && (
          <div className="bt-run-grid">
            <div>
              <span className="bt-tag">Complexity breakdown</span>
              {curSlide.code ? (
                <pre className="bt-prg">{curSlide.code}</pre>
              ) : (
                curSlide.sum.map((line, i) => (
                  <div key={i} className={`bt-point ${step >= i ? 'in' : ''}`}>
                    {line}
                  </div>
                ))
              )}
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
                  {curSlide.rows.map((r, i) => (
                    <tr key={i} className={`bt-row ${step >= i ? 'in' : ''}`}>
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
        )}

        {curSlide.kind === 'derive' && (
          <div className="bt-single">
            <h2>Derivation</h2>
            <div className="bt-point in">{curSlide.note}</div>
          </div>
        )}

        {curSlide.kind === 'math' && (
          <div className="bt-single">
            <h2>Mathematical analysis</h2>
            <div className={`bt-point ${step >= 0 ? 'in' : ''}`}>{curSlide.one}</div>
            <div className={`bt-point ${step >= 1 ? 'in' : ''}`}>{curSlide.many}</div>
            <div className={`bt-point ${step >= 2 ? 'in' : ''}`}>{curSlide.mean}</div>
            <div className={`bt-point ${step >= 3 ? 'in' : ''}`}>{curSlide.space}</div>
          </div>
        )}

        {curSlide.kind === 'prog' && (
          <div className="program-page">
            <div className="bt-prog-head">
              <h2>Full program</h2>
              <button
                type="button"
                className="bt-btn sm"
                onClick={() => {
                  navigator.clipboard?.writeText(curSlide.code).then(() => {
                    setCopied(true)
                    setTimeout(() => setCopied(false), 1600)
                  })
                }}
              >
                {copied ? 'Copied' : 'Copy code'}
              </button>
              <span className="bt-prog-out">
                Output: <code>{curSlide.out}</code>
              </span>
            </div>
            <ProgramCode code={curSlide.code} />
          </div>
        )}

        {curSlide.kind === 'exam' && (
          <div className="bt-ex">
            <div>
              <span className="bt-tag">Definition</span>
              <div className="bt-point in">{curSlide.def}</div>
              <div className={`bt-exam-block ${step >= 1 ? 'in' : ''}`}>
                <span className="bt-tag">Points to write</span>
                <ul>
                  {curSlide.pts.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className={`bt-exam-side bt-exam-block ${step >= 2 ? 'in' : ''}`}>
              <span className="bt-tag">Practice questions</span>
              <ol>
                {curSlide.qs.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ol>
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
            disabled={slide === 0 && step === 0}
            onClick={goBack}
          >
            <ArrowLeft /> Back
          </button>
          <button
            data-board-step="next"
            type="button"
            className="bt-btn main"
            disabled={!nextTopic && slide === topic.slides.length - 1 && step >= curMax}
            onClick={goNext}
          >
            {nextTopic && slide === topic.slides.length - 1 && step >= curMax ? 'Next topic' : 'Next'} <ArrowRight />
          </button>
        </div>
      </div>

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
