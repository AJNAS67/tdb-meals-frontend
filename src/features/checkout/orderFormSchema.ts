import { z } from 'zod'
import { todayInIndia } from '@/lib/dates'
import { normalisePhone } from '@/lib/phone'

export const orderFormSchema = z.object({
  // \p{L} is any letter in any script, so Malayalam names are fine.
  name: z.string().trim().regex(/\p{L}/u, 'Enter your name.').max(80, 'Use 80 characters or fewer.'),
  phone: z.string().transform((input, context) => {
    const phone = normalisePhone(input)
    if (phone) return phone
    context.addIssue({ code: 'custom', message: 'Enter a 10-digit Indian mobile number.' })
    return z.NEVER
  }),
  diningHallId: z.string().min(1, 'Choose a dining hall.'),
  // "Today" is worked out on each check, so a page left open past midnight stays correct.
  mealDate: z.iso
    .date('Choose a date.')
    .refine((date) => date >= todayInIndia(), 'The date cannot be in the past.'),
})

/** What the pilgrim types. */
export type OrderFormInput = z.input<typeof orderFormSchema>
/** The checked details, with the phone number as 10 digits. */
export type OrderDetails = z.output<typeof orderFormSchema>
