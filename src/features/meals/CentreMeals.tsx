import { useState } from 'react'
import { QuerySection } from '@/components/QuerySection'
import { TextField } from '@/components/TextField'
import { MealList } from './MealList'
import { useMeals } from './queries'
import { searchMeals } from './searchMeals'

/** The searchable list of meals one centre offers. */
export function CentreMeals({ centreId }: { centreId: string }) {
  const [searchText, setSearchText] = useState('')
  const meals = useMeals(centreId)
  const matches = searchMeals(meals.data ?? [], searchText)

  return (
    <div className="space-y-4">
      <TextField
        label="Search meals"
        type="search"
        autoComplete="off"
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
      />
      <QuerySection
        label="Meals"
        status={meals.status}
        loadingText="Loading meals…"
        errorText="We could not load the meals."
        resultText={describeMatches(matches.length, searchText.trim())}
        onRetry={() => void meals.refetch()}
      >
        <MealList meals={matches} />
      </QuerySection>
    </div>
  )
}

function describeMatches(count: number, searchText: string): string {
  if (count > 0) return count === 1 ? '1 meal' : `${count} meals`
  if (searchText) return `No meals match “${searchText}”. Try another name.`
  return 'This centre has no meals to order right now.'
}
