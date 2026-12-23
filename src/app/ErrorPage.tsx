import { isRouteErrorResponse, useRouteError } from 'react-router'

/** Shown for unknown addresses and for unexpected crashes. */
export function ErrorPage() {
  const error = useRouteError()
  const isNotFound = isRouteErrorResponse(error) && error.status === 404

  return (
    <main className="mx-auto max-w-5xl space-y-4 px-4 py-6">
      <h1 className="text-2xl font-bold">{isNotFound ? 'Page not found' : 'Something went wrong'}</h1>
      <p>{isNotFound ? 'Check the address, or go back to the meals.' : 'Please go back and try again.'}</p>
      {/* A plain link reloads the app, which also clears a crashed state. */}
      <a href="/" className="inline-flex min-h-11 items-center font-semibold text-primary underline">
        Go to meals
      </a>
    </main>
  )
}
