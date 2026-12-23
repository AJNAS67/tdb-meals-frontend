import { act, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { cancelOrder, configureMockApi, createOrder } from '@/api'
import { renderApp } from '@/test/renderApp'
import { MY_ORDERS_STORAGE_KEY, useMyOrdersStore } from './myOrdersStore'

async function placeOrder(idempotencyKey: string, mealId: string) {
  const order = await createOrder({
    idempotencyKey,
    centreId: 'pamba',
    diningHallId: 'pamba-main',
    pilgrimName: 'Lakshmi',
    phone: '9876543210',
    mealDate: '2999-01-01',
    lines: [{ mealId, quantity: 2 }],
  })
  useMyOrdersStore.getState().addOrderKey(idempotencyKey)
  return order
}

const orderNumbers = () => screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)

describe('my orders', () => {
  test('says so when nothing was ordered', async () => {
    renderApp('/my-orders')

    expect(await screen.findByText('You have no orders yet.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Choose meals' })).toHaveAttribute('href', '/')
  })

  test('shows the meals ordered on this device, newest first, without personal details', async () => {
    await placeOrder('key-1', 'pamba-breakfast')
    await placeOrder('key-2', 'pamba-lunch-thali')
    renderApp('/my-orders')

    expect(await screen.findByText('2 orders')).toBeInTheDocument()
    expect(orderNumbers()).toEqual(['TDB-000002', 'TDB-000001'])
    const list = within(screen.getByRole('region', { name: 'My order list' }))
    expect(list.getByText('2 × Veg Lunch Thali')).toBeInTheDocument()
    expect(list.getByText('₹120')).toBeInTheDocument()
    expect(list.getAllByText('Main Dining Hall, Pamba Pilgrim Centre')).toHaveLength(2)
    expect(list.queryByText(/Lakshmi|9876543210/)).not.toBeInTheDocument()
  })

  test('leaves out orders placed on other devices', async () => {
    await placeOrder('key-1', 'pamba-breakfast')
    await placeOrder('key-2', 'pamba-dinner')
    useMyOrdersStore.setState({ orderKeys: ['key-2'] })
    renderApp('/my-orders')

    expect(await screen.findByText('1 order')).toBeInTheDocument()
    expect(orderNumbers()).toEqual(['TDB-000002'])
  })

  test('shows when staff have cancelled the order', async () => {
    const order = await placeOrder('key-1', 'pamba-breakfast')
    await cancelOrder(order.id)
    renderApp('/my-orders')

    expect(await screen.findByText('Cancelled')).toBeInTheDocument()
  })

  test('a failed load shows an error, and Try again works', async () => {
    await placeOrder('key-1', 'pamba-breakfast')
    configureMockApi({ failureRate: 1 })
    const { user } = renderApp('/my-orders')
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not load your orders.')

    configureMockApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('TDB-000001')).toBeInTheDocument()
  })

  test('picks up an order placed in another tab', async () => {
    await placeOrder('key-1', 'pamba-breakfast')
    useMyOrdersStore.setState({ orderKeys: [] })
    renderApp('/my-orders')
    await screen.findByText('You have no orders yet.')

    localStorage.setItem(MY_ORDERS_STORAGE_KEY, JSON.stringify({ state: { orderKeys: ['key-1'] }, version: 0 }))
    act(() => void window.dispatchEvent(new StorageEvent('storage', { key: MY_ORDERS_STORAGE_KEY })))

    expect(await screen.findByText('TDB-000001')).toBeInTheDocument()
  })

  test('unusable saved data counts as no orders', async () => {
    localStorage.setItem(MY_ORDERS_STORAGE_KEY, JSON.stringify({ state: { orderKeys: 'broken' }, version: 0 }))
    await useMyOrdersStore.persist.rehydrate()

    expect(useMyOrdersStore.getState().orderKeys).toEqual([])
  })
})
