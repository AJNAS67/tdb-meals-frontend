import { useSearchParams } from 'react-router'
import { PageHeading } from '@/components/PageHeading'
import { QuerySection } from '@/components/QuerySection'
import { SelectField } from '@/components/SelectField'
import { CartBar } from '@/features/cart/CartBar'
import { CentreMeals } from './CentreMeals'
import { useCentres } from './queries'

export function MealsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const centres = useCentres()

  // An unknown centre in the URL counts as no choice.
  const centreId = centres.data?.find((centre) => centre.id === searchParams.get('centre'))?.id

  return (
    <div className="space-y-4">
      <PageHeading>Choose your meals</PageHeading>
      <QuerySection
        label="Centre choice"
        query={centres}
        loadingText="Loading pilgrim centres…"
        errorText="We could not load the pilgrim centres."
      >
        <SelectField
          label="Pilgrim centre"
          placeholder="Select a centre"
          options={(centres.data ?? []).map(({ id, name }) => ({ value: id, label: name }))}
          value={centreId ?? ''}
          onChange={(event) => setSearchParams({ centre: event.target.value })}
        />
      </QuerySection>
      {centres.data && !centreId && (
        <p className="text-muted">Select a centre to see its meals and prices.</p>
      )}
      {centreId && <CentreMeals centreId={centreId} />}
      <CartBar />
    </div>
  )
}
