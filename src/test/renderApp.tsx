import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
// In Vitest, the provider from 'react-router/dom' does not share its context with 'react-router',
// so tests use the plain one. The app uses the /dom version.
import { createMemoryRouter, RouterProvider } from 'react-router'
import { createQueryClient } from '@/app/queryClient'
import { routes } from '@/app/routes'

// Load the lazy pages once, before any test, so each test starts with its page on screen.
// The browser tests cover the real lazy loading.
for (const route of routes.flatMap(({ children }) => children ?? [])) {
  if (typeof route.lazy !== 'function') continue
  Object.assign(route, await route.lazy())
  delete route.lazy
}

/** Renders the whole app at a URL, with its own router and empty cache. */
export function renderApp(url = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [url] })
  const queryClient = createQueryClient()
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return { router, queryClient, user: userEvent.setup() }
}
