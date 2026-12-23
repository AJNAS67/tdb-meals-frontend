import { cleanup, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { renderApp } from '@/test/renderApp'
import { CART_STORAGE_KEY, useCartStore } from './cartStore'

const thali = 'pamba-lunch-thali'
const breakfast = 'pamba-breakfast'

function fillCart() {
  const { addMeal } = useCartStore.getState()
  addMeal('pamba', thali)
  addMeal('pamba', thali)
  addMeal('pamba', breakfast)
}

/** Closes the app and starts it again with only what is in the browser's storage. */
async function restartApp(url: string, storage = localStorage.getItem(CART_STORAGE_KEY)) {
  cleanup()
  useCartStore.setState(useCartStore.getInitialState(), true)
  localStorage.setItem(CART_STORAGE_KEY, storage ?? '')
  await useCartStore.persist.rehydrate()
  return renderApp(url)
}

const findTotal = async () => (await screen.findByText('Total')).closest('p')

describe('cart', () => {
  test('2 Veg Lunch Thali at ₹60 and 1 Breakfast at ₹40 shows a total of ₹160', async () => {
    const { user } = renderApp('/?centre=pamba')
    await user.click(await screen.findByRole('button', { name: 'Add Veg Lunch Thali' }))
    await user.click(screen.getByRole('button', { name: 'Add Veg Lunch Thali' }))
    await user.click(screen.getByRole('button', { name: 'Add Breakfast' }))
    expect(screen.getByText('2 in cart')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Cart (3)' }))

    expect(await findTotal()).toHaveTextContent('₹160')
    expect(screen.getByText('₹120')).toBeInTheDocument()
  })

  test('refreshing the page keeps the cart', async () => {
    const { user } = renderApp('/?centre=pamba')
    await user.click(await screen.findByRole('button', { name: 'Add Dinner' }))

    await restartApp('/cart')

    expect(await screen.findByRole('heading', { name: 'Dinner' })).toBeInTheDocument()
    expect(await findTotal()).toHaveTextContent('₹50')
  })

  test.each([
    ['text that is not JSON', '{oops'],
    ['a quantity out of range', `{"state":{"centreId":"pamba","lines":[{"mealId":"${thali}","quantity":-5}]},"version":0}`],
    ['the wrong shape', '{"state":{"lines":"none"},"version":0}'],
  ])('starts with an empty cart when storage holds %s', async (_, storage) => {
    await restartApp('/cart', storage)

    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument()
  })

  test('picks up a cart change made in another tab', async () => {
    renderApp('/cart')
    const storage = `{"state":{"centreId":"pamba","lines":[{"mealId":"${thali}","quantity":2}]},"version":0}`

    localStorage.setItem(CART_STORAGE_KEY, storage)
    window.dispatchEvent(new StorageEvent('storage', { key: CART_STORAGE_KEY }))

    expect(await screen.findByRole('link', { name: 'Cart (2)' })).toBeInTheDocument()
    expect(await findTotal()).toHaveTextContent('₹120')
  })

  test('changing a quantity updates the total and stops at 1', async () => {
    fillCart()
    const { user } = renderApp('/cart')

    await user.click(await screen.findByRole('button', { name: 'Increase Breakfast' }))
    expect(await findTotal()).toHaveTextContent('₹200')

    const decrease = screen.getByRole('button', { name: 'Decrease Breakfast' })
    await user.click(decrease)
    await user.click(decrease)
    expect(await findTotal()).toHaveTextContent('₹160')
  })

  test('adding stops at 20 of one meal', async () => {
    const { user } = renderApp('/?centre=pamba')
    const add = await screen.findByRole('button', { name: 'Add Dinner' })
    for (let i = 0; i < 21; i++) await user.click(add)

    expect(screen.getByText('20 in cart (maximum)')).toBeInTheDocument()
  })

  test('removing meals keeps focus on the page, and the last one empties the cart', async () => {
    fillCart()
    const { user } = renderApp('/cart')

    await user.click(await screen.findByRole('button', { name: 'Remove Veg Lunch Thali' }))
    expect(await findTotal()).toHaveTextContent('₹40')
    expect(screen.getByRole('heading', { name: 'Your cart' })).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Remove Breakfast' }))
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument()
  })

  test('a meal withdrawn after it was added is not counted and blocks the order', async () => {
    fillCart()
    useCartStore.getState().addMeal('pamba', 'pamba-festival-lunch')
    const { user } = renderApp('/cart')

    expect(await screen.findByText('No longer available')).toBeInTheDocument()
    expect(await findTotal()).toHaveTextContent('₹160')
    expect(screen.getByRole('button', { name: 'Check details' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Remove Festival Lunch Sadya' }))
    expect(screen.getByRole('button', { name: 'Check details' })).toBeEnabled()
  })
})

describe('adding a meal from another centre', () => {
  test('Keep my cart changes nothing', async () => {
    fillCart()
    const { user } = renderApp('/?centre=nilakkal')
    await user.click(await screen.findByRole('button', { name: 'Add Lemon Rice' }))

    const dialog = screen.getByRole('dialog', { name: 'Start a new cart?' })
    await user.click(within(dialog).getByRole('button', { name: 'Keep my cart' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cart (3)' })).toBeInTheDocument()
  })

  test('Start new cart keeps only the new meal', async () => {
    fillCart()
    const { user } = renderApp('/?centre=nilakkal')
    await user.click(await screen.findByRole('button', { name: 'Add Lemon Rice' }))
    await user.click(screen.getByRole('button', { name: 'Start new cart' }))

    expect(screen.getByRole('link', { name: 'Cart (1)' })).toBeInTheDocument()
    expect(useCartStore.getState()).toMatchObject({
      centreId: 'nilakkal',
      lines: [{ mealId: 'nilakkal-lemon-rice', quantity: 1 }],
    })
  })
})
