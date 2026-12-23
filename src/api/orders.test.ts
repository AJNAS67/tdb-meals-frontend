import { describe, expect, test } from 'vitest'
import { countOrders, createOrder } from './orders'
import type { CreateOrderRequest } from './types'

const request: CreateOrderRequest = {
  idempotencyKey: 'key-1',
  centreId: 'pamba',
  diningHallId: 'pamba-main',
  pilgrimName: 'Lakshmi',
  phone: '9876543210',
  mealDate: '2999-01-01',
  lines: [
    { mealId: 'pamba-lunch-thali', quantity: 2 },
    { mealId: 'pamba-breakfast', quantity: 1 },
  ],
}

describe('createOrder', () => {
  test('returns an order number, the dining hall and a total worked out from its own prices', async () => {
    expect(await createOrder(request)).toMatchObject({
      id: 'TDB-000001',
      diningHallName: 'Main Dining Hall',
      total: 160,
    })
  })

  test('the same key creates one order, even when both requests are sent at once', async () => {
    const [first, second] = await Promise.all([createOrder(request), createOrder(request)])

    expect(second).toEqual(first)
    expect(countOrders()).toBe(1)
  })

  test('a different key creates another order', async () => {
    await createOrder(request)

    expect((await createOrder({ ...request, idempotencyKey: 'key-2' })).id).toBe('TDB-000002')
  })

  test.each<[string, Partial<CreateOrderRequest>, string]>([
    ['an unknown centre', { centreId: 'unknown' }, 'This pilgrim centre does not exist.'],
    ['a hall of another centre', { diningHallId: 'nilakkal-base-camp' }, 'Choose a dining hall at this centre.'],
    ['an empty name', { pilgrimName: '  ' }, 'Enter your name.'],
    ['a bad phone number', { phone: '12345' }, 'Enter a 10-digit Indian mobile number.'],
    ['a past date', { mealDate: '2020-01-01' }, 'The date cannot be in the past.'],
    ['no meals', { lines: [] }, 'Add at least one meal.'],
    [
      'a meal of another centre',
      { lines: [{ mealId: 'nilakkal-dinner', quantity: 1 }] },
      'A meal in your cart does not exist.',
    ],
    [
      'an inactive meal',
      { lines: [{ mealId: 'pamba-festival-lunch', quantity: 1 }] },
      'Festival Lunch Sadya is no longer available.',
    ],
    ['too many of a meal', { lines: [{ mealId: 'pamba-dinner', quantity: 21 }] }, 'Order 1 to 20 of each meal.'],
  ])('rejects %s', async (_, change, message) => {
    await expect(createOrder({ ...request, ...change })).rejects.toMatchObject({ code: 'INVALID', message })
    expect(countOrders()).toBe(0)
  })
})
