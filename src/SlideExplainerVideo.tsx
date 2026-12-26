import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'

export type VideoSlideId = 'data' | 'words' | 'types' | 'ops' | 'algo' | 'adt' | 'time'

interface SceneMeta {
  title: string
  scenes: string[]
  enScripts?: string[]
  hiScripts?: string[]
}

const VIDEO_META: Record<VideoSlideId, SceneMeta> = {
  data: {
    title: 'What is a Data Structure?',
    scenes: [
      '1. Raw Data',
      '2. Information',
      '3. 5000 Papers',
      '4. Memory Order',
      '5. Different Works',
    ],
    enScripts: [
      'Suppose a teacher writes 72, 91, and 64 on paper. Right now these are just raw numbers — we call them data.',
      'Now we add names: Ravi got 72, Asha got 91, and Kabir got 64. Now the numbers have meaning — this is information.',
      'If a college has 5000 students, finding one student in a loose pile of papers becomes very slow.',
      'A data structure arranges data neatly in memory, so we can find any record and update it easily.',
      'Different work needs a different arrangement, like a queue, a stack, or a tree.',
    ],
    hiScripts: [
      'मान लीजिए एक टीचर पेपर पर 72, 91 और 64 लिखते हैं। अभी ये सिर्फ़ कच्चे नंबर हैं — इन्हें हम डेटा कहते हैं।',
      'अब हम नाम जोड़ते हैं: रवि को 72, आशा को 91, और कबीर को 64 मिले। अब इनका मतलब बन गया — यही इन्फॉर्मेशन है।',
      'सोचिए अगर कॉलेज में पाँच हज़ार छात्र हों, तो बिखरे पेपर्स के ढेर में एक छात्र को ढूँढना कितना धीमा होगा।',
      'इसलिए डेटा स्ट्रक्चर डेटा को मेमोरी में सही क्रम में रखता है, ताकि हम उसे तुरंत ढूँढ और बदल सकें।',
      'हर काम के लिए अलग अरेंजमेंट चाहिए — जैसे लाइन के लिए क्यू, ढेर के लिए स्टैक, और हायरार्की के लिए ट्री।',
    ],
  },
  words: {
    title: 'Item, Field, Record, File & Primary Key',
    scenes: ['1. Data Item', '2. Field (Col)', '3. Record (Row)', '4. File & Key'],
  },
  types: {
    title: 'Primitive, Linear & Non-linear',
    scenes: ['1. Primitive', '2. Linear', '3. Non-linear', '4. Static vs Dynamic'],
  },
  ops: {
    title: 'Six Operations in Motion',
    scenes: ['1. Traverse & Search', '2. Insert', '3. Delete & Sort', '4. Merge'],
  },
  algo: {
    title: 'How an Algorithm Works',
    scenes: ['1. Input', '2. Step-by-step Scan', '3. Finite Steps', '4. Output'],
  },
  adt: {
    title: 'ADT: Interface vs Implementation',
    scenes: ['1. Public Ops', '2. Hidden Machine', '3. Array Build', '4. Linked Build'],
  },
  time: {
    title: 'Complexity Growth Race (n = 100)',
    scenes: ['1. O(1) Instant', '2. O(n) Linear', '3. O(n²) Quadratic', '4. Compare All'],
  },
}

function isIndianVoice(v: SpeechSynthesisVoice) {
  return (
    v.lang.toLowerCase().includes('-in') ||
    /neerja|prabhat|swara|madhur|ravi|heera|india/i.test(v.name)
  )
}

function pickNaturalVoice(lang: 'en' | 'hi'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return null

  const wantPrefix = lang === 'hi' ? 'hi' : 'en'
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(wantPrefix))
  const pool = matching.length ? matching : voices

  const indian = pool.filter(isIndianVoice)
  const searchPool = indian.length ? indian : pool

  const preferred =
    searchPool.find((v) => /prabhat|ravi|madhur/i.test(v.name)) ||
    searchPool.find((v) => /natural|online|google|neerja|swara|heera/i.test(v.name)) ||
    searchPool[0]
  return preferred ?? null
}

