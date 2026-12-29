import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

type Section = {
  name: string
  order?: number[]
  notes?: Array<{ say: string; calc: string }>
  program?: string
  output?: string
}

test.use({ hasTouch: true, reducedMotion: 'reduce', viewport: { width: 1280, height: 720 } })
for (const id of [8, 9, 10, 11, 12, 13]) {
  test('Unit 1 HTML steps, explanations and C · ' + id, async ({ page }) => {
    test.setTimeout(60000)
    const { slides }: { slides: Section[] } = JSON.parse(
      readFileSync('src/course/tmc203/unit-1/board-data/' + id + '.json', 'utf8'),
    )
    await page.goto('/#/data-structure/unit-1/topic-' + id + '/playground')
    const tab = (name: string) => page.getByRole('tab', { name, exact: true })
    const stage = page.locator('.bt-stage')
    await expect(stage.locator('.unit-board')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    for (const section of slides) {
      await tab(section.name === 'In memory' ? 'Idea' : section.name).tap()
      if (section.program) {
        // The site also checks allocation failure before dereferencing.
        const code = await stage.locator('.bt-prog').textContent()
        for (const line of section.program.split('\n')) expect(code).toContain(line.trim())
        await expect(stage.locator('.bt-prog-head code')).toHaveText(section.output!)
        continue
      }
      const length = section.order?.length ?? section.notes?.length ?? 0
      for (let i = 0; i < length; i++) {
        if (i) await page.locator('[data-board-step=next]').tap()
        if (section.order) {
          const board = stage.locator('.unit-board')
          await expect(board).toHaveAttribute('data-section', section.name)
          if (i || !['Time: code', 'Exam'].includes(section.name))
            await expect(board.locator('[data-s="' + i + '"]').first()).toBeVisible()
          await expect(board.locator('[data-s="' + (i + 1) + '"]').first()).not.toBeVisible()
        } else if (section.notes) {
          await expect(stage.locator('.bt-say')).toHaveText(section.notes[i].say)
          await expect(stage.locator('.bt-calc')).toHaveText(section.notes[i].calc)
          if (i) await expect(stage.locator('.bt-cl.hot').first()).toBeInViewport()
        }
      }
    }
    await tab('Video').tap()
    const art = page.locator('.dq-video .dq-visual,.tw-scene .tw-map')
    await expect(art).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await expect(page.locator('.dq-video, .tw-film')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  })
}
