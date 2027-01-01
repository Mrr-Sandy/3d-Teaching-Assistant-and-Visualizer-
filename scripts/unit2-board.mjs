// Run with `node scripts/unit2-board.mjs` when Aditya/data-structure-unit-2-topics.zip changes.
// Compiles topics 01..07 (General trees through Huffman's algorithm) inside an isolated offline browser
// into AST JSON boards plus rough.js circle path caches.
import { chromium } from '@playwright/test'
import { unzipSync, strFromU8 } from 'fflate'
import fs from 'node:fs'
import path from 'node:path'

const zipPath = 'Aditya/data-structure-unit-2-topics.zip'
const outDir = 'src/course/tmc203/unit-2/board-data'
fs.mkdirSync(outDir, { recursive: true })

const entries = unzipSync(new Uint8Array(fs.readFileSync(zipPath)))
const files = Object.keys(entries)
  .filter((name) => /^0[1-7]-.*\.html$/i.test(path.basename(name)))
  .sort()

if (files.length !== 7) {
  throw Error(`Expected 7 HTML files (01..07) in ${zipPath}, got ${files.length}`)
}

const browser = await chromium.launch({ channel: process.env.SLATE_BROWSER || 'chrome' })
const sketchCircles = {}

try {
  for (const [idx, file] of files.entries()) {
    const html = strFromU8(entries[file])
    const boundary = html.indexOf('/* ================= navigation')
    if (boundary < 0) throw Error(`Missing navigation boundary in ${file}`)
    const page = await browser.newPage({ offline: true })
    await page.route('**/*', (route) => route.abort())
    await page.setContent(html.slice(0, boundary) + '</script></body></html>')

    const compiled = await page.evaluate(() => {
      const tags =
        'div h2 h3 h4 p b i em u strong span small br hr sub sup svg g path text tspan circle rect line polyline polygon ellipse table thead tbody tr th td ul ol li pre code button'.split(
          ' ',
        )
      const attrs =
        'class data-s data-id data-x data-y data-pk data-now data-copy viewBox preserveAspectRatio aria-hidden aria-label transform d x y x1 x2 y1 y2 cx cy r rx ry width height font-size text-anchor stroke-dasharray stroke fill stroke-width points opacity font-weight'.split(
          ' ',
        )
      const rename = {
        class: 'className',
        'font-size': 'fontSize',
        'text-anchor': 'textAnchor',
        'stroke-dasharray': 'strokeDasharray',
        'stroke-width': 'strokeWidth',
        'font-weight': 'fontWeight',
        preserveAspectRatio: 'preserveAspectRatio',
      }
      const paths = []

      function parseStyle(raw) {
        if (!raw) return undefined
        const out = {}
        for (const part of raw.split(';')) {
          const colon = part.indexOf(':')
          if (colon < 0) continue
          const k = part.slice(0, colon).trim()
          const v = part.slice(colon + 1).trim()
          if (!v) continue
          if (k === '--w' || k === '--l' || k === '--lh' || k === '--cw') out[k] = v
          else if (k === 'font-size') out.fontSize = v
          else if (k === 'margin-top') out.marginTop = v
          else if (k === 'visibility') out.visibility = v
          else if (k === 'animation-delay') out.animationDelay = v
          else if (k === 'fill') out.fill = v
        }
        return Object.keys(out).length ? out : undefined
      }

      function node(el) {
        if (el.nodeType === 3) return el.textContent
        if (el.nodeType !== 1) return ''
        if (!tags.includes(el.localName)) throw Error(`Unexpected tag: ${el.localName}`)
        const props = {}
        for (const { name, value } of el.attributes) {
          if (name === 'id' || name === 'role') continue
          if (name === 'style') {
            const st = parseStyle(value)
            if (st) props.style = st
            continue
          }
          if (!attrs.includes(name)) throw Error(`Unexpected attr ${name} on ${el.localName}`)
          if (name === 'd') {
            let i = paths.indexOf(value)
            if (i < 0) {
              i = paths.length
              paths.push(value)
            }
            props.d = i
          } else {
            props[rename[name] || name] = value
          }
        }
        return [el.localName, props, ...Array.from(el.childNodes, node)]
      }

      const t = TOPICS[0]
      const slides = t.slides.map((s) => {
        const hints = Array.from({ length: s.max }, (_, step) => (s.hint ? s.hint(step) || '' : ''))
        if (s.see) {
          const cues = []
          for (let step = 0; step < s.max; step++) {
            seed = 0
            const body = document.createElement('div')
            body.innerHTML = s.html(step)
            const q = body.querySelector('.sq h2')?.textContent ?? ''
            const lineEl = body.querySelector('.sl2')
            const figEl = body.querySelector('.sf')
            cues.push({
              question: q,
              line: lineEl ? node(lineEl) : '',
              figure: figEl ? node(figEl) : ['div', {}],
              wait: s.wait ? s.wait(step) : 3600,
            })
          }
          seed = 0
          const quizBody = document.createElement('div')
          quizBody.innerHTML = s.html(s.max)
          const quizQ = quizBody.querySelector('.sq h2')?.textContent ?? ''
          const quizFigEl = quizBody.querySelector('.sf')
          const optEls = Array.from(quizBody.querySelectorAll('.pk [data-pk]'))
          const opts = optEls.map((b) => b.getAttribute('data-pk') || b.textContent || '')

          let answer = ''
          let why = ''
          let wrongHint = ''
          const probe = document.createElement('div')
          probe.innerHTML = s.html(s.max)
          const off = s.mount ? s.mount(probe) : null
          for (const opt of opts) {
            const btn = probe.querySelector(`.pk [data-pk="${CSS.escape(opt)}"]`)
            if (!btn) continue
            btn.click()
            const res = probe.querySelector('#pkr')
            if (res?.classList.contains('grn')) {
              answer = opt
              why = res.textContent.replace(/^Correct\.\s*/, '').trim()
            } else if (!wrongHint && res?.textContent) {
              wrongHint = res.textContent.trim()
            }
          }
          if (off) off()

          return {
            kind: 'see',
            name: s.n,
            hints,
            cues,
            quiz: {
              question: quizQ,
              figure: quizFigEl ? node(quizFigEl) : ['div', {}],
              options: opts,
              answer,
              why,
              hint: wrongHint,
            },
          }
        }

        if (s.play) {
          return { kind: 'play', name: s.n, hints }
        }

        if (s.run) {
          return {
            kind: 'run',
            name: s.n,
            hints,
            defaultVal: s.val,
          }
        }

        if (s.prog) {
          const states = []
          const order = []
          for (let step = 0; step <= s.max; step++) {
            seed = 0
            const body = document.createElement('div')
            body.innerHTML = s.html(step)
            const state = JSON.stringify(node(body))
            if (!states.includes(state)) states.push(state)
            order.push(states.indexOf(state))
          }
          return {
            kind: 'program',
            name: s.n,
            hints,
            program: s.prog,
            output: s.out,
            order,
            states: states.map((v) => JSON.parse(v)),
          }
        }

        const states = []
        const order = []
        for (let step = 0; step <= s.max; step++) {
          seed = 0
          const body = document.createElement('div')
          body.innerHTML = s.html(step)
          const state = JSON.stringify(node(body))
          if (!states.includes(state)) states.push(state)
          order.push(states.indexOf(state))
        }
        return {
          kind: 'static',
          name: s.n,
          hints,
          order,
          states: states.map((v) => JSON.parse(v)),
        }
      })

      let circles = null
      if (typeof gen !== 'undefined') {
        circles = {}
        for (const r of [17, 26, 27, 32, 34, 42]) {
          circles[String(r)] = Array.from({ length: 7 }, (_, n) => {
            const d = gen.circle(0, 0, r * 2, {
              roughness: 1,
              bowing: 1,
              seed: n + 5,
              fill: 'x',
              fillStyle: 'solid',
            })
            return d.sets.map((s) => ({
              t: s.type === 'path' ? 'st' : 'fl',
              d: gen.opsToPath(s, 1),
            }))
          })
        }
      }

      return {
        board: {
          id: t.id,
          title: t.t,
          shortTitle: t.s || t.t,
          paths,
          slides,
        },
        circles,
      }
    })

    if (idx === 0 && compiled.circles) {
      Object.assign(sketchCircles, compiled.circles)
    }

    const outName = String(idx + 1).padStart(2, '0') + '.json'
    fs.writeFileSync(path.join(outDir, outName), JSON.stringify(compiled.board))
    console.log('Compiled', outName, '(' + compiled.board.title + ')')
    await page.close()
  }

  fs.writeFileSync(path.join(outDir, 'circles.json'), JSON.stringify(sketchCircles))
  console.log('Wrote circles.json')
} finally {
  await browser.close()
}
