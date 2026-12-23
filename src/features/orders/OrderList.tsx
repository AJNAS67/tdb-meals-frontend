import type { Order } from '@/api'
import { Button } from '@/components/Button'
import { formatDate } from '@/lib/dates'
import { formatRupees } from '@/lib/money'
import { StatusBadge } from './StatusBadge'

interface OrderListProps {
  orders: Order[]
  /** True while these are the old rows and new ones are loading. */
  isOutdated: boolean
  onCancel: (order: Order) => void
}

/** Cards on a phone. On a wide screen the same markup lines up as rows. */
export function OrderList({ orders, isOutdated, onCancel }: OrderListProps) {
  return (
    <ul aria-busy={isOutdated} className={`mt-3 space-y-3 ${isOutdated ? 'opacity-60' : ''}`}>
      {orders.map((order) => (
        <li
          key={order.id}
          className="grid grid-cols-1 gap-3 *:min-w-0 rounded-xl border border-line/40 bg-surface p-4 lg:grid-cols-[4fr_3fr_4fr_4rem_7rem_6rem] lg:items-center lg:gap-4"
        >
          <div>
            <h2 className="font-bold">{order.id}</h2>
            <p>{formatDate(order.mealDate)}</p>
            <p className="text-sm text-muted">
              {order.diningHallName}, {order.centreName}
            </p>
          </div>
          <div className="min-w-0">
            <p className="font-semibold">{order.pilgrimName}</p>
            <p>{order.phone}</p>
          </div>
          <ul>
            {order.lines.map((line) => (
              <li key={line.mealId}>
                {line.quantity} × {line.name}
              </li>
            ))}
          </ul>
          <p className="font-bold">{formatRupees(order.total)}</p>
          <p>
            <StatusBadge status={order.status} />
          </p>
          {order.status === 'confirmed' && (
            <Button
              variant="secondary"
              aria-label={`Cancel order ${order.id}`}
              disabled={isOutdated}
              onClick={() => onCancel(order)}
            >
              Cancel
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}
