import { beforeEach, expect, test, vi } from 'vitest'
import type { CreateOrderRequest } from './types'

const request: CreateOrderRequest = {
  idempotencyKey: 'key-1',
  centreId: 'pamba',
  diningHallId: 'pamba-main',
  pilgrimName: 'Lakshmi',
  phone: '9876543210',
  mealDate: '2999-01-01',
  lines: [{ mealId: 'pamba-dinner', quantity: 1 }],
}

/** Loads the mock API from the start, as a page refresh does. */
async function refresh() {
  vi.resetModules()
  const api = await import('./index')
  api.configureMockApi({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0 })
  return api
}

beforeEach(() => sessionStorage.clear())

test('a placed order, and its cancellation, survive a refresh', async () => {
  let api = await refresh()
  const order = await api.createOrder(request)
  api = await refresh()
  expect(await api.getOrdersByKeys(['key-1', 'unknown'])).toEqual([order])
  await api.cancelOrder(order.id)

  api = await refresh()

  expect(await api.getOrdersByKeys(['key-1'])).toMatchObject([{ id: order.id, status: 'cancelled' }])
  expect((await api.getOrders({ page: 1 })).total).toBe(51)
  expect((await api.createOrder({ ...request, idempotencyKey: 'key-2' })).id).toBe('TDB-000052')
})

test.each(['not json', '[["key-1", {"id": 5}]]'])('unusable saved orders are ignored: %s', async (saved) => {
  sessionStorage.setItem('tdb-mock-placed-orders', saved)
  const api = await refresh()

  expect((await api.getOrders({ page: 1 })).total).toBe(50)
})
