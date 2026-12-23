import { skipToken, useQuery } from '@tanstack/react-query'
import { getCentres, getMeals } from '@/api'

export function useCentres() {
  return useQuery({ queryKey: ['centres'], queryFn: getCentres })
}

/** Waits, still showing as loading, while the centre is not known. */
export function useMeals(centreId: string | undefined) {
  return useQuery({ queryKey: ['meals', centreId], queryFn: centreId ? () => getMeals(centreId) : skipToken })
}
