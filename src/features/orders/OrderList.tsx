import type { Order } from '@/api'
import { Button } from '@/components/Button'
import { RevealItem } from '@/components/Reveal'
import { SkeletonBar, SkeletonCount } from '@/components/Skeleton'
import { formatDate } from '@/lib/dates'
import { formatRupees } from '@/lib/money'
import { StatusBadge } from './StatusBadge'

interface OrderListProps {
  orders: Order[]
  /** True while these are the old rows and new ones are loading. */
  isOutdated: boolean
  onCancel: (order: Order) => void
}

const rowStyles =
  'grid grid-cols-1 gap-3 *:min-w-0 card lg:grid-cols-[4fr_3fr_4fr_4rem_7rem_6rem] lg:items-center lg:gap-4'

/** Cards on a phone. On a wide screen the same markup lines up as rows. */
export function OrderList({ orders, isOutdated, onCancel }: OrderListProps) {
  return (
    <ul aria-busy={isOutdated} className={`mt-3 space-y-3 transition-opacity duration-200 ${isOutdated ? 'opacity-60' : ''}`}>
      {orders.map((order, index) => (
        <RevealItem key={order.id} order={index} className={`${rowStyles} card-hover`}>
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
        </RevealItem>
      ))}
    </ul>
  )
}

export function OrderListSkeleton() {
  return (
    <>
      <SkeletonCount />
      <div className="mt-3 space-y-3">
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index} className={rowStyles}>
            <SkeletonBar className="h-17" />
            <SkeletonBar className="h-12" />
            <SkeletonBar className="h-12" />
            <SkeletonBar className="h-6" />
            <SkeletonBar className="h-7.5" />
            <SkeletonBar className="h-11" />
          </div>
        ))}
      </div>
    </>
  )
}
