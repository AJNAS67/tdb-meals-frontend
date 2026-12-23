import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { getDiningHalls } from '@/api'
import { Button } from '@/components/Button'
import { QuerySection } from '@/components/QuerySection'
import { SelectField } from '@/components/SelectField'
import { TextField } from '@/components/TextField'
import { todayInIndia } from '@/lib/dates'
import { orderFormSchema, type OrderDetails, type OrderFormInput } from './orderFormSchema'

interface OrderFormProps {
  centreId: string
  /** Set when the cart itself needs fixing first. */
  blockedReason?: string
}

export function OrderForm({ centreId, blockedReason }: OrderFormProps) {
  const halls = useQuery({
    queryKey: ['dining-halls', centreId],
    queryFn: () => getDiningHalls(centreId),
  })
  const { register, handleSubmit, formState } = useForm<OrderFormInput, unknown, OrderDetails>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: { name: '', phone: '', diningHallId: '', mealDate: '' },
  })
  const { errors } = formState

  return (
    <form
      noValidate
      aria-label="Your details"
      className="space-y-4"
      // P3 places the order here.
      onSubmit={(event) => void handleSubmit(() => undefined)(event)}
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
      <TextField
        label="Date of the meals"
        type="date"
        min={todayInIndia()}
        error={errors.mealDate?.message}
        {...register('mealDate')}
      />
      {blockedReason && <p className="font-medium text-danger">{blockedReason}</p>}
      <Button type="submit" className="w-full" disabled={Boolean(blockedReason)}>
        Check details
      </Button>
      <p role="status" className="font-medium text-success">
        {formState.isSubmitSuccessful && 'Details checked.'}
      </p>
    </form>
  )
}
