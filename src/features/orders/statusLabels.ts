import type { OrderStatus } from '@/api'

export const statusLabels: Record<OrderStatus, string> = {
  confirmed: 'Confirmed',
  collected: 'Collected',
  cancelled: 'Cancelled',
}
