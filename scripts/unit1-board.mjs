// Run with node scripts/unit1-board.mjs when the teacher's local "unit 1" files change.
// Only the trusted lesson definitions run in a disposable, offline browser.
// Store text, diagram geometry and reveal steps, never executable page markup.
import { chromium } from '@playwright/test'
import fs from 'node:fs'
const folder = 'src/course/tmc203/unit-1/board-data'
fs.mkdirSync(folder, { recursive: true })
const browser = await chromium.launch({ channel: process.env.SLATE_BROWSER || 'chrome' })
try {
  for (const [i, file] of [
    '01-basic-terminology_1',
    '02-pointers',
    '03-dynamic-memory-allocation',
    '04-stack-using-array',
    '05-stack-using-linked-list',
    '06-infix-prefix-postfix',
    '07-queue-using-array',
    '08-queue-using-linked-list',
    '09-circular-queue',
    '10-d-queue',
    '11-priority-queue',
    '12-singly-linked-list',
    '15-two-way-header-list',
    '13-circular-linked-list',
    '14-doubly-linked-list',
  ].entries()) {
    const key = [
      '1',
      '2',
      '2-memory',
      '3',
      '4',
      '5',
      '6',
      '6-linked',
      '7',
      '8',
      '9',
      '10',
      '11',
      '12',
      '13',
    ][i]
    if (process.argv.length > 2 && !process.argv.slice(2).includes(key)) continue
    const html = fs.readFileSync('unit 1/' + file + '.html', 'utf8')
    const page = await browser.newPage({ offline: true })
    await page.route('**/*', (route) => route.abort())
    const boundary = html.indexOf('/* ================= navigation')
    if (boundary < 0) throw Error(file)
    await page.setContent(html.slice(0, boundary) + '</script></body></html>')
    const data = await page.evaluate((early) => {
      const tags =
        'div h2 b svg g path text br circle span table tbody tr th td i sup ul li ol code sub strong rect line polyline polygon ellipse small em thead tspan'.split(
          ' ',
        )
      const attrs =
        'class data-s viewBox aria-hidden transform d x y font-size text-anchor stroke-dasharray cx cy r data-id data-x data-y width height x1 x2 y1 y2 rx ry stroke fill stroke-width points opacity font-weight data-now data-k data-p'.split(
          ' ',
        )
      const rename = {
        class: 'className',
        'font-size': 'fontSize',
        'text-anchor': 'textAnchor',
        'stroke-dasharray': 'strokeDasharray',
      }
      const paths = []
      function node(el) {
        if (el.nodeType === 3) return el.textContent
        if (!tags.includes(el.localName)) throw Error(el.localName)
        const props = {}
        for (const { name, value } of el.attributes) {
          if (name === 'style' || name === 'id') continue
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
        return { name: s.n, hints, order, narration, states: states.map((v) => JSON.parse(v)) }
      })
      return { paths, slides }
    }, i < 9)
    fs.writeFileSync(
      folder + '/' + key + '.json',
      JSON.stringify(data, null, 1)
        .replace(/\n +/g, ' ')
        .replace(/, \["(div|svg|tr|li|g|path|text)"/g, ',\n ["$1"') + '\n',
    )
    if (!i)
      for (const [, weight, base64] of html.matchAll(
        /@font-face\{font-family:Kalam;font-weight:(\d+);src:url\(data:font\/woff2;base64,([\w+/=]+)/g,
      ))
        fs.writeFileSync(folder + '/Kalam-' + weight + '.woff2', Buffer.from(base64, 'base64'))
    await page.close()
  }
} finally {
  await browser.close()
}
