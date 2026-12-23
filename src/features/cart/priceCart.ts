import type { Meal } from '@/api'
import type { CartLine } from './cartStore'

export interface PricedLine extends CartLine {
  name: string
  price: number
  lineTotal: number
  /** False when the meal was withdrawn after it was added. */
  isAvailable: boolean
}

/** Joins the cart with the centre's current meals. Unavailable meals do not count in the total. */
export function priceCart(cartLines: CartLine[], meals: Meal[]) {
  const lines = cartLines.map((line): PricedLine => {
    const meal = meals.find(({ id }) => id === line.mealId)
    const price = meal?.price ?? 0
    return {
      ...line,
      name: meal?.name ?? 'Unknown meal',
      price,
      lineTotal: price * line.quantity,
      isAvailable: meal?.isActive ?? false,
    }
  })
  const available = lines.filter((line) => line.isAvailable)

  return {
    lines,
    total: available.reduce((sum, line) => sum + line.lineTotal, 0),
    hasUnavailable: available.length < lines.length,
  }
}
