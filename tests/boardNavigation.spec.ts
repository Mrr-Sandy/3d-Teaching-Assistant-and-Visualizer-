import { expect, test } from '@playwright/test'

test.use({ hasTouch: true })

for (let topic = 2; topic <= 13; topic++) {
  test('Unit 1 topic ' + topic + ' board taps step both ways', async ({ page }) => {
    await page.goto('/#/data-structure/unit-1/topic-' + topic + '/playground')
    const board = page.locator('.bt-body, .bt-stage').first()
    const back = page.locator('[data-board-step=back]').first()
    await expect(back).toBeDisabled()
    const width = await board.evaluate(el => el.clientWidth)
    const tap = (fraction: number) => board.tap({ position: { x: width * fraction, y: 12 } })
    await tap(0.25)
    await expect(back).toBeDisabled()
    await tap(0.75)
    await expect(back).toBeEnabled()
    await tap(0.25)
    await expect(back).toBeDisabled()
    const part = topic === 2 ? 'Dynamic memory' : topic === 6 ? 'Linked list' : null
    if (part) {
      await page.getByRole('button', { name: part, exact: true }).tap()
      await expect(back).toBeDisabled()
      await tap(0.75)
      await expect(back).toBeEnabled()
      await tap(0.25)
      await expect(back).toBeDisabled()
    }
  })
}

test('stack input, Push and drag do not step the board', async ({ page }) => {
  await page.goto('/#/data-structure/unit-1/topic-3/playground')
  await page.getByRole('tab', { name: /Play/ }).tap()
  const bar = page.locator('.bt-play-bar')
  const field = bar.locator('input')
  await field.tap()
  await field.fill('42')
  await bar.getByRole('button', { name: 'Push', exact: true }).tap()
  await expect(field).toBeVisible()
  const box = (await page.locator('.bt-body').boundingBox())!
  await page.mouse.move(box.x + 160, box.y + 12)
  await page.mouse.down()
  await page.mouse.move(box.x + 250, box.y + 12)
  await page.mouse.up()
  await expect(field).toBeVisible()
})
