import { z } from 'zod'
import { orderStatuses, type Order } from './types'

const STORAGE_KEY = 'tdb-mock-placed-orders'

const orderSchema: z.ZodType<Order> = z.object({
  id: z.string(),
  status: z.enum(orderStatuses),
  centreName: z.string(),
  diningHallName: z.string(),
  pilgrimName: z.string(),
  phone: z.string(),
  mealDate: z.iso.date(),
  lines: z.array(z.object({ mealId: z.string(), name: z.string(), price: z.number(), quantity: z.number() })),
  total: z.number(),
})
const entriesSchema = z.array(z.tuple([z.string(), orderSchema]))

/**
 * The orders placed in this browser tab, by idempotency key. They stand in for a server's database,
 * so a refresh does not lose them. They hold names and phone numbers, so they go when the tab closes.
 */
export function loadPlacedOrders(): Map<string, Order> {
  try {
    return new Map(entriesSchema.parse(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]')))
  } catch {
    // Storage is blocked or holds something else.
    return new Map()
  }
}

export function savePlacedOrders(ordersByKey: Map<string, Order>): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...ordersByKey]))
  } catch {
    // Storage is blocked or full. The orders still work until the next refresh.
  }
}
