import { centres, diningHalls, meals } from './seed'
import type { Order, OrderLine, OrderStatus } from './types'

// Demo data. The names and phone numbers are made up.
const pilgrimNames = [
  'Lakshmi Nair',
  'Suresh Kumar',
  'Anitha Menon',
  'Rajan Pillai',
  'Meera Das',
  'Vishnu Prasad',
  'Devika Raj',
  'Gopalan Iyer',
  'Sreeja Mohan',
  'Harikrishnan V',
]

const ORDER_COUNT = 50

/**
 * Past and future orders around the given day. Everything comes from the order's index and
 * nothing is random, so a page refresh shows the same orders again.
 */
export function createSeedOrders(today: string): Order[] {
  return Array.from({ length: ORDER_COUNT }, (_, index) => {
    const centre = pick(centres, index)
    const halls = diningHalls.filter((hall) => hall.centreId === centre.id)
    const menu = meals.filter((meal) => meal.centreId === centre.id && meal.isActive)
    const pilgrim = index % pilgrimNames.length
    // 7 and 15 share no factor, so the orders spread evenly from 7 days ago to 7 days ahead.
    const daysFromToday = ((index * 7) % 15) - 7

    const lines = Array.from({ length: (index % 3) + 1 }, (_, position): OrderLine => {
      const meal = pick(menu, index + position)
      return { mealId: meal.id, name: meal.name, price: meal.price, quantity: ((index + position) % 4) + 1 }
    })

    return {
      id: formatOrderId(index + 1),
      status: pickStatus(index, daysFromToday),
      centreName: centre.name,
      diningHallName: pick(halls, Math.floor(index / 2)).name,
      pilgrimName: pick(pilgrimNames, pilgrim),
      phone: String(9000000001 + pilgrim),
      mealDate: addDays(today, daysFromToday),
      lines,
      total: calculateTotal(lines),
    }
  })
}

export function formatOrderId(number: number): string {
  return `TDB-${String(number).padStart(6, '0')}`
}

export function calculateTotal(lines: OrderLine[]): number {
  return lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
}

function pickStatus(index: number, daysFromToday: number): OrderStatus {
  if (index % 6 === 0) return 'cancelled'
  return daysFromToday < 0 ? 'collected' : 'confirmed'
}

function addDays(date: string, days: number): string {
  const result = new Date(`${date}T00:00:00Z`)
  result.setUTCDate(result.getUTCDate() + days)
  return result.toISOString().slice(0, 10)
}

/** The item at this index, starting again from the first item after the last. */
function pick<T>(items: T[], index: number): T {
  const item = items[index % items.length]
  if (item === undefined) throw new Error('Cannot pick from an empty list')
  return item
}
