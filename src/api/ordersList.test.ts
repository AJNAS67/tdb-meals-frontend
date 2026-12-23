import { beforeEach, describe, expect, test } from 'vitest'
import { cancelOrder, createOrder, getOrders, resetOrders } from './orders'
import { createSeedOrders } from './seedOrders'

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
