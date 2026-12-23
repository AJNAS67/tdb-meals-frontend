import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelOrder, getOrders, type OrdersPage, type OrdersQuery } from '@/api'

export function useOrders(query: OrdersQuery) {
  return useQuery({
    queryKey: ['orders', query],
    queryFn: () => getOrders(query),
    // Keep the old rows on screen while the next page or filter loads.
    placeholderData: keepPreviousData,
    // Orders change all day, so load them again each time the page opens.
    staleTime: 0,
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: (cancelled) => {
      // Show the new status at once, even if the reload below fails.
      queryClient.setQueriesData<OrdersPage>(
        { queryKey: ['orders'] },
        (page) =>
          page && {
            ...page,
            orders: page.orders.map((order) => (order.id === cancelled.id ? cancelled : order)),
          },
      )
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}
