import { useState } from 'react'
import { QuerySection } from '@/components/QuerySection'
import { Reveal } from '@/components/Reveal'
import { TextField } from '@/components/TextField'
import { MealList, MealListSkeleton } from './MealList'
import { useMeals } from './queries'
import { searchMeals } from './searchMeals'

/** The searchable list of meals one centre offers. Without a centre it shows that meals are on their way. */
export function CentreMeals({ centreId }: { centreId: string | undefined }) {
  const [searchText, setSearchText] = useState('')
  const meals = useMeals(centreId)
  const matches = searchMeals(meals.data ?? [], searchText)

  return (
    <div className="space-y-4">
      <Reveal order={1}>
        <TextField
          label="Search meals"
          type="search"
          autoComplete="off"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
      </Reveal>
      <QuerySection
        label="Meals"
        query={meals}
        loadingText="Loading meals…"
        skeleton={<MealListSkeleton />}
        errorText="We could not load the meals."
        resultText={describeMatches(matches.length, searchText.trim())}
        isEmpty={matches.length === 0}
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
