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

export interface Order {
  /** The order number shown to pilgrims, for example TDB-000001. */
  id: string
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
