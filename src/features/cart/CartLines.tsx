import { AnimatePresence } from 'motion/react'
import { MAX_QUANTITY } from '@/api'
import { Button } from '@/components/Button'
import { QuantityStepper } from '@/components/QuantityStepper'
import { RevealItem } from '@/components/Reveal'
import { SkeletonBar } from '@/components/Skeleton'
import { formatRupees } from '@/lib/money'
import { useCartStore } from './cartStore'
import type { PricedLine } from './priceCart'

interface CartLinesProps {
  lines: PricedLine[]
  total: number
  /** True while an order is being placed, so the cart cannot change under it. */
  isLocked: boolean
  /** Called after a line is removed, because its button had the keyboard focus. */
  onRemoved: () => void
}

export function CartLines({ lines, total, isLocked, onRemoved }: CartLinesProps) {
  const setQuantity = useCartStore((cart) => cart.setQuantity)
  const removeMeal = useCartStore((cart) => cart.removeMeal)

  function handleRemove(mealId: string) {
    removeMeal(mealId)
    onRemoved()
  }

  return (
    <fieldset disabled={isLocked} className="min-w-0">
      <legend className="sr-only">Meals in your cart</legend>
      <ul className="space-y-3">
        <AnimatePresence>
          {lines.map((line, index) => (
            <RevealItem key={line.mealId} order={index}>
              <div className="card">
                <div className="flex justify-between gap-4">
                  <h2 className="min-w-0 font-semibold">{line.name}</h2>
                  {line.isAvailable && <p className="font-bold">{formatRupees(line.lineTotal)}</p>}
                </div>
                {line.isAvailable ? (
                  <p className="text-sm text-muted">{formatRupees(line.price)} each</p>
                ) : (
                  <p className="text-sm font-medium text-danger">No longer available</p>
                )}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  {line.isAvailable && (
                    <QuantityStepper
                      itemName={line.name}
                      value={line.quantity}
                      min={1}
                      max={MAX_QUANTITY}
                      onChange={(quantity) => setQuantity(line.mealId, quantity)}
                    />
                  )}
                  <Button
                    variant="secondary"
                    aria-label={`Remove ${line.name}`}
                    onClick={() => handleRemove(line.mealId)}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            </RevealItem>
          ))}
        </AnimatePresence>
      </ul>
      <p role="status" className="mt-4 flex justify-between rounded-2xl bg-primary-soft p-4 text-xl font-bold">
        <span>Total</span>{' '}
        {/* The key makes a new element for each total, so it pops when the total changes. */}
        <span key={total} className="motion-safe:animate-pop">
          {formatRupees(total)}
        </span>
      </p>
    </fieldset>
  )
}

export function CartLinesSkeleton({ count }: { count: number }) {
  return (
    <div>
      <div className="space-y-3">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="card">
            <SkeletonBar className="my-1 h-4 w-1/2" />
            <SkeletonBar className="mt-1.5 h-4 w-20" />
            <div className="mt-3.5 flex justify-between">
              <SkeletonBar className="h-11 w-36" />
              <SkeletonBar className="h-11 w-24" />
            </div>
          </div>
        ))}
      </div>
      <SkeletonBar className="mt-4 h-15" />
    </div>
  )
}
