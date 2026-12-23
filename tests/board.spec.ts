import { test as base, expect, type Page } from '@playwright/test'
import { PDFDocument } from 'pdf-lib'
import { strToU8, zipSync } from 'fflate'
import { readFile } from 'node:fs/promises'
const test = base.extend<{ monitor: void }>({
  monitor: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('console', (e) => {
        if (e.type() === 'error') errors.push(e.text())
      })
      await page.goto('/')
      await expect(page.locator('h1')).toHaveText('Linear search')
      await use()
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})
const button = (p: Page, title: string) => p.getByTitle(title, { exact: true }).first()
async function drag(page: Page, x: number, y: number, u: number, v: number) {
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(u, v, { steps: 8 })
  await page.mouse.up()
}
test('handwriting, undo, redo, split, toggle and restore', async ({ page: p }) => {
  await button(p, 'Pen').click()
  await drag(p, 590, 610, 800, 687)
  await drag(p, 205, 340, 545, 350)
  await expect(p.locator('polyline:not([data-hit])')).toHaveCount(2)
  await button(p, 'Undo').click()
  await expect(p.locator('polyline:not([data-hit])')).toHaveCount(1)
  await button(p, 'Redo').click()
  await drag(p, 505, 548, 505, 472)
  expect((await p.locator('#scene').boundingBox())!.height).toBeLessThan(365)
  await button(p, 'Toggle visualization').click()
  await expect(p.locator('#scene')).toHaveCount(0)
  await expect(p.locator('#pad polyline:not([data-hit])')).toHaveCount(1)
  await button(p, 'Toggle visualization').click()
  await p.reload()
  await expect(p.locator('polyline:not([data-hit])')).toHaveCount(2)
  await button(p, 'Eraser').click()
  const stroke = (await p.locator('#pad polyline:not([data-hit])').boundingBox())!
  await p.mouse.click(stroke.x + stroke.width / 2, stroke.y + stroke.height / 2)
  await expect(p.locator('polyline:not([data-hit])')).toHaveCount(1)
  await button(p, 'Clear notes').click()
  await expect(p.locator('#pad [data-mark]')).toHaveCount(0)
})
test('drag, resize, duplicate, edit and delete a block', async ({ page: p }) => {
  const item = button(p, 'Add Block')
  const r = (await item.boundingBox())!
  await drag(p, r.x + 16, r.y + 20, 670, 628)
  const block = p.locator('#pad [data-mark]').last()
  await expect(block).toContainText('25')
  const handle = (await block.locator('circle').boundingBox())!
  await drag(p, handle.x + 7, handle.y + 7, handle.x + 30, handle.y + 30)
  expect((await block.boundingBox())!.width).toBeGreaterThan(98)
  await button(p, 'Duplicate').click()
  await expect(p.locator('#pad [data-mark]')).toHaveCount(3)
  await button(p, 'Edit object').click()
  await p.getByLabel('Value', { exact: true }).fill('-8')
  await p.getByText('Apply', { exact: true }).click()
  await expect(block).toContainText('-8')
  await button(p, 'Delete object').click()
  await expect(p.locator('#pad [data-mark]')).toHaveCount(2)
  await drag(p, r.x + 16, r.y + 20, 412, 335)
  await p.getByText('Apply', { exact: true }).click()
  await expect(p.locator('[data-index]')).toHaveCount(7)
})
test('projection and camera, addresses, reorder and model edit', async ({ page: p }) => {
  const face = p.locator('#scene polygon').first()
  const start = await face.getAttribute('points')
  await drag(p, 625, 224, 680, 264)
  expect(await face.getAttribute('points')).not.toBe(start)
  await button(p, 'Reset camera').click()
  expect(await face.getAttribute('points')).toBe(start)
  await button(p, 'Zoom model in').click()
  await expect(p.locator('#scene > g')).toHaveAttribute('transform', /scale\(1.2\)/)
  await button(p, 'Reset camera').click()
  await p.getByText('2D', { exact: true }).click()
  await expect(face).toHaveCount(0)
  await p.getByText('3D', { exact: true }).click()
  await p.getByText('Memory addresses').click()
  await expect(p.locator('#scene')).toContainText('0x1004')
  const cells = p.locator('[data-index]')
  await cells.first().dragTo(cells.nth(1))
  await expect(cells.first()).toContainText('7')
  await cells.first().click()
  await button(p, 'Edit object').click()
  await p.getByLabel('Value', { exact: true }).fill('88')
  await p.getByText('Apply', { exact: true }).click()
  await expect(cells.first()).toContainText('88')
})
test('playback controls, input validation, empty array and apply result', async ({ page: p }) => {
  await button(p, 'Restart').click()
  await button(p, 'Play').click()
  await button(p, 'Pause').click()
  await button(p, 'Next step').click()
  await expect(p.locator('.stats')).toContainText('Index 0')
  await expect(p.locator('[aria-current=step]')).toHaveAttribute('data-statement', 'compare')
  await button(p, 'Next step').click()
  await expect(p.locator('.stats')).toContainText('Index 1')
  await button(p, 'Previous step').click()
  await p.getByLabel('Playback speed').selectOption('3')
  await button(p, 'Play').click()
  await expect(p.locator('.explanation')).toContainText('Found')
  await button(p, 'Edit data').click()
  const entry = p.getByLabel('Value', { exact: true })
  await entry.fill('1,,2')
  await p.getByText('Apply', { exact: true }).click()
  await expect(p.getByRole('alert')).toContainText('integers')
  await entry.fill('')
  await p.getByText('Apply', { exact: true }).click()
  await expect(p.locator('.explanation')).toContainText('Empty structure')
  await p.getByLabel('Operation').selectOption('insert')
  await p.getByText('Apply result').click()
  await expect(p.locator('#scene')).toContainText('15')
  await p.locator('summary').click()
  await expect(p.locator('pre .active')).toContainText('for i')
  await button(p, 'Next step').click()
  await expect(p.locator('pre .active')).toContainText('visit')
})
test('per-topic data, list, stack, queue, tree and graph', async ({ page: p }) => {
  await p.getByLabel('Unit', { exact: true }).selectOption('1')
  await expect(p.locator('h1')).toHaveText('List traversal')
  await p.getByText('Doubly linked list').click()
  await p.getByLabel('Topic', { exact: true }).selectOption('1')
  await p.getByLabel('Operation').selectOption('pop')
  await p.getByText('Apply result').click()
  await expect(p.locator('[data-index]')).toHaveCount(3)
  await p.getByLabel('Topic', { exact: true }).selectOption('2')
  await expect(p.locator('#scene')).toContainText('rear')
  await p.getByLabel('Unit', { exact: true }).selectOption('2')
  await p.getByText('Binary search tree').click()
  await p.getByLabel('Topic', { exact: true }).selectOption('1')
  await expect(p.locator('#scene line')).toHaveCount(6)
  await p.getByLabel('Unit', { exact: true }).selectOption('1')
  await p.getByLabel('Topic', { exact: true }).selectOption('1')
  await expect(p.locator('[data-index]')).toHaveCount(3)
})
test('local PDF, DOCX, TXT and pasted syllabus', async ({ page: p }) => {
  const doc = await PDFDocument.create()
  doc.addPage().drawText('Class A\nUnit 1: Arrays\nUnit 2: Graphs', { x: 40, y: 600 })
  const xml =
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Algorithms</w:t></w:r></w:p><w:p><w:r><w:t>Unit II: Stacks</w:t></w:r></w:p></w:body></w:document>'
  for (const [name, buffer, title] of [
    ['demo.pdf', Buffer.from(await doc.save()), 'Class A'],
    ['demo.docx', Buffer.from(zipSync({ 'word/document.xml': strToU8(xml) })), 'Algorithms'],
    ['demo.txt', Buffer.from('CS 101\nModule 1: Arrays, Sorting'), 'CS 101'],
  ] as const) {
    await button(p, 'Syllabus').click()
    await p
      .locator('dialog input[type=file]')
      .setInputFiles({ name, mimeType: 'application/octet-stream', buffer })
    await expect(p.getByLabel('Subject name')).toHaveValue(title)
    await p.getByRole('button', { name: 'Add course' }).click()
  }
  await button(p, 'Syllabus').click()
  await p.getByLabel('Syllabus text').fill('CS 102\nUnit 1: Binary search trees, graphs')
  await p.getByText('Extract topics').click()
  await p.getByRole('button', { name: 'Add course' }).click()
  await expect(p.locator('h1')).toHaveText('Inorder traversal')
  await p.reload()
  await expect(p.locator('h1')).toHaveText('Inorder traversal')
})
test('PNG, PDF and session round trip', async ({ page: p }) => {
  for (const name of ['Export board as PNG', 'Export board as PDF', 'Export teaching session']) {
    await button(p, 'Export').click()
    const wait = p.waitForEvent('download', { timeout: 6500 })
    await p.getByText(name, { exact: true }).click()
    const file = await wait
    const bytes = await readFile(await file.path())
    if (name.endsWith('PNG')) expect(bytes.subarray(1, 4).toString()).toEqual('PNG')
    else if (name.endsWith('PDF')) expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1)
    else {
      await button(p, 'Clear notes').click()
      await button(p, 'Export').click()
      p.once('dialog', (d) => d.accept())
      await p
        .locator('input[type=file]')
        .setInputFiles({ name: 'slate.json', mimeType: 'application/json', buffer: bytes })
      await expect(p.locator('#pad [data-mark]')).toHaveCount(1)
    }
  }
})
test('responsive workspaces and presentation', async ({ page: p }) => {
  for (const [width, height] of [
    [1920, 1080],
    [1366, 768],
    [1024, 768],
    [768, 1024],
  ]) {
    await p.setViewportSize({ width, height })
    if (width === 768) await expect(p.locator('aside')).toHaveCount(0)
    const rect = (await p.locator('.playback').boundingBox())!
    expect(rect.x + rect.width).toBeLessThan(width)
    expect(await p.locator('nav').evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThan(2)
  }
  await button(p, 'Presentation mode').click()
  await expect(p.locator('header')).toBeHidden()
  await p.keyboard.press('Escape')
  await expect(p.locator('header')).toBeVisible()
})
test('mobile layout fits header, playback and full-width code with display notice', async ({
  page: p,
}) => {
  const notice = p.locator('.display-notice')
  await expect(notice).toHaveCount(0)
  await p.setViewportSize({ width: 390, height: 844 })
  await expect(notice).toBeVisible()
  await expect(notice).toContainText(/higher-resolution display/i)
  await expect(p.locator('.paper.pad')).toHaveAttribute('data-full-code', '')
  const present = (await button(p, 'Presentation mode').boundingBox())!
  expect(present.x + present.width).toBeLessThanOrEqual(390)
  const playbar = (await p.locator('.playback').boundingBox())!
  expect(playbar.x + playbar.width).toBeLessThanOrEqual(390)
  await p.setViewportSize({ width: 360, height: 800 })
  const presentSmall = (await button(p, 'Presentation mode').boundingBox())!
  expect(presentSmall.x + presentSmall.width).toBeLessThanOrEqual(360)
  await p.getByLabel('Dismiss display recommendation').click()
  await expect(notice).toHaveCount(0)
  await button(p, 'Hide code').click()
  await expect(p.locator('[data-dry-run]')).toHaveCount(0)
  await button(p, 'Show code').click()
  await expect(p.locator('[data-dry-run]')).toBeVisible()
})
test('pen and touch events, pan, shapes, playback pause and grid controls', async ({ page: p }) => {
  const client = await p.context().newCDPSession(p)
  await button(p, 'Pencil').click()
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: 550, y: 590 }],
  })
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x: 665, y: 642 }],
  })
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect(p.locator('#pad polyline')).toHaveCount(1)
  await button(p, 'Highlighter').click()
  await button(p, 'Play').click()
  for (const [type, x] of [
    ['mousePressed', 240],
    ['mouseMoved', 332],
    ['mouseReleased', 342],
  ] as const) {
    await client.send('Input.dispatchMouseEvent', {
      type,
      x,
      y: 300,
      button: 'left',
      buttons: type === 'mouseReleased' ? 0 : 1,
      pointerType: 'pen',
      force: 0.5,
    })
  }
  await expect(button(p, 'Play')).toBeVisible()
  await expect(p.locator('#scene polyline')).toHaveCount(1)
  await button(p, 'Ellipse').click()
  await drag(p, 550, 595, 693, 645)
  await expect(p.locator('#pad ellipse')).toHaveCount(1)
  await button(p, 'Hand').click()
  await drag(p, 605, 621, 640, 655)
  await expect(p.locator('#pad > g')).toHaveAttribute('transform', /translate\(35 34\)/)
  await button(p, 'Zoom in').click()
  await button(p, 'Reset view').click()
  await expect(p.locator('#pad > g')).toHaveAttribute('transform', /translate\(0 0\) scale\(1\)/)
  await button(p, 'Toggle grid').click()
  await expect(p.locator('main')).not.toHaveClass(/dotted/)
})
test('notes mode, custom text, palette, arrows and undo without changing view', async ({ page: p }) => {
  await button(p, 'Toggle visualization').click()
  await button(p, 'Text').click()
  await p.mouse.click(630, 360)
  await p.getByLabel('Value', { exact: true }).fill('Array notation')
  await p.getByText('Apply', { exact: true }).click()
  await expect(p.locator('#pad')).toContainText('Array notation')
  await button(p, 'Ink colour').click()
  await button(p, '#d7461a').click()
  await button(p, 'Stroke thickness').click()
  await button(p, '5 px').click()
  await button(p, 'Arrow').click()
  await drag(p, 430, 400, 580, 380)
  await expect(p.locator('#pad [stroke="#d7461a"]')).toHaveAttribute('stroke-width', '5')
  await button(p, 'Toggle visualization').click()
  await p.keyboard.press('Control+z')
  await expect(p.locator('#scene')).toBeVisible()
  await expect(p.locator('#pad polyline:not([data-hit])')).toHaveCount(0)
  await p.keyboard.press('Control+Shift+z')
  await expect(p.locator('#pad polyline:not([data-hit])')).toHaveCount(1)
  await button(p, 'Collapse panel').click()
  await expect(p.locator('aside')).toHaveCount(0)
  await button(p, 'Show visualization panel').click()
  await expect(p.locator('aside')).toBeVisible()
})
test('code arrows, step keys, annotation, visibility and session restore', async ({ page: p }) => {
  const current = p.locator('#pad [aria-current=step]')
  const code = p.locator('#pad [data-dry-run]')
  await expect(code).toContainText('if A[i] == target:')
  await expect(current).toHaveAttribute('data-statement', 'compare')
  await expect(p.locator('[data-locals]')).toContainText('19')
  await p.keyboard.press('ArrowRight')
  await expect(current).toHaveAttribute('data-statement', 'loop')
  await p.keyboard.press('ArrowLeft')
  await expect(current).toHaveAttribute('data-statement', 'compare')
  await p.getByLabel('Operation').selectOption('binary')
  await expect(current).toHaveAttribute('data-statement', 'bounds')
  await p.keyboard.press('ArrowRight')
  await expect(current).toHaveAttribute('data-statement', 'loop')
  await button(p, 'Play').click()
  await button(p, 'Pen').click()
  await drag(p, 645, 647, 793, 644)
  await expect(button(p, 'Play')).toBeVisible()
  await button(p, 'Hide code').click()
  await expect(code).toHaveCount(0)
  await expect(p.locator('#pad [data-mark]')).toHaveCount(1)
  await button(p, 'Show code').click()
  await button(p, 'Toggle visualization').click()
  await expect(code).toHaveCount(0)
  await button(p, 'Show code').click()
  await expect(code).toBeVisible()
  await expect(current).toHaveCount(0)
  await button(p, 'Toggle visualization').click()
  await p.reload()
  await expect(current).toHaveAttribute('data-statement', 'loop')
  await expect(p.locator('#pad [data-mark]')).toHaveCount(1)
  await button(p, 'Presentation mode').click()
  await expect(p.locator('[data-execution-arrow]')).toBeVisible()
})
test('the active code stays visible for long operations and timeline scrubbing', async ({
  page: p,
}) => {
  await p.getByLabel('Operation').selectOption('bubble')
  const range = p.getByLabel('Playback timeline')
  await range.press('End')
  const current = p.locator('#pad [aria-current=step]')
  await expect(current).toHaveText(/return A/)
  await expect(current).toBeInViewport()
  await button(p, 'Restart').click()
  await expect(current).toHaveAttribute('data-statement', 'outer')
  await button(p, 'Settings').click()
  await p.getByLabel('Step through code line by line').uncheck()
  await button(p, 'Close').click()
  await expect(current).toHaveAttribute('data-statement', 'compare')
  await button(p, 'Next step').click()
  await expect(current).toHaveAttribute('data-statement', 'swap')
  await expect(p.locator('#scene [data-index]').first()).toContainText('7')
})
