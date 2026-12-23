import { expect, test } from '@playwright/test'
import { expectAccessible, tabTo } from './helpers'

test('a pilgrim can order with the keyboard alone', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name })
  const field = (label: string) => page.getByLabel(label, { exact: true })
  await page.goto('/')

  // Pick a centre by typing its first letters, then search.
  await tabTo(page, field('Pilgrim centre'))
  await page.keyboard.type('Pamba')
  await tabTo(page, field('Search meals'))
  await page.keyboard.type('lun')
  await expect(page.getByText('1 meal', { exact: true })).toBeVisible()
  await tabTo(page, button('Add Veg Lunch Thali'))
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  await expect(page.getByText('2 in cart')).toBeVisible()

  await tabTo(page, page.getByRole('link', { name: 'Cart 2' }))
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Your cart' })).toBeFocused()

  await tabTo(page, button('Increase Veg Lunch Thali'))
  await page.keyboard.press('Space')
  await expect(page.getByText('₹180').first()).toBeVisible()

  // Submit too early: focus goes to the first field with a problem.
  await tabTo(page, button('Place order'))
  await page.keyboard.press('Enter')
  await expect(page.getByText('4 fields need attention.')).toBeVisible()
  await expect(field('Name')).toBeFocused()

  await page.keyboard.type('Lakshmi')
  await tabTo(page, field('Phone number'))
  await page.keyboard.type('98765 43210')
  await tabTo(page, field('Dining hall'))
  await page.keyboard.type('Main')
  await tabTo(page, field('Date of the meals'))
  await page.keyboard.type('01012099')
  await expect(field('Date of the meals')).toHaveValue('2099-01-01')
  await page.keyboard.press('Enter')

  await expect(page.getByRole('heading', { name: 'Order placed' })).toBeFocused()
  await expect(page.getByText('Main Dining Hall, Pamba Pilgrim Centre')).toBeVisible()
  await expect(page.getByText('₹180')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Cart 0' })).toBeVisible()
  await expectAccessible(page)

  // The order can be found again later, also after a refresh.
  await tabTo(page, page.getByRole('link', { name: 'See my orders' }))
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'My orders' })).toBeFocused()
  await page.reload()
  await expect(page.getByText('3 × Veg Lunch Thali')).toBeVisible()
  await expectAccessible(page)
})

test('Tab never lands on a button hidden behind the cart bar', async ({ page }) => {
  await page.goto('/?centre=pamba')
  await page.getByRole('button', { name: 'Add Breakfast' }).click()

  // tabTo checks that each button is not covered.
  for (const name of ['Dinner', 'Masala Dosa', 'Curd Rice', 'Kanji and Payar', 'Evening Tea and Snack']) {
    await tabTo(page, page.getByRole('button', { name: `Add ${name}` }))
  }
})

