import type { Session } from './session'
import { names } from './catalog'
import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url'
import caveat from '@fontsource/caveat/files/caveat-latin-600-normal.woff2?url'

function url(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}
export function download(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
export async function exportBoard(s: Session, pdf: boolean) {
  const board = s.boards[s.current.join('.')]
  const sections = [...document.querySelectorAll<SVGSVGElement>('.paper > svg')]
  const w = sections[0].clientWidth,
    h = sections.reduce((n, p) => n + p.clientHeight, 0)
  const canvas = document.createElement('canvas')
  canvas.width = w * 2
  canvas.height = h * 2
  const ctx = canvas.getContext('2d')!
  ctx.scale(2, 2)
  ctx.fillStyle = '#fbfbf9'
  ctx.fillRect(0, 0, w, h)
  let y = 0
  const fonts = await Promise.all([inter, caveat].map(async (f) => url(await (await fetch(f)).blob())))
  for (const section of sections) {
    const copy = section.cloneNode(true) as SVGSVGElement
    copy.setAttribute('width', String(w))
    copy.setAttribute('height', String(section.clientHeight))
    copy.querySelectorAll('[data-ignore]').forEach((x) => x.remove())
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
    style.textContent = `@font-face{font-family:'Inter Variable';src:url(${fonts[0]})} @font-face{font-family:Caveat;src:url(${fonts[1]})}`
    copy.prepend(style)
    const img = new Image()
    img.src = await url(
      new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }),
    )
    await img.decode()
    ctx.drawImage(img, 0, y)
    ctx.fillStyle = '#292923'
    ctx.font = 'bold 17px Arial'
    ctx.fillText(
      section.id === 'scene'
        ? (document.querySelector('.lesson h1')?.textContent ?? names[board.op]) +
            '   ' +
            (document.querySelector('.subtitle')?.textContent || '')
        : 'Class notes',
      26,
      y + 32,
    )
    y += section.clientHeight
    ctx.fillStyle = '#dadbd7'
    ctx.fillRect(0, y - 1, w, 1)
  }
  const png = await new Promise<Blob>((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(Error('Cannot export this image.')))),
  )
  if (!pdf) return download(png, 'Slate.png')
  const { PDFDocument } = await import('pdf-lib')
  const doc = await PDFDocument.create(),
    page = doc.addPage([w, h])
  page.drawImage(await doc.embedPng(await png.arrayBuffer()), { width: w, height: h })
  download(new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' }), 'Slate.pdf')
}
