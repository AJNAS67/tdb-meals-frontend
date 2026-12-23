import { screen, waitFor } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { beforeEach, describe, expect, test } from 'vitest'
import { configureMockApi } from '@/api'
import { countOrders } from '@/api/orders'
import { useCartStore } from '@/features/cart/cartStore'
import { renderApp } from '@/test/renderApp'

const placeOrderButton = () => screen.getByRole('button', { name: 'Place order' })

async function fillForm(user: UserEvent) {
  await user.selectOptions(await screen.findByLabelText('Dining hall'), 'Riverside Dining Hall')
  await user.type(screen.getByLabelText('Name'), 'Lakshmi')
  await user.type(screen.getByLabelText('Phone number'), '98765 43210')
  await user.type(screen.getByLabelText('Date of the meals'), '2999-01-01')
}

beforeEach(() => {
  const { addMeal } = useCartStore.getState()
  addMeal('pamba', 'pamba-lunch-thali')
  addMeal('pamba', 'pamba-lunch-thali')
  addMeal('pamba', 'pamba-breakfast')
})

describe('placing an order', () => {
  test('shows the order number, dining hall and total, and empties the cart', async () => {
    const { user } = renderApp('/cart')
    await fillForm(user)
    await user.click(placeOrderButton())

    expect(await screen.findByRole('heading', { name: 'Order placed' })).toHaveFocus()
    expect(screen.getByText('TDB-000001')).toBeInTheDocument()
    expect(screen.getByText('Riverside Dining Hall, Pamba Pilgrim Centre')).toBeInTheDocument()
    expect(screen.getByText('1 January 2999')).toBeInTheDocument()
    expect(screen.getByText('₹160')).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Cart 0' })).toBeInTheDocument()
  })

  test('the confirmation leads to my orders, which shows the new order', async () => {
    const { user } = renderApp('/cart')
    await fillForm(user)
    await user.click(placeOrderButton())
    await user.click(await screen.findByRole('link', { name: 'See my orders' }))

    expect(await screen.findByRole('heading', { name: 'TDB-000001' })).toBeInTheDocument()
    expect(screen.getByText('2 × Veg Lunch Thali')).toBeInTheDocument()
  })

  test('double-clicking Place order creates one order', async () => {
    const { user } = renderApp('/cart')
    await fillForm(user)
    await user.dblClick(placeOrderButton())

    await screen.findByRole('heading', { name: 'Order placed' })
    expect(countOrders()).toBe(1)
  })

  test('locks the cart and shows progress while the order is sent', async () => {
    const { user } = renderApp('/cart')
    await fillForm(user)
    // Far longer than the test, so the order is still being sent when we look.
    configureMockApi({ minDelayMs: 60_000, maxDelayMs: 60_000 })
    await user.click(placeOrderButton())

    expect(await screen.findByRole('button', { name: 'Placing order…' })).toHaveFocus()
    expect(screen.getByRole('button', { name: 'Remove Breakfast' })).toBeDisabled()
  })

  test('after a failure, the cart and form are unchanged and a retry works', async () => {
    const { user } = renderApp('/cart')
    await fillForm(user)
    configureMockApi({ failureRate: 1 })
    await user.click(placeOrderButton())

    expect(await screen.findByRole('alert')).toHaveTextContent('We could not place your order.')
    expect(placeOrderButton()).toHaveFocus()
    expect(screen.getByLabelText('Name')).toHaveValue('Lakshmi')
    expect(screen.getByLabelText('Phone number')).toHaveValue('98765 43210')
    expect(screen.getByLabelText('Dining hall')).toHaveDisplayValue('Riverside Dining Hall')
    expect(screen.getByLabelText('Date of the meals')).toHaveValue('2999-01-01')
    expect(screen.getByRole('link', { name: 'Cart 3' })).toBeInTheDocument()

    configureMockApi({ failureRate: 0 })
    await user.click(placeOrderButton())
    expect(await screen.findByRole('heading', { name: 'Order placed' })).toBeInTheDocument()
    expect(countOrders()).toBe(1)
  })
})

test('opening the confirmation page without an order goes to the meals', async () => {
  const { router } = renderApp('/confirmation')

  expect(await screen.findByRole('heading', { name: 'Choose your meals' })).toBeInTheDocument()
  await waitFor(() => expect(router.state.location.pathname).toBe('/'))
})
