import { useRef, type ReactNode } from 'react'
import { Button } from './Button'

interface QuerySectionProps {
  /** Names the section for screen readers, for example "Meals". */
  label: string
  status: 'pending' | 'error' | 'success'
  loadingText: string
  errorText: string
  /** Announced once loaded, for example "8 meals" or "No meals match". */
  resultText?: string
  onRetry: () => void
  /** Shown only after a successful load. */
  children: ReactNode
}

/** Shows what is happening while data loads, and an error with Try again when it fails. */
export function QuerySection(props: QuerySectionProps) {
  const { label, status, loadingText, errorText, resultText, onRetry, children } = props
  const sectionRef = useRef<HTMLElement>(null)

  function handleRetry() {
    // The button disappears while loading, so keep keyboard focus in this section.
    sectionRef.current?.focus()
    onRetry()
  }

  const statusText = { pending: loadingText, error: '', success: resultText }[status]

  return (
    <section ref={sectionRef} aria-label={label} tabIndex={-1}>
      {/* Always in the page, because screen readers only announce changes to an existing status. */}
      <p role="status" className="text-muted">
        {statusText}
      </p>
      {status === 'error' && (
        <div role="alert" className="rounded-lg border border-danger bg-danger-soft p-4">
          <p className="mb-3 font-medium text-danger">{errorText}</p>
          <Button onClick={handleRetry}>Try again</Button>
        </div>
      )}
      {status === 'success' && children}
    </section>
  )
}
