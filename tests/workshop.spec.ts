import { test, expect } from '@playwright/test'
test.use({ hasTouch: true })
const expected: Record<number, string> = {
  13: '10,15,20,30',
  12: '7,7,9',
  11: 'H · 2,10,20',
  10: '10,20,30',
  9: 'B · 1,C · 2,D · 2,A · 3',
}
for (const [id, values] of Object.entries(expected)) {
  test('workshop ' + id, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('/#/data-structure/unit-1/topic-' + id + '/playground')
    await expect(page.getByRole('tab', { name: 'Idea' })).toHaveAttribute('aria-selected', 'true')
    await expect(page.locator('.tw')).toHaveCount(0)
    await page.getByRole('tab', { name: 'Explore' }).tap()
    const workshop = page.locator('.tw')
    const tap = (name: string) => workshop.getByRole('button', { name, exact: true }).tap()
    const cases = workshop.locator('.tw-cases button')
    await expect(cases.first()).toBeVisible()
    await tap('What if?')
    const input = workshop.getByLabel('New operation')
    await input.fill('unknown 88')
    await tap('Run example')
    await expect(workshop.getByRole('alert')).toBeVisible()
    const operation = id === '9' ? 'insert Z -2' : id === '13' ? 'after 30 -9' : 'begin -9'
    await input.fill(operation)
    await tap('Run example')
    await workshop.getByLabel('Trace timeline').press('End')
    await expect(workshop.locator('.tw-code strong')).toContainText(operation)
    await expect(workshop.locator('.tw-map')).toContainText(id === '9' ? 'Z · -2' : '-9')
    await tap('Close video')
    await tap('Back to prediction')
    for (let i = 0; i < (await cases.count()); i++) {
      await cases.nth(i).tap()
      await workshop.locator('[role=group] button').first().tap()
      await tap('Teacher guide')
      await workshop.locator('[role=group] button').last().tap()
      await expect(workshop.getByRole('status')).toContainText('Discuss')
      await expect(workshop.locator('[role=group] button[aria-pressed=true]')).not.toHaveAttribute(
        'data-state',
        /correct|wrong/,
      )
      await tap('Reveal feedback')
      await expect(workshop.getByRole('status')).not.toContainText('Discuss')
      await tap('Exit question')
      await workshop.locator('summary').tap()
      await page.getByRole('tab', { name: 'Video' }).tap()
      await expect(workshop.getByRole('button', { name: 'Play video' })).toBeVisible()
      await expect(workshop.getByLabel('English narration')).toHaveAttribute('aria-pressed', 'false')
      await workshop.getByLabel('Video speed').selectOption('2')
      const range = workshop.getByLabel('Trace timeline')
      await range.press('Home')
      do {
        await expect(workshop.locator('.tw-active').first()).toBeVisible()
        if (await workshop.getByText('Next line', { exact: true }).isDisabled()) break
        await range.press('ArrowRight')
      } while (true)
      if (!i) {
        const order = await workshop.locator('[data-node]').evaluateAll((nodes) =>
          nodes
            .filter((n) => n.getAttribute('opacity') !== '0')
            .map((n) => ({
              x: n.getBoundingClientRect().left,
              v: n.querySelector('text')!.textContent!,
            }))
            .sort((a, b) => a.x - b.x)
            .map((n) => n.v)
            .join(','),
        )
        expect(order).toBe(values)
      }
      await tap('Replay')
      await tap('Close video')
    }
    expect(errors).toEqual([])
  })
}
for (const [width, height, deviceScaleFactor] of [
  [1920, 1080, 1],
  [2560, 1440, 1.5],
]) {
  test.describe('board ' + width, () => {
    test.use({ viewport: { width, height }, deviceScaleFactor, reducedMotion: 'reduce' })
    test('touch, active code and keyboard on all five topics', async ({ page }) => {
      for (const id of Object.keys(expected)) {
        await page.goto('/#/data-structure/unit-1/topic-' + id + '/playground')
        await page.getByRole('tab', { name: 'Video', exact: true }).tap()
        await expect(page.getByRole('button', { name: 'Play video' })).toBeVisible()
        const range = page.getByLabel('Trace timeline')
        await range.press('End')
        await expect(page.locator('.tw-active').last()).toBeInViewport()
        await expect(page.locator('.tw-caption')).toBeInViewport()
        await range.press('Escape')
        await expect(page.locator('.tw-film')).toHaveCount(0)
      }
    })
  })
}
