import { screen, waitFor } from '@testing-library/react'
import { expect, test } from 'vitest'
import { useCartStore } from '@/features/cart/cartStore'
import { renderApp } from '@/test/renderApp'

test('opening another page moves focus to its heading and changes the tab title', async () => {
  const { user } = renderApp('/')
  expect(await screen.findByRole('heading', { name: 'Choose your meals' })).not.toHaveFocus()
  expect(document.title).toBe('Choose your meals | TDB Meal Coupons')

  await user.click(screen.getByRole('link', { name: 'Cart 0' }))

  await waitFor(() => expect(screen.getByRole('heading', { name: 'Your cart' })).toHaveFocus())
  expect(document.title).toBe('Your cart | TDB Meal Coupons')
})

test('changing a filter does not move focus away from the form', async () => {
  const { user } = renderApp('/orders')
  await screen.findByRole('region', { name: 'Order list' })

  await user.click(screen.getByRole('button', { name: 'Today' }))

  expect(await screen.findByLabelText('Date of the meals')).not.toHaveValue('')
  expect(screen.getByRole('button', { name: 'Today' })).toHaveFocus()
})

test('the first Tab reaches a link that skips to the content', async () => {
  const { user } = renderApp('/')
  await user.tab()
  expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus()

  await user.keyboard('{Enter}')

  expect(screen.getByRole('main')).toHaveFocus()
})

test('the cart bar shows the number of meals and the total', async () => {
  const { addMeal } = useCartStore.getState()
  addMeal('pamba', 'pamba-lunch-thali')
  addMeal('pamba', 'pamba-breakfast')
  renderApp('/?centre=pamba')

  expect(await screen.findByText('2 meals, ₹100')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'View cart' })).toHaveAttribute('href', '/cart')
})

test('users see My orders and Cart, and staff do not', async () => {
  useCartStore.getState().addMeal('pamba', 'pamba-breakfast')
  const { user } = renderApp('/cart')
  expect(screen.getByRole('link', { name: 'My orders' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'User' })).toHaveAttribute('aria-current', 'true')

  await user.click(screen.getByRole('link', { name: 'Staff' }))

  await waitFor(() => expect(screen.getByRole('heading', { name: 'Orders' })).toHaveFocus())
  expect(screen.getByRole('link', { name: 'Staff' })).toHaveAttribute('aria-current', 'true')
  expect(screen.getByRole('link', { name: 'User' })).not.toHaveAttribute('aria-current')
  expect(screen.queryByRole('link', { name: 'My orders' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /^Cart/ })).not.toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'User' }))

  // Looking at the staff side does not lose the cart.
  expect(await screen.findByRole('link', { name: 'Cart 1' })).toBeInTheDocument()
})
