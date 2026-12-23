import type { OrderStatus } from '@/api'
import { statusLabels } from './statusLabels'

const statusColours: Record<OrderStatus, string> = {
  confirmed: 'border-success bg-success-soft text-success',
  collected: 'border-line bg-canvas text-muted',
  cancelled: 'border-danger bg-danger-soft text-danger',
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block rounded-full border px-3 py-1 text-sm font-semibold ${statusColours[status]}`}>
      {statusLabels[status]}
    </span>
  )
}
