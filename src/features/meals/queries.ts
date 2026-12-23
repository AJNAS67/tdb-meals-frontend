import { useQuery } from '@tanstack/react-query'
import { getCentres, getMeals } from '@/api'

export function useCentres() {
  return useQuery({ queryKey: ['centres'], queryFn: getCentres })
}

export function useMeals(centreId: string) {
  return useQuery({ queryKey: ['meals', centreId], queryFn: () => getMeals(centreId) })
}
