import { test, expect } from '@playwright/test'

test.use({ hasTouch: true })
for (const [width, height] of [[390, 844], [1280, 720], [1366, 768]]) {
  test('video stage and controls fit at ' + width, async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height })
    await page.goto('/#/data-structure/unit-1/topic-1/playground')
    for (let i = 0; i < 7; i++) {
      if (i) {
        await page.locator('.bt-tabs button').nth(i).tap()
        const controls = page.locator('.bt-shutter-tab')
        if (await controls.getAttribute('aria-expanded') === 'false') await controls.tap()
        await page.locator('.bt-shutter-nav button[title^="Play or close"]').tap()
        if (await controls.getAttribute('aria-expanded') === 'true') await controls.tap()
      }
      const stage = page.locator('.dv-stage')
      const play = page.locator('.dv-play')
      await expect(play).toHaveText('Pause')
      await stage.tap({ position: { x: 22, y: 20 } })
      await expect(play).toHaveText('Play')
      await stage.click({ position: { x: 22, y: 20 } })
      await expect(play).toHaveText('Pause')
      await expect(page.locator('.bt-body').evaluate((el) =>
        el.scrollHeight <= el.clientHeight && el.scrollTop === 0
      )).resolves.toBeTruthy()
      for (const selector of ['.dv-controls', '.dv-chapters']) {
        const row = page.locator(selector)
        await expect(row).toBeInViewport({ ratio: 0.99 })
        expect(await row.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy()
      }
    }
  })
}


test('transport fades during playback and returns for pointer, pause and keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 770 })
  await page.goto('/#/data-structure/unit-1/topic-1/playground')
  const bar = page.locator('.dv-controls')
  const stage = page.locator('.dv-frame')
  await expect(bar).toHaveCSS('opacity', '0')
  await stage.hover({ position: { x: 120, y: 100 } })
  await expect(bar).toHaveCSS('opacity', '1')
  await stage.tap({ position: { x: 120, y: 100 } })
  await expect(page.locator('.dv-play')).toHaveText('Play')
  await page.waitForTimeout(2800)
  await expect(bar).toHaveCSS('opacity', '1')
  await stage.tap({ position: { x: 120, y: 100 } })
  await expect(bar).toHaveCSS('opacity', '0')
  await page.locator('.dv-play').focus()
  await page.keyboard.press('Tab')
  await expect(bar).toHaveCSS('opacity', '1')
})

test('board halves navigate tabs and lesson menus remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 882, height: 732 })
  await page.goto('/#/data-structure/unit-1/topic-1/playground')
  await expect(page.getByLabel('Video speed')).toHaveValue('1.1')
  const words = page.getByRole('tab', { name: '2. Words' })
  await words.tap()
  const board = page.locator('.bt-body')
  const width = await board.evaluate(el => el.clientWidth)
  await board.tap({ position: { x: width * 0.75, y: 110 } })
  await expect(page.getByRole('tab', { name: '3. Types' })).toHaveAttribute('aria-selected', 'true')
  await board.tap({ position: { x: width * 0.25, y: 110 } })
  await expect(words).toHaveAttribute('aria-selected', 'true')
  const unit = page.getByLabel('Lesson unit', { exact: true })
  await unit.click()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(unit).toHaveValue('1')
  await page.getByLabel('Lesson topic', { exact: true }).selectOption({ index: 1 })
  await expect(page).toHaveURL(/unit-2\/topic-2/)
})
