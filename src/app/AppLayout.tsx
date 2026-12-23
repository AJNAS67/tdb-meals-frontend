import { Link, Outlet, ScrollRestoration } from 'react-router'
import { countMeals, useCartStore } from '@/features/cart/cartStore'

export function AppLayout() {
  const mealCount = useCartStore((cart) => countMeals(cart.lines))

  return (
    <>
      <header className="border-b border-line/40 bg-surface">
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 px-4 py-2"
        >
          <Link to="/" className="flex min-h-11 items-center text-lg font-bold text-primary">
            TDB Meal Coupons
          </Link>
          <Link to="/cart" className="flex min-h-11 items-center font-semibold text-primary underline">
            Cart ({mealCount})
          </Link>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
      <footer className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 px-4 pb-6 text-sm">
        <p className="font-medium text-success">All meals are strictly vegetarian.</p>
        <Link to="/orders" className="flex min-h-11 items-center text-primary underline">
          Staff: look up orders
        </Link>
      </footer>
      {/* A new page starts at the top, and Back returns to where the reader was. */}
      <ScrollRestoration />
    </>
  )
}
