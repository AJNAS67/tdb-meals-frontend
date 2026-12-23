import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { ApiError, type Order, type OrdersPage as OrdersPageData } from '@/api'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { PageHeading } from '@/components/PageHeading'
import { Pagination } from '@/components/Pagination'
import { QuerySection } from '@/components/QuerySection'
import { Reveal } from '@/components/Reveal'
import { OrderFiltersForm } from './OrderFiltersForm'
import { OrderList, OrderListSkeleton } from './OrderList'
import { useCancelOrder, useOrders } from './queries'
import { useOrderFilters } from './useOrderFilters'

/** For dining hall staff, to look up orders as pilgrims arrive. */
export function OrdersPage() {
  const { filters, page, applyFilters, goToPage } = useOrderFilters()
  const orders = useOrders({ ...filters, page })
  const cancellation = useCancelOrder()
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  function openDialog(order: Order) {
    cancellation.reset()
    setOrderToCancel(order)
  }

  function confirmCancel(order: Order) {
    cancellation.mutate(order.id, {
      onSuccess: () => {
        // The order's Cancel button is gone, so once the dialog has closed, move focus to the heading.
        flushSync(() => setOrderToCancel(null))
        headingRef.current?.focus({ preventScroll: true })
      },
    })
  }

  return (
    <div className="space-y-4">
      <Reveal>
        <PageHeading ref={headingRef}>Orders</PageHeading>
      </Reveal>
      <Reveal order={1}>
        <OrderFiltersForm filters={filters} onApply={applyFilters} />
      </Reveal>
      <p role="status" className="sr-only">
        {cancellation.data && `Order ${cancellation.data.id} is cancelled.`}
      </p>
      <QuerySection
        label="Order list"
        query={orders}
        loadingText="Loading orders…"
        skeleton={<OrderListSkeleton />}
        errorText="We could not load the orders."
        resultText={orders.isPlaceholderData ? 'Loading orders…' : describeOrders(orders.data)}
        isEmpty={orders.data?.total === 0}
      >
        {orders.data && (
          <div className="space-y-4">
            <OrderList
              orders={orders.data.orders}
              isOutdated={orders.isPlaceholderData}
              onCancel={openDialog}
            />
            {orders.data.pageCount > 1 && (
              <Pagination
                label="Order pages"
                page={orders.data.page}
                pageCount={orders.data.pageCount}
                onChange={goToPage}
              />
            )}
          </div>
        )}
      </QuerySection>
      {orderToCancel && (
        <ConfirmDialog
          title={`Cancel order ${orderToCancel.id}?`}
          confirmLabel="Cancel order"
          cancelLabel="Keep order"
          isPending={cancellation.isPending}
          errorMessage={cancellation.error ? describeError(cancellation.error) : undefined}
          onConfirm={() => confirmCancel(orderToCancel)}
          onCancel={() => setOrderToCancel(null)}
        >
          This cancels the meals for {orderToCancel.pilgrimName}. It cannot be undone.
        </ConfirmDialog>
      )}
    </div>
  )
}

function describeOrders(data: OrdersPageData | undefined): string {
  if (!data || data.total === 0) return 'No orders match. Change or clear the filters.'
  return data.total === 1 ? '1 order' : `${data.total} orders`
}

function describeError(error: Error): string {
  return error instanceof ApiError && error.code === 'INVALID'
    ? error.message
    : 'We could not cancel the order. Please try again.'
}
