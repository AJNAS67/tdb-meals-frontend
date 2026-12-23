import { MAX_QUANTITY } from '@/api'
import { Button } from '@/components/Button'
import { QuantityStepper } from '@/components/QuantityStepper'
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
        {lines.map((line) => (
          <li key={line.mealId} className="rounded-xl border border-line/40 bg-surface p-4">
            <div className="flex justify-between gap-4">
              <h2 className="min-w-0 font-semibold wrap-break-word">{line.name}</h2>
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
          </li>
        ))}
      </ul>
      <p role="status" className="mt-4 flex justify-between text-xl font-bold">
        <span>Total</span> <span>{formatRupees(total)}</span>
      </p>
    </fieldset>
  )
}
