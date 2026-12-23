import { Link, Outlet } from 'react-router'

export function AppLayout() {
  return (
    <>
      <header className="border-b border-line/40 bg-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 px-4 py-2">
          <Link to="/" className="flex min-h-11 items-center text-lg font-bold text-primary">
            TDB Meal Coupons
          </Link>
          <p className="text-sm font-medium text-success">100% vegetarian</p>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </>
  )
}
