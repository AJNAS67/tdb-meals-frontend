import type { Order } from '@/api'
import { ButtonLink } from '@/components/ButtonLink'
import { PageHeading } from '@/components/PageHeading'
import { QuerySection } from '@/components/QuerySection'
import { StatusBadge } from '@/features/orders/StatusBadge'
import { formatDate } from '@/lib/dates'
import { formatRupees } from '@/lib/money'
import { useMyOrdersStore } from './myOrdersStore'
import { useMyOrders } from './queries'

/** For pilgrims, to find the order number again after leaving the confirmation page. */
export function MyOrdersPage() {
  const orderKeys = useMyOrdersStore((state) => state.orderKeys)

  return (
    <div className="space-y-4">
      <PageHeading>My orders</PageHeading>
      <p className="text-muted">Orders placed on this device. Show the order number at the dining hall.</p>
      {orderKeys.length > 0 ? <LoadedOrders orderKeys={orderKeys} /> : <p>You have no orders yet.</p>}
      <ButtonLink to="/">{orderKeys.length > 0 ? 'Order more meals' : 'Choose meals'}</ButtonLink>
    </div>
  )
}

function LoadedOrders({ orderKeys }: { orderKeys: string[] }) {
  const orders = useMyOrders(orderKeys)

  return (
    <QuerySection
      label="My order list"
      query={orders}
      loadingText="Loading your orders…"
      errorText="We could not load your orders."
      resultText={describeOrders(orders.data?.length ?? 0)}
    >
      <ul className="mt-3 grid grid-cols-1 items-start gap-3 md:grid-cols-2">
        {orders.data?.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </ul>
    </QuerySection>
  )
}

/** Leaves out the name and phone number, because phones may be shared. */
function OrderCard({ order }: { order: Order }) {
  return (
    <li className="card space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">{order.id}</h2>
        <StatusBadge status={order.status} />
      </div>
      <div>
        <p className="font-medium">{formatDate(order.mealDate)}</p>
        <p className="text-sm text-muted">
          {order.diningHallName}, {order.centreName}
        </p>
      </div>
      <ul className="border-t border-line/40 pt-3">
        {order.lines.map((line) => (
          <li key={line.mealId}>
            {line.quantity} × {line.name}
          </li>
        ))}
      </ul>
      <p className="flex justify-between border-t border-line/40 pt-3 font-bold">
        <span>Total</span> <span>{formatRupees(order.total)}</span>
      </p>
    </li>
  )
}

function describeOrders(count: number): string {
  if (count === 0) return 'We could not find your earlier orders.'
  return count === 1 ? '1 order' : `${count} orders`
}
