import { test, expect, type Page } from '@playwright/test'
import { story } from '../src/course/tmc203/unit-1/basic-terminology/dataStory'
const route = '/#/data-structure/unit-1/topic-1/playground'
test.use({ hasTouch: true })
test('theory appears before video, and video closes back to the theory', async ({
  page,
}) => {
  test.setTimeout(85000)
  await page.goto(route)
  await expect(page.getByRole('heading', { name: 'What is a data structure?' })).toBeVisible()
  const v = page.locator('.dv')
  await expect(v).toHaveCount(0)
  await page.getByRole('button', { name: 'Controls', exact: true }).tap()
  await page.getByRole('button', { name: 'Video', exact: true }).tap()
  await expect(v).toBeVisible()
  await v.getByLabel('English voice').click()
  await v.getByLabel('Video speed').selectOption('2')
  await expect(v.getByLabel('Replay video', { exact: true })).toBeVisible({ timeout: 70000 })
  await v.getByRole('button', { name: 'Tree', exact: true }).tap()
  await expect(v.getByRole('status')).toContainText('relationships')
  await page.getByRole('button', { name: 'Back', exact: true }).tap()
  await expect(v).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'What is a data structure?' })).toBeVisible()
})
async function open(page: Page) {
  await page.goto(route)
  await page.getByRole('button', { name: 'Controls', exact: true }).tap()
  await page.getByRole('button', { name: 'Video', exact: true }).tap()
  const player = page.getByRole('region', { name: 'Data — Explanatory Video' })
  await expect(player).toBeVisible()
  return player
}
for (const [width, height, scale] of [
  [390, 844, 1],
  [1366, 768, 1],
  [1920, 1080, 1],
  [2560, 1440, 1.5],
]) {
  test.describe('Data at ' + width, () => {
    test.use({ viewport: { width, height }, deviceScaleFactor: scale })
    test('touch, paused jumps, trace, correction and quiz', async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      const v = await open(page)
      const tap = (name: string) => v.getByRole('button', { name, exact: true }).tap()
      await tap('Pause video')
      await tap('Context')
      await expect(v.locator('.dv-entry').nth(1)).toContainText('Asha')
      await tap('Search')
      await tap('Next cue')
      await expect(v.locator('code')).toContainText('students[0]')
      await tap('Next cue')
      await expect(v.locator('.dv-result')).toContainText('2 checks')
      await tap('Update')
      await tap('Choose Ravi at index 0')
      await expect(v.getByRole('status')).toContainText('Try S2')
      await tap('Choose Asha at index 1')
      await expect(v.locator('.dv-ok')).toContainText('95')
      await tap('Previous cue')
      await expect(v.locator('.dv-card').nth(1)).toContainText('91')
      const seek = v.getByLabel('Video timeline')
      for (const [i, beat] of story.entries()) {
        await seek.fill(String(i))
        await expect(v.locator('.dv-caption')).toHaveText(beat.text)
        expect(
          await v.evaluate((el) =>
            [
              el,
              ...el.querySelectorAll(
                '.dv-stage,.dv-scene,.dv-controls,.dv-chapters,.dv-array,.dv-entry,.dv-card,.dv-lane',
              ),
            ].every((n) => n.scrollWidth <= n.clientWidth + 1),
          ),
        ).toBeTruthy()
      }
      await tap('Queue')
      await expect(v.getByRole('status')).toContainText('circle first')
      await tap('Stack')
      await expect(v.getByRole('status')).toContainText('Correct!')
      await tap('Replay from start')
      await expect(seek).toHaveValue('0')
      await page.getByRole('tab', { name: '2. Words' }).tap()
      await expect(v).toHaveCount(0)
      expect(errors).toEqual([])
    })
  })
}
test('English speech holds the cue, cancels cleanly, ignores late completions and supports muted keyboard seeking', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const calls: string[] = []
    const pending: SpeechSynthesisUtterance[] = []
    const engine = Object.assign(new EventTarget(), {
      getVoices: () => [{ lang: 'hi-IN' }, { lang: 'en-US' }],
      speak: (u: SpeechSynthesisUtterance) => {
        calls.push(u.lang + ' ' + u.text)
        pending.push(u)
      },
      cancel: () => calls.push('cancel'),
    })
    Object.defineProperty(window, 'speechSynthesis', { value: engine })
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: class {
        constructor(public text: string) {}
      },
    })
    Object.assign(window, { calls, pending })
  })
  await page.clock.install()
  const v = await open(page)
  const seek = v.getByLabel('Video timeline')
  const log = () => page.evaluate(() => Reflect.get(window, 'calls') as string[])
  await expect.poll(log).toContain('en-US ' + story[0].text)
  await page.clock.runFor(9200)
  await expect(seek).toHaveValue('0')
  await page.evaluate(() => Reflect.get(window, 'pending').at(-1).onend())
  await page.clock.runFor(150)
  await expect(seek).toHaveValue('1')
  await v.getByRole('button', { name: 'Search', exact: true }).tap()
  await page.evaluate(() => Reflect.get(window, 'pending').at(-2).onerror())
  await expect(v.getByLabel('English voice')).toContainText('Voice')
  await v.getByLabel('English voice').tap()
  await expect.poll(async () => (await log()).at(-1)).toBe('cancel')
  await v.getByLabel('Video speed').selectOption('2')
  await seek.focus()
  await page.keyboard.press('End')
  await expect(v.getByRole('button', { name: 'Stack' })).toBeVisible()
  await page.keyboard.press('Home')
  await expect(seek).toHaveValue('0')
  await v.getByLabel('Play video', { exact: true }).click()
  await page.clock.runFor(5000)
  await expect(seek).toHaveValue('1')
  await v.getByLabel('English voice').tap()
  await page.getByRole('tab', { name: '2. Words' }).tap()
  expect((await log()).at(-1)).toBe('cancel')
})
test('missing English voice falls back to captions, reduced motion and manual review', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => Object.defineProperty(window, 'speechSynthesis', { value: undefined }))
  const v = await open(page)
  await expect(v.getByLabel('English voice')).toContainText('No voice')
  await expect(v.locator('.dv-mark').last()).toHaveCSS('opacity', '1')
  await v.getByLabel('Pause video').click()
  await v.getByRole('button', { name: 'Structures' }).click()
  await v.getByLabel('Next cue').click()
  await expect(v.locator('.dv-compare')).toContainText('A leaves first')
  await expect(v.locator('.dv-compare')).toContainText('C leaves first')
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(v).toHaveCount(0)
})
