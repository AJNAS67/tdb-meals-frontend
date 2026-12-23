import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

interface EmptyStateProps {
  icon: ReactNode
  message: string
  /** What to do next, such as a link to the meals. */
  children: ReactNode
}

/** Fills the page when there is nothing to show yet. */
export function EmptyState({ icon, message, children }: EmptyStateProps) {
  return (
    <Reveal order={1} className="empty-box">
      <span className="flex size-14 items-center justify-center rounded-full bg-primary-soft text-primary">{icon}</span>
      <p className="font-medium">{message}</p>
      {children}
    </Reveal>
  )
}
