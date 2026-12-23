import { z } from 'zod'

/** The parts of an order that the confirmation page shows. */
export const confirmationSchema = z.object({
  id: z.string(),
  centreName: z.string(),
  diningHallName: z.string(),
  mealDate: z.iso.date(),
  lines: z.array(z.object({ mealId: z.string(), name: z.string(), quantity: z.number() })),
  total: z.number(),
})
