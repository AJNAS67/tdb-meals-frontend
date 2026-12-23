import type { Order } from '@/api'
import { ButtonLink } from '@/components/ButtonLink'
import { EmptyState } from '@/components/EmptyState'
import { ReceiptIcon } from '@/components/icons'
import { PageHeading } from '@/components/PageHeading'
import { QuerySection } from '@/components/QuerySection'
import { Reveal, RevealItem } from '@/components/Reveal'
import { SkeletonBar, SkeletonCount } from '@/components/Skeleton'
import { StatusBadge } from '@/features/orders/StatusBadge'
import { formatDate } from '@/lib/dates'
import { formatRupees } from '@/lib/money'
import { useMyOrdersStore } from './myOrdersStore'
import { useMyOrders } from './queries'

const gridStyles = 'mt-3 grid grid-cols-1 items-start gap-3 md:grid-cols-2 md:gap-4'

/** For pilgrims, to find the order number again after leaving the confirmation page. */
export function MyOrdersPage() {
  const orderKeys = useMyOrdersStore((state) => state.orderKeys)

  return (
    <div className="space-y-4">
      <Reveal>
        <PageHeading>My orders</PageHeading>
        <p className="mt-1 text-muted">Orders placed on this device. Show the order number at the dining hall.</p>
      </Reveal>
      {orderKeys.length > 0 ? (
        <>
          <LoadedOrders orderKeys={orderKeys} />
          <ButtonLink to="/">Order more meals</ButtonLink>
        </>
      ) : (
        <EmptyState icon={<ReceiptIcon />} message="You have no orders yet.">
          <ButtonLink to="/">Choose meals</ButtonLink>
        </EmptyState>
      )}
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
      skeleton={<OrderCardsSkeleton count={Math.min(orderKeys.length, 6)} />}
      errorText="We could not load your orders."
      resultText={describeOrders(orders.data?.length ?? 0)}
      isEmpty={orders.data?.length === 0}
    >
      <ul className={gridStyles}>
        {orders.data?.map((order, index) => (
          <RevealItem key={order.id} order={index} className="card card-hover space-y-3">
            <OrderCard order={order} />
          </RevealItem>
        ))}
      </ul>
    </QuerySection>
  )
}

/** Leaves out the name and phone number, because phones may be shared. */
function OrderCard({ order }: { order: Order }) {
  return (
    <>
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
    </>
  )
}

function OrderCardsSkeleton({ count }: { count: number }) {
  return (
    <>
      <SkeletonCount />
      <div className={gridStyles}>
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="card space-y-3">
            <div className="flex justify-between">
              <SkeletonBar className="h-7.5 w-32" />
              <SkeletonBar className="h-7.5 w-24" />
            </div>
            <SkeletonBar className="h-11 w-2/3" />
            <SkeletonBar className="h-9 w-1/2" />
            <SkeletonBar className="h-9" />
          </div>
        ))}
      </div>
    </>
  )
}

function describeOrders(count: number): string {
  if (count === 0) return 'We could not find your earlier orders.'
  return count === 1 ? '1 order' : `${count} orders`
}
