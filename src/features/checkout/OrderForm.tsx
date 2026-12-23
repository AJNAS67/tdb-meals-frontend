import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { Controller, useForm } from 'react-hook-form'
import { getDiningHalls } from '@/api'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { DateField } from '@/components/DateField'
import { SpinnerIcon } from '@/components/icons'
import { QuerySection } from '@/components/QuerySection'
import { SelectField } from '@/components/SelectField'
import { SkeletonBar, SkeletonField } from '@/components/Skeleton'
import { TextField } from '@/components/TextField'
import { todayInIndia } from '@/lib/dates'
import { orderFormSchema, type OrderDetails, type OrderFormInput } from './orderFormSchema'

interface OrderFormProps {
  centreId: string
  /** Set when the cart itself needs fixing first. */
  blockedReason?: string
  isPending: boolean
  /** Why the last attempt failed. */
  errorMessage?: string
  onSubmit: (details: OrderDetails) => void
}

export function OrderForm(props: OrderFormProps) {
  const { centreId, blockedReason, isPending, errorMessage, onSubmit } = props
  const halls = useQuery({
    queryKey: ['dining-halls', centreId],
    queryFn: () => getDiningHalls(centreId),
  })
  const { control, register, handleSubmit, formState } = useForm<OrderFormInput, unknown, OrderDetails>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: { name: '', phone: '', diningHallId: '', mealDate: '' },
  })
  const { errors } = formState
  const errorCount = Object.keys(errors).length

  return (
    <form
      noValidate
      aria-label="Your details"
      className="card space-y-4 sm:p-6"
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
    >
      <h2 className="text-xl font-bold">Your details</h2>
      <TextField label="Name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <TextField
        label="Phone number"
        hint="10-digit Indian mobile number"
        type="tel"
        autoComplete="tel"
        error={errors.phone?.message}
        {...register('phone')}
      />
      <QuerySection
        label="Dining hall choice"
        query={halls}
        loadingText="Loading dining halls…"
        skeleton={<SkeletonField />}
        errorText="We could not load the dining halls."
      >
        <SelectField
          label="Dining hall"
          placeholder="Select a dining hall"
          options={(halls.data ?? []).map(({ id, name }) => ({ value: id, label: name }))}
          error={errors.diningHallId?.message}
          {...register('diningHallId')}
        />
      </QuerySection>
      <Controller
        name="mealDate"
        control={control}
        render={({ field }) => (
          <DateField
            label="Date of the meals"
            min={todayInIndia()}
            error={errors.mealDate?.message}
            {...field}
          />
        )}
      />
      <p role="status" className="font-medium text-danger">
        {errorCount > 0 && (errorCount === 1 ? '1 field needs attention.' : `${errorCount} fields need attention.`)}
      </p>
      {blockedReason && <p className="font-medium text-danger">{blockedReason}</p>}
      {errorMessage && <Alert message={errorMessage} />}
      <p role="status" className="sr-only">
        {isPending && 'Placing your order…'}
      </p>
      {/* aria-disabled while sending, not disabled, so keyboard focus stays here if it fails. */}
      <Button
        type="submit"
        className="w-full"
        disabled={Boolean(blockedReason)}
        aria-disabled={isPending}
      >
        {isPending && <SpinnerIcon />}
        {isPending ? 'Placing order…' : 'Place order'}
      </Button>
    </form>
  )
}

export function OrderFormSkeleton() {
  return (
    <div className="card space-y-4 sm:p-6">
      <SkeletonBar className="h-7 w-36" />
      <SkeletonField />
      <SkeletonField hasHint />
      <SkeletonField />
      <SkeletonField />
      <SkeletonBar className="h-11" />
    </div>
  )
}
