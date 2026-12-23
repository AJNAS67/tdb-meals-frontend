import { useState } from 'react'
import { MAX_QUANTITY, type Meal } from '@/api'
import { Button } from '@/components/Button'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { MealIcon, PlusIcon } from '@/components/icons'
import { useCartStore } from '@/features/cart/cartStore'
import { formatRupees } from '@/lib/money'

export function MealList({ meals }: { meals: Meal[] }) {
  const cart = useCartStore()
  // A meal from another centre, waiting for the pilgrim to agree to a new cart.
  const [mealToConfirm, setMealToConfirm] = useState<Meal | null>(null)

  function handleAdd(meal: Meal) {
    if (cart.centreId && cart.centreId !== meal.centreId) setMealToConfirm(meal)
    else cart.addMeal(meal.centreId, meal.id)
  }

  function startNewCart(meal: Meal) {
    cart.addMeal(meal.centreId, meal.id)
    setMealToConfirm(null)
  }

  return (
    <>
      <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {meals.map((meal) => {
          const quantity = cart.lines.find((line) => line.mealId === meal.id)?.quantity
          return (
            <li key={meal.id} className={`card flex items-center gap-3 ${quantity ? 'border-primary' : ''}`}>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <MealIcon />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold">{meal.name}</h2>
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <p className="text-lg font-bold text-primary">{formatRupees(meal.price)}</p>
                  <p role="status" className="text-sm font-medium text-success">
                    {describeQuantity(quantity)}
                  </p>
                </div>
              </div>
              <Button variant="secondary" aria-label={`Add ${meal.name}`} onClick={() => handleAdd(meal)}>
                <PlusIcon />
                Add
              </Button>
            </li>
          )
        })}
      </ul>
      {mealToConfirm && (
        <ConfirmDialog
          title="Start a new cart?"
          confirmLabel="Start new cart"
          cancelLabel="Keep my cart"
          onConfirm={() => startNewCart(mealToConfirm)}
          onCancel={() => setMealToConfirm(null)}
        >
          Your cart has meals from another centre. Adding {mealToConfirm.name} removes them.
        </ConfirmDialog>
      )}
    </>
  )
}

function describeQuantity(quantity = 0): string {
  if (quantity === 0) return ''
  return quantity === MAX_QUANTITY ? `${quantity} in cart (maximum)` : `${quantity} in cart`
}