function drawCard3D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  topFill: string,
  sideFill: string,
  faceFill: string,
  stroke: string,
  alpha = 1,
  depth = 10,
) {
  ctx.save()
  ctx.globalAlpha = alpha
  // Shadow
  ctx.shadowColor = 'rgba(15, 23, 42, 0.35)'
  ctx.shadowBlur = 16
  ctx.shadowOffsetY = 8

  // Top face
  ctx.fillStyle = topFill
  ctx.beginPath()
  ctx.moveTo(x + 4, y)
  ctx.lineTo(x + depth + 4, y - depth * 0.65)
  ctx.lineTo(x + w + depth - 4, y - depth * 0.65)
  ctx.lineTo(x + w - 4, y)
  ctx.closePath()
  ctx.fill()

  // Right side face
  ctx.fillStyle = sideFill
  ctx.beginPath()
  ctx.moveTo(x + w, y + 4)
  ctx.lineTo(x + w + depth, y - depth * 0.65 + 4)
  ctx.lineTo(x + w + depth, y + h - depth * 0.65 - 4)
  ctx.lineTo(x + w, y + h - 4)
  ctx.closePath()
  ctx.fill()

  // Front face
  ctx.fillStyle = faceFill
  ctx.strokeStyle = stroke
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 10)
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.stroke()
  ctx.restore()
}

function drawNotebook(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, tiltRad = 0) {
  ctx.save()
  ctx.translate(x + w / 2, y + h / 2)
  ctx.rotate(tiltRad)
  ctx.shadowColor = 'rgba(15, 23, 42, 0.35)'
  ctx.shadowBlur = 18
  ctx.shadowOffsetY = 8

  ctx.fillStyle = '#fffdf7'
  ctx.strokeStyle = '#cbd5e1'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(-w / 2, -h / 2, w, h, 12)
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.stroke()

  // Spiral binding dots on left
  for (let sy = -h / 2 + 24; sy < h / 2 - 18; sy += 24) {
    ctx.fillStyle = '#64748b'
    ctx.beginPath()
    ctx.arc(-w / 2 + 16, sy, 4, 0, Math.PI * 2)
    ctx.fill()
  }

  // Ruled lines
  ctx.strokeStyle = '#e2e8f0'
  ctx.lineWidth = 1.2
  for (let ly = -h / 2 + 48; ly < h / 2 - 16; ly += 42) {
    ctx.beginPath()
    ctx.moveTo(-w / 2 + 34, ly)
    ctx.lineTo(w / 2 - 18, ly)
    ctx.stroke()
  }
  // Red margin
  ctx.strokeStyle = '#fca5a5'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(-w / 2 + 58, -h / 2 + 14)
  ctx.lineTo(-w / 2 + 58, h / 2 - 14)
  ctx.stroke()
  ctx.restore()
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = w
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  const startY = y - ((lines.length - 1) * lineHeight) / 2
  lines.forEach((l, i) => ctx.fillText(l, x, startY + i * lineHeight))
}

