import type { Meal } from '@/api'

/** Active meals whose name contains the search text, ignoring case and outer spaces. */
export function searchMeals(meals: Meal[], searchText: string): Meal[] {
  const wanted = searchText.trim().toLowerCase()
  return meals.filter((meal) => meal.isActive && meal.name.toLowerCase().includes(wanted))
}
