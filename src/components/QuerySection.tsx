import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { useRef, type ReactNode } from 'react'
import { Alert } from './Alert'
import { Button } from './Button'

interface QuerySectionProps {
  /** Names the section for screen readers, for example "Meals". */
  label: string
  /** The result of a useQuery call. */
  query: { data: unknown; isError: boolean; refetch: () => unknown }
  /** Read out by screen readers while the skeleton is on screen. */
  loadingText: string
  /** Grey shapes the size of the result, so nothing jumps when it arrives. */
  skeleton: ReactNode
  errorText: string
  /** Announced once loaded, for example "8 meals" or "No meals match". */
  resultText?: string
  /** True when there is nothing to list, so the result text gets a box of its own. */
  isEmpty?: boolean
  /** Shown once there is data. */
  children: ReactNode
}

/** Shows what is happening while data loads, and an error with Try again when it fails. */
export function QuerySection(props: QuerySectionProps) {
  const { label, query, loadingText, skeleton, errorText, resultText, isEmpty = false, children } = props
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
    <section ref={sectionRef} aria-label={label} tabIndex={-1} className="relative rounded-2xl">
      {/* Always in the page, because screen readers only announce changes to an existing status. */}
      <p role="status" className={describeStatusLook(isLoading, hasData && isEmpty)}>
        {isLoading && loadingText}
        {hasData && resultText}
      </p>
      {/* popLayout takes the skeleton out of the flow, so it fades out behind the arriving content. */}
      <AnimatePresence mode="popLayout">
        {isLoading && (
          <m.div
            key="skeleton"
            aria-hidden="true"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="shimmer pointer-events-none"
          >
            {skeleton}
          </m.div>
        )}
      </AnimatePresence>
      {hasFailed && (
        <Alert message={errorText}>
          <Button onClick={handleRetry}>Try again</Button>
        </Alert>
      )}
      {hasData && children}
    </section>
  )
}

function describeStatusLook(isLoading: boolean, isEmpty: boolean): string {
  if (isLoading) return 'sr-only'
  return isEmpty ? 'empty-box text-muted motion-safe:animate-rise' : 'text-muted'
}
