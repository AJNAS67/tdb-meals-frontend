import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { cancelOrder, collectOrder, createOrder, getOrders, resetOrders } from './orders'
import { createSeedOrders } from './seedOrders'
import type { OrderStatus } from './types'

const today = '2026-12-23'
const seed = () => createSeedOrders(today)

beforeEach(() => resetOrders(seed()))

test('the seed has 50 orders around today and is the same every time', () => {
  const orders = seed()

  expect(orders).toHaveLength(50)
  expect(new Set(orders.map((order) => order.id)).size).toBe(50)
  expect(new Set(orders.map((order) => order.status))).toEqual(new Set(['confirmed', 'collected', 'cancelled']))
  expect(orders.some((order) => order.mealDate === today)).toBe(true)
  expect(seed()).toEqual(orders)
})

describe('getOrders', () => {
  test('returns every order exactly once over all pages, latest date first', async () => {
    const pages = await Promise.all([1, 2, 3, 4, 5].map((page) => getOrders({ page })))
    const orders = pages.flatMap((page) => page.orders)

    expect(pages[0]).toMatchObject({ total: 50, page: 1, pageCount: 5 })
    expect(new Set(orders.map((order) => order.id)).size).toBe(50)
    const dates = orders.map((order) => order.mealDate)
    expect(dates).toEqual(dates.toSorted().toReversed())
  })

  test('combines the date, status and phone filters', async () => {
    const target = seed().find((order) => order.status === 'confirmed')
    if (!target) throw new Error('Expected a confirmed order')
    const { mealDate: date, status, phone } = target

    const { orders } = await getOrders({ date, status, phone, page: 1 })

    expect(orders.map((order) => order.id)).toContain(target.id)
    for (const order of orders) expect(order).toMatchObject({ mealDate: date, status, phone })
  })

  test.each(['9000000003', '+91 90000 00003', '090000-00003', '0003'])('finds a phone number by %j', async (phone) => {
    const { orders, total } = await getOrders({ phone, page: 1 })

    expect(total).toBe(5)
    expect(new Set(orders.map((order) => order.phone))).toEqual(new Set(['9000000003']))
  })

  test('a page past the end returns the last page', async () => {
    expect(await getOrders({ page: 99 })).toMatchObject({ page: 5, pageCount: 5 })
  })

  test('no match returns one empty page', async () => {
    expect(await getOrders({ phone: '12345', page: 1 })).toEqual({ orders: [], total: 0, page: 1, pageCount: 1 })
  })
})

describe('cancelOrder', () => {
  const idWithStatus = (status: string) => seed().find((order) => order.status === status)?.id ?? ''

  test('cancels a confirmed order, and doing it again changes nothing', async () => {
    const id = idWithStatus('confirmed')

    expect((await cancelOrder(id)).status).toBe('cancelled')
    expect((await cancelOrder(id)).status).toBe('cancelled')
  })

  test('refuses a collected order and an unknown one', async () => {
    await expect(cancelOrder(idWithStatus('collected'))).rejects.toMatchObject({ code: 'INVALID' })
    await expect(cancelOrder('TDB-999999')).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })
})

describe('collectOrder', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${today}T12:00:00+05:30`) })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  /** Stores one order with this status and meal date, and returns its id. */
  function storeOrder(status: OrderStatus, mealDate: string): string {
    const [order] = seed()
    if (!order) throw new Error('Expected a seeded order')
    resetOrders([{ ...order, status, mealDate }])
    return order.id
  }

  test.each([today, '2026-12-22'])('collects a confirmed order for %s, and doing it again changes nothing', async (date) => {
    const id = storeOrder('confirmed', date)

    expect((await collectOrder(id)).status).toBe('collected')
    expect((await collectOrder(id)).status).toBe('collected')
  })

  test('refuses an order for a later date', async () => {
    const id = storeOrder('confirmed', '2026-12-24')

    await expect(collectOrder(id)).rejects.toMatchObject({ code: 'INVALID' })
    expect((await getOrders({ page: 1 })).orders).toMatchObject([{ id, status: 'confirmed' }])
  })

  test('refuses a cancelled order and an unknown one', async () => {
    await expect(collectOrder(storeOrder('cancelled', today))).rejects.toMatchObject({ code: 'INVALID' })
    await expect(collectOrder('TDB-999999')).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })

  test('a collected order can no longer be cancelled', async () => {
    const id = storeOrder('confirmed', today)
    await collectOrder(id)

    await expect(cancelOrder(id)).rejects.toMatchObject({ code: 'INVALID' })
  })
})

test('a new order follows the seeded numbers', async () => {
  const order = await createOrder({
    idempotencyKey: 'key',
    centreId: 'pamba',
    diningHallId: 'pamba-main',
    pilgrimName: 'Lakshmi',
    phone: '9876543210',
    mealDate: '2999-01-01',
    lines: [{ mealId: 'pamba-dinner', quantity: 1 }],
  })

  expect(order).toMatchObject({ id: 'TDB-000051', status: 'confirmed' })
})
