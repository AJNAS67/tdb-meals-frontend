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
import { useChangeOrder, useOrders, type OrderAction } from './queries'
import { statusLabels } from './statusLabels'
import { useOrderFilters } from './useOrderFilters'

const dialogTexts = {
  collect: {
    title: (order: Order) => `Mark order ${order.id} as collected?`,
    body: (order: Order) => `This records that ${order.pilgrimName} has received the meals. It cannot be undone.`,
    confirmLabel: 'Mark collected',
    cancelLabel: 'Not yet',
    errorText: 'We could not mark the order as collected. Please try again.',
  },
  cancel: {
    title: (order: Order) => `Cancel order ${order.id}?`,
    body: (order: Order) => `This cancels the meals for ${order.pilgrimName}. It cannot be undone.`,
    confirmLabel: 'Cancel order',
    cancelLabel: 'Keep order',
    errorText: 'We could not cancel the order. Please try again.',
  },
}

/** For dining hall staff, to look up orders as pilgrims arrive and record who has collected. */
export function OrdersPage() {
  const { filters, page, applyFilters, goToPage } = useOrderFilters()
  const orders = useOrders({ ...filters, page })
  const change = useChangeOrder()
  const [dialog, setDialog] = useState<{ action: OrderAction; order: Order } | null>(null)
  const dialogText = dialog && dialogTexts[dialog.action]
  const headingRef = useRef<HTMLHeadingElement>(null)

  function openDialog(action: OrderAction, order: Order) {
    change.reset()
    setDialog({ action, order })
  }

  function confirmChange(action: OrderAction, order: Order) {
    change.mutate(
      { action, orderId: order.id },
      {
        onSuccess: () => {
          // The order's buttons are gone, so once the dialog has closed, move focus to the heading.
          flushSync(() => setDialog(null))
          headingRef.current?.focus({ preventScroll: true })
        },
      },
    )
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
        {change.data && `Order ${change.data.id} is ${statusLabels[change.data.status].toLowerCase()}.`}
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
              onAction={openDialog}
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
      {dialog && dialogText && (
        <ConfirmDialog
          title={dialogText.title(dialog.order)}
          confirmLabel={dialogText.confirmLabel}
          cancelLabel={dialogText.cancelLabel}
          isPending={change.isPending}
          errorMessage={change.error ? describeError(change.error, dialogText.errorText) : undefined}
          onConfirm={() => confirmChange(dialog.action, dialog.order)}
          onCancel={() => setDialog(null)}
        >
          {dialogText.body(dialog.order)}
        </ConfirmDialog>
      )}
    </div>
  )
}

function describeOrders(data: OrdersPageData | undefined): string {
  if (!data || data.total === 0) return 'No orders match. Change or clear the filters.'
  return data.total === 1 ? '1 order' : `${data.total} orders`
}

/** The API's own reason when it refused, or else the given text. */
function describeError(error: Error, fallback: string): string {
  return error instanceof ApiError && error.code === 'INVALID' ? error.message : fallback
}
