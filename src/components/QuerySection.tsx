import { useRef, type ReactNode } from 'react'
import { Button } from './Button'

interface QuerySectionProps {
  /** Names the section for screen readers, for example "Meals". */
  label: string
  /** The result of a useQuery call. */
  query: { data: unknown; isError: boolean; refetch: () => unknown }
  loadingText: string
  errorText: string
  /** Announced once loaded, for example "8 meals" or "No meals match". */
  resultText?: string
  /** Shown once there is data. */
  children: ReactNode
}

/** Shows what is happening while data loads, and an error with Try again when it fails. */
export function QuerySection(props: QuerySectionProps) {
  const { label, query, loadingText, errorText, resultText, children } = props
  const sectionRef = useRef<HTMLElement>(null)

  // Data wins over an error: if a background refresh fails, keep showing what we have.
  const hasData = query.data !== undefined
  const hasFailed = !hasData && query.isError
  const isLoading = !hasData && !query.isError

  function handleRetry() {
    // The button disappears while loading, so keep keyboard focus in this section.
    sectionRef.current?.focus()
    query.refetch()
  }

  return (
    <section ref={sectionRef} aria-label={label} tabIndex={-1}>
      {/* Always in the page, because screen readers only announce changes to an existing status. */}
      <p role="status" className="text-muted">
        {isLoading && loadingText}
        {hasData && resultText}
      </p>
      {hasFailed && (
        <div role="alert" className="rounded-lg border border-danger bg-danger-soft p-4">
          <p className="mb-3 font-medium text-danger">{errorText}</p>
          <Button onClick={handleRetry}>Try again</Button>
        </div>
      )}
      {hasData && children}
    </section>
  )
}