export function SlideExplainerVideo({ slideId }: { slideId: VideoSlideId }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [playing, setPlaying] = useState(true)
  const [voiceOn, setVoiceOn] = useState(true)
  const [voiceLang, setVoiceLang] = useState<'en' | 'hi'>('en')
  const [curScene, setCurScene] = useState(0)

  const sceneRef = useRef(0)
  const localTRef = useRef(0)
  const playingRef = useRef(true)
  const voiceOnRef = useRef(true)
  const voiceLangRef = useRef<'en' | 'hi'>('en')
  const speechDoneRef = useRef(false)
  const voicesRef = useRef<SpeechSynthesisVoice[]>([])
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null)

  const meta = VIDEO_META[slideId]
  const sceneCount = meta.scenes.length

  useEffect(() => {
    sceneRef.current = 0
    localTRef.current = 0
    speechDoneRef.current = false
    setCurScene(0)
    setPlaying(true)
    return () => {
      window.speechSynthesis?.cancel()
    }
  }, [slideId])

  useEffect(() => {
    playingRef.current = playing
    if (!playing) {
      window.speechSynthesis?.cancel()
    }
  }, [playing])

  useEffect(() => {
    voiceOnRef.current = voiceOn
    if (!voiceOn) {
      window.speechSynthesis?.cancel()
      speechDoneRef.current = true
    }
  }, [voiceOn])

  useEffect(() => {
    voiceLangRef.current = voiceLang
  }, [voiceLang])

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices()
      if (list.length) {
        voicesRef.current = list
      }
    }
    loadVoices()
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices)
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices)
  }, [])

  useEffect(() => {
    if (!playing || !voiceOn || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      speechDoneRef.current = true
      return
    }

    const scripts = voiceLang === 'hi' ? meta.hiScripts : meta.enScripts
    const text = scripts?.[curScene] ?? meta.scenes[curScene]
    if (!text) {
      speechDoneRef.current = true
      return
    }

    speechDoneRef.current = false
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel()
    }

    let settled = false
    let settleTimer = 0
    let keepAlive = 0
    let startTimer = 0

    const finish = () => {
      if (settled) return
      settled = true
      clearInterval(keepAlive)
      utterRef.current = null
      settleTimer = window.setTimeout(() => {
        speechDoneRef.current = true
      }, 300)
    }

    const maxWaitMs = Math.max(16000, text.length * 150 + 5000)
    const fallback = window.setTimeout(finish, maxWaitMs)

    startTimer = window.setTimeout(() => {
      if (!playingRef.current || !voiceOnRef.current) return
      const utter = new SpeechSynthesisUtterance(text)
      utterRef.current = utter
      utter.lang = voiceLang === 'hi' ? 'hi-IN' : 'en-IN'
      utter.rate = 0.94
      utter.pitch = 0.98
      const chosen = pickNaturalVoice(voiceLang)
      if (chosen) {
        utter.voice = chosen
        utter.lang = chosen.lang
      }
      utter.onend = finish
      utter.onerror = finish
      window.speechSynthesis.speak(utter)
      // Keep Chromium speechSynthesis alive so long utterances never stall mid-sentence
      keepAlive = window.setInterval(() => {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume()
        }
      }, 2500)
    }, 60)

    return () => {
      clearTimeout(startTimer)
      clearTimeout(fallback)
      clearTimeout(settleTimer)
      clearInterval(keepAlive)
      utterRef.current = null
      window.speechSynthesis.cancel()
    }
  }, [curScene, playing, voiceOn, voiceLang, meta])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let last = performance.now()
    const SCENE_ANIM_MS = 4000
    const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
    const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t

    const W = 880
    const H = 430

    const render = (now: number) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
        canvas.width = W * dpr
        canvas.height = H * dpr
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const dt = Math.min(50, now - last)
      last = now
      if (playingRef.current) {
        localTRef.current = Math.min(1, localTRef.current + dt / SCENE_ANIM_MS)
        const canAdvance = localTRef.current >= 1 && (!voiceOnRef.current || speechDoneRef.current)
        if (canAdvance) {
          const next = (sceneRef.current + 1) % sceneCount
          sceneRef.current = next
          localTRef.current = 0
          speechDoneRef.current = !voiceOnRef.current
          setCurScene(next)
        }
      }

      const scene = sceneRef.current
      const t = localTRef.current
      const fadeIn = ease(clamp01(t * 4))

      // Studio radial backdrop
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.5, 560)
      bg.addColorStop(0, '#1e293b')
      bg.addColorStop(1, '#0b1120')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, W, H)

      // Subtle dot grid
      ctx.fillStyle = 'rgba(148, 163, 184, 0.12)'
      for (let gx = 28; gx < W; gx += 32) {
        for (let gy = 64; gy < H - 64; gy += 32) {
          ctx.fillRect(gx, gy, 1.5, 1.5)
        }
      }

      // Header bar
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)'
      ctx.fillRect(0, 0, W, 48)
      ctx.fillStyle = '#38bdf8'
      ctx.font = '700 13px Inter, sans-serif'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.fillText('CONCEPT VISUALIZER', 24, 24)
      ctx.fillStyle = '#f8fafc'
      ctx.font = '700 16px Inter, sans-serif'
      ctx.fillText(`${meta.title}   ·   ${meta.scenes[scene]}`, 188, 24)

      if (slideId === 'data') {
        const captions = (voiceLangRef.current === 'hi' ? meta.hiScripts : meta.enScripts) ?? meta.scenes

        ctx.save()
        ctx.globalAlpha = fadeIn

        if (scene === 0 || scene === 1) {
          // Left: Realistic Teacher Notebook
          drawNotebook(ctx, 76, 74, 410, 264, 0)
          ctx.fillStyle = '#475569'
          ctx.font = '700 14px Inter, sans-serif'
          ctx.textAlign = 'left'
          ctx.fillText("TEACHER'S NOTEBOOK", 150, 102)

          const entries = [
            { initials: 'R', name: 'Ravi', val: '72', y: 152, color: '#2563eb' },
            { initials: 'A', name: 'Asha', val: '91', y: 214, color: '#059669' },
            { initials: 'K', name: 'Kabir', val: '64', y: 276, color: '#d97706' },
          ]

          entries.forEach((row, i) => {
            const appear = scene === 0 ? ease(clamp01((t - i * 0.22) * 3)) : 1
            if (appear <= 0) return
            ctx.save()
            ctx.globalAlpha = appear * fadeIn
            if (scene === 1) {
              const nameT = ease(clamp01((t - i * 0.18) * 3))
              ctx.globalAlpha = nameT * fadeIn
              // Student avatar circle
              ctx.fillStyle = row.color
              ctx.beginPath()
              ctx.arc(172, row.y, 16, 0, Math.PI * 2)
              ctx.fill()
              ctx.fillStyle = '#fff'
              ctx.font = '700 13px Inter, sans-serif'
              ctx.textAlign = 'center'
              ctx.fillText(row.initials, 172, row.y + 1)

              ctx.fillStyle = '#1e3a8a'
              ctx.font = '700 22px Inter, sans-serif'
              ctx.textAlign = 'left'
              ctx.fillText(row.name, 200, row.y)

              // Connector arrow
              ctx.strokeStyle = '#3b82f6'
              ctx.lineWidth = 2.5
              ctx.beginPath()
              ctx.moveTo(276, row.y)
              ctx.lineTo(318, row.y)
              ctx.stroke()
            }

            ctx.globalAlpha = appear * fadeIn
            ctx.fillStyle = scene === 1 ? '#15803d' : '#0f172a'
            ctx.font = '800 30px Inter, sans-serif'
            ctx.textAlign = 'left'
            ctx.fillText(row.val, scene === 1 ? 336 : 245, row.y)
            ctx.restore()
          })

          // Right: Concept Callout 3D Card
          const isInfo = scene === 1
          drawCard3D(
            ctx,
            548,
            116,
            262,
            168,
            isInfo ? '#bbf7d0' : '#fde68a',
            isInfo ? '#4ade80' : '#fbbf24',
            isInfo ? '#f0fdf4' : '#fffbeb',
            isInfo ? '#15803d' : '#b45309',
            1,
            12,
          )
          ctx.fillStyle = isInfo ? '#15803d' : '#b45309'
          ctx.font = '800 28px Inter, sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText(isInfo ? 'INFORMATION' : 'DATA', 679, 174)
          ctx.fillStyle = '#334155'
          ctx.font = '600 15px Inter, sans-serif'
          drawWrappedText(
            ctx,
            isInfo ? 'Numbers + Names = Meaningful facts' : 'Raw numbers only, no meaning yet',
            679,
            224,
            220,
            22,
          )
        } else if (scene === 2) {
          // Scene 3: Huge chaotic stack of 5000 papers + slow scan
          for (let i = 0; i < 16; i++) {
            const px = 88 + (i % 5) * 94 + Math.sin(i * 2.4) * 18
            const py = 84 + Math.floor(i / 5) * 68 + Math.cos(i * 1.9) * 10
            const tilt = ((i % 7) - 3) * 0.09
            drawNotebook(ctx, px, py, 108, 76, tilt)
          }

          const scanIdx = Math.floor(t * 15) % 15
          const sx = 142 + (scanIdx % 5) * 94
          const sy = 122 + Math.floor(scanIdx / 5) * 68
          ctx.strokeStyle = '#ef4444'
          ctx.lineWidth = 4
          ctx.beginPath()
          ctx.arc(sx, sy, 28, 0, Math.PI * 2)
          ctx.stroke()
          ctx.beginPath()
          ctx.moveTo(sx + 20, sy + 20)
          ctx.lineTo(sx + 44, sy + 44)
          ctx.stroke()

          drawCard3D(ctx, 592, 114, 232, 170, '#fecaca', '#f87171', '#fef2f2', '#dc2626', 1, 12)
          ctx.fillStyle = '#dc2626'
          ctx.font = '800 32px Inter, sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText('5,000', 708, 166)
          ctx.fillStyle = '#7f1d1d'
          ctx.font = '700 16px Inter, sans-serif'
          ctx.fillText(`Checking #${Math.min(5000, Math.floor(t * 3400) + 1)}...`, 708, 206)
          ctx.fillStyle = '#991b1b'
          ctx.font = '600 14px Inter, sans-serif'
          ctx.fillText('Loose pile = Very Slow!', 708, 244)
        } else if (scene === 3) {
          // Scene 4: Organized 3D Memory Shelf (Find & Update)
          const rows = [
            { n: 'Asha', v: '91', idx: 0, addr: '1000' },
            { n: 'Kabir', v: '64', idx: 1, addr: '1004' },
            { n: 'Ravi', v: t > 0.65 ? '75' : '72', idx: 2, addr: '1008' },
          ]
          const snap = ease(clamp01(t * 1.45))
          rows.forEach((r, i) => {
            const x = lerp(90, 120 + i * 224, snap)
            const y = 132
            const isFind = t > 0.32 && t <= 0.65 && i === 0
            const isEdit = t > 0.65 && i === 2
            drawCard3D(
              ctx,
              x,
              y,
              186,
              112,
              isFind ? '#bbf7d0' : isEdit ? '#fde68a' : '#bfdbfe',
              isFind ? '#4ade80' : isEdit ? '#fbbf24' : '#60a5fa',
              isFind ? '#f0fdf4' : isEdit ? '#fffbeb' : '#eff6ff',
              isFind ? '#15803d' : isEdit ? '#b45309' : '#1d4ed8',
              1,
              12,
            )
            ctx.fillStyle = '#475569'
            ctx.font = '600 12px Consolas, monospace'
            ctx.textAlign = 'center'
            ctx.fillText(`index [${r.idx}] · addr ${r.addr}`, x + 93, y + 26)
            ctx.fillStyle = '#0f172a'
            ctx.font = '800 24px Inter, sans-serif'
            ctx.fillText(`${r.n} : ${r.v}`, x + 93, y + 66)
          })

          ctx.fillStyle = t > 0.65 ? '#fde68a' : '#86efac'
          ctx.font = '700 18px Inter, sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText(
            t > 0.65 ? 'Easy to Change: Ravi 72 → 75 in 1 step!' : 'Easy to Find: Jump straight to Asha [0]!',
            W / 2,
            298,
          )
        } else {
          // Scene 5: Different work needs different arrangements
          // Card 1: Queue
          drawCard3D(ctx, 46, 86, 240, 232, '#bfdbfe', '#60a5fa', '#eff6ff', '#1d4ed8', 1, 10)
          ctx.fillStyle = '#1e40af'
          ctx.font = '800 17px Inter, sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText('1. Queue (Line)', 166, 118)
          ;[10, 20, 30].forEach((v, i) => {
            drawCard3D(ctx, 70 + i * 66, 166, 52, 54, '#93c5fd', '#3b82f6', '#fff', '#1d4ed8', 1, 6)
            ctx.fillStyle = '#1e3a8a'
            ctx.font = '700 17px Inter, sans-serif'
            ctx.fillText(String(v), 96 + i * 66, 194)
          })
          ctx.fillStyle = '#475569'
          ctx.font = '600 13px Inter, sans-serif'
          ctx.fillText('First in, first out', 166, 274)

          // Card 2: Stack
          drawCard3D(ctx, 320, 86, 240, 232, '#bbf7d0', '#4ade80', '#f0fdf4', '#15803d', 1, 10)
          ctx.fillStyle = '#166534'
          ctx.font = '800 17px Inter, sans-serif'
          ctx.fillText('2. Stack (Pile)', 440, 118)
          ;[30, 20, 10].forEach((v, i) => {
            drawCard3D(ctx, 382, 144 + i * 44, 116, 36, '#86efac', '#22c55e', '#fff', '#15803d', 1, 6)
            ctx.fillStyle = '#14532d'
            ctx.font = '700 16px Inter, sans-serif'
            ctx.fillText(String(v), 440, 163 + i * 44)
          })
          ctx.fillStyle = '#475569'
          ctx.font = '600 13px Inter, sans-serif'
          ctx.fillText('Last in, first out', 440, 294)

          // Card 3: Tree
          drawCard3D(ctx, 594, 86, 240, 232, '#fecaca', '#f87171', '#fef2f2', '#dc2626', 1, 10)
          ctx.fillStyle = '#991b1b'
          ctx.font = '800 17px Inter, sans-serif'
          ctx.fillText('3. Tree (Hierarchy)', 714, 118)
          ctx.strokeStyle = '#dc2626'
          ctx.lineWidth = 2.5
          ctx.beginPath()
          ctx.moveTo(714, 174)
          ctx.lineTo(658, 224)
          ctx.moveTo(714, 174)
          ctx.lineTo(770, 224)
          ctx.stroke()
          drawCard3D(ctx, 680, 146, 68, 36, '#fca5a5', '#ef4444', '#fff', '#dc2626', 1, 5)
          ctx.fillStyle = '#991b1b'
          ctx.font = '700 13px Inter, sans-serif'
          ctx.fillText('Head', 714, 165)
          drawCard3D(ctx, 624, 214, 68, 36, '#fde68a', '#f59e0b', '#fff', '#b45309', 1, 5)
          ctx.fillStyle = '#92400e'
          ctx.fillText('CS', 658, 233)
          drawCard3D(ctx, 736, 214, 68, 36, '#fde68a', '#f59e0b', '#fff', '#b45309', 1, 5)
          ctx.fillText('EC', 770, 233)
          ctx.fillStyle = '#475569'
          ctx.font = '600 13px Inter, sans-serif'
          ctx.fillText('Parent → Child', 714, 282)
        }

        ctx.restore()

        // Subtitle bar with clean wrapping
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'
        ctx.fillRect(0, H - 64, W, 64)
        ctx.fillStyle = '#f8fafc'
        ctx.font = '600 15px Inter, sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        drawWrappedText(ctx, captions[scene], W / 2, H - 31, W - 70, 21)
      } else {
        drawCard3D(ctx, 240, 148, 400, 102, '#bfdbfe', '#60a5fa', '#eff6ff', '#1d4ed8', 1, 12)
        ctx.fillStyle = '#1e3a8a'
        ctx.font = '800 22px Inter, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(meta.scenes[scene], 440, 198)
      }

      raf = requestAnimationFrame(render)
    }

    raf = requestAnimationFrame(render)
    return () => cancelAnimationFrame(raf)
  }, [slideId, meta, sceneCount])

  const jumpToScene = (idx: number) => {
    sceneRef.current = idx
    localTRef.current = 0
    speechDoneRef.current = !voiceOnRef.current
    setCurScene(idx)
  }

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          maxHeight: '66vh',
          aspectRatio: '880 / 430',
          borderRadius: 14,
          border: '2px solid #334155',
          boxShadow: '0 14px 30px rgba(15, 23, 42, 0.22)',
          background: '#0b1120',
        }}
      />
      <div style={{ width: '100%', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <button type="button" className="bt-btn" onClick={() => setPlaying((p) => !p)}>
          {playing ? <Pause /> : <Play />}
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          className="bt-btn"
          aria-pressed={voiceOn}
          onClick={() => setVoiceOn((v) => !v)}
          title={voiceOn ? 'Mute narration' : 'Turn on voice narration'}
        >
          {voiceOn ? <Volume2 /> : <VolumeX />}
          {voiceOn ? 'Voice On' : 'Muted'}
        </button>
        {voiceOn && (
          <button
            type="button"
            className="bt-mini-btn"
            onClick={() => setVoiceLang((l) => (l === 'hi' ? 'en' : 'hi'))}
            title="Switch narration language"
          >
            {voiceLang === 'hi' ? 'Hindi' : 'English'}
          </button>
        )}
        <button
          type="button"
          className="bt-btn"
          onClick={() => {
            jumpToScene(0)
            setPlaying(true)
          }}
        >
          <RotateCcw /> Replay
        </button>
        {meta.scenes.map((label, i) => (
          <button
            key={label}
            type="button"
            className="bt-mini-btn"
            aria-pressed={curScene === i}
            onClick={() => jumpToScene(i)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
