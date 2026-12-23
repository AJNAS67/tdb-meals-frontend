import { QueryClient } from '@tanstack/react-query'

/** The mock API needs no internet, so do not pause requests while offline. */
const networkMode = 'always'

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Show a failure at once with Try again, instead of retrying silently for several seconds.
        retry: false,
        networkMode,
        // Centres and meals rarely change during a visit.
        staleTime: 5 * 60 * 1000,
      },
      mutations: { networkMode },
    },
  })
}
