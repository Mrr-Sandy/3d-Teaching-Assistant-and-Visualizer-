import { test, expect } from '@playwright/test'
import { laterUnits } from '../src/tmcCourse'
for (const [width, height, scale] of [
  [1920, 1080, 1],
  [2560, 1440, 1.5],
]) {
  test.describe('TMC ' + width, () => {
    test.use({ viewport: { width, height }, deviceScaleFactor: scale, hasTouch: true })
    for (const [i, lessons] of laterUnits.entries())
      test('Unit ' + (i + 2) + ' lesson states on a touch display', async ({ page }) => {
        const errors: string[] = []
        page.on('pageerror', (e) => errors.push(e.message))
        await page.goto('/')
        await page.getByLabel('Subject', { exact: true }).selectOption('-2')
        await page.getByRole('link', { name: /Unit 1 .*Foundations/ }).click()
        await page.getByRole('link', { name: 'Open playground for Basic Terminology' }).click()
        await page.getByLabel('Lesson unit').selectOption(String(i + 1))
        for (const [t, d] of lessons.entries()) {
          await page.getByLabel('Lesson topic').selectOption(String(t))
          await expect(page.getByRole('heading', { name: d.title, exact: true })).toBeVisible()
          const state = page.getByLabel('Algorithm state')
          const initial = await state.innerText()
          await page.getByTitle('Next step', { exact: true }).tap()
          expect(await state.innerText()).not.toEqual(initial)
          await page.getByTitle('Restart', { exact: true }).tap()
          expect(await state.innerText()).toEqual(initial)
        }
        await page.getByText('Build by touch', { exact: true }).tap()
        await page.getByRole('button', { name: 'Alternate example' }).tap()
        await page.getByRole('button', { name: 'Run example' }).tap()
        await page.getByTitle('Next step', { exact: true }).tap()
        await page.reload()
        await expect(page.getByLabel('Example', { exact: true })).toHaveValue(lessons.at(-1)!.alternate)
        await page.getByLabel('Example', { exact: true }).fill('?bad!')
        await page.getByRole('button', { name: 'Run example' }).tap()
        await expect(page.getByRole('alert')).toBeVisible()
        await page.getByTitle('Presentation mode', { exact: true }).tap()
        for (const el of await page
          .locator('.playback button,.playback select,.playback input')
          .all()) {
          const b = await el.boundingBox()
          expect(b!.width).toBeGreaterThanOrEqual(48)
          expect(b!.height).toBeGreaterThanOrEqual(48)
        }
        expect(errors).toEqual([])
      })
  })
}
