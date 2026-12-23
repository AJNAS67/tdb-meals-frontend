import { useSearchParams } from 'react-router'
import { PageHeading } from '@/components/PageHeading'
import { QuerySection } from '@/components/QuerySection'
import { SelectField } from '@/components/SelectField'
import { CartBar } from '@/features/cart/CartBar'
import { useCartStore } from '@/features/cart/cartStore'
import { CentreMeals } from './CentreMeals'
import { useCentres } from './queries'

export function MealsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const centres = useCentres()
  const cartCentreId = useCartStore((cart) => cart.centreId)

  // The centre in the URL, or else the one the cart is for, or else the first. An unknown one is skipped.
  const findCentre = (id: string | null) => centres.data?.find((centre) => centre.id === id)
  const centreId = (findCentre(searchParams.get('centre')) ?? findCentre(cartCentreId) ?? centres.data?.[0])?.id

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
          resultText={centres.data?.length === 0 ? 'There are no pilgrim centres to order from right now.' : undefined}
        >
          <SelectField
            label="Pilgrim centre"
            options={(centres.data ?? []).map(({ id, name }) => ({ value: id, label: name }))}
            value={centreId}
            onChange={(event) => setSearchParams({ centre: event.target.value })}
          />
        </QuerySection>
      </div>
      {centreId && <CentreMeals centreId={centreId} />}
      <CartBar />
    </div>
  )
}
