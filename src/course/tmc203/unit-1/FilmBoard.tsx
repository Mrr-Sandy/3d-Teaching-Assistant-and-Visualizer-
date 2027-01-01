import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  FR,
  fAng,
  fW,
  filmPlan,
  filmView,
  roughRect,
  type FilmEl,
  type FilmFrame,
  type FilmSpec,
} from './filmEngine'
import { renderRichText } from './richText'

export type VoiceClip = [number, string]
export type VoiceVideoMap = Record<string, VoiceClip>
export type VoiceLessonMap = Record<string, VoiceVideoMap>

const voiceCache = new Map<number, Promise<VoiceLessonMap | null>>()

function loadLessonVoice(lessonNo: number): Promise<VoiceLessonMap | null> {
  const cached = voiceCache.get(lessonNo)
  if (cached) return cached
  const p = fetch(`/unit1-voice/${lessonNo}.json`)
    .then((res) => (res.ok ? (res.json() as Promise<VoiceLessonMap>) : null))
    .catch(() => null)
  voiceCache.set(lessonNo, p)
  return p
}

function formatClock(s: number) {
  const sec = Math.max(0, Math.floor(s))
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`
}

function arrowHeadPath(x: number, y: number, a: number) {
  const p = (d: number) =>
    `${(x - 13 * Math.cos(a + d)).toFixed(1)} ${(y - 13 * Math.sin(a + d)).toFixed(1)}`
  return `M${p(0.5)}L${x.toFixed(1)} ${y.toFixed(1)}L${p(-0.5)}`
}

function renderArrow(x1: number, y1: number, x2: number, y2: number, cls: string) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  return (
    <>
      <path className={`ln ${cls}`} d={`M${x1} ${y1}L${x2} ${y2}`} />
      <path className={`ln ${cls}`} d={arrowHeadPath(x2, y2, a)} />
    </>
  )
}

function renderRR(x: number, y: number, w: number, h: number, c: string, seed: number) {
  const { fl, st } = roughRect(0, 0, w, h, seed)
  return (
    <g className={`rr ${c}`} transform={`translate(${x} ${y})`}>
      <path className="fl" d={fl} />
      <path className="st" d={st} />
    </g>
  )
}

function renderArt(e: FilmEl, seed: number): ReactNode {
  const c = e.c || ''
  if (e.k === 't') {
    return (
      <text
        x={0}
        y={0}
        fontSize={e.z || 30}
        className={`b ${c}`}
        textAnchor={typeof e.a === 'string' ? e.a : 'start'}
      >
        {String(e.v ?? '')}
      </text>
    )
  }
  if (e.k === 'code') {
    const z = e.z || 19
    const w = fW({ ...e, z }) + 16
    return (
      <>
        <rect className="film-hot" x={-8} y={-z * 1.1} width={w} height={z * 1.6} rx={5} />
        <text
          x={0}
          y={0}
          fontSize={z}
          className="mo"
          textAnchor={typeof e.a === 'string' ? e.a : 'start'}
        >
          {String(e.v ?? '')}
        </text>
      </>
    )
  }
  if (e.k === 'box') {
    const w = e.w ?? 86
    const h = e.h ?? 86
    const hasV = e.v !== undefined && e.v !== null && e.v !== ''
    const hasI = e.i !== undefined && e.i !== null && e.i !== ''
    return (
      <>
        {renderRR(-w / 2, -h / 2, w, h, c, seed)}
        {hasV && (
          <text
            x={0}
            y={12}
            fontSize={36}
            className={`b ${c === 'y' ? '' : c}`}
            textAnchor="middle"
          >
            {String(e.v)}
          </text>
        )}
        {hasI && (
          <text x={0} y={h / 2 + 24} fontSize={19} className="mo dim" textAnchor="middle">
            {String(e.i)}
          </text>
        )}
      </>
    )
  }
  if (e.k === 'node') {
    const L = e.two ? 34 : 0
    const R = 34
    const w = 62
    return (
      <>
        {L > 0 && (
          <>
            {renderRR(-w / 2 - L, -33, L, 66, c, seed)}
            <circle className="film-dot" cx={-w / 2 - L / 2} cy={0} r={5} />
          </>
        )}
        {renderRR(-w / 2, -33, w, 66, c, seed + 1)}
        {renderRR(w / 2, -33, R, 66, c, seed + 2)}
        <circle className="film-dot" cx={w / 2 + R / 2} cy={0} r={5} />
        <text
          x={0}
          y={12}
          fontSize={34}
          className={`b ${c === 'y' ? '' : c}`}
          textAnchor="middle"
        >
          {String(e.v ?? '')}
        </text>
      </>
    )
  }
  if (e.k === 'name') {
    const col = c || 'red'
    return e.up ? (
      <>
        {renderArrow(0, 64, 0, 40, `film-th ${col}`)}
        <text x={0} y={94} fontSize={29} className={`b ${col}`} textAnchor="middle">
          {String(e.v ?? '')}
        </text>
      </>
    ) : (
      <>
        {renderArrow(0, -64, 0, -38, `film-th ${col}`)}
        <text x={0} y={-74} fontSize={29} className={`b ${col}`} textAnchor="middle">
          {String(e.v ?? '')}
        </text>
      </>
    )
  }
  if (e.k === 'tok') {
    return (
      <>
        {renderRR(-29, -27, 58, 54, c || 'b', seed)}
        <text x={0} y={12} fontSize={34} className="b blu" textAnchor="middle">
          {String(e.v ?? '')}
        </text>
      </>
    )
  }
  if (e.k === 'no') {
    const s = e.s || 18
    return (
      <>
        <path className="ln red film-th" d={`M${-s} ${-s}L${s} ${s}`} />
        <path className="ln red film-th" d={`M${s} ${-s}L${-s} ${s}`} />
      </>
    )
  }
  if (e.k === 'o') {
    return (
      <ellipse
        className={`ln film-th ${c || 'blu'}`}
        rx={e.rx || 48}
        ry={e.ry || 46}
        transform="rotate(-6)"
      />
    )
  }
  return null
}

function renderFilmFrame(frame: FilmFrame, vb: [number, number, number, number], uid: string) {
  const entries = Object.entries(frame.S)
  return (
    <svg className="fg" viewBox={vb.join(' ')} aria-hidden="true">
      <defs>
        {entries.map(([id, n]) => {
          if (n.q <= 0 || n.q >= 1) return null
          const e = n.e
          if (e.k === 'arr' || e.k === 'line' || e.k === 'ring' || e.k === 'name' || e.k === 'ptr') {
            return null
          }
          const isText = e.k === 't' || e.k === 'code'
          const w = isText ? fW(e) + 30 : (e.w || (e.rx ? e.rx * 2 : 70)) + 20
          const an = typeof e.a === 'string' ? e.a : 'start'
          const x = isText ? (an === 'middle' ? -w / 2 : an === 'end' ? -w : -12) : -w / 2
          return (
            <clipPath key={`cp-${id}`} id={`fq-${uid}-${id}`}>
              <rect x={x} y={-120} width={w * n.q} height={240} />
            </clipPath>
          )
        })}
      </defs>

      {entries.map(([id, n], idx) => {
        const { e, q } = n
        if (q <= 0) return null
        const sh = e.sh ? 10 * Math.sin(e.sh * Math.PI * 5) * (1 - e.sh) : 0
        const op = e.o === undefined ? 1 : e.o
        const ex = e.x ?? 0
        const ey = e.y ?? 0

        let nodeEl: ReactNode = null
        if (e.k === 'arr' || e.k === 'line') {
          const x2 = ex + ((e.x2 ?? ex) - ex) * q
          const y2 = ey + ((e.y2 ?? ey) - ey) * q
          const cls = `film-th ${e.c || ''}`
          nodeEl = (
            <g opacity={op} transform={`translate(${sh} 0)`}>
              {e.k === 'arr' && q > 0.25 ? (
                renderArrow(ex, ey, x2, y2, cls)
              ) : (
                <path className={`ln ${cls}`} d={`M${ex} ${ey}L${x2} ${y2}`} />
              )}
            </g>
          )
        } else if (e.k === 'ring') {
          nodeEl = (
            <circle
              className="ln dim"
              strokeDasharray="5 9"
              cx={FR.x}
              cy={FR.y}
              r={FR.r}
              opacity={q * op}
            />
          )
        } else if (e.k === 'name') {
          nodeEl = (
            <g transform={`translate(${ex + sh} ${ey})`} opacity={q * op}>
              {renderArt(e, idx)}
            </g>
          )
        } else if (e.k === 'ptr') {
          const a = fAng(typeof e.a === 'number' ? e.a : 0) + ((e.off || 0) * Math.PI) / 180
          const cos = Math.cos(a)
          const sin = Math.sin(a)
          const pt = (r: number): [number, number] => [FR.x + r * cos, FR.y + r * sin]
          const [x1, y1] = pt(FR.r + 88 + (e.out || 0))
          const [x2, y2] = pt(FR.r + 56 + (e.out || 0))
          const v = Math.abs(cos) < 0.5
          const col = e.c || 'red'
          const anchor = v
            ? (e.off || 0) * (sin < 0 ? 1 : -1) < 0
              ? 'end'
              : 'start'
            : cos > 0
              ? 'start'
              : 'end'
          const txX = x1 + (v ? ((e.off || 0) * (sin < 0 ? 1 : -1) < 0 ? -6 : 6) : cos * 10)
          const txY = y1 + (v ? (sin < 0 ? -8 : 28) : 9)
          nodeEl = (
            <g opacity={op * q} transform={`translate(${sh} 0)`}>
              {renderArrow(x1, y1, x2, y2, `film-th ${col}`)}
              <text x={txX} y={txY} fontSize={30} className={`b ${col}`} textAnchor={anchor}>
                {String(e.v ?? '')}
              </text>
            </g>
          )
        } else {
          const w = (e.walk || 0) * Math.PI * 2
          const legs =
            e.k === 'tok' && e.legs ? (
              <>
                <path className="ln" d={`M-12 26L${-12 + 9 * Math.sin(w)} 46l9 0`} />
                <path className="ln" d={`M12 26L${12 + 9 * Math.sin(w + Math.PI)} 46l9 0`} />
              </>
            ) : null
          const art = (
            <>
              {legs}
              {renderArt(e, idx)}
            </>
          )
          nodeEl = (
            <g transform={`translate(${ex + sh} ${ey})`} opacity={op}>
              {q < 1 ? <g clipPath={`url(#fq-${uid}-${id})`}>{art}</g> : art}
            </g>
          )
        }

        const cutEl =
          n.cut && n.cs ? (
            <g transform={`translate(${ex} ${ey})`} opacity={op}>
              <path
                className="ln red film-th"
                d={`M${-n.cs} ${-n.cs}L${-n.cs + 2 * n.cs * n.cut} ${-n.cs + 2 * n.cs * n.cut}`}
              />
            </g>
          ) : null

        return (
          <g key={id}>
            {nodeEl}
            {cutEl}
          </g>
        )
      })}

      {frame.P.on && frame.P.x !== undefined && frame.P.y !== undefined ? (
        <g
          className="film-pen"
          transform={`translate(${frame.P.x} ${frame.P.y}) rotate(38)`}
        >
          <path className={`film-tip ${frame.P.c || ''}`} d="M-4 -12L0 0L4 -12Z" />
          <path className="film-body" d="M-8 -12h16v-62q0 -6 -6 -6h-4q-6 0 -6 6z" />
          <path className={`film-cap2 ${frame.P.c || ''}`} d="M-8 -52h16v-22q0 -6 -6 -6h-4q-6 0 -6 6z" />
        </g>
      ) : null}
    </svg>
  )
}

