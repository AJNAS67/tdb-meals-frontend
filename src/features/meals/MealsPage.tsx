import { useSearchParams } from 'react-router'
import { QuerySection } from '@/components/QuerySection'
import { SelectField } from '@/components/SelectField'
import { CentreMeals } from './CentreMeals'
import { useCentres } from './queries'

export function MealsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const centres = useCentres()

  // An unknown centre in the URL counts as no choice.
  const centreId = centres.data?.find((centre) => centre.id === searchParams.get('centre'))?.id

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Choose your meals</h1>
      <QuerySection
        label="Centre choice"
        status={centres.status}
        loadingText="Loading pilgrim centres…"
        errorText="We could not load the pilgrim centres."
        onRetry={() => void centres.refetch()}
      >
        <SelectField
          label="Pilgrim centre"
          placeholder="Select a centre"
          options={(centres.data ?? []).map(({ id, name }) => ({ value: id, label: name }))}
          value={centreId ?? ''}
          onChange={(event) => setSearchParams({ centre: event.target.value })}
        />
      </QuerySection>
      {centres.isSuccess && !centreId && (
        <p className="text-muted">Select a centre to see its meals and prices.</p>
      )}
      {centreId && <CentreMeals centreId={centreId} />}
    </div>
  )
}
