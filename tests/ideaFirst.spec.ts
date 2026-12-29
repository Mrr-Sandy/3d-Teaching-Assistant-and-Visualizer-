import { test, expect } from '@playwright/test'

test.use({ hasTouch: true, viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' })
for (const id of [8, 9, 10, 11, 12, 13]) {
  test('Idea precedes the centered film in Unit 1 topic ' + id, async ({ page }) => {
    await page.goto('/#/data-structure/unit-1/topic-' + id + '/playground')
    const tab = (name: string) => page.getByRole('tab', { name, exact: true })
    await expect(tab('Idea')).toHaveAttribute('aria-selected', 'true')
    await expect(page.locator('.tw-film,.dq-video')).toHaveCount(0)
    await expect(page.getByText('Watch video', { exact: true })).toHaveCount(0)
    const next = page.getByRole('button', { name: 'Next', exact: true })
    for (let step = 0; step < (id === 13 || id === 8 ? 6 : 5); step++) await next.tap()
    await expect(tab('Video')).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('button', { name: 'Play video' })).toBeVisible()
    await expect(page.getByRole('button', { name: /English (voice|narration)/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    const diagram = page.locator('.tw-scene .tw-map, .dq-video .dq-visual')
    const box = await diagram.boundingBox()
    expect(Math.abs(box!.x + box!.width / 2 - 640)).toBeLessThan(4)
    expect(box!.width).toBeLessThan(1000)
    await expect(page.locator('.tw-cases, .dq-chapters')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('.tw-transport,.dq-controls')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('.tw-caption,.dq-caption')).toBeInViewport({ ratio: 1 })
    const timeline = page.getByLabel(id === 8 ? 'Video timeline' : 'Trace timeline')
    const stage = page.locator('.dq-screen, .bt-stage')
    const last = Number(await timeline.getAttribute('max'))
    await timeline.press('Home')
    for (let cue = 0; cue <= last; cue++) {
      if (cue) await timeline.press('ArrowRight')
      await expect(timeline).toHaveValue(String(cue))
      const overflow = await stage.evaluate((el) => el.scrollHeight - el.clientHeight)
      expect(overflow, 'vertical overflow at cue ' + cue).toBeLessThanOrEqual(1)
    }
    const back = page.getByRole('button', { name: 'Back', exact: true })
    await next.tap()
    await expect(tab(id === 8 ? 'Numerical' : 'Explore')).toHaveAttribute('aria-selected', 'true')
    await back.tap()
    await expect(tab('Video')).toHaveAttribute('aria-selected', 'true')
    await back.tap()
    await expect(tab('Idea')).toHaveAttribute('aria-selected', 'true')
    await tab('Video').tap()
    await tab('Idea').tap()
    await expect(page.locator('.tw-film,.dq-video')).toHaveCount(0)
    await expect(page.getByText('Next: Video', { exact: true })).toBeVisible()
  })
}
