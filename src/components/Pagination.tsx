import { Button } from './Button'

interface PaginationProps {
  /** Names the navigation for screen readers, for example "Order pages". */
  label: string
  page: number
  pageCount: number
  onChange: (page: number) => void
}

export function Pagination({ label, page, pageCount, onChange }: PaginationProps) {
  // aria-disabled, not disabled: a disabled button would drop keyboard focus on the last page.
  function goTo(next: number) {
    if (next >= 1 && next <= pageCount) onChange(next)
  }

  return (
    <nav aria-label={label} className="flex items-center justify-between gap-3 sm:justify-center">
      <Button variant="secondary" aria-disabled={page <= 1} onClick={() => goTo(page - 1)}>
        Previous
      </Button>
      <span>
        Page {page} of {pageCount}
      </span>
      <Button variant="secondary" aria-disabled={page >= pageCount} onClick={() => goTo(page + 1)}>
        Next
      </Button>
    </nav>
  )
}
