import { expect, test, type Page } from '@playwright/test'

// The other browser tests ask for reduced motion. These check the movement itself.
test.use({ contextOptions: { reducedMotion: 'no-preference' } })

const cart = JSON.stringify({
  state: { centreId: 'pamba', lines: ['breakfast', 'dinner'].map((meal) => ({ mealId: `pamba-${meal}`, quantity: 1 })) },
  version: 0,
})

/** Adds up how far things jump while the page loads. Below 0.1 counts as good. */
async function recordLayoutShift(page: Page): Promise<() => Promise<number>> {
  await page.addInitScript(() => {
    const total = { shift: 0 }
    Object.assign(window, { layoutShift: total })
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if ('value' in entry) total.shift += Number(entry.value)
    }).observe({ type: 'layout-shift', buffered: true })
  })
  return () => page.evaluate(() => Number(Reflect.get(Reflect.get(window, 'layoutShift'), 'shift')))
}

test('meals appear one after another, from the top down', async ({ page }) => {
  // Notes the order in which the cards are first more than half visible.
  await page.addInitScript(() => {
    const seen: string[] = []
    Object.assign(window, { seen })
    const look = () => {
      document.querySelectorAll('main li').forEach((card) => {
        const name = card.querySelector('h2')?.textContent ?? ''
        if (Number(getComputedStyle(card).opacity) > 0.5 && !seen.includes(name)) seen.push(name)
      })
      requestAnimationFrame(look)
    }
    look()
  })
  await page.goto('/?centre=pamba')
  const names = page.locator('main li h2')
  await expect(names.first()).toBeVisible()
  const inOrder = (await names.allTextContents()).slice(0, 2)

  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'seen').slice(0, 2))).toEqual(inOrder)
})

test('orders further down appear when they are scrolled to', async ({ page }) => {
  await page.goto('/orders')
  const orders = page.getByRole('region', { name: 'Order list' }).locator('ul[aria-busy] > li')
  const opacityOfLast = () => orders.last().evaluate((row) => Number(getComputedStyle(row).opacity))
  await expect(orders.first()).toHaveCSS('opacity', '1')
  expect(await opacityOfLast()).toBeLessThan(0.01)

  await orders.last().scrollIntoViewIfNeeded()

  await expect(orders.last()).toHaveCSS('opacity', '1')
})

test('nothing jumps when the data replaces the skeletons', async ({ page }) => {
  await page.addInitScript((saved) => localStorage.setItem('tdb-meals-cart', saved), cart)
  const readLayoutShift = await recordLayoutShift(page)

  for (const [url, lastToLoad] of [
    ['/', page.getByRole('button', { name: 'Add Breakfast' })],
    ['/cart', page.getByLabel('Dining hall', { exact: true })],
    ['/orders', page.getByText('50 orders')],
  ] as const) {
    await page.goto(url)
    await lastToLoad.waitFor()
    expect(await readLayoutShift(), `layout shift of ${url}`).toBeLessThan(0.1)
  }
})

test('a removed meal closes and leaves the cart', async ({ page }) => {
  await page.addInitScript((saved) => localStorage.setItem('tdb-meals-cart', saved), cart)
  await page.goto('/cart')
  await page.getByRole('button', { name: 'Remove Breakfast' }).click()

  await expect(page.getByRole('heading', { name: 'Your cart' })).toBeFocused()
  await expect(page.locator('main fieldset li')).toHaveCount(1)
  await expect(page.getByText('Total ₹50')).toBeVisible()
})

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('every order is there at once, without scrolling', async ({ page }) => {
    await page.goto('/orders')
    const orders = page.getByRole('region', { name: 'Order list' }).locator('ul[aria-busy] > li')
    await orders.first().waitFor()

    const opacities = await orders.evaluateAll((rows) => rows.map((row) => getComputedStyle(row).opacity))
    expect(opacities).toEqual(Array(10).fill('1'))
  })
})
