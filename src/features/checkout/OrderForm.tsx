import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { Controller, useForm } from 'react-hook-form'
import { getDiningHalls } from '@/api'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { DateField } from '@/components/DateField'
import { QuerySection } from '@/components/QuerySection'
import { SelectField } from '@/components/SelectField'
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
      className="space-y-4"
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
      {/* aria-disabled while sending, not disabled, so keyboard focus stays here if it fails. */}
      <Button
        type="submit"
        className="w-full"
        disabled={Boolean(blockedReason)}
        aria-disabled={isPending}
      >
        {isPending ? 'Placing order…' : 'Place order'}
      </Button>
      <p role="status" className="sr-only">
        {isPending && 'Placing your order…'}
      </p>
    </form>
  )
}
