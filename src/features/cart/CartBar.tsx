import { ButtonLink } from '@/components/ButtonLink'
import { useMeals } from '@/features/meals/queries'
import { formatRupees } from '@/lib/money'
import { countMeals, useCartStore, type CartLine } from './cartStore'
import { priceCart } from './priceCart'

/** Keeps the cart within thumb's reach on small screens, while the pilgrim scrolls the meals. */
export function CartBar() {
  const centreId = useCartStore((cart) => cart.centreId)
  const lines = useCartStore((cart) => cart.lines)
  return centreId && <FilledCartBar centreId={centreId} lines={lines} />
}

function FilledCartBar({ centreId, lines }: { centreId: string; lines: CartLine[] }) {
  const meals = useMeals(centreId)
  const count = countMeals(lines)

  return (
    <div className="sticky bottom-0 -mx-4 mt-auto flex items-center justify-between gap-4 rounded-t-2xl border-t border-line/30 bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-raised motion-safe:animate-rise lg:hidden">
      <p className="font-semibold">
        {count === 1 ? '1 meal' : `${count} meals`}
        {meals.data && `, ${formatRupees(priceCart(lines, meals.data).total)}`}
      </p>
      <ButtonLink to="/cart">View cart</ButtonLink>
    </div>
  )
}
