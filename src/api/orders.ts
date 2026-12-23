import { todayInIndia } from '@/lib/dates'
import { normalisePhone } from '@/lib/phone'
import { ApiError } from './errors'
import { simulateNetwork } from './network'
import { loadPlacedOrders, savePlacedOrders } from './placedOrders'
import { centres, diningHalls, meals } from './seed'
import { calculateTotal, createSeedOrders, formatOrderId } from './seedOrders'
import type { CreateOrderRequest, Order, OrderLine, OrdersPage, OrdersQuery } from './types'

/** The most of one meal that a single order can contain. */
export const MAX_QUANTITY = 20

const PAGE_SIZE = 10

let ordersByKey = loadPlacedOrders()
let orders: Order[] = [...createSeedOrders(todayInIndia()), ...ordersByKey.values()]

/** For tests: replaces the stored orders. */
export function resetOrders(newOrders: Order[] = []): void {
  orders = newOrders
  ordersByKey = new Map()
  savePlacedOrders(ordersByKey)
}

/** For tests: how many orders the mock has stored. */
export function countOrders(): number {
  return orders.length
}

/**
 * Places an order. Sending the same idempotencyKey again returns the first order
 * instead of creating another, so a retry can never order twice.
 */
export function createOrder(request: CreateOrderRequest): Promise<Order> {
  return simulateNetwork(() => {
    const existing = ordersByKey.get(request.idempotencyKey)
    if (existing) return existing

    const order = buildOrder(request)
    orders.push(order)
    ordersByKey.set(request.idempotencyKey, order)
    savePlacedOrders(ordersByKey)
    return order
  })
}

/** The orders placed with these idempotency keys, in the same order. Unknown keys are left out. */
export function getOrdersByKeys(keys: string[]): Promise<Order[]> {
  return simulateNetwork(() => keys.flatMap((key) => ordersByKey.get(key) ?? []))
}

/** One page of the matching orders, with the latest meal date first. */
export function getOrders({ date, status, phone = '', page }: OrdersQuery): Promise<OrdersPage> {
  return simulateNetwork(() => {
    // A whole number may be typed with +91 or spaces; part of a number is matched as it is.
    const digits = normalisePhone(phone) ?? phone.replace(/\D/g, '')
    const matches = orders
      .filter(
        (order) =>
          (!date || order.mealDate === date) &&
          (!status || order.status === status) &&
          order.phone.includes(digits),
      )
      .sort((a, b) => b.mealDate.localeCompare(a.mealDate) || b.id.localeCompare(a.id))

    const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE))
    const actualPage = Math.min(Math.max(1, page), pageCount)
    const start = (actualPage - 1) * PAGE_SIZE
    return {
      orders: matches.slice(start, start + PAGE_SIZE),
      total: matches.length,
      page: actualPage,
      pageCount,
    }
  })
}

/** Cancels a confirmed order. Cancelling it again changes nothing, so a retry is safe. */
export function cancelOrder(orderId: string): Promise<Order> {
  return simulateNetwork(() => {
    const order = findOrder(orderId)
    if (order.status === 'collected') throw invalid('This order was already collected.')
    order.status = 'cancelled'
    savePlacedOrders(ordersByKey)
    return order
  })
}

/**
 * Records that the pilgrim has received the meals. Doing it again changes nothing, so a retry is safe.
 * A past order is accepted, because staff may record it late. A future one is not.
 */
export function collectOrder(orderId: string): Promise<Order> {
  return simulateNetwork(() => {
    const order = findOrder(orderId)
    if (order.status === 'cancelled') throw invalid('This order was cancelled.')
    if (order.mealDate > todayInIndia()) throw invalid('This order is for a later date.')
    order.status = 'collected'
    savePlacedOrders(ordersByKey)
    return order
  })
}

function findOrder(orderId: string): Order {
  const order = orders.find(({ id }) => id === orderId)
  if (!order) throw new ApiError('NOT_FOUND', 'This order does not exist.')
  return order
}

/** Checks everything again and sets the prices, because a server must not trust the browser. */
function buildOrder(request: CreateOrderRequest): Order {
  const centre = centres.find(({ id }) => id === request.centreId)
  const hall = diningHalls.find(({ id }) => id === request.diningHallId)
  const phone = normalisePhone(request.phone)
  const pilgrimName = request.pilgrimName.trim()

  if (!centre) throw invalid('This pilgrim centre does not exist.')
  if (!hall || hall.centreId !== centre.id) throw invalid('Choose a dining hall at this centre.')
  if (!pilgrimName) throw invalid('Enter your name.')
  if (!phone) throw invalid('Enter a 10-digit Indian mobile number.')
  if (request.mealDate < todayInIndia()) throw invalid('The date cannot be in the past.')
  if (request.lines.length === 0) throw invalid('Add at least one meal.')

  const lines = request.lines.map(({ mealId, quantity }): OrderLine => {
    const meal = meals.find(({ id }) => id === mealId)
    if (!meal || meal.centreId !== centre.id) throw invalid('A meal in your cart does not exist.')
    if (!meal.isActive) throw invalid(`${meal.name} is no longer available.`)
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw invalid(`Order 1 to ${MAX_QUANTITY} of each meal.`)
    }
    return { mealId, name: meal.name, price: meal.price, quantity }
  })

  return {
    id: formatOrderId(orders.length + 1),
    status: 'confirmed',
    centreName: centre.name,
    diningHallName: hall.name,
    pilgrimName,
    phone,
    mealDate: request.mealDate,
    lines,
    total: calculateTotal(lines),
  }
}

function invalid(message: string): ApiError {
  return new ApiError('INVALID', message)
}
