import { useEffect, useRef } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { formatDate } from '@/lib/dates'
import { formatRupees } from '@/lib/money'
import { confirmationSchema } from './confirmationSchema'

export function ConfirmationPage() {
  // The order travels with the navigation, so it is still here after a refresh.
  const order = confirmationSchema.safeParse(useLocation().state).data
  const headingRef = useRef<HTMLHeadingElement>(null)

  // The Place order button is gone, so move focus here. This also announces the result.
  useEffect(() => headingRef.current?.focus(), [])

  if (!order) return <Navigate to="/" replace />

  const details = [
    { label: 'Dining hall', value: `${order.diningHallName}, ${order.centreName}` },
    { label: 'Date', value: formatDate(order.mealDate) },
    { label: 'Total', value: formatRupees(order.total) },
  ]

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold">
        Order placed
      </h1>
      <div className="rounded-xl border border-success bg-success-soft p-4">
        <p className="font-medium text-success">Order number</p>
        <p className="text-2xl font-bold">{order.id}</p>
        <p className="mt-1">Show this number at the dining hall.</p>
      </div>
      <dl className="space-y-3">
        {details.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="font-bold">Your meals</h2>
      <ul className="space-y-1">
        {order.lines.map((line) => (
          <li key={line.mealId}>
            {line.quantity} × {line.name}
          </li>
        ))}
      </ul>
      <Link to="/" className="inline-flex min-h-11 items-center font-semibold text-primary underline">
        Order more meals
      </Link>
    </div>
  )
}
