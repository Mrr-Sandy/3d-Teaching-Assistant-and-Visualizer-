// Run with node scripts/unit1-board.mjs when the teacher's local "unit 1" files change.
// Only the trusted lesson definitions run in a disposable, offline browser.
// Store text, diagram geometry and reveal steps, never executable page markup.
import { chromium } from '@playwright/test'
import fs from 'node:fs'
const folder = 'src/course/tmc203/unit-1/board-data'
const voiceFolder = 'public/unit1-voice'
fs.mkdirSync(folder, { recursive: true })
fs.mkdirSync(voiceFolder, { recursive: true })
const entries = [
  { key: '1', dir: 'unit 1', file: '01-basic-terminology_1', early: true, fonts: true },
  { key: '2', dir: 'unit 1', file: '02-pointers', early: true },
  { key: '2-memory', dir: 'unit 1', file: '03-dynamic-memory-allocation', early: true },
  { key: '3', dir: 'unit 1', file: '04-stack-using-array', early: true },
  { key: '4', dir: 'unit 1', file: '05-stack-using-linked-list', early: true },
  { key: '5', dir: 'unit 1', file: '06-infix-prefix-postfix', early: true },
  { key: '6', dir: 'unit 1', file: '07-queue-using-array', early: true },
  { key: '6-linked', dir: 'unit 1', file: '08-queue-using-linked-list', early: true },
  { key: '7', dir: 'unit 1', file: '09-circular-queue', early: true },
  { key: '8', dir: 'Aditya', file: '10-d-queue', aditya: true },
  { key: '9', dir: 'Aditya', file: '11-priority-queue', aditya: true },
  { key: '10', dir: 'Aditya', file: '12-singly-linked-list', aditya: true },
  { key: '11', dir: 'Aditya', file: '15-two-way-header-list', aditya: true },
  { key: '12', dir: 'Aditya', file: '13-circular-linked-list', aditya: true },
  { key: '13', dir: 'Aditya', file: '14-doubly-linked-list', aditya: true },
]
const browser = await chromium.launch({ channel: process.env.SLATE_BROWSER || 'chrome' })
try {
  for (const { key, dir, file, early, fonts, aditya } of entries) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(key)) continue
    const htmlPath = `${dir}/${file}.html`
    if (!fs.existsSync(htmlPath)) {
      console.warn(`Skipping ${key}: ${htmlPath} not found`)
      continue
    }
    const html = fs.readFileSync(htmlPath, 'utf8')
    const page = await browser.newPage({ offline: true })
    await page.route('**/*', (route) => route.abort())
    const boundary = html.indexOf('/* ================= navigation')
    if (boundary < 0) throw Error(file)
    let head = html.slice(0, boundary)
    if (aditya) {
      head = head.replace(
        'function filmSlide(o){',
        'let _filmVidNo=0;function filmSlide(o){const r=_filmSlideImpl(o);if(r&&r.film){r.film.videoNo=++_filmVidNo;if(o.vb)r.film.vb=o.vb}return r}function _filmSlideImpl(o){',
      )
    }
    await page.setContent(head + '</script></body></html>')
    const { data, voice } = await page.evaluate(
      ({ early, aditya }) => {
        const tags =
          'div h2 b svg g path text br circle span table tbody tr th td i sup ul li ol code sub strong rect line polyline polygon ellipse small em thead tspan button col colgroup nobr'.split(
            ' ',
          )
        const attrs =
          'class data-s viewBox aria-hidden transform d x y font-size text-anchor stroke-dasharray cx cy r data-id data-x data-y width height x1 x2 y1 y2 rx ry stroke fill stroke-width points opacity font-weight data-now data-k data-p data-ask'.split(
            ' ',
          )
        const rename = {
          class: 'className',
          'font-size': 'fontSize',
          'text-anchor': 'textAnchor',
          'stroke-dasharray': 'strokeDasharray',
        }
        const paths = []
        function parseStyle(css) {
          const out = {}
          for (const part of css.split(';')) {
            const idx = part.indexOf(':')
            if (idx < 0) continue
            const k = part
              .slice(0, idx)
              .trim()
              .replace(/-([a-z])/g, (_, c) => c.toUpperCase())
            const v = part.slice(idx + 1).trim()
            if (k && v) out[k] = v
          }
          return out
        }
        function node(el) {
          if (el.nodeType === 3) return el.textContent
          if (!tags.includes(el.localName)) throw Error(el.localName)
          const props = {}
          for (const { name, value } of el.attributes) {
            if (name === 'id') continue
            if (name === 'style') {
              if (el.localName === 'col') props.style = parseStyle(value)
              continue
            }
            if (!attrs.includes(name)) throw Error(name)
            if (name === 'd') {
              if (!paths.includes(value)) paths.push(value)
              props.d = paths.indexOf(value)
            } else props[rename[name] || name] = value
          }
          return [el.localName, props, ...Array.from(el.childNodes, node)]
        }
        const slides = TOPICS[0].slides.map((s) => {
          const hints = Array.from({ length: s.max }, (_, step) => s.hint(step))
          if (s.film) {
            return {
              name: s.n,
              hints,
              full: true,
              film: {
                videoNo: s.film.videoNo,
                title: s.film.title,
                vb: s.film.vb || [40, 0, 960, 486],
                secs: s.film.secs,
                voice: s.film.voice,
                beats: s.film.beats,
              },
            }
          }
          if (s.run) {
            if (early) {
              const frames = Array.from({ length: s.max + 1 }, (_, step) => {
                seed = 0
                const body = document.createElement('div')
                body.innerHTML = s.html(step)
                const figure = body.querySelector('.fgx')
                const code = body.querySelector('.code')
                return {
                  say: body.querySelector('.say').textContent.trim(),
                  calc: body.querySelector('.calc').textContent.trim(),
                  figure: figure ? node(figure) : undefined,
                  lines: code
                    ? Array.from(
                        code.querySelectorAll('.cl.hot'),
                        (line) => line.querySelector('span')?.textContent || line.textContent,
                      )
                    : [],
                }
              })
              return { name: s.n, hints, input: s.val, frames }
            }
            const notes = Array.from({ length: s.max + 1 }, (_, step) => {
              const body = document.createElement('div')
              body.innerHTML = s.html(step)
              const frame = s.F[Math.max(0, step - 1)]
              const code =
                TOPICS[0].id === 'deque'
                  ? {
                      text: s.code[frame.fn],
                      seen: Array.from(body.querySelectorAll('.cl'), (line, i) =>
                        line.classList.contains('gh') ? -1 : i,
                      ).filter((i) => i >= 0),
                      hot: step ? frame.hot : [],
                      note: Array.from(
                        body.querySelectorAll('.cl'),
                        (line) => line.querySelector('i')?.textContent || '',
                      ),
                    }
                  : undefined
              return {
                code,
                say: body.querySelector('.say').textContent.trim(),
                calc: body.querySelector('.calc').textContent.trim(),
              }
            })
            return { name: s.n, hints, input: s.val, notes }
          }
          if (s.play || s.prog) return { name: s.n, hints, program: s.prog, output: s.out }
          const states = [],
            order = []
          for (let step = 0; step <= s.max; step++) {
            seed = 0
            const body = document.createElement('div')
            body.innerHTML = s.html(step)
            const state = JSON.stringify(node(body))
            if (!states.includes(state)) states.push(state)
            order.push(states.indexOf(state))
          }
          const narration = early
            ? Array.from({ length: s.max + 1 }, (_, step) => {
                const body = document.createElement('div')
                body.innerHTML = s.html(step)
                return Array.from(body.querySelectorAll('[data-s="' + step + '"]'), (el) =>
                  el.textContent.trim(),
                ).join(' ')
              })
            : undefined
          const out = { name: s.n, hints, order, narration, states: states.map((v) => JSON.parse(v)) }
          if (s.cls) out.cls = s.cls
          if (s.full) out.full = true
          if (s.val !== undefined) out.defaultVal = s.val
          if (s.ask) {
            out.ask = {
              label: s.ask.label,
              value: s.ask.value,
              help: s.ask.help,
            }
          }
          return out
        })
        const result = { paths, slides }
        if (aditya && typeof FR !== 'undefined') {
          result.filmConfig = { fr: FR, defaultVb: [40, 0, 960, 486] }
        }
        return {
          data: result,
          voice: aditya ? window.VOICE || {} : null,
        }
      },
      { early, aditya },
    )
    fs.writeFileSync(
      folder + '/' + key + '.json',
      JSON.stringify(data, null, 1)
        .replace(/\n +/g, ' ')
        .replace(/, \["(div|svg|tr|li|g|path|text)"/g, ',\n ["$1"') + '\n',
    )
    if (voice) {
      fs.writeFileSync(voiceFolder + '/' + key + '.json', JSON.stringify(voice))
    }
    if (fonts)
      for (const [, weight, base64] of html.matchAll(
        /@font-face\{font-family:Kalam;font-weight:(\d+);src:url\(data:font\/woff2;base64,([\w+/=]+)/g,
      ))
        fs.writeFileSync(folder + '/Kalam-' + weight + '.woff2', Buffer.from(base64, 'base64'))
    await page.close()
  }
} finally {
  await browser.close()
}
