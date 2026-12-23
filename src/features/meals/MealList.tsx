import type { Meal } from '@/api'
import { formatRupees } from '@/lib/money'

export function MealList({ meals }: { meals: Meal[] }) {
  return (
    <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {meals.map((meal) => (
        <li
          key={meal.id}
          className="flex items-center justify-between gap-4 rounded-xl border border-line/40 bg-surface p-4"
        >
          <h2 className="min-w-0 font-semibold wrap-break-word">{meal.name}</h2>
          <p className="text-lg font-bold text-primary">{formatRupees(meal.price)}</p>
        </li>
      ))}
    </ul>
  )
}
