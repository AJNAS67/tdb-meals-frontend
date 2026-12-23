import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelOrder, collectOrder, getOrders, type OrdersPage, type OrdersQuery } from '@/api'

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

/** What staff can do with a confirmed order. */
export type OrderAction = 'collect' | 'cancel'

export function useChangeOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ action, orderId }: { action: OrderAction; orderId: string }) =>
      action === 'collect' ? collectOrder(orderId) : cancelOrder(orderId),
    onSuccess: (changed) => {
      // Show the new status at once, even if the reload below fails.
      queryClient.setQueriesData<OrdersPage>(
        { queryKey: ['orders'] },
        (page) =>
          page && {
            ...page,
            orders: page.orders.map((order) => (order.id === changed.id ? changed : order)),
          },
      )
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}
