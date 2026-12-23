import { AxeBuilder } from '@axe-core/playwright'
import { expect, type Locator, type Page } from '@playwright/test'

/** Presses Tab until the element has focus, as a keyboard user would, and checks it can be seen. */
export async function tabTo(page: Page, target: Locator): Promise<void> {
  await target.waitFor()
  for (let presses = 0; presses < 60; presses++) {
    await page.keyboard.press('Tab')
    if (await target.evaluate((element) => element === document.activeElement)) {
      await expectNotCovered(target)
      return
    }
  }
  throw new Error(`Tab never reached ${target.toString()}`)
}

/** Fails if something, such as the sticky cart bar, is on top of the element. */
async function expectNotCovered(target: Locator): Promise<void> {
  await expect
    .poll(() =>
      target.evaluate((element) => {
        const { left, top, width, height } = element.getBoundingClientRect()
        const onTop = document.elementFromPoint(left + width / 2, top + height / 2)
        return onTop !== null && element.contains(onTop)
      }),
    )
    .toBe(true)
}

/** Checks the current screen for sideways scrolling and accessibility problems, including contrast. */
export async function expectAccessible(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow, 'pixels of horizontal scrolling').toBeLessThanOrEqual(0)

  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map(({ id, nodes }) => ({ id, elements: nodes.map((node) => node.html) }))).toEqual([])
}
