import type { ReactNode } from 'react'

/** Icons are decoration, so screen readers skip them. The text or label beside them gives the meaning. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0 fill-none stroke-current stroke-2"
    >
      {children}
    </svg>
  )
}

export function CalendarIcon() {
  return (
    <Icon>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 2v5M16 2v5" />
    </Icon>
  )
}

export function CartIcon() {
  return (
    <Icon>
      <path d="M2 3h3l2.6 12h10.8L21 7H6" />
      <circle cx="9" cy="20" r="1" />
      <circle cx="17" cy="20" r="1" />
    </Icon>
  )
}

/** A tick that draws itself. */
export function CheckIcon() {
  return (
    <Icon>
      <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} strokeDasharray={1} className="motion-safe:animate-draw" />
    </Icon>
  )
}

/** A steaming bowl. */
export function MealIcon() {
  return (
    <Icon>
      <path d="M3 12h18a9 9 0 0 1-5 8H8a9 9 0 0 1-5-8ZM9 4v4M15 4v4" />
    </Icon>
  )
}

export function PlusIcon() {
  return (
    <Icon>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  )
}

export function ReceiptIcon() {
  return (
    <Icon>
      <path d="M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21ZM9 8h6M9 12h6" />
    </Icon>
  )
}

/** Something is being sent. The text beside it says what. */
export function SpinnerIcon() {
  return (
    <span className="motion-safe:animate-spin">
      <Icon>
        <path d="M12 3a9 9 0 1 0 9 9" />
      </Icon>
    </span>
  )
}
