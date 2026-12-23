import { Navigate, useLocation } from 'react-router'
import { ButtonLink } from '@/components/ButtonLink'
import { CheckIcon } from '@/components/icons'
import { PageHeading } from '@/components/PageHeading'
import { Reveal } from '@/components/Reveal'
import { formatDate } from '@/lib/dates'
import { formatRupees } from '@/lib/money'
import { confirmationSchema } from './confirmationSchema'

export function ConfirmationPage() {
  // The order travels with the navigation, so it is still here after a refresh.
  const order = confirmationSchema.safeParse(useLocation().state).data
  if (!order) return <Navigate to="/" replace />

  const details = [
    { label: 'Dining hall', value: `${order.diningHallName}, ${order.centreName}` },
    { label: 'Date', value: formatDate(order.mealDate) },
    { label: 'Total', value: formatRupees(order.total) },
  ]

  return (
    <div className="mx-auto w-full max-w-lg space-y-4">
      <Reveal className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success text-surface">
          <CheckIcon />
        </span>
        <PageHeading>Order placed</PageHeading>
      </Reveal>
      <Reveal order={1} className="rounded-2xl border border-success bg-success-soft p-4 sm:p-6">
        <p className="font-medium text-success">Order number</p>
        <p className="text-3xl font-bold tracking-tight">{order.id}</p>
        <p className="mt-1">Show this number at the dining hall.</p>
      </Reveal>
      <Reveal order={2} className="card space-y-4 sm:p-6">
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
      </Reveal>
      <Reveal order={3} className="flex flex-wrap gap-3">
        <ButtonLink to="/my-orders">See my orders</ButtonLink>
        <ButtonLink variant="secondary" to="/">
          Order more meals
        </ButtonLink>
      </Reveal>
    </div>
  )
}
