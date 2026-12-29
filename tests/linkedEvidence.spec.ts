import { test, expect, type Page } from '@playwright/test'

test.use({ hasTouch: true, viewport: { width: 1366, height: 768 } })
async function video(page: Page, id: number) {
  await page.goto('/#/data-structure/unit-1/topic-' + id)
  await page.getByRole('tab', { name: 'Video', exact: true }).tap()
  return page.getByLabel('Trace timeline')
}

test('a paused insertion shows its allocation and replays from that operation', async ({ page }) => {
  const timeline = await video(page, 9)
  const node = page.locator('[data-node]').filter({ hasText: 'D · 2' })
  await expect(node).toHaveAttribute('opacity', '1')
  await page.getByRole('button', { name: 'Play video' }).tap()
  await page.getByRole('button', { name: 'Pause video' }).tap()
  await timeline.press('End')
  await expect(page.locator('.tw-map svg')).toHaveAttribute(
    'aria-label',
    /C at .*rank 2.*D at .*rank 2/,
  )
  await timeline.press('Home')
  await expect(node).toHaveAttribute('opacity', '1')
})

test('reversal keeps the memory board addresses and the saved suffix', async ({ page }) => {
  const timeline = await video(page, 10)
  await timeline.press('ArrowRight')
  await expect(page.locator('.tw-key')).toContainText('nxt = @2000')
  await timeline.press('ArrowRight')
  await expect(page.locator('.tw-map svg')).toHaveAttribute(
    'aria-label',
    /10 at 4050 next NULL.*nxt 20 at 2000 next 3120/,
  )
  await timeline.press('End')
  await expect(page.locator('.tw-map svg')).toHaveAttribute('aria-label', /head.*30 at 3120 next 2000/)
})

test('the last header deletion leaves both self-links', async ({ page }) => {
  const timeline = await video(page, 11)
  await page.getByRole('button', { name: 'Last removal' }).tap()
  await timeline.press('End')
  await expect(page.locator('.tw-map svg')).toHaveAttribute(
    'aria-label',
    /H · 0 at 2000 prev 2000 next 2000/,
  )
  const paths = await page
    .locator('.tw-map svg path[marker-end]')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('d')))
  expect(new Set(paths).size).toBe(2)
})

test('the second seven is a different address and the lap ends at the first', async ({ page }) => {
  const timeline = await video(page, 12)
  await timeline.press('ArrowRight')
  await expect(page.locator('.tw-key')).toContainText('last→next = @2000 · t = @3120')
  await timeline.press('End')
  await expect(page.locator('.tw-key')).toContainText('last→next = @2000 · t = @2000')
  await expect(page.locator('.tw-caption')).toContainText('Output: 7 7 9')
})

test('head and tail deletion preserve opposite boundary links', async ({ page }) => {
  const timeline = await video(page, 13)
  for (const [operation, link] of [
    ['Remove tail', '20.next = NULL'],
    ['Remove head', '20.prev = NULL'],
  ]) {
    await page.getByRole('button', { name: operation }).tap()
    await timeline.press('End')
    await expect(page.locator('.tw-key')).toContainText(link)
  }
})
