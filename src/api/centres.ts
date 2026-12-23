import { ApiError } from './errors'
import { simulateNetwork } from './network'
import { centres, diningHalls, meals } from './seed'
import type { Centre, DiningHall, Meal } from './types'

function assertCentreExists(centreId: string): void {
  if (!centres.some((centre) => centre.id === centreId)) {
    throw new ApiError('NOT_FOUND', 'This pilgrim centre does not exist.')
  }
}

export function getCentres(): Promise<Centre[]> {
  return simulateNetwork(() => centres)
}

/** Returns every meal type of a centre, including inactive ones. */
export function getMeals(centreId: string): Promise<Meal[]> {
  return simulateNetwork(() => {
    assertCentreExists(centreId)
    return meals.filter((meal) => meal.centreId === centreId)
  })
}

export function getDiningHalls(centreId: string): Promise<DiningHall[]> {
  return simulateNetwork(() => {
    assertCentreExists(centreId)
    return diningHalls.filter((hall) => hall.centreId === centreId)
  })
}
