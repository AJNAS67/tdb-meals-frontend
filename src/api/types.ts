export interface Centre {
  id: string
  name: string
}

export interface Meal {
  id: string
  centreId: string
  name: string
  /** Whole rupees. */
  price: number
  isActive: boolean
}

export interface DiningHall {
  id: string
  centreId: string
  name: string
}

export interface CreateOrderRequest {
  /** Made by the app for each new order. Repeating it returns the same order. */
  idempotencyKey: string
  centreId: string
  diningHallId: string
  pilgrimName: string
  phone: string
  /** YYYY-MM-DD */
  mealDate: string
  lines: { mealId: string; quantity: number }[]
}

/** Name and price are copied, so later changes to a meal do not change old orders. */
export interface OrderLine {
  mealId: string
  name: string
  price: number
  quantity: number
}

export const orderStatuses = ['confirmed', 'collected', 'cancelled'] as const
export type OrderStatus = (typeof orderStatuses)[number]

export interface Order {
  /** The order number shown to pilgrims, for example TDB-000001. */
  id: string
  status: OrderStatus
  centreName: string
  diningHallName: string
  pilgrimName: string
  phone: string
  /** YYYY-MM-DD */
  mealDate: string
  lines: OrderLine[]
  /** Whole rupees. */
  total: number
}

export interface OrdersQuery {
  /** The date of the meals, YYYY-MM-DD. */
  date?: string
  status?: OrderStatus
  /** A whole phone number, or some digits of it. */
  phone?: string
  /** Starts at 1. */
  page: number
}

export interface OrdersPage {
  orders: Order[]
  /** How many orders match, on all pages. */
  total: number
  /** The page returned. This is the last page when the one asked for is past the end. */
  page: number
  pageCount: number
}
