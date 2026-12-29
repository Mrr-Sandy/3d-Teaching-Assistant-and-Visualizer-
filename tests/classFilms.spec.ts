import { test, expect } from '@playwright/test'
test.use({ viewport: { width: 1280, height: 720 }, hasTouch: true })
for (const id of [8, 9, 10, 11, 12, 13]) {
  test('Slide films and board controls ' + id, async ({ page }) => {
    test.setTimeout(75000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('/#/data-structure/unit-1/topic-' + id)
    const tab = (name: string) => page.getByRole('tab', { name, exact: true })
    await expect(tab('Idea')).toHaveText('1. Idea')
    await expect(page.locator('.class-film')).toHaveCount(0)
    const controls = page.locator('.bt-shutter-tab')
    await controls.tap()
    await page.locator('.bt-shutter-nav').getByTitle('Zoom in', { exact: true }).tap()
    await expect(page.locator('.bt-shutter-nav').getByTitle('Reset zoom', { exact: true })).toHaveText(
      '110%',
    )
    await page.locator('.bt-shutter-nav').getByTitle('Reset zoom', { exact: true }).tap()
    await controls.tap()
    for (const name of ['Idea', 'Time: code', 'Program']) {
      await tab(name).tap()
      if (name === 'Program') await page.locator('[data-board-step=next]').tap()
      else {
        await controls.tap()
        await page.locator('.bt-shutter-nav button[title^="Play or close"]').tap()
      }
      const film = page.locator('.class-film')
      await expect(film.getByLabel('Play video')).toBeVisible()
      await expect(film.getByLabel('English voice')).toHaveAttribute('aria-pressed', 'false')
      const range = film.getByLabel('Video timeline')
      const max = Number(await range.getAttribute('max'))
      expect(max).toBeGreaterThan(3)
      for (let i = 0; i < max; i++) {
        if (i) await range.press('ArrowRight')
        await expect(film.locator('h2')).not.toBeEmpty()
        await expect(film.locator('.dv-scene')).not.toContainText('undefined')
        if (name === 'Program' && i < max - 1) await expect(film.locator('.film-line')).toBeVisible()
        if (name === 'Time: code') await expect(film.locator('svg.dv-svg')).toContainText('O(')
      }
      await range.press('End')
      await film.locator('.dv-quiz-opts button').first().tap()
      await expect(film.getByRole('status')).not.toBeEmpty()
      await page.locator('[data-board-step=back]').tap()
      await expect(film).toHaveCount(0)
      await expect(tab(name)).toHaveAttribute('aria-selected', 'true')
    }
    expect(errors).toEqual([])
  })
}
