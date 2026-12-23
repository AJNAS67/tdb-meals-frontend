import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { orderStatuses } from '@/api'
import { Button } from '@/components/Button'
import { DateField } from '@/components/DateField'
import { SelectField } from '@/components/SelectField'
import { TextField } from '@/components/TextField'
import { todayInIndia } from '@/lib/dates'
import { statusLabels } from './statusLabels'
import type { OrderFilters } from './useOrderFilters'

/** An empty text means "no filter". */
const formSchema = z.object({
  date: z.string(),
  status: z.enum(orderStatuses).or(z.literal('')),
  phone: z
    .string()
    .trim()
    .refine((phone) => phone === '' || /\d/.test(phone), 'Enter some digits of the phone number.'),
})

type FormValues = z.infer<typeof formSchema>

const noFilters: FormValues = { date: '', status: '', phone: '' }

const statusOptions = [
  { value: '', label: 'All statuses' },
  ...orderStatuses.map((status) => ({ value: status, label: statusLabels[status] })),
]

interface OrderFiltersFormProps {
  filters: OrderFilters
  onApply: (filters: OrderFilters) => void
}

export function OrderFiltersForm({ filters, onApply }: OrderFiltersFormProps) {
  const { control, register, handleSubmit, setValue, reset, formState } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    // Follows the URL, so the browser's Back button also updates the fields.
    values: { date: filters.date ?? '', status: filters.status ?? '', phone: filters.phone ?? '' },
  })
  const submit = handleSubmit(({ date, status, phone }) =>
    onApply({ date: date || undefined, status: status || undefined, phone: phone || undefined }),
  )

  return (
    <form
      noValidate
      role="search"
      aria-label="Find orders"
      className="space-y-4 rounded-xl border border-line/40 bg-surface p-4"
      onSubmit={(event) => void submit(event)}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField
          label="Phone number"
          type="tel"
          autoComplete="off"
          error={formState.errors.phone?.message}
          {...register('phone')}
        />
        <Controller
          name="date"
          control={control}
          render={({ field }) => <DateField label="Date of the meals" {...field} />}
        />
        <SelectField label="Status" options={statusOptions} {...register('status')} />
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit">Search</Button>
        <Button
          variant="secondary"
          onClick={() => {
            setValue('date', todayInIndia())
            void submit()
          }}
        >
          Today
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            // Also empties what was typed but not searched for yet.
            reset(noFilters)
            onApply({})
          }}
        >
          Clear
        </Button>
      </div>
    </form>
  )
}
