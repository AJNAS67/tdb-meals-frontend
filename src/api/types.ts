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
