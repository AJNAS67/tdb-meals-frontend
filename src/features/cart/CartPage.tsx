import { useRef } from 'react'
import { Link } from 'react-router'
import { PageHeading } from '@/components/PageHeading'
import { QuerySection } from '@/components/QuerySection'
import { OrderForm } from '@/features/checkout/OrderForm'
import { usePlaceOrder } from '@/features/checkout/usePlaceOrder'
import { useMeals } from '@/features/meals/queries'
import { CartLines } from './CartLines'
import { useCartStore } from './cartStore'
import { priceCart } from './priceCart'

export function CartPage() {
  const centreId = useCartStore((cart) => cart.centreId)
  const headingRef = useRef<HTMLHeadingElement>(null)

  return (
    <div className="space-y-4">
      <PageHeading ref={headingRef}>Your cart</PageHeading>
      {centreId ? (
        <FilledCart centreId={centreId} onRemoved={() => headingRef.current?.focus()} />
      ) : (
        <p>Your cart is empty.</p>
      )}
      <Link
        to={centreId ? `/?centre=${centreId}` : '/'}
        className="inline-flex min-h-11 items-center font-semibold text-primary underline"
      >
        {centreId ? 'Add more meals' : 'Choose meals'}
      </Link>
    </div>
  )
}

function FilledCart({ centreId, onRemoved }: { centreId: string; onRemoved: () => void }) {
  const cartLines = useCartStore((cart) => cart.lines)
  const meals = useMeals(centreId)
  const { lines, total, hasUnavailable } = priceCart(cartLines, meals.data ?? [])
  const { placeOrder, isPending, errorMessage } = usePlaceOrder()

  return (
    <QuerySection
      label="Cart"
      query={meals}
      loadingText="Loading your cart…"
      errorText="We could not load your cart. Your meals are still saved."
    >
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
        <CartLines lines={lines} total={total} isLocked={isPending} onRemoved={onRemoved} />
        <OrderForm
          centreId={centreId}
          blockedReason={
            hasUnavailable ? 'First remove the meals that are no longer available.' : undefined
          }
          isPending={isPending}
          errorMessage={errorMessage}
          onSubmit={({ name, ...details }) =>
            placeOrder({ ...details, pilgrimName: name, centreId, lines: cartLines })
          }
        />
      </div>
    </QuerySection>
  )
}
