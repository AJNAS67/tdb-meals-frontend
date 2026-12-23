import { isRouteErrorResponse, useRouteError } from 'react-router'
import { PageHeading } from '@/components/PageHeading'

/** Shown for unknown addresses and for unexpected crashes. */
export function ErrorPage() {
  const error = useRouteError()
  const isNotFound = isRouteErrorResponse(error) && error.status === 404

  return (
    <main className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6">
      <PageHeading>{isNotFound ? 'Page not found' : 'Something went wrong'}</PageHeading>
      <p>{isNotFound ? 'Check the address, or go back to the meals.' : 'Please go back and try again.'}</p>
      {/* A plain link reloads the app, which also clears a crashed state. */}
      <a href="/" className="inline-flex min-h-11 items-center font-semibold text-primary underline">
        Go to meals
      </a>
    </main>
  )
}
