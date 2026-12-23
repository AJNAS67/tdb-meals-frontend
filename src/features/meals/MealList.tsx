import { useState } from 'react'
import { MAX_QUANTITY, type Meal } from '@/api'
import { Button } from '@/components/Button'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { MealIcon, PlusIcon } from '@/components/icons'
import { RevealItem } from '@/components/Reveal'
import { SkeletonBar, SkeletonCount } from '@/components/Skeleton'
import { useCartStore } from '@/features/cart/cartStore'
import { formatRupees } from '@/lib/money'

const gridStyles = 'mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3'

export function MealList({ meals }: { meals: Meal[] }) {
  const cartCentreId = useCartStore((cart) => cart.centreId)
  const addMeal = useCartStore((cart) => cart.addMeal)
  // A meal from another centre, waiting for the pilgrim to agree to a new cart.
  const [mealToConfirm, setMealToConfirm] = useState<Meal | null>(null)

  function handleAdd(meal: Meal) {
    if (cartCentreId && cartCentreId !== meal.centreId) setMealToConfirm(meal)
    else addMeal(meal.centreId, meal.id)
  }

  function startNewCart(meal: Meal) {
    addMeal(meal.centreId, meal.id)
    setMealToConfirm(null)
  }

  return (
    <>
      <ul className={gridStyles}>
        {meals.map((meal, index) => (
          <RevealItem key={meal.id} order={index} className="flex">
            <MealCard meal={meal} onAdd={() => handleAdd(meal)} />
          </RevealItem>
        ))}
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

/** Watches only its own quantity, so adding one meal does not draw the whole list again. */
function MealCard({ meal, onAdd }: { meal: Meal; onAdd: () => void }) {
  const quantity = useCartStore((cart) => cart.lines.find((line) => line.mealId === meal.id)?.quantity)

  return (
    <div className={`card card-hover flex w-full min-w-0 items-center gap-3 ${quantity ? 'border-primary' : ''}`}>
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
      <Button variant="secondary" aria-label={`Add ${meal.name}`} onClick={onAdd}>
        <PlusIcon />
        Add
      </Button>
    </div>
  )
}

export function MealListSkeleton() {
  return (
    <>
      <SkeletonCount />
      <div className={gridStyles}>
        {Array.from({ length: 9 }, (_, index) => (
          <div key={index} className="card flex items-center gap-3">
            <SkeletonBar className="size-11 shrink-0" />
            <div className="flex-1">
              <SkeletonBar className="mt-1 h-4 w-3/4" />
              <SkeletonBar className="mt-2.5 mb-1.5 h-4 w-12" />
            </div>
            <SkeletonBar className="h-11 w-20 shrink-0" />
          </div>
        ))}
      </div>
    </>
  )
}

function describeQuantity(quantity = 0): string {
  if (quantity === 0) return ''
  return quantity === MAX_QUANTITY ? `${quantity} in cart (maximum)` : `${quantity} in cart`
}
