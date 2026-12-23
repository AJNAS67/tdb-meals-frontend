import { Link } from 'react-router'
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
    <div className="sticky bottom-0 -mx-4 flex items-center justify-between gap-4 border-t border-line/40 bg-surface px-4 py-3 lg:hidden">
      <p className="font-semibold">
        {count === 1 ? '1 meal' : `${count} meals`}
        {meals.data && `, ${formatRupees(priceCart(lines, meals.data).total)}`}
      </p>
      <Link
        to="/cart"
        className="flex min-h-11 items-center rounded-lg bg-primary px-4 font-semibold text-surface hover:bg-primary-dark"
      >
        View cart
      </Link>
    </div>
  )
}
