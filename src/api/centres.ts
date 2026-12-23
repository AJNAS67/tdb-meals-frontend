import { ApiError } from './errors'
import { simulateNetwork } from './network'
import { centres, meals } from './seed'
import type { Centre, Meal } from './types'

export function getCentres(): Promise<Centre[]> {
  return simulateNetwork(() => centres)
}

/** Returns every meal type of a centre, including inactive ones. */
export function getMeals(centreId: string): Promise<Meal[]> {
  return simulateNetwork(() => {
    if (!centres.some((centre) => centre.id === centreId)) {
      throw new ApiError('NOT_FOUND', 'This pilgrim centre does not exist.')
    }
    return meals.filter((meal) => meal.centreId === centreId)
  })
}