test('the meals, cart and form fit the screen and are accessible', async ({ page }) => {
  await page.goto('/?centre=pamba')
  await page.getByRole('button', { name: 'Add Veg Lunch Thali' }).click()
  await expectAccessible(page)

  await page.getByRole('link', { name: 'Cart 1' }).click()
  await page.getByLabel('Dining hall', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Place order' }).click()
  await page.getByText('4 fields need attention.').waitFor()
  await expectAccessible(page)

  await page.goto('/?centre=nilakkal')
  await page.getByRole('button', { name: 'Add Dinner' }).click()
  await page.getByRole('dialog', { name: 'Start a new cart?' }).waitFor()
  await expectAccessible(page)
})

test('very long names wrap instead of making the page scroll sideways', async ({ page }) => {
  const lengthenNames = () =>
    page.locator('main li').evaluateAll((items) => {
      const names = items.flatMap((item) => Array.from(item.querySelectorAll('h2, p.font-semibold, li')))
      for (const name of names) name.textContent = 'Thiruvananthapuram'.repeat(4)
      return names.length
    })

  await page.goto('/?centre=pamba')
  await page.getByRole('button', { name: 'Add Dinner' }).click()
  expect(await lengthenNames()).toBeGreaterThan(0)
  await expectAccessible(page)

  await page.getByRole('link', { name: 'Cart 1' }).click()
  await page.getByLabel('Dining hall', { exact: true }).waitFor()
  expect(await lengthenNames()).toBeGreaterThan(0)
  await expectAccessible(page)

  await page.goto('/orders')
  await page.getByText('50 orders').waitFor()
  expect(await lengthenNames()).toBeGreaterThan(0)
  await expectAccessible(page)
})

test('staff can cancel an order with the keyboard alone', async ({ page }) => {
  await page.goto('/')
  await tabTo(page, page.getByRole('link', { name: 'Staff' }))
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Orders' })).toBeFocused()
  const cancel = page.getByRole('button', { name: /^Cancel order TDB/ }).first()
  await cancel.waitFor()
  await expectAccessible(page)
  const orderId = (await cancel.getAttribute('aria-label'))?.replace('Cancel order ', '') ?? ''

  await tabTo(page, cancel)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Keep order' })).toBeFocused()
  await tabTo(page, page.getByRole('button', { name: 'Cancel order', exact: true }))
  await page.keyboard.press('Enter')

  await expect(page.getByRole('heading', { name: 'Orders' })).toBeFocused()
  await expect(page.getByRole('listitem').filter({ hasText: orderId })).toContainText('Cancelled')
})

test('staff can mark an order of today as collected with the keyboard alone', async ({ page }) => {
  await page.goto('/orders')
  await tabTo(page, page.getByRole('button', { name: 'Today', exact: true }))
  await page.keyboard.press('Enter')
  const collect = page.getByRole('button', { name: /^Mark collected, order TDB/ }).first()
  await collect.waitFor()
  await expectAccessible(page)
  const orderId = (await collect.getAttribute('aria-label'))?.replace('Mark collected, order ', '') ?? ''

  await tabTo(page, collect)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Not yet' })).toBeFocused()
  await expectAccessible(page)
  await tabTo(page, page.getByRole('button', { name: 'Mark collected', exact: true }))
  await page.keyboard.press('Enter')

  await expect(page.getByRole('heading', { name: 'Orders' })).toBeFocused()
  await expect(page.getByRole('listitem').filter({ hasText: orderId })).toContainText('Collected')
})

test('the dropdown list and the calendar fit the screen and work with the keyboard', async ({ page }) => {
  await page.goto('/')
  const centre = page.getByLabel('Pilgrim centre', { exact: true })
  await tabTo(page, centre)
  await page.keyboard.press('Space')
  await expect(page.getByRole('option', { name: 'Nilakkal Pilgrim Centre' })).toBeVisible()
  await expectAccessible(page)
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(centre).toHaveValue(/pamba|nilakkal/)

  await page.goto('/?centre=pamba')
  await page.getByRole('button', { name: 'Add Dinner' }).click()
  await page.getByRole('link', { name: 'Cart 1' }).click()
  const date = page.getByLabel('Date of the meals', { exact: true })
  const calendar = page.getByRole('dialog', { name: 'Date of the meals' })

  // Escape closes the calendar and gives focus back.
  const openButton = page.getByRole('button', { name: 'Open calendar' })
  await tabTo(page, openButton)
  await page.keyboard.press('Enter')
  await expect(calendar).toBeInViewport({ ratio: 1 })
  await expectAccessible(page)
  await page.keyboard.press('Escape')
  await expect(calendar).toBeHidden()
  await expect(openButton).toBeFocused()

  // The same day next month, using only keys.
  await page.keyboard.press('Enter')
  await page.keyboard.press('PageDown')
  await page.keyboard.press('Enter')
  await expect(calendar).toBeHidden()
  await expect(date).toHaveValue(/^\d{4}-\d{2}-\d{2}$/)

  // A click outside also closes it.
  await openButton.click()
  await expect(calendar).toBeVisible()
  await page.mouse.click(5, 5)
  await expect(calendar).toBeHidden()
})