export function FilmBoard({
  film,
  lessonNo,
}: {
  film: FilmSpec
  lessonNo?: number
}) {
  const uid = useId().replace(/:/g, '')
  const B = film.beats
  const vb: [number, number, number, number] = film.vb || [40, 0, 960, 486]

  const [voiceLesson, setVoiceLesson] = useState<VoiceLessonMap | null>(null)
  const vo = useMemo(() => {
    if (!voiceLesson || !film.videoNo) return null
    return voiceLesson[String(film.videoNo)] ?? null
  }, [voiceLesson, film.videoNo])

  useEffect(() => {
    if (!lessonNo || !film.videoNo) return
    let active = true
    loadLessonVoice(lessonNo).then((data) => {
      if (active && data) setVoiceLesson(data)
    })
    return () => {
      active = false
    }
  }, [lessonNo, film.videoNo])

  const { pre, T, from, total } = useMemo(() => {
    const plan = filmPlan(B)
    const durations = [...plan.T]
    if (vo) {
      durations.forEach((d, idx) => {
        const clip = vo[String(idx + 1)]
        if (clip) {
          durations[idx] = Math.max(d, 0.15 + clip[0] + 0.55 + (B[idx]?.hold || 0) * 0.5)
        }
      })
    }
    const all = durations.reduce((a, b) => a + b, 0)
    const starts = durations.map((_, idx) => durations.slice(0, idx).reduce((a, b) => a + b, 0))
    return { pre: plan.pre, T: durations, from: starts, total: all }
  }, [B, vo])

  const [beatIdx, setBeatIdx] = useState(0)
  const [beatTime, setBeatTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [began, setBegan] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [mute, setMute] = useState(false)
  const [audioFailed, setAudioFailed] = useState(false)

  const stateRef = useRef({ i: 0, t: 0, wait: 0, on: false, began: false, last: 0 })
  stateRef.current.on = playing
  stateRef.current.began = began

  const stageRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number>(0)
  const armedRef = useRef(false)
  const speedRef = useRef(speed)
  speedRef.current = speed
  const muteRef = useRef(mute)
  muteRef.current = mute
  const durationsRef = useRef(T)
  durationsRef.current = T

  // Audio playback state (AudioContext at 1x, HTMLAudioElement at 0.75x/1.4x, mutual fallback)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const audioElRef = useRef<HTMLAudioElement | null>(null)
  const bufCacheRef = useRef<Record<number, Promise<AudioBuffer>>>({})
  const activeSrcBeatRef = useRef(-1)
  const activeBufferSrcRef = useRef<AudioBufferSourceNode | null>(null)
  const tokenRef = useRef(0)
  const noWaRef = useRef(false)
  const noElRef = useRef(false)

  const quiet = useCallback(() => {
    tokenRef.current += 1
    activeSrcBeatRef.current = -1
    if (activeBufferSrcRef.current) {
      try {
        activeBufferSrcRef.current.stop()
      } catch {
        // ignore already-stopped source
      }
      activeBufferSrcRef.current = null
    }
    if (audioElRef.current) {
      audioElRef.current.pause()
    }
  }, [])

  const getAudioEl = useCallback(() => {
    if (!audioElRef.current) {
      audioElRef.current = new Audio()
    }
    return audioElRef.current
  }, [])

  const decodeClip = useCallback(
    (k: number): Promise<AudioBuffer> => {
      if (!vo || !vo[String(k + 1)]) return Promise.reject(new Error('missing clip'))
      if (!bufCacheRef.current[k]) {
        bufCacheRef.current[k] = new Promise((resolve, reject) => {
          const ctx = audioCtxRef.current
          if (!ctx) {
            reject(new Error('no AudioContext'))
            return
          }
          const bin = atob(vo[String(k + 1)][1])
          const bytes = new Uint8Array(bin.length)
          for (let q = 0; q < bin.length; q++) bytes[q] = bin.charCodeAt(q)
          const res = ctx.decodeAudioData(bytes.buffer, resolve, reject)
          if (res && typeof res.catch === 'function') res.catch(reject)
        })
      }
      return bufCacheRef.current[k]
    },
    [vo],
  )

  const playByEl = useCallback(
    (k: number, myTok: number, playByWaFn: (k: number, tok: number) => void) => {
      if (!vo || !vo[String(k + 1)]) return
      if (noElRef.current) {
        if (noWaRef.current) setAudioFailed(true)
        else playByWaFn(k, myTok)
        return
      }
      const el = getAudioEl()
      const fail = () => {
        if (myTok !== tokenRef.current || noElRef.current) return
        noElRef.current = true
        if (noWaRef.current) setAudioFailed(true)
        else playByWaFn(k, myTok)
      }
      el.onerror = fail
      el.src = `data:audio/mpeg;base64,${vo[String(k + 1)][1]}`
      el.playbackRate = speedRef.current
      el.currentTime = Math.max(0, stateRef.current.t - 0.15)
      el.play().catch((err) => {
        if (err?.name !== 'AbortError') fail()
      })
    },
    [getAudioEl, vo],
  )

  const playByWa = useCallback(
    (k: number, myTok: number) => {
      if (!vo || !vo[String(k + 1)]) return
      if (noWaRef.current) {
        if (noElRef.current) setAudioFailed(true)
        else playByEl(k, myTok, playByWa)
        return
      }
      decodeClip(k)
        .then((buf) => {
          if (myTok !== tokenRef.current) return
          const ctx = audioCtxRef.current
          if (!ctx) return
          if (ctx.state !== 'running') ctx.resume().catch(() => {})
          const src = ctx.createBufferSource()
          src.buffer = buf
          src.playbackRate.value = speedRef.current
          src.connect(ctx.destination)
          src.start(0, Math.max(0, stateRef.current.t - 0.15))
          activeBufferSrcRef.current = src
          if (vo[String(k + 2)]) decodeClip(k + 1).catch(() => {})
        })
        .catch(() => {
          noWaRef.current = true
          if (myTok === tokenRef.current) {
            if (noElRef.current) setAudioFailed(true)
            else playByEl(k, myTok, playByWa)
          }
        })
    },
    [decodeClip, playByEl, vo],
  )

  const talk = useCallback(() => {
    if (!vo) return
    const { i, t, on } = stateRef.current
    if (!on || muteRef.current) {
      if (activeSrcBeatRef.current !== -1) quiet()
      return
    }
    const clip = vo[String(i + 1)]
    const w = t - 0.15
    if (!clip || w < 0 || w >= clip[0] - 0.05) {
      if (activeSrcBeatRef.current !== i && activeSrcBeatRef.current !== -1) quiet()
      return
    }
    if (activeSrcBeatRef.current === i) return
    quiet()
    activeSrcBeatRef.current = i
    const myTok = tokenRef.current
    if (speedRef.current === 1) playByWa(i, myTok)
    else playByEl(i, myTok, playByWa)
  }, [playByEl, playByWa, quiet, vo])

  const stop = useCallback(() => {
    stateRef.current.on = false
    setPlaying(false)
    quiet()
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
  }, [quiet])

  const at = useCallback((k: number, end = false) => {
    const idx = Math.max(0, Math.min(B.length - 1, k))
    const tVal = end ? durationsRef.current[idx] : 0
    stateRef.current.i = idx
    stateRef.current.t = tVal
    stateRef.current.wait = 0
    if (idx > 0 || end) {
      stateRef.current.began = true
      setBegan(true)
    }
    setBeatIdx(idx)
    setBeatTime(tVal)
  }, [B.length])

  const tick = useCallback(
    (now: number) => {
      if (!stateRef.current.on) return
      const d = Math.min(0.1, (now - stateRef.current.last) / 1000) * speedRef.current
      stateRef.current.last = now
      stateRef.current.t += d
      const curT = durationsRef.current[stateRef.current.i] ?? 1
      if (stateRef.current.t >= curT) {
        const curBeat = B[stateRef.current.i]
        if (curBeat?.ask && stateRef.current.wait < 6) {
          stateRef.current.wait += d
          stateRef.current.t = curT
        } else if (stateRef.current.i < B.length - 1) {
          stateRef.current.i += 1
          stateRef.current.t = 0
          stateRef.current.wait = 0
        } else {
          stateRef.current.t = curT
          setBeatIdx(stateRef.current.i)
          setBeatTime(stateRef.current.t)
          stop()
          return
        }
      }
      setBeatIdx(stateRef.current.i)
      setBeatTime(stateRef.current.t)
      talk()
      rafRef.current = requestAnimationFrame(tick)
    },
    [B, stop, talk],
  )

  const play = useCallback(() => {
    const CX =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (vo && CX) {
      try {
        audioCtxRef.current = audioCtxRef.current || new CX()
        audioCtxRef.current.resume().catch(() => {})
      } catch {
        noWaRef.current = true
      }
    } else if (!CX) {
      noWaRef.current = true
    }
    if (
      stateRef.current.i === B.length - 1 &&
      stateRef.current.t >= (durationsRef.current[B.length - 1] ?? 0)
    ) {
      at(0, false)
    }
    stateRef.current.began = true
    stateRef.current.on = true
    stateRef.current.last = performance.now()
    setBegan(true)
    setPlaying(true)
    talk()
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(tick)
  }, [B.length, at, talk, tick, vo])

  // Reset when switching between videos
  useEffect(() => {
    stop()
    bufCacheRef.current = {}
    stateRef.current = { i: 0, t: 0, wait: 0, on: false, began: false, last: 0 }
    setBeatIdx(0)
    setBeatTime(0)
    setBegan(false)
    setAudioFailed(false)
  }, [film, stop])

  // Never play when hidden, blurred in iframe, or scrolled off-screen
  useEffect(() => {
    const away = () => {
      armedRef.current = false
      if (stateRef.current.on) stop()
    }
    const onVis = () => {
      if (document.hidden) away()
    }
    const onBlur = () => {
      if (window.parent !== window) away()
    }
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === ' ' &&
        armedRef.current &&
        e.isTrusted &&
        !(e.target as HTMLElement)?.closest('button,select,input,textarea,[contenteditable=true]')
      ) {
        e.preventDefault()
        if (stateRef.current.on) stop()
        else play()
      }
    }
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('pagehide', away)
    window.addEventListener('blur', onBlur)
    window.addEventListener('keydown', onKey)
    const io =
      window.IntersectionObserver && stageRef.current
        ? new IntersectionObserver((entries) => {
            if (!entries[entries.length - 1]?.isIntersecting) away()
          })
        : null
    if (io && stageRef.current) io.observe(stageRef.current)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pagehide', away)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('keydown', onKey)
      io?.disconnect()
      stop()
    }
  }, [play, stop])

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  const frame = useMemo(
    () => filmView(B, pre, beatIdx, reducedMotion && beatTime ? 1e9 : beatTime),
    [B, beatIdx, beatTime, pre, reducedMotion],
  )

  const curBeat = B[beatIdx] || { c: '' }
  const curElapsed = (from[beatIdx] ?? 0) + Math.min(beatTime, T[beatIdx] ?? 0)

  return (
    <div
      className="film-wrap"
      onClick={(e) => {
        if (e.nativeEvent.isTrusted) armedRef.current = true
      }}
    >
      <div className="film-top">
        <h2>{film.title}</h2>
        <span id="film-time">
          {formatClock(curElapsed)} / {formatClock(total)}
        </span>
      </div>

      <div
        className="film-stage"
        id="film-stage"
        ref={stageRef}
        onClick={(e) => {
          if (!e.nativeEvent.isTrusted) return
          if (!began) return
          if (playing && curBeat.ask && beatTime >= (T[beatIdx] ?? 0)) {
            stateRef.current.wait = 9
          } else if (playing) {
            stop()
          } else {
            play()
          }
        }}
      >
        <div id="film-pic">{renderFilmFrame(frame, vb, uid)}</div>
        {!began && (
          <button
            type="button"
            className="bt-btn main film-go"
            id="film-go"
            onClick={(e) => {
              e.stopPropagation()
              if (e.nativeEvent.isTrusted) armedRef.current = true
              play()
            }}
          >
            &#9654; Play video
          </button>
        )}
      </div>

      <div className={`film-say${curBeat.ask ? ' film-ask' : ''}`} id="film-say" aria-live="polite">
        <span>{renderRichText(curBeat.c)}</span>
        {curBeat.ask ? <small>Think first. Then tap the board.</small> : null}
      </div>

      <div className="film-bar">
        <button
          type="button"
          className="bt-btn"
          onClick={() => {
            stop()
            at(0, false)
            play()
          }}
        >
          Start again
        </button>
        <button
          type="button"
          className="bt-btn"
          aria-label="One step back"
          onClick={() => {
            stop()
            at(beatIdx - 1, true)
          }}
        >
          &#8249; Step
        </button>
        <button
          type="button"
          className="bt-btn main"
          id="film-pp"
          onClick={() => {
            if (playing) stop()
            else play()
          }}
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          className="bt-btn"
          aria-label="One step ahead"
          onClick={() => {
            stop()
            at(beatTime < (T[beatIdx] ?? 0) && began ? beatIdx : beatIdx + 1, true)
          }}
        >
          Step &#8250;
        </button>
        <input
          type="range"
          id="film-seek"
          min={0}
          max={Math.max(0, B.length - 1)}
          value={beatIdx}
          aria-label="Video steps"
          onChange={(e) => {
            stop()
            at(Number(e.target.value), true)
          }}
        />
        {vo ? (
          <button
            type="button"
            className="bt-btn"
            id="film-vo"
            aria-pressed={!mute}
            onClick={() => {
              const nextMute = !mute
              muteRef.current = nextMute
              setMute(nextMute)
              quiet()
              talk()
            }}
          >
            {audioFailed
              ? 'No sound here. Open the file in Chrome'
              : mute
                ? 'Voice off'
                : 'Voice on'}
          </button>
        ) : null}
        <label>
          Speed{' '}
          <select
            id="film-speed"
            value={String(speed)}
            onChange={(e) => {
              const nextSpeed = Number(e.target.value)
              speedRef.current = nextSpeed
              setSpeed(nextSpeed)
              quiet()
              talk()
            }}
          >
            <option value="0.75">Slow</option>
            <option value="1">Normal</option>
            <option value="1.4">Fast</option>
          </select>
        </label>
      </div>
    </div>
  )
}
