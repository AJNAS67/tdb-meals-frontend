import { Link, NavLink, useMatch } from 'react-router'
import { CartIcon, MealIcon, ReceiptIcon } from '@/components/icons'
import { countMeals, useCartStore } from '@/features/cart/cartStore'

/**
 * Users order meals and staff look up orders, so each side sees only its own links.
 * The address decides the side. This is not a login: anyone can switch.
 */
export function Header() {
  const isStaff = useMatch('/orders') !== null

  return (
    <header className="z-10 border-b border-line/30 bg-surface shadow-card md:sticky md:top-0">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-2 md:gap-x-4"
      >
        <Link
          to={isStaff ? '/orders' : '/'}
          className="mr-auto flex min-h-11 items-center gap-2 text-lg font-bold tracking-tight text-primary"
        >
          <span className="hidden size-9 items-center justify-center rounded-xl bg-primary text-surface sm:flex">
            <MealIcon />
          </span>
          TDB Meal Coupons
        </Link>
        {!isStaff && <UserLinks />}
        <div
          role="group"
          aria-label="View as"
          className="relative flex w-full rounded-xl border border-primary md:w-auto"
        >
          {/* The coloured half slides to the current side. */}
          <span
            aria-hidden="true"
            className={`absolute inset-y-0 left-0 w-1/2 rounded-[0.6875rem] bg-primary duration-300 ease-out motion-safe:transition-transform ${
              isStaff ? 'translate-x-full' : ''
            }`}
          />
          <SideLink to="/" isCurrent={!isStaff}>
            User
          </SideLink>
          <SideLink to="/orders" isCurrent={isStaff}>
            Staff
          </SideLink>
        </div>
      </nav>
    </header>
  )
}

const userLinkStyles =
  'flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-2 font-semibold text-primary transition-colors hover:bg-primary-soft aria-[current=page]:bg-primary-soft'

function UserLinks() {
  const mealCount = useCartStore((cart) => countMeals(cart.lines))

  return (
    <div className="flex items-center gap-1 sm:gap-3">
      <NavLink to="/my-orders" className={userLinkStyles}>
        <span className="sr-only sm:not-sr-only">My orders</span>
        <ReceiptIcon />
      </NavLink>
      <NavLink to="/cart" className={userLinkStyles}>
        {/* The space keeps the link's name "Cart 3", not "Cart3". */}
        Cart <CartIcon />
        {/* The key makes a new element for each count, so it pops when a meal is added. */}
        <span
          key={mealCount}
          className="min-w-6 rounded-full bg-primary px-1.5 text-center text-sm leading-6 text-surface motion-safe:animate-pop"
        >
          {mealCount}
        </span>
      </NavLink>
    </div>
  )
}

/** One half of the User / Staff switch. */
function SideLink({ to, isCurrent, children }: { to: string; isCurrent: boolean; children: string }) {
  return (
    <Link
      to={to}
      // "true", not "page", because the cart is also on the user side.
      aria-current={isCurrent ? 'true' : undefined}
      className={`relative flex min-h-11 flex-1 items-center justify-center rounded-xl px-4 font-semibold duration-300 motion-safe:transition-colors ${
        isCurrent ? 'text-surface' : 'text-primary hover:bg-primary-soft'
      }`}
    >
      {children}
    </Link>
  )
}
