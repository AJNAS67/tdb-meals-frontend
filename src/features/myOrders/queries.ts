import { useQuery } from '@tanstack/react-query'
import { getOrdersByKeys } from '@/api'

export function useMyOrders(orderKeys: string[]) {
  return useQuery({
    queryKey: ['my-orders', orderKeys],
    queryFn: () => getOrdersByKeys(orderKeys),
    // Staff can cancel or hand out an order at any time, so load them again each time the page opens.
    staleTime: 0,
  })
}
