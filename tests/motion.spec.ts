import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
test.use({ hasTouch: true })
const gallery = pathToFileURL('slate-toolkit/examples/motion.html').href
test('offline recipes support scrubbing, reversing, stable labels and prediction feedback', async ({
  page,
}) => {
  const failures: string[] = []
  page.on('pageerror', (error) => failures.push(error.message))
  await page.goto(gallery)
  const tap = (name: string) => page.getByRole('button', { name, exact: true }).tap()
  const range = page.getByRole('slider')
  const token = page.locator('[data-motion-id=v0]')
  const origin = await token.getAttribute('transform')
  await range.fill('50')
  expect(await token.getAttribute('transform')).not.toEqual(origin)
  for (const id of ['v0', 'v1']) {
    expect(
      await page.locator('[data-motion-id=' + id + ']').evaluate((el) => {
        const rect = el.getBoundingClientRect(),
          frame = el.closest('svg')!.getBoundingClientRect()
        return rect.top >= frame.top && rect.bottom <= frame.bottom
      }),
    ).toBeTruthy()
  }
  await range.fill('100')
  await tap('← Reverse')
  await expect(range).toHaveValue('0')
  expect(await token.getAttribute('transform')).toEqual(origin)
  await tap('Insert')
  await range.fill('100')
  await expect(page.locator('[data-motion-id=new]')).toHaveText('8')
  await tap('Links')
  await range.fill('50')
  await expect(page.locator('[data-motion-id=B]')).toBeVisible()
  await tap('Rotate')
  await range.fill('50')
  await expect(page.locator('[data-motion-id]')).toHaveCount(5)
  await tap('Traverse')
  await range.fill('100')
  await expect(page.locator('.order')).toContainText('A → B → C → D → E')
  await tap('Focus')
  await range.fill('100')
  await expect(page.locator('.space path').last()).toHaveAttribute('stroke-dashoffset', '0')
  await tap('Question')
  await tap('3')
  await expect(page.getByRole('status')).toContainText('Try again')
  await tap('7')
  await expect(page.getByRole('status')).toContainText('Correct')
  await page.setViewportSize({ width: 390, height: 844 })
  for (const name of ['Swap', 'Insert', 'Links', 'Rotate', 'Traverse', 'Focus', 'Question']) {
    await tap(name)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
  }
  expect(failures).toEqual([])
})
for (const [width, height, deviceScaleFactor] of [
  [390, 844, 1],
  [1366, 768, 1],
  [1920, 1080, 1],
  [2560, 1440, 1.5],
]) {
  test.describe('Record motion ' + width, () => {
    test.use({ viewport: { width, height }, deviceScaleFactor })
    test('manual record movement follows identity and survives reversal', async ({ page }) => {
      await page.goto('/#/data-structure/unit-1/topic-1/playground')
      const tap = (name: string) => page.getByRole('button', { name, exact: true }).tap()
      for (let i = 0; i < 3; i++) await tap('Next')
      const swap = 'Swap the first two records'
      const group = page.getByRole('group', { name: 'Explore student positions' })
      const message = group.getByRole('status')
      await expect(message).toHaveText('Asha · S2 · 91 marks · index 1')
      const asha = group.locator('[data-motion-id=S2]')
      const origin = await asha.getAttribute('transform')
      await tap(swap)
      await tap(swap)
      await expect(message).toHaveText('Asha · S2 · 91 marks · index 1')
      await expect(asha).toHaveAttribute('transform', origin!)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await tap(swap)
      await expect(message).toHaveText('Asha · S2 · 91 marks · index 0')
      await expect(asha).not.toHaveAttribute('transform', origin!)
      await tap('Ravi')
      await expect(message).toHaveText('Ravi · S1 · 72 marks · index 1')
      expect(await group.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy()
      await group.getByRole('button', { name: swap }).press('Enter')
      await expect(message).toHaveText('Ravi · S1 · 72 marks · index 0')
      await tap('Watch video')
      await expect(page.getByRole('region', { name: 'Data — Explanatory Video' })).toBeVisible()
      await tap('Close video')
      await expect(group).toBeVisible()
    })
  })
}
