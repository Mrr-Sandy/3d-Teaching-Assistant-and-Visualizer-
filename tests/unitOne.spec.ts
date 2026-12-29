import { test, expect } from '@playwright/test'
import { titles } from '../src/course/tmc203/unit-1'
for (const [label, width, height, scale] of [
  ['1080p', 1920, 1080, 1],
  ['4K at 150%', 2560, 1440, 1.5],
] as const) {
  test.describe(label, () => {
    test.use({ viewport: { width, height }, deviceScaleFactor: scale, hasTouch: true })
    test('touch lesson navigation, synchronized playback, persistence and classroom controls', async ({
      page,
    }) => {
      await page.goto('/')
      await page.getByLabel('Subject', { exact: true }).selectOption('-2')
      await page.getByRole('link', { name: /Unit 1 .*Foundations/ }).click()
      await page.getByRole('link', { name: 'Open playground for Basic Terminology' }).click()
      await page.getByText('Build by touch', { exact: true }).tap()
      await page.getByRole('button', { name: 'Clear input' }).tap()
      await page.getByRole('button', { name: 'Increase value' }).tap()
      await page.getByRole('button', { name: 'mark', exact: true }).tap()
      await page.getByRole('button', { name: 'Run example' }).tap()
      await expect(page.getByLabel('Algorithm state')).toContainText('marks 2')
      for (const [i, title] of titles.entries()) {
        await page.getByLabel('Lesson topic').selectOption(String(i))
        await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
        const snapshot = page.getByLabel('Algorithm state')
        const initial = await snapshot.innerText()
        await page.getByTitle('Next step', { exact: true }).tap()
        await expect(snapshot).not.toHaveText(initial)
        await page.getByTitle('Restart', { exact: true }).tap()
        expect(await snapshot.innerText()).toEqual(initial)
      }
      await page.getByLabel('Lesson topic').selectOption('10')
      await page.getByLabel('Representation').selectOption('Circular sentinel')
      await page.getByLabel('Example', { exact: true }).fill('append 7; walk')
      await page.getByRole('button', { name: 'Run example' }).tap()
      await page.getByTitle('Next step', { exact: true }).tap()
      await expect(page.getByLabel('Algorithm state')).toContainText('N1 · 7')
      await page.reload()
      await expect(page.getByLabel('Example', { exact: true })).toHaveValue('append 7; walk')
      await expect(page.getByLabel('Algorithm state')).toContainText('N1 · 7')
      await page.getByLabel('Example', { exact: true }).fill('append x')
      await page.getByRole('button', { name: 'Run example' }).tap()
      await expect(page.getByRole('alert')).toContainText('whole numbers')
      await page.getByTitle('Presentation mode', { exact: true }).tap()
      await expect(page.locator('.course-playground')).toHaveClass(/presenting/)
      for (const el of await page.locator('.playback button,.playback select,.playback input').all()) {
        const rect = await el.boundingBox()
        expect(rect!.width).toBeGreaterThanOrEqual(48)
        expect(rect!.height).toBeGreaterThanOrEqual(48)
        expect(rect!.y + rect!.height).toBeLessThanOrEqual(height + 1)
      }
      await page.getByTitle('Play', { exact: true }).tap()
      await expect(page.getByTitle('Pause', { exact: true })).toBeVisible()
      await page.getByTitle('Pause', { exact: true }).tap()
      await page.getByRole('button', { name: 'Exit presentation' }).tap()
      await page.getByRole('link', { name: 'Class notes', exact: true }).tap()
      await expect(page.getByTitle('Pen', { exact: true }).first()).toBeVisible()
      await page.getByRole('link', { name: 'Playground', exact: true }).tap()
      await expect(page.getByLabel('Lesson topic')).toHaveValue('10')
    })
  })
}
