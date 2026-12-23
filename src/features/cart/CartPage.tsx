import { useRef } from 'react'
import { ButtonLink } from '@/components/ButtonLink'
import { EmptyState } from '@/components/EmptyState'
import { CartIcon } from '@/components/icons'
import { PageHeading } from '@/components/PageHeading'
import { QuerySection } from '@/components/QuerySection'
import { Reveal } from '@/components/Reveal'
import { OrderForm, OrderFormSkeleton } from '@/features/checkout/OrderForm'
import { usePlaceOrder } from '@/features/checkout/usePlaceOrder'
import { useMeals } from '@/features/meals/queries'
import { CartLines, CartLinesSkeleton } from './CartLines'
import { useCartStore } from './cartStore'
import { priceCart } from './priceCart'

/** The cart and the form: one below the other on a phone, side by side on a wide screen. */
const columnStyles = 'grid grid-cols-1 items-start gap-8 lg:grid-cols-2'

export function CartPage() {
  const centreId = useCartStore((cart) => cart.centreId)
  const headingRef = useRef<HTMLHeadingElement>(null)

  return (
    <div className="space-y-4">
      <Reveal>
        <PageHeading ref={headingRef}>Your cart</PageHeading>
      </Reveal>
      {centreId ? (
        <>
          <FilledCart centreId={centreId} onRemoved={() => headingRef.current?.focus()} />
          <ButtonLink variant="secondary" to={`/?centre=${centreId}`}>
            Add more meals
          </ButtonLink>
        </>
      ) : (
        <EmptyState icon={<CartIcon />} message="Your cart is empty.">
          <ButtonLink to="/">Choose meals</ButtonLink>
        </EmptyState>
      )}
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
      skeleton={
        <div className={columnStyles}>
          <CartLinesSkeleton count={cartLines.length} />
          <OrderFormSkeleton />
        </div>
      }
      errorText="We could not load your cart. Your meals are still saved."
    >
      <div className={columnStyles}>
        <CartLines lines={lines} total={total} isLocked={isPending} onRemoved={onRemoved} />
        <Reveal order={2}>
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
        </Reveal>
      </div>
    </QuerySection>
  )
}
