import { useEffect, useRef, type MouseEvent } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { CartIcon, MealIcon, ReceiptIcon } from '@/components/icons'
import { countMeals, useCartStore } from '@/features/cart/cartStore'

export function AppLayout() {
  const mealCount = useCartStore((cart) => countMeals(cart.lines))
  const { pathname } = useLocation()
  const lastPathname = useRef(pathname)
  const mainRef = useRef<HTMLElement>(null)

  // In a single-page app the browser does not announce a new page, so move focus to its heading.
  // The first page load is left to the browser, and a changed filter is not a new page.
  useEffect(() => {
    if (lastPathname.current === pathname) return
    lastPathname.current = pathname
    // ScrollRestoration decides the scroll position.
    mainRef.current?.querySelector('h1')?.focus({ preventScroll: true })
  }, [pathname])

  function skipToContent(event: MouseEvent) {
    event.preventDefault()
    mainRef.current?.focus()
  }

  return (
    <>
      <a
        href="#main"
        onClick={skipToContent}
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-3 focus:font-semibold focus:text-primary"
      >
        Skip to content
      </a>
      <header className="border-b border-line/40 bg-surface">
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-2 px-4 py-2"
        >
          <Link to="/" className="flex min-h-11 items-center gap-2 text-lg font-bold text-primary">
            <span className="hidden size-9 items-center justify-center rounded-lg bg-primary text-surface sm:flex">
              <MealIcon />
            </span>
            TDB Meal Coupons
          </Link>
          <div className="flex items-center gap-1 sm:gap-3">
            <NavLink
              to="/my-orders"
              className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 font-semibold text-primary hover:bg-primary-soft aria-[current=page]:bg-primary-soft"
            >
              <span className="sr-only sm:not-sr-only">My orders</span>
              <ReceiptIcon />
            </NavLink>
            <NavLink
              to="/cart"
              className="flex min-h-11 items-center gap-2 rounded-lg px-2 font-semibold text-primary hover:bg-primary-soft aria-[current=page]:bg-primary-soft"
            >
              {/* The space keeps the link's name "Cart 3", not "Cart3". */}
              Cart <CartIcon />
              <span className="min-w-6 rounded-full bg-primary px-1.5 text-center text-sm leading-6 text-surface">
                {mealCount}
              </span>
            </NavLink>
          </div>
        </nav>
      </header>
      <main ref={mainRef} id="main" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-6">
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
