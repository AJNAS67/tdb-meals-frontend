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
      <div className="grid grid-cols-1 items-center gap-4 rounded-2xl bg-primary-soft p-4 sm:p-6 md:grid-cols-2 md:gap-8">
        <div>
          <PageHeading>Choose your meals</PageHeading>
          <p className="mt-1 text-muted">Order ahead, then show your order number at the dining hall.</p>
        </div>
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
      </div>
      {centres.data && !centreId && (
        <p className="text-muted">Select a centre to see its meals and prices.</p>
      )}
      {centreId && <CentreMeals centreId={centreId} />}
      <CartBar />
    </div>
  )
}
