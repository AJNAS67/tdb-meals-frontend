import { useSearchParams } from 'react-router'
import { z } from 'zod'
import { orderStatuses } from '@/api'

/** Reads the URL. A missing or unusable value counts as "no filter", or as page 1. */
const urlSchema = z.object({
  date: z.iso.date().optional().catch(undefined),
  status: z.enum(orderStatuses).optional().catch(undefined),
  phone: z.string().regex(/\d/).optional().catch(undefined),
  page: z.coerce.number().int().min(1).catch(1),
})

export type OrderFilters = Omit<z.infer<typeof urlSchema>, 'page'>

/** Keeps the order filters and page in the URL, so a refresh or a shared link shows the same list. */
export function useOrderFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { page, ...filters } = urlSchema.parse(Object.fromEntries(searchParams))

  function update(next: OrderFilters, nextPage = 1) {
    const entries = Object.entries({ ...next, page: nextPage > 1 ? String(nextPage) : undefined })
    setSearchParams(entries.filter((entry): entry is [string, string] => Boolean(entry[1])))
  }

  return {
    filters,
    page,
    /** New filters always start at page 1. */
    applyFilters: (next: OrderFilters) => update(next),
    goToPage: (nextPage: number) => update(filters, nextPage),
  }
}
